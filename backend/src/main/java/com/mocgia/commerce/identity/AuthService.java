package com.mocgia.commerce.identity;

import com.mocgia.commerce.shared.api.ApiException;
import java.sql.Timestamp;
import java.time.*;
import java.util.*;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(noRollbackFor=ApiException.class)
public class AuthService {
    private final AuthStore store;
    private final AuthTokens tokens;
    private final PasswordEncoder encoder;
    private final JwtEncoder jwt;
    private final EmailService mailer;
    private final boolean local;
    private final String dummyHash;
    public record Issued(AuthDtos.Session session, String refreshToken) {}
    public AuthService(AuthStore store, AuthTokens tokens, PasswordEncoder encoder, JwtEncoder jwt, EmailService email, Environment environment) {
        this.store=store; this.tokens=tokens; this.encoder=encoder; this.jwt=jwt; this.mailer=email;
        this.local=environment.acceptsProfiles(Profiles.of("local")) && !environment.acceptsProfiles(Profiles.of("prod"))
                && environment.getProperty("auth.dev-token-exposure", Boolean.class, false);
        this.dummyHash=encoder.encode(UUID.randomUUID().toString());
    }
    @Transactional
    public AuthDtos.Registered register(AuthDtos.Register input, String correlation) {
        tokens.validatePassword(input.password());
        if (store.byEmail(input.email(),false)!=null)
            throw new ApiException(HttpStatus.CONFLICT,"EMAIL_IN_USE","This email cannot be registered.");
        UUID id=UUID.randomUUID();
        try {
            store.jdbc().update("insert into app_user(id,email,password_hash,full_name) values (?,?,?,?)", id,
                    input.email().strip(),encoder.encode(input.password()),input.fullName().strip());
        } catch (DuplicateKeyException duplicate) {
            throw new ApiException(HttpStatus.CONFLICT,"EMAIL_IN_USE","This email cannot be registered.");
        }
        store.jdbc().update("insert into user_role(user_id,role_code) values (?,'CUSTOMER')",id);
        String token=oneTimeToken("email_verification_token",id,Duration.ofHours(24));
        store.audit(id,"REGISTER","SUCCESS",correlation);
        if (!local) mailer.sendVerification(input.email().strip(), token);
        return new AuthDtos.Registered(store.user(store.byId(id,false)),true,local?token:null);
    }
    public void verify(String token,String correlation) {
        UUID user=consume("email_verification_token",token,"VERIFY_EMAIL",correlation);
        store.jdbc().update("update app_user set email_verified=true,updated_at=now() where id=?",user);
        store.audit(user,"VERIFY_EMAIL","SUCCESS",correlation);
    }
    public Issued login(AuthDtos.Login input,String correlation) {
        AuthStore.Account account=store.byEmail(input.email(),true);
        boolean lengthValid=input.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length<=72;
        boolean passwordValid=encoder.matches(lengthValid?input.password():"invalid-password-length",account==null?dummyHash:account.hash()) && lengthValid;
        if (account==null) {
            store.audit(null,"LOGIN","FAILURE",correlation);
            throw unauthorized("INVALID_CREDENTIALS","Email or password is incorrect.");
        }
        if (!"ACTIVE".equals(account.status()) || (account.lockedUntil()!=null && account.lockedUntil().isAfter(Instant.now()))) {
            store.audit(account.id(),"LOGIN","DENIED",correlation);
            throw unauthorized("INVALID_CREDENTIALS","Email or password is incorrect.");
        }
        if (!passwordValid) {
            int failed=account.failed()+1;
            store.jdbc().update("update app_user set failed_login_attempts=?,locked_until=?,updated_at=now() where id=?",failed,
                    failed>=5?Timestamp.from(Instant.now().plus(Duration.ofMinutes(Math.min(30,failed-4)))):null,account.id());
            store.audit(account.id(),"LOGIN","FAILURE",correlation);
            throw unauthorized("INVALID_CREDENTIALS","Email or password is incorrect.");
        }
        if (!account.verified()) {
            store.audit(account.id(),"LOGIN","DENIED",correlation);
            throw new ApiException(HttpStatus.FORBIDDEN,"EMAIL_NOT_VERIFIED","Verify your email before signing in.");
        }
        store.jdbc().update("update app_user set failed_login_attempts=0,locked_until=null where id=?",account.id());
        UUID family=UUID.randomUUID(); String refresh=tokens.create();
        insertRefresh(account.id(),UUID.randomUUID(),family,null,refresh);
        store.audit(account.id(),"LOGIN","SUCCESS",correlation);
        return new Issued(access(account,family),refresh);
    }
    public Issued loginGoogle(String subject, String email, String name, String correlation) {
        var identity = store.jdbc().queryForList("select user_id from customer_google_identity where subject=?", subject);
        UUID userId;
        if (identity.isEmpty()) {
            // An email match alone never links a Google identity to an existing password account.
            if (store.byEmail(email, false) != null)
                throw new ApiException(HttpStatus.CONFLICT, "GOOGLE_ACCOUNT_LINK_REQUIRED", "This email already has an account. Sign in with its existing method.");
            userId = UUID.randomUUID();
            var inserted = store.jdbc().queryForList("insert into app_user(id,email,password_hash,full_name,email_verified) "
                    + "values (?,?,?,?,true) on conflict do nothing returning id", userId, email, encoder.encode(tokens.create()),
                    name.strip().substring(0, Math.min(120, name.strip().length())));
            if (inserted.isEmpty())
                throw new ApiException(HttpStatus.CONFLICT, "GOOGLE_ACCOUNT_LINK_REQUIRED", "This email already has an account. Sign in with its existing method.");
            store.jdbc().update("insert into user_role(user_id,role_code) values (?,'CUSTOMER')", userId);
            store.jdbc().update("insert into customer_google_identity(subject,user_id) values (?,?)", subject, userId);
            store.audit(userId, "GOOGLE_REGISTER", "SUCCESS", correlation);
        } else userId = (UUID) identity.getFirst().get("user_id");
        AuthStore.Account account = store.byId(userId, true);
        if (account == null || !"ACTIVE".equals(account.status()) || !account.verified()
                || !store.user(account).roles().equals(List.of("CUSTOMER")))
            throw unauthorized("GOOGLE_ACCOUNT_UNAVAILABLE", "This account cannot sign in with Google.");
        UUID family = UUID.randomUUID(); String refresh = tokens.create();
        insertRefresh(userId, UUID.randomUUID(), family, null, refresh);
        store.audit(userId, "GOOGLE_LOGIN", "SUCCESS", correlation);
        return new Issued(access(account, family), refresh);
    }
    private AuthDtos.Session access(AuthStore.Account account,UUID family) {
        Instant now=Instant.now(); AuthDtos.User user=store.user(account);
        var claims=JwtClaimsSet.builder().issuer("mocgia-commerce").subject(account.id().toString()).issuedAt(now)
                .id(UUID.randomUUID().toString())
                .expiresAt(now.plusSeconds(300)).claim("sid",family.toString()).claim("uv",account.version()).claim("roles",user.roles()).build();
        String value=jwt.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(),claims)).getTokenValue();
        return new AuthDtos.Session(value,"Bearer",300,user);
    }
    private void insertRefresh(UUID user,UUID id,UUID family,UUID parent,String raw) {
        store.jdbc().update("insert into refresh_token(id,user_id,family_id,parent_id,token_hash,expires_at) values (?,?,?,?,?,?)",
                id,user,family,parent,tokens.hash(raw),Timestamp.from(Instant.now().plus(Duration.ofDays(14))));
    }
    private String oneTimeToken(String table,UUID user,Duration lifetime) {
        String raw=tokens.create();
        store.jdbc().update("update "+table+" set revoked_at=now() where user_id=? and consumed_at is null and revoked_at is null",user);
        store.jdbc().update("insert into "+table+"(id,user_id,token_hash,expires_at) values (?,?,?,?)",UUID.randomUUID(),user,
                tokens.hash(raw),Timestamp.from(Instant.now().plus(lifetime)));
        return raw;
    }
    private UUID consume(String table,String raw,String event,String correlation) {
        var rows=store.jdbc().queryForList("select id,user_id from "+table+" where token_hash=? and consumed_at is null and revoked_at is null and expires_at>now() for update",tokens.hash(raw));
        if(rows.isEmpty()) {
            store.audit(null,event,"DENIED",correlation);
            throw new ApiException(HttpStatus.BAD_REQUEST,"INVALID_TOKEN","This link is invalid or expired.");
        }
        UUID id=(UUID)rows.getFirst().get("id"); UUID user=(UUID)rows.getFirst().get("user_id");
        store.jdbc().update("update "+table+" set consumed_at=now() where id=?",id);
        return user;
    }
    private ApiException unauthorized(String code,String message) { return new ApiException(HttpStatus.UNAUTHORIZED,code,message); }

    public Issued refresh(String raw,String correlation) {
        if(raw==null || raw.length()>200) throw unauthorized("SESSION_EXPIRED","Please sign in again.");
        String hash=tokens.hash(raw);
        var owners=store.jdbc().queryForList("select user_id from refresh_token where token_hash=?",hash);
        if(owners.isEmpty()) throw unauthorized("SESSION_EXPIRED","Please sign in again.");
        AuthStore.Account account=store.byId((UUID)owners.getFirst().get("user_id"),true);
        var row=store.jdbc().queryForMap("select * from refresh_token where token_hash=? for update",hash);
        UUID family=(UUID)row.get("family_id"); UUID id=(UUID)row.get("id");
        if(account==null) {
            store.jdbc().update("update refresh_token set revoked_at=coalesce(revoked_at,now()) where family_id=?",family);
            store.audit(null,"REFRESH","DENIED",correlation);
            throw unauthorized("SESSION_EXPIRED","Please sign in again.");
        }
        if(row.get("revoked_at")!=null || ((Timestamp)row.get("expires_at")).toInstant().isBefore(Instant.now())
                || !"ACTIVE".equals(account.status()) || !account.verified()) {
            store.jdbc().update("update refresh_token set revoked_at=coalesce(revoked_at,now()) where family_id=?",family);
            store.audit(account.id(),"REFRESH","DENIED",correlation);
            throw unauthorized("SESSION_EXPIRED","Please sign in again.");
        }
        String next=tokens.create(); UUID nextId=UUID.randomUUID();
        insertRefresh(account.id(),nextId,family,id,next);
        store.jdbc().update("update refresh_token set revoked_at=now(),rotated_at=now(),replaced_by_id=? where id=?",nextId,id);
        store.audit(account.id(),"REFRESH","SUCCESS",correlation);
        return new Issued(access(account,family),next);
    }
    public void logout(String raw,String correlation) {
        if(raw==null || raw.length()>200) return;
        var rows=store.jdbc().queryForList("select user_id,family_id from refresh_token where token_hash=?",tokens.hash(raw));
        if(rows.isEmpty()) return;
        UUID user=(UUID)rows.getFirst().get("user_id"); store.byId(user,true);
        store.jdbc().update("update refresh_token set revoked_at=coalesce(revoked_at,now()) where family_id=?",rows.getFirst().get("family_id"));
        store.audit(user,"LOGOUT","SUCCESS",correlation);
    }
    public AuthDtos.ResetRequested forgot(String email,String correlation) {
        AuthStore.Account account=store.byEmail(email,true); String raw=null;
        if(account!=null && "ACTIVE".equals(account.status())) {
            raw=oneTimeToken("password_reset_token",account.id(),Duration.ofMinutes(30));
            store.audit(account.id(),"PASSWORD_RESET_REQUEST","SUCCESS",correlation);
        } else store.audit(null,"PASSWORD_RESET_REQUEST","SUCCESS",correlation);
        if (raw != null && !local) mailer.sendPasswordReset(emailAddress(account), raw);
        return new AuthDtos.ResetRequested("If this email is registered, password reset instructions will be sent.",local?raw:null);
    }

    private String emailAddress(AuthStore.Account account) { return store.jdbc().queryForObject("select email from app_user where id=?", String.class, account.id()); }
    public void reset(AuthDtos.Reset input,String correlation) {
        tokens.validatePassword(input.newPassword()); UUID user=consume("password_reset_token",input.token(),"PASSWORD_RESET",correlation);
        store.byId(user,true);
        store.jdbc().update("update app_user set password_hash=?,session_version=session_version+1,failed_login_attempts=0,locked_until=null,updated_at=now() where id=?",
                encoder.encode(input.newPassword()),user);
        store.jdbc().update("update refresh_token set revoked_at=coalesce(revoked_at,now()) where user_id=?",user);
        store.jdbc().update("update password_reset_token set revoked_at=now() where user_id=? and consumed_at is null",user);
        store.audit(user,"PASSWORD_RESET","SUCCESS",correlation);
    }
    @Transactional(readOnly=true)
    public AuthDtos.User profile(UUID user) { return store.user(requireUser(user,false)); }
    public AuthDtos.User updateProfile(UUID user,AuthDtos.ProfileUpdate input,String correlation) {
        requireUser(user,true);
        store.jdbc().update("update app_user set full_name=?,phone=?,birth_date=?,updated_at=now(),version=version+1 where id=?",
                input.fullName().strip(),input.phone(),input.birthDate(),user);
        store.audit(user,"PROFILE_UPDATE","SUCCESS",correlation);
        return store.user(store.byId(user,false));
    }
    private AuthStore.Account requireUser(UUID id,boolean lock) {
        AuthStore.Account a=store.byId(id,lock);
        if(a==null || !"ACTIVE".equals(a.status())) throw unauthorized("SESSION_EXPIRED","Please sign in again.");
        return a;
    }
    @Transactional(readOnly=true)
    public List<AuthDtos.Address> addresses(UUID user) {
        return store.jdbc().query("select * from address where user_id=? order by is_default desc,created_at,id",store::address,user);
    }
    public AuthDtos.Address saveAddress(UUID user,UUID id,AuthDtos.AddressInput input,String correlation) {
        requireUser(user,true);
        if(id!=null && !Boolean.TRUE.equals(store.jdbc().queryForObject("select exists(select 1 from address where id=? and user_id=?)",Boolean.class,id,user)))
            throw new ApiException(HttpStatus.NOT_FOUND,"ADDRESS_NOT_FOUND","Address was not found.");
        boolean first=store.jdbc().queryForObject("select count(*) from address where user_id=?",Integer.class,user)==0;
        boolean makeDefault=input.isDefault() || first;
        if(makeDefault) store.jdbc().update("update address set is_default=false where user_id=? and is_default",user);
        if(id==null) {
            id=UUID.randomUUID();
            store.jdbc().update("insert into address(id,user_id,label,recipient_name,phone,line1,line2,ward,district,province,postal_code,is_default) values (?,?,?,?,?,?,?,?,?,?,?,?)",
                    id,user,input.label(),input.recipientName().strip(),input.phone(),input.line1().strip(),input.line2(),input.ward(),input.district().strip(),input.province().strip(),input.postalCode(),makeDefault);
        } else {
            store.jdbc().update("update address set label=?,recipient_name=?,phone=?,line1=?,line2=?,ward=?,district=?,province=?,postal_code=?,is_default=?,updated_at=now(),version=version+1 where id=? and user_id=?",
                    input.label(),input.recipientName().strip(),input.phone(),input.line1().strip(),input.line2(),input.ward(),input.district().strip(),input.province().strip(),input.postalCode(),makeDefault,id,user);
        }
        store.audit(user,"ADDRESS_SAVE","SUCCESS",correlation);
        return store.jdbc().queryForObject("select * from address where id=? and user_id=?",store::address,id,user);
    }
    public void deleteAddress(UUID user,UUID id,String correlation) {
        requireUser(user,true);
        int deleted=store.jdbc().update("delete from address where id=? and user_id=?",id,user);
        if(deleted==0) throw new ApiException(HttpStatus.NOT_FOUND,"ADDRESS_NOT_FOUND","Address was not found.");
        store.jdbc().update("update address set is_default=true where id=(select id from address where user_id=? order by created_at,id limit 1) and not exists(select 1 from address where user_id=? and is_default)",user,user);
        store.audit(user,"ADDRESS_DELETE","SUCCESS",correlation);
    }
}
