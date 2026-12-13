package com.mocgia.commerce.identity;

import com.mocgia.commerce.shared.api.ApiException;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;

@Component
public class GoogleOidcClient {
    private final String clientId;
    private final String clientSecret;
    private final String redirectUri;
    private final RestClient http = RestClient.create();
    private final JwtDecoder decoder = NimbusJwtDecoder.withJwkSetUri("https://www.googleapis.com/oauth2/v3/certs").build();

    public GoogleOidcClient(@Value("${google.oauth.client-id:}") String clientId,
            @Value("${google.oauth.client-secret:}") String clientSecret,
            @Value("${google.oauth.redirect-uri:}") String redirectUri) {
        this.clientId = clientId; this.clientSecret = clientSecret; this.redirectUri = redirectUri;
    }

    public boolean configured() { return !clientId.isBlank() && !clientSecret.isBlank() && !redirectUri.isBlank(); }
    public String clientId() { return clientId; }
    public String redirectUri() { return redirectUri; }

    public Identity exchange(String code, String verifier, String nonce) {
        if (!configured()) throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "GOOGLE_LOGIN_UNAVAILABLE", "Google sign-in is not configured.");
        try {
            var form = new LinkedMultiValueMap<String, String>();
            form.add("code", code); form.add("client_id", clientId); form.add("client_secret", clientSecret);
            form.add("redirect_uri", redirectUri); form.add("grant_type", "authorization_code");
            form.add("code_verifier", verifier);
            @SuppressWarnings("unchecked") Map<String, Object> response = http.post()
                    .uri("https://oauth2.googleapis.com/token").contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(form).retrieve().body(Map.class);
            if (response == null || !(response.get("id_token") instanceof String raw)) throw new IllegalArgumentException("Missing ID token");
            return verifiedIdentity(decoder.decode(raw), nonce);
        } catch (Exception failure) {
            // Never report provider tokens, codes, secrets or raw exception messages.
            throw new ApiException(HttpStatus.UNAUTHORIZED, "GOOGLE_IDENTITY_INVALID", "Google sign-in could not be verified.");
        }
    }

    Identity verifiedIdentity(Jwt jwt, String nonce) {
        String issuer = jwt.getIssuer() == null ? "" : jwt.getIssuer().toString();
        if (!("https://accounts.google.com".equals(issuer) || "accounts.google.com".equals(issuer))
                || !jwt.getAudience().contains(clientId)
                || (jwt.getAudience().size() > 1 && !clientId.equals(jwt.getClaimAsString("azp")))
                || !nonce.equals(jwt.getClaimAsString("nonce"))
                || !Boolean.TRUE.equals(jwt.getClaim("email_verified"))) throw new IllegalArgumentException("Invalid Google identity claims");
        String subject = jwt.getSubject(); String email = jwt.getClaimAsString("email");
        if (subject == null || subject.isBlank() || email == null || email.isBlank()) throw new IllegalArgumentException("Missing identity claims");
        String name = jwt.getClaimAsString("name");
        return new Identity(subject, email, name == null || name.isBlank() ? email : name);
    }

    public record Identity(String subject, String email, String name) {}
}
