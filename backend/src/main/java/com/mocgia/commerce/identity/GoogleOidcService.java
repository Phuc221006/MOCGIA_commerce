package com.mocgia.commerce.identity;

import com.mocgia.commerce.shared.api.ApiException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.UriComponentsBuilder;

@Service
public class GoogleOidcService {
    private final AuthStore store;
    private final AuthTokens tokens;
    private final GoogleOidcClient client;
    private final AuthService auth;

    public GoogleOidcService(AuthStore store, AuthTokens tokens, GoogleOidcClient client, AuthService auth) {
        this.store = store; this.tokens = tokens; this.client = client; this.auth = auth;
    }

    @Transactional
    public Start start() {
        if (!client.configured()) throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "GOOGLE_LOGIN_UNAVAILABLE", "Google sign-in is not configured.");
        store.jdbc().update("delete from google_oidc_flow where expires_at<now()");
        String state = tokens.create(); String nonce = tokens.create(); String verifier = tokens.create();
        String challenge = java.util.Base64.getUrlEncoder().withoutPadding().encodeToString(sha256(verifier));
        store.jdbc().update("insert into google_oidc_flow(state_hash,nonce,code_verifier,expires_at) values (?,?,?,?)",
                tokens.hash(state), nonce, verifier, Timestamp.from(Instant.now().plus(Duration.ofMinutes(5))));
        String url = UriComponentsBuilder.fromUriString("https://accounts.google.com/o/oauth2/v2/auth")
                .queryParam("client_id", client.clientId()).queryParam("redirect_uri", client.redirectUri())
                .queryParam("response_type", "code").queryParam("scope", "openid email profile")
                .queryParam("state", state).queryParam("nonce", nonce)
                .queryParam("code_challenge", challenge).queryParam("code_challenge_method", "S256")
                .build().encode().toUriString();
        return new Start(state, url);
    }

    @Transactional(noRollbackFor = ApiException.class)
    public AuthService.Issued complete(String state, String cookieState, String code, String correlation) {
        if (state == null || cookieState == null || code == null || state.length() > 200 || code.length() > 2048
                || !MessageDigest.isEqual(state.getBytes(StandardCharsets.UTF_8), cookieState.getBytes(StandardCharsets.UTF_8)))
            throw invalidState();
        var flow = store.jdbc().queryForList("delete from google_oidc_flow where state_hash=? and expires_at>now() returning nonce,code_verifier", tokens.hash(state));
        if (flow.size() != 1) throw invalidState();
        GoogleOidcClient.Identity identity = client.exchange(code, (String) flow.getFirst().get("code_verifier"), (String) flow.getFirst().get("nonce"));
        if (identity.email().length() > 254 || identity.subject().length() > 255)
            throw new ApiException(HttpStatus.UNAUTHORIZED, "GOOGLE_IDENTITY_INVALID", "Google sign-in could not be verified.");
        return auth.loginGoogle(identity.subject(), identity.email().strip().toLowerCase(Locale.ROOT), identity.name(), correlation);
    }

    private static byte[] sha256(String value) {
        try { return MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.US_ASCII)); }
        catch (java.security.NoSuchAlgorithmException impossible) { throw new IllegalStateException(impossible); }
    }
    private ApiException invalidState() { return new ApiException(HttpStatus.UNAUTHORIZED, "GOOGLE_STATE_INVALID", "Google sign-in expired or was not started here."); }
    public record Start(String state, String authorizationUrl) {}
}
