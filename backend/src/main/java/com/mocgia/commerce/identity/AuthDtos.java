package com.mocgia.commerce.identity;

import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public final class AuthDtos {
    private AuthDtos() {}
    public record Envelope<T>(T data) {}
    public record Register(@NotBlank @Size(max=120) String fullName, @NotBlank @Email @Size(max=254) String email, @NotNull String password) {}
    public record Login(@NotBlank @Email @Size(max=254) String email, @NotNull String password) {}
    public record EmailRequest(@NotBlank @Email @Size(max=254) String email) {}
    public record TokenRequest(@NotBlank @Size(max=200) String token) {}
    public record Reset(@NotBlank @Size(max=200) String token, @NotNull String newPassword) {}
    public record ProfileUpdate(@NotBlank @Size(max=120) String fullName,
            @Pattern(regexp="^$|[+0-9() .-]{8,30}") @Size(max=30) String phone, @Past LocalDate birthDate) {}
    public record User(UUID id, String email, boolean emailVerified, String fullName, String phone, LocalDate birthDate, List<String> roles) {}
    public record Session(String accessToken, String tokenType, long expiresIn, User user) {}
    public record Registered(User user, boolean verificationRequired, String devVerificationToken) {}
    public record ResetRequested(String message, String devResetToken) {}
    public record Message(String message) {}
    public record AddressInput(@Size(max=60) String label, @NotBlank @Size(max=120) String recipientName,
            @NotBlank @Pattern(regexp="[+0-9() .-]{8,30}") String phone, @NotBlank @Size(max=250) String line1,
            @Size(max=250) String line2, @Size(max=120) String ward, @NotBlank @Size(max=120) String district,
            @NotBlank @Size(max=120) String province, @Size(max=20) String postalCode, boolean isDefault) {}
    public record Address(UUID id, String label, String recipientName, String phone, String line1, String line2,
            String ward, String district, String province, String postalCode, boolean isDefault) {}
}
