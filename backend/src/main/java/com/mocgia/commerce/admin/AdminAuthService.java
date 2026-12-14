package com.mocgia.commerce.admin;

import com.mocgia.commerce.identity.AuthDtos;
import com.mocgia.commerce.identity.AuthTokens;
import com.mocgia.commerce.shared.api.ApiException;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.util.*;
import org.springframework.core.env.Environment;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(noRollbackFor = ApiException.class)
public class AdminAuthService {
    private static final String[] ADMIN_ROLES = {"ADMIN", "OPERATIONS", "WAREHOUSE", "CUSTOMER_SERVICE"};
    private final JdbcTemplate jdbc;
    private final AuthTokens tokens;
    private final PasswordEncoder encoder;
    private final JwtEncoder jwt;
    private final MfaCrypto mfa;
    private final AdminAuthorization authorization;
    private final Environment environment;
    private final String dummyHash;
    private final boolean adminMfaRequired;

    public AdminAuthService(JdbcTemplate jdbc, AuthTokens tokens, PasswordEncoder encoder, JwtEncoder jwt,
            MfaCrypto mfa, AdminAuthorization authorization, Environment environment,
            @Value("${auth.admin-mfa-required:true}") boolean configuredMfaRequired) {
        this.jdbc = jdbc; this.tokens = tokens; this.encoder = encoder; this.jwt = jwt; this.mfa = mfa;
        this.authorization = authorization; this.environment = environment; this.dummyHash = encoder.encode(UUID.randomUUID().toString());
        // PO-DEC-ADM-01 (MG-022C): password-only staff sessions are permitted in every profile.
        // The flag retains the optional MFA challenge flow for a future explicit activation.
        this.adminMfaRequired = configuredMfaRequired;
    }

    public AdminDtos.Session login(AdminDtos.Login input, String correlation) {
        Map<String, Object> user = userByEmail(input.email());
        String hash = user == null ? dummyHash : (String) user.get("password_hash");
        boolean passwordOk = encoder.matches(input.password(), hash);
        if (user == null) { audit(null, "ADMIN_LOGIN", "FAILURE", correlation, "{}"); throw unauthorized("INVALID_CREDENTIALS", "Email or password is incorrect."); }
        UUID id = (UUID) user.get("id");
        Timestamp lockedUntil = (Timestamp) user.get("locked_until");
        if (lockedUntil != null && lockedUntil.toInstant().isAfter(Instant.now())) {
            audit(id, "ADMIN_LOGIN", "DENIED", correlation, "{\"reason\":\"LOCKED\"}");
            throw unauthorized("INVALID_CREDENTIALS", "Email or password is incorrect.");
        }
        if (!passwordOk) {
            int failed = ((Number) user.get("failed_login_attempts")).intValue() + 1;
            jdbc.update("update app_user set failed_login_attempts=?,locked_until=?,updated_at=now() where id=?", failed,
                    failed >= 5 ? Timestamp.from(Instant.now().plus(Duration.ofMinutes(Math.min(30, failed - 4)))) : null, id);
            audit(id, "ADMIN_LOGIN", "FAILURE", correlation, "{}");
            throw unauthorized("INVALID_CREDENTIALS", "Email or password is incorrect.");
        }
        if (!"ACTIVE".equals(user.get("status")) || !Boolean.TRUE.equals(user.get("email_verified"))) {
            audit(id, "ADMIN_LOGIN", "DENIED", correlation, "{}"); throw unauthorized("INVALID_CREDENTIALS", "Email or password is incorrect.");
        }
        List<String> roles = roles(id);
        if (roles.stream().noneMatch(AdminAuthorization.STAFF_ROLES::contains)) {
            audit(id, "ADMIN_LOGIN", "DENIED", correlation, "{\"reason\":\"CUSTOMER_ROLE\"}");
            throw new ApiException(HttpStatus.FORBIDDEN, "ADMIN_ACCESS_DENIED", "Staff access is required.");
        }
        jdbc.update("update app_user set failed_login_attempts=0,locked_until=null where id=?", id);
        if (!adminMfaRequired) {
            UUID family = UUID.randomUUID(); String refresh = newToken();
            insertRefresh(id, family, refresh);
            audit(id, "ADMIN_LOGIN", "SUCCESS", correlation, "{\"mfa\":\"not_required\"}");
            return new AdminDtos.Session(issue(user, roles, family, false), "Bearer", 300, user(id, roles), "AUTHENTICATED", null, List.of(), refresh);
        }
        boolean enabled = Boolean.TRUE.equals(jdbc.queryForObject("select coalesce((select enabled from staff_mfa where user_id=?),false)", Boolean.class, id));
        String purpose = enabled ? "VERIFICATION" : "ENROLLMENT";
        String rawChallenge = newToken();
        UUID challenge = UUID.randomUUID();
        jdbc.update("insert into admin_auth_challenge(id,user_id,token_hash,purpose,expires_at) values (?,?,?,?,?)",
                challenge, id, tokens.hash(rawChallenge), purpose, Timestamp.from(Instant.now().plus(Duration.ofMinutes(5))));
        insertRefresh(id, challenge, rawChallenge);
        audit(id, "ADMIN_LOGIN", "SUCCESS", correlation, "{\"mfa\":\"pending\"}");
        return new AdminDtos.Session(null, null, 300, user(id, roles), enabled ? "MFA_REQUIRED" : "MFA_ENROLLMENT_REQUIRED",
                preAuth(id, roles, challenge, rawChallenge), List.of(), null);
    }

