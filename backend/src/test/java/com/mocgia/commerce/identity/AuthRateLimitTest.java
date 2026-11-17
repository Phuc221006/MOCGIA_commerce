package com.mocgia.commerce.identity;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.mocgia.commerce.shared.api.ApiException;
import org.junit.jupiter.api.Test;

class AuthRateLimitTest {
    @Test
    void allowsTheConfiguredNumberOfAttemptsThenRejects() {
        AuthRateLimit limits = new AuthRateLimit();
        limits.check("LOGIN:127.0.0.1", 3);
        limits.check("LOGIN:127.0.0.1", 3);
        limits.check("LOGIN:127.0.0.1", 3);
        assertThatThrownBy(() -> limits.check("LOGIN:127.0.0.1", 3))
                .isInstanceOfSatisfying(ApiException.class, error -> {
                    assertThat(error.code()).isEqualTo("RATE_LIMITED");
                    assertThat(error.status().value()).isEqualTo(429);
                });
    }

    @Test
    void keepsIndependentWindowsPerEndpointAndClient() {
        AuthRateLimit limits = new AuthRateLimit();
        limits.check("LOGIN:10.0.0.1", 1);
        limits.check("LOGIN:10.0.0.2", 1);
        limits.check("PASSWORD_RESET:10.0.0.1", 1);
        assertThatThrownBy(() -> limits.check("LOGIN:10.0.0.1", 1)).isInstanceOf(ApiException.class);
    }
}
