package com.mocgia.commerce.identity;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HexFormat;
import org.springframework.stereotype.Component;

@Component
public class AuthTokens {
    private final SecureRandom random = new SecureRandom();
    public String create() {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
    public String hash(String token) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8))); }
        catch (java.security.NoSuchAlgorithmException impossible) { throw new IllegalStateException(impossible); }
    }
    public void validatePassword(String password) {
        int bytes = password == null ? 0 : password.getBytes(StandardCharsets.UTF_8).length;
        if (bytes < 12 || bytes > 72) throw new com.mocgia.commerce.shared.api.ApiException(
                org.springframework.http.HttpStatus.BAD_REQUEST, "INVALID_PASSWORD", "Password must contain 12 to 72 UTF-8 bytes.",
                java.util.List.of(new com.mocgia.commerce.shared.api.ApiError.FieldError("password", "INVALID_LENGTH")));
    }
}