    public AdminDtos.Enrollment enroll(Jwt jwtToken, String correlation) {
        authorization.requirePreAuth(jwtToken);
        UUID userId = userId(jwtToken);
        if (Boolean.TRUE.equals(jdbc.queryForObject("select exists(select 1 from staff_mfa where user_id=? and enabled)", Boolean.class, userId)))
            throw new ApiException(HttpStatus.CONFLICT, "MFA_ALREADY_ENROLLED", "Staff MFA is already enrolled.");
        String secret = mfa.newSecret();
        String encrypted = mfa.encrypt(secret);
        jdbc.update("insert into staff_mfa(user_id,secret_ciphertext) values (?,?) on conflict (user_id) do update set secret_ciphertext=excluded.secret_ciphertext,enabled=false,updated_at=now()", userId, encrypted);
        List<String> recovery = new ArrayList<>();
        jdbc.update("delete from mfa_recovery_code where user_id=?", userId);
        for (int i = 0; i < 8; i++) { String code = "MG-" + newToken().substring(0, 10).toUpperCase(Locale.ROOT); recovery.add(code); jdbc.update("insert into mfa_recovery_code(id,user_id,code_hash) values (?,?,?)", UUID.randomUUID(), userId, tokens.hash(code)); }
        audit(userId, "MFA_ENROLLMENT", "SUCCESS", correlation, "{\"recovery_code_count\":8}");
        return new AdminDtos.Enrollment("PENDING_VERIFICATION", mfa.otpauth((String) jdbc.queryForObject("select email from app_user where id=?", String.class, userId), secret), secret, recovery);
    }

