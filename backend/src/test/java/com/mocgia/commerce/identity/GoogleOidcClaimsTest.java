package com.mocgia.commerce.identity;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Instant;
import java.util.List;
import java.util.function.Consumer;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;

class GoogleOidcClaimsTest {
    private final GoogleOidcClient client = new GoogleOidcClient("web-client", "secret", "https://shop.example.com/api/v1/auth/google/callback");

    @Test
    void acceptsOnlyVerifiedIdentityForConfiguredAudienceAndNonce() {
        assertThat(client.verifiedIdentity(token(claims -> {}), "expected").subject()).isEqualTo("stable-google-subject");
        assertThatThrownBy(() -> client.verifiedIdentity(token(claims -> claims.claim("email_verified", false)), "expected"))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> client.verifiedIdentity(token(claims -> {}), "wrong"))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> client.verifiedIdentity(token(claims -> claims.audience(List.of("different-client"))), "expected"))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> client.verifiedIdentity(token(claims -> claims.issuer("https://untrusted.example.com")), "expected"))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> client.verifiedIdentity(token(claims -> claims.audience(List.of("web-client", "another-client"))), "expected"))
                .isInstanceOf(IllegalArgumentException.class);
    }

    private Jwt token(Consumer<JwtClaimsSet.Builder> change) {
        var claims = JwtClaimsSet.builder().issuer("https://accounts.google.com").subject("stable-google-subject")
                .audience(List.of("web-client")).issuedAt(Instant.now()).expiresAt(Instant.now().plusSeconds(300))
                .claim("nonce", "expected").claim("email", "customer@example.com").claim("email_verified", true);
        change.accept(claims);
        return Jwt.withTokenValue("mocked-token").header("alg", "RS256").claims(values -> values.putAll(claims.build().getClaims())).build();
    }
}
