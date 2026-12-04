package com.mocgia.commerce.admin;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.mocgia.commerce.identity.AuthDtos;

public final class AdminDtos {
    private AdminDtos() {}

    public record Login(@NotBlank @Email @Size(max = 254) String email, @NotNull String password) {}
    public record MfaVerify(@Size(max = 12) String code, @Size(max = 32) String recoveryCode) {}
    public record Bootstrap(@NotBlank @Size(max = 120) String fullName,
            @NotBlank @Email @Size(max = 254) String email, @NotNull String password,
            @NotBlank @Size(max = 32) String role) {}
    public record Session(String accessToken, String tokenType, long expiresIn, AuthDtos.User user,
            String status, String preAuthToken, List<String> recoveryCodes, @JsonIgnore String refreshToken) {}
    public record Enrollment(String status, String otpauthUri, String secret, List<String> recoveryCodes) {}
    public record Permissions(List<String> roles, List<String> permissions) {}
    public record AuditEvent(UUID id, UUID actorId, String eventType, String outcome,
            String correlationId, String createdAt, Object details) {}
    public record Staff(UUID id, String email, String fullName, String status, List<String> roles,
            boolean mfaEnabled) {}
}