    public AdminDtos.Session verify(Jwt jwtToken, AdminDtos.MfaVerify input, String correlation) {
        authorization.requirePreAuth(jwtToken);
        UUID userId = userId(jwtToken); UUID challengeId = UUID.fromString(jwtToken.getClaimAsString("cid"));
        Map<String, Object> challenge = jdbc.queryForMap("select * from admin_auth_challenge where id=? and user_id=? for update", challengeId, userId);
        if (((Timestamp) challenge.get("expires_at")).toInstant().isBefore(Instant.now()) || challenge.get("consumed_at") != null)
            throw unauthorized("MFA_CHALLENGE_EXPIRED", "The MFA challenge has expired.");
        Map<String, Object> mfaRow = jdbc.queryForMap("select * from staff_mfa where user_id=? for update", userId);
        Timestamp locked = (Timestamp) mfaRow.get("locked_until");
        if (locked != null && locked.toInstant().isAfter(Instant.now())) throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "MFA_RATE_LIMITED", "MFA is temporarily locked.");
        boolean accepted = false; long step = mfa.step();
        if (input.recoveryCode() != null && !input.recoveryCode().isBlank()) {
            int used = jdbc.update("update mfa_recovery_code set used_at=now() where user_id=? and code_hash=? and used_at is null", userId, tokens.hash(input.recoveryCode().strip()));
            accepted = used == 1;
        } else accepted = mfa.verify(mfa.decrypt((String) mfaRow.get("secret_ciphertext")), input.code(), step, ((Number) mfaRow.get("last_verified_step")).longValue());
        if (!accepted) return failedMfa(userId, challengeId, correlation);
        jdbc.update("update admin_auth_challenge set consumed_at=now() where id=?", challengeId);
        jdbc.update("update refresh_token set revoked_at=coalesce(revoked_at,now()) where family_id=?", challengeId);
        jdbc.update("update staff_mfa set enabled=true,enrolled_at=coalesce(enrolled_at,now()),failed_attempts=0,locked_until=null,last_verified_step=?,updated_at=now() where user_id=?", step, userId);
        Map<String, Object> user = userById(userId); List<String> roles = roles(userId); UUID family = UUID.randomUUID(); String refresh = newToken();
        jdbc.update("insert into staff_mfa_session(family_id,user_id) values (?,?)", family, userId);
        insertRefresh(userId, family, refresh);
        audit(userId, "MFA_VERIFICATION", "SUCCESS", correlation, "{}");
        return new AdminDtos.Session(issue(user, roles, family, true), "Bearer", 300, user(userId, roles), "AUTHENTICATED", null, List.of(), refresh);
    }

    private AdminDtos.Session failedMfa(UUID userId, UUID challengeId, String correlation) {
        int attempts = jdbc.queryForObject("update admin_auth_challenge set attempts=attempts+1 where id=? returning attempts", Integer.class, challengeId);
        if (attempts >= 5) jdbc.update("update staff_mfa set failed_attempts=failed_attempts+1,locked_until=now()+interval '5 minutes' where user_id=?", userId);
        audit(userId, "MFA_VERIFICATION", "FAILURE", correlation, "{}");
        if (attempts >= 5) throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "MFA_RATE_LIMITED", "Too many MFA attempts.");
        throw unauthorized("INVALID_MFA_CODE", "The MFA code is invalid.");
    }

    @Transactional(readOnly = true)
    public AdminDtos.Session session(Jwt jwtToken) {
        authorization.requireFull(jwtToken);
        UUID id = userId(jwtToken); List<String> roles = roles(id);
        return new AdminDtos.Session(null, null, 300, user(id, roles), "AUTHENTICATED", null, List.of(), null);
    }

    @Transactional(readOnly = true)
    public AdminDtos.Permissions permissions(Jwt jwtToken) {
        authorization.requireFull(jwtToken);
        Set<String> roles = authorization.roles(jwtToken); List<String> permissions = new ArrayList<>();
        if (roles.contains("ADMIN")) permissions.addAll(List.of("admin:staff:manage", "admin:audit:read", "admin:inventory:approve", "admin:catalog:read", "admin:catalog:write", "admin:catalog:delete", "admin:pricing:read", "admin:pricing:write", "admin:dashboard:read"));
        if (roles.contains("OPERATIONS")) permissions.addAll(List.of("admin:catalog:read", "admin:catalog:write", "admin:pricing:write", "admin:dashboard:read"));
        if (roles.contains("WAREHOUSE")) permissions.addAll(List.of("admin:inventory:write", "admin:orders:fulfillment", "admin:dashboard:inventory"));
        if (roles.contains("CUSTOMER_SERVICE")) permissions.addAll(List.of("admin:orders:read", "admin:customers:read", "admin:pricing:read", "admin:dashboard:orders"));
        return new AdminDtos.Permissions(roles.stream().sorted().toList(), permissions.stream().distinct().sorted().toList());
    }

    public AdminDtos.Session refresh(String raw, String correlation) {
        if (raw == null || raw.length() > 200) throw unauthorized("SESSION_EXPIRED", "Please sign in again.");
        Map<String, Object> token = jdbc.queryForList("select * from refresh_token where token_hash=?", tokens.hash(raw)).stream().findFirst().orElse(null);
        if (token == null || token.get("revoked_at") != null || ((Timestamp) token.get("expires_at")).toInstant().isBefore(Instant.now())) throw unauthorized("SESSION_EXPIRED", "Please sign in again.");
        UUID userId = (UUID) token.get("user_id"); Map<String, Object> user = userById(userId); List<String> roles = roles(userId);
        if (user == null || !"ACTIVE".equals(user.get("status")) || roles.stream().noneMatch(AdminAuthorization.STAFF_ROLES::contains)) throw unauthorized("SESSION_EXPIRED", "Please sign in again.");
        if (Boolean.TRUE.equals(jdbc.queryForObject("select exists(select 1 from admin_auth_challenge where id=? and user_id=?)", Boolean.class, token.get("family_id"), userId)))
            throw unauthorized("MFA_REQUIRED", "Complete staff MFA before refreshing the admin session.");
        if (adminMfaRequired && !Boolean.TRUE.equals(jdbc.queryForObject("select exists(select 1 from staff_mfa_session where family_id=? and user_id=?)", Boolean.class, token.get("family_id"), userId)))
            throw unauthorized("MFA_REQUIRED", "Complete staff MFA before refreshing the admin session.");
        jdbc.update("update refresh_token set revoked_at=now(),rotated_at=now() where id=?", token.get("id"));
        UUID family = (UUID) token.get("family_id"); String next = newToken(); insertRefresh(userId, family, next);
        audit(userId, "ADMIN_REFRESH", "SUCCESS", correlation, "{}");
        boolean mfaVerified = Boolean.TRUE.equals(jdbc.queryForObject("select exists(select 1 from staff_mfa_session where family_id=? and user_id=?)", Boolean.class, family, userId));
        return new AdminDtos.Session(issue(user, roles, family, mfaVerified), "Bearer", 300, user(userId, roles), "AUTHENTICATED", null, List.of(), next);
    }

    public void logout(String raw, String correlation) { if (raw != null && raw.length() <= 200) { var row = jdbc.queryForList("select user_id,family_id from refresh_token where token_hash=?", tokens.hash(raw)).stream().findFirst().orElse(null); if (row != null) { jdbc.update("update refresh_token set revoked_at=coalesce(revoked_at,now()) where family_id=?", row.get("family_id")); audit((UUID) row.get("user_id"), "ADMIN_LOGOUT", "SUCCESS", correlation, "{}"); } } }

    @Transactional(readOnly = true)
    public List<AdminDtos.AuditEvent> auditEvents(Jwt jwtToken, int limit) {
        authorization.requireFull(jwtToken, "ADMIN");
        return jdbc.query("select id,user_id,event_type,outcome,correlation_id,created_at,details from security_audit_event order by created_at desc limit ?", (rs, n) -> new AdminDtos.AuditEvent(rs.getObject("id", UUID.class), rs.getObject("user_id", UUID.class), rs.getString("event_type"), rs.getString("outcome"), rs.getString("correlation_id"), rs.getTimestamp("created_at").toInstant().toString(), rs.getObject("details")), Math.min(Math.max(limit, 1), 100));
    }

    public AdminDtos.Staff bootstrap(AdminDtos.Bootstrap input, String configuredToken, String suppliedToken, String correlation) {
        if (configuredToken == null || configuredToken.isBlank() || !java.security.MessageDigest.isEqual(configuredToken.getBytes(java.nio.charset.StandardCharsets.UTF_8), Optional.ofNullable(suppliedToken).orElse("").getBytes(java.nio.charset.StandardCharsets.UTF_8))) throw new ApiException(HttpStatus.FORBIDDEN, "BOOTSTRAP_DENIED", "Staff bootstrap is not enabled.");
        if (jdbc.queryForObject("select count(*) from user_role where role_code in ('ADMIN','OPERATIONS','WAREHOUSE','CUSTOMER_SERVICE')", Integer.class) > 0) throw new ApiException(HttpStatus.CONFLICT, "BOOTSTRAP_ALREADY_DONE", "Staff bootstrap has already been completed.");
        if (!AdminAuthorization.STAFF_ROLES.contains(input.role())) throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_ROLE", "The requested staff role is not valid.");
        tokens.validatePassword(input.password()); UUID id = UUID.randomUUID();
        try { jdbc.update("insert into app_user(id,email,password_hash,full_name,email_verified) values (?,?,?,?,true)", id, input.email().strip(), encoder.encode(input.password()), input.fullName().strip()); jdbc.update("insert into user_role(user_id,role_code) values (?,?)", id, input.role()); }
        catch (DuplicateKeyException failure) { throw new ApiException(HttpStatus.CONFLICT, "EMAIL_IN_USE", "This email is already in use."); }
        audit(id, "STAFF_BOOTSTRAP", "SUCCESS", correlation, "{\"role\":\"" + input.role() + "\"}");
        return staff(id);
    }

    /** Local/demo-only caller used by the interactive provisioning CLI; never exposed as HTTP. */
    public List<AdminDtos.Staff> provisionQaStaff(List<QaStaff> inputs, String correlation) {
        if (inputs == null || inputs.size() != 2) throw new IllegalArgumentException("Exactly two QA staff accounts are required.");
        Set<String> allowed = Set.of("owner@mocgia.local", "operations@mocgia.local");
        Set<String> emails = new HashSet<>();
        for (QaStaff input : inputs) {
            String email = input.email().strip().toLowerCase(Locale.ROOT);
            if (!allowed.contains(email) || !emails.add(email)) throw new IllegalArgumentException("Only the approved QA staff emails may be provisioned.");
            if (!Set.of("ADMIN", "OPERATIONS").contains(input.role())) throw new IllegalArgumentException("Only ADMIN and OPERATIONS may be provisioned.");
            tokens.validatePassword(input.password());
            if (!jdbc.queryForList("select id from app_user where email_normalized=?", email).isEmpty())
                throw new IllegalStateException("Refusing to modify an existing account: " + email);
        }
        List<AdminDtos.Staff> created = new ArrayList<>();
        for (QaStaff input : inputs) {
            UUID id = UUID.randomUUID();
            jdbc.update("insert into app_user(id,email,password_hash,full_name,email_verified) values (?,?,?,?,true)",
                    id, input.email().strip(), encoder.encode(input.password()), input.fullName().strip());
            jdbc.update("insert into user_role(user_id,role_code) values (?,?)", id, input.role());
            audit(id, "STAFF_PROVISIONED", "SUCCESS", correlation, "{\"role\":\"" + input.role() + "\",\"mfa\":\"not_enrolled\"}");
            created.add(staff(id));
        }
        return created;
    }

    public record QaStaff(String email, String fullName, String role, String password) {}

    /** Interactive staging-only CLI path; never exposed as an HTTP endpoint. */
    public AdminDtos.Staff provisionStagingWarehouse(String password, String allowedDatabase, String correlation) {
        if (!environment.acceptsProfiles(org.springframework.core.env.Profiles.of("staging"))
                || !environment.acceptsProfiles(org.springframework.core.env.Profiles.of("prod"))
                || environment.acceptsProfiles(org.springframework.core.env.Profiles.of("local", "demo", "qa"))) {
            throw new IllegalStateException("Warehouse provisioning is restricted to the staging CLI profile.");
        }
        String currentDatabase = jdbc.queryForObject("select current_database()", String.class);
        if (allowedDatabase == null || !allowedDatabase.matches("[a-z][a-z0-9_]{2,62}")
                || !allowedDatabase.equals(currentDatabase)) {
            throw new IllegalStateException("Warehouse provisioning is restricted to the configured staging database.");
        }
        if (jdbc.queryForObject("select count(*) from app_user u join user_role r on r.user_id=u.id where r.role_code='ADMIN' and u.status='ACTIVE'", Integer.class) < 1) {
            throw new IllegalStateException("An active ADMIN account must exist before staging staff provisioning.");
        }
        String email = "warehouse.qa@mocgia.local";
        if (!jdbc.queryForList("select id from app_user where email_normalized=?", email).isEmpty()) {
            throw new IllegalStateException("Refusing to alter an existing account: " + email);
        }
        tokens.validatePassword(password);
        UUID id = UUID.randomUUID();
        jdbc.update("insert into app_user(id,email,password_hash,full_name,email_verified) values (?,?,?,?,true)",
                id, email, encoder.encode(password), "Staging Warehouse QA");
        jdbc.update("insert into user_role(user_id,role_code) values (?, 'WAREHOUSE')", id);
        audit(id, "STAFF_PROVISIONED", "SUCCESS", correlation, "{\"role\":\"WAREHOUSE\",\"source\":\"STAGING_CLI\"}");
        return staff(id);
    }

    @Transactional(readOnly = true)
    public List<AdminDtos.Staff> staff(Jwt jwtToken) { authorization.requireFull(jwtToken, "ADMIN"); return jdbc.query("select u.id,u.email,u.full_name,u.status,exists(select 1 from staff_mfa m where m.user_id=u.id and m.enabled) mfa_enabled from app_user u join user_role r on r.user_id=u.id where r.role_code in ('ADMIN','OPERATIONS','WAREHOUSE','CUSTOMER_SERVICE') order by u.email", (rs,n) -> staff(rs.getObject("id",UUID.class))); }

    private AdminDtos.Staff staff(UUID id) { Map<String,Object> u=userById(id); return new AdminDtos.Staff(id,(String)u.get("email"),(String)u.get("full_name"),(String)u.get("status"),roles(id),Boolean.TRUE.equals(jdbc.queryForObject("select coalesce((select enabled from staff_mfa where user_id=?),false)",Boolean.class,id))); }
    private AdminDtos.Staff staff(java.sql.ResultSet rs) throws java.sql.SQLException { UUID id=rs.getObject("id",UUID.class); return new AdminDtos.Staff(id,rs.getString("email"),rs.getString("full_name"),rs.getString("status"),roles(id),rs.getBoolean("mfa_enabled")); }
    private Map<String,Object> userByEmail(String email) { return jdbc.queryForList("select * from app_user where email_normalized=? for update", email.strip().toLowerCase(Locale.ROOT)).stream().findFirst().orElse(null); }
    private Map<String,Object> userById(UUID id) { return jdbc.queryForList("select * from app_user where id=?", id).stream().findFirst().orElse(null); }
    private List<String> roles(UUID id) { return jdbc.queryForList("select role_code from user_role where user_id=? order by role_code", String.class, id); }
    private AuthDtos.User user(UUID id, List<String> roles) { Map<String,Object> row=userById(id); return new AuthDtos.User(id,(String)row.get("email"),Boolean.TRUE.equals(row.get("email_verified")),(String)row.get("full_name"),(String)row.get("phone"),(java.time.LocalDate)row.get("birth_date"),roles); }
    private UUID userId(Jwt jwtToken) { try { return UUID.fromString(jwtToken.getSubject()); } catch (Exception failure) { throw unauthorized("UNAUTHENTICATED", "Please sign in again."); } }
    private String preAuth(UUID id,List<String> roles,UUID challenge,String raw) { return encode(id,roles,challenge, false, true); }
    private String issue(Map<String,Object> user,List<String> roles,UUID family,boolean mfaComplete) { return encode((UUID)user.get("id"),roles,family,mfaComplete,false); }
    private String encode(UUID id,List<String> roles,UUID idClaim,boolean mfaComplete,boolean preAuth) { Instant now=Instant.now(); var claims=JwtClaimsSet.builder().issuer("mocgia-commerce").subject(id.toString()).issuedAt(now).id(UUID.randomUUID().toString()).expiresAt(now.plusSeconds(300)).claim("sid", idClaim.toString()).claim("uv", ((Number)userById(id).get("session_version")).longValue()).claim("roles",roles).claim("admin_mfa",mfaComplete).claim("admin_pre_auth",preAuth); if(preAuth) claims.claim("cid",idClaim.toString()); return jwt.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(),claims.build())).getTokenValue(); }
    private void insertRefresh(UUID id,UUID family,String raw) { jdbc.update("insert into refresh_token(id,user_id,family_id,token_hash,expires_at) values (?,?,?,?,?)",UUID.randomUUID(),id,family,tokens.hash(raw),Timestamp.from(Instant.now().plus(Duration.ofDays(14)))); }
    private String newToken() { return tokens.create(); }
    private ApiException unauthorized(String code,String message) { return new ApiException(HttpStatus.UNAUTHORIZED,code,message); }
    private void audit(UUID actor,String event,String outcome,String correlation,String details) { jdbc.update("insert into security_audit_event(id,user_id,event_type,outcome,correlation_id,details) values (?,?,?,?,?,cast(? as jsonb))",UUID.randomUUID(),actor,event,outcome,correlation,details); }
}
