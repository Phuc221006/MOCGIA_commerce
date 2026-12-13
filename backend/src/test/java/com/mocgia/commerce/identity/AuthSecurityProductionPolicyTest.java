package com.mocgia.commerce.identity;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.assertThatCode;

import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;

class AuthSecurityProductionPolicyTest {
    @Test
    void productionAndUnknownProfilesRequireAnExplicitJwtSecret() {
        AuthSecurity security = new AuthSecurity();
        assertThatThrownBy(() -> security.jwtKey(environment("prod"), ""))
                .isInstanceOf(IllegalStateException.class);
        assertThatThrownBy(() -> security.jwtKey(environment("staging"), ""))
                .isInstanceOf(IllegalStateException.class);
        assertThatThrownBy(() -> security.jwtKey(environment("local", "prod"), ""))
                .isInstanceOf(IllegalStateException.class);
        assertThatCode(() -> security.jwtKey(environment("local"), "")).doesNotThrowAnyException();
    }

    private MockEnvironment environment(String... profiles) {
        MockEnvironment environment = new MockEnvironment();
        environment.setActiveProfiles(profiles);
        return environment;
    }
}
