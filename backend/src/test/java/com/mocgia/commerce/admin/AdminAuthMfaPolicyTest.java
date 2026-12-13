package com.mocgia.commerce.admin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.mocgia.commerce.identity.AuthTokens;
import java.lang.reflect.Field;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.env.MockEnvironment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;

class AdminAuthMfaPolicyTest {
    @Test
    void passwordOnlyStaffLoginIsDefaultInEveryEnvironment() throws Exception {
        assertThat(required(false, "prod")).isFalse();
        assertThat(required(false, "local")).isFalse();
        assertThat(required(false, "demo")).isFalse();
        assertThat(required(false)).isFalse();
        assertThat(required(false, "unknown")).isFalse();
        assertThat(required(false, "local", "prod")).isFalse();
        assertThat(required(true, "prod")).isTrue();
    }

    private boolean required(boolean configured, String... profiles) throws Exception {
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(encoder.encode(anyString())).thenReturn("$2a$10$test");
        MockEnvironment environment = new MockEnvironment();
        environment.setActiveProfiles(profiles);
        AdminAuthService service = new AdminAuthService(mock(JdbcTemplate.class), mock(AuthTokens.class), encoder,
                mock(JwtEncoder.class), mock(MfaCrypto.class), mock(AdminAuthorization.class),
                environment, configured);
        Field field = AdminAuthService.class.getDeclaredField("adminMfaRequired");
        field.setAccessible(true);
        return field.getBoolean(service);
    }
}
