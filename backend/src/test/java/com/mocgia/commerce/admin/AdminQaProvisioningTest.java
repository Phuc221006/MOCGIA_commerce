package com.mocgia.commerce.admin;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.mocgia.commerce.identity.AuthTokens;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;

class AdminQaProvisioningTest {
    @Test
    void rejectsAnyTargetOutsideTheTwoApprovedQaAccounts() {
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(encoder.encode(org.mockito.ArgumentMatchers.anyString())).thenReturn("$2a$12$" + "a".repeat(53));
        AdminAuthService service = new AdminAuthService(mock(JdbcTemplate.class), new AuthTokens(), encoder,
                mock(JwtEncoder.class), mock(MfaCrypto.class), mock(AdminAuthorization.class), mock(org.springframework.core.env.Environment.class), false);

        assertThatThrownBy(() -> service.provisionQaStaff(List.of(
                new AdminAuthService.QaStaff("owner@mocgia.local", "PO Owner QA", "ADMIN", "valid-password-1"),
                new AdminAuthService.QaStaff("other@mocgia.local", "Other", "ADMIN", "valid-password-2")), "TEST"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("approved QA staff emails");
    }
}
