package com.mocgia.commerce.identity;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doReturn;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.spy;
import static org.mockito.Mockito.verify;

import com.mocgia.commerce.shared.api.ApiException;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;

class AuthServiceTest {
    private static final String PASSWORD = "correct-horse-battery";
    private final SecretKey key = new SecretKeySpec("0123456789abcdef0123456789abcdef".getBytes(), "HmacSHA256");
    private final PasswordEncoder encoder = new BCryptPasswordEncoder(4);
    private JdbcTemplate jdbc;
    private AuthStore store;
    private AuthService service;

    @BeforeEach
    void setUp() {
        jdbc = mock(JdbcTemplate.class);
        store = spy(new AuthStore(jdbc));
        doNothing().when(store).audit(any(), anyString(), anyString(), anyString());
        service = new AuthService(store, new AuthTokens(), encoder,
                new NimbusJwtEncoder(new ImmutableSecret<>(key)), mock(EmailService.class), new MockEnvironment());
    }

    @Test
    void rejectsRegistrationWhenNormalizedEmailAlreadyExists() {
        UUID existing = UUID.randomUUID();
        doReturn(account(existing, "used@example.com", true)).when(store).byEmail("Used@Example.com", false);

        assertThatThrownBy(() -> service.register(new AuthDtos.Register("Nguyễn An", "Used@Example.com", PASSWORD), "corr"))
                .isInstanceOfSatisfying(ApiException.class, error -> {
                    assertThat(error.code()).isEqualTo("EMAIL_IN_USE");
                    assertThat(error.status().value()).isEqualTo(409);
                });
        verify(jdbc, never()).update(anyString(), any(Object[].class));
    }

    @Test
    void defaultProfileDoesNotExposeDevelopmentResetTokens() {
        AuthService defaultService = newService(new MockEnvironment());
        UUID id = UUID.randomUUID();
        doReturn(account(id, "an@example.com", true)).when(store).byEmail("an@example.com", true);

        assertThat(defaultService.forgot("an@example.com", "corr").devResetToken()).isNull();
    }

    @Test
    void productionProfileDoesNotExposeDevelopmentResetTokens() {
        MockEnvironment environment = new MockEnvironment();
        environment.setActiveProfiles("prod");
        AuthService productionService = newService(environment);
        UUID id = UUID.randomUUID();
        doReturn(account(id, "an@example.com", true)).when(store).byEmail("an@example.com", true);

        assertThat(productionService.forgot("an@example.com", "corr").devResetToken()).isNull();
    }

    @Test
    void localProfileExposesDevelopmentResetTokensOnlyWhenExplicitlyEnabled() {
        MockEnvironment environment = new MockEnvironment().withProperty("auth.dev-token-exposure", "true");
        environment.setActiveProfiles("local");
        AuthService localService = newService(environment);
        UUID id = UUID.randomUUID();
        doReturn(account(id, "an@example.com", true)).when(store).byEmail("an@example.com", true);

        assertThat(localService.forgot("an@example.com", "corr").devResetToken()).isNotBlank();
    }

    @Test
    void issuesShortLivedAccessTokenAndRefreshTokenWithoutLeakingPasswordHash() {
        UUID id = UUID.randomUUID();
        AuthStore.Account account = account(id, "an@example.com", true);
        doReturn(account).when(store).byEmail("an@example.com", true);
        doReturn(new AuthDtos.User(id, "an@example.com", true, "Nguyễn An", null, null, List.of("CUSTOMER")))
                .when(store).user(account);

        AuthService.Issued issued = service.login(new AuthDtos.Login("an@example.com", PASSWORD), "corr");

        assertThat(issued.refreshToken()).isNotBlank();
        assertThat(issued.session().expiresIn()).isEqualTo(300);
        assertThat(issued.session().user().email()).isEqualTo("an@example.com");
        JwtDecoder decoder = NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build();
        var jwt = decoder.decode(issued.session().accessToken());
        assertThat(jwt.getSubject()).isEqualTo(id.toString());
        assertThat(jwt.<String>getClaim("sid")).isNotBlank();
        assertThat(jwt.<Number>getClaim("uv").longValue()).isZero();
        assertThat(jwt.<List<String>>getClaim("roles")).containsExactly("CUSTOMER");
        verify(store).audit(id, "LOGIN", "SUCCESS", "corr");
    }

    @Test
    void hidesWhetherAnEmailExistsAndAuditsFailedLogin() {
        doReturn(null).when(store).byEmail("missing@example.com", true);

        assertThatThrownBy(() -> service.login(new AuthDtos.Login("missing@example.com", PASSWORD), "corr"))
                .isInstanceOfSatisfying(ApiException.class, error -> {
                    assertThat(error.code()).isEqualTo("INVALID_CREDENTIALS");
                    assertThat(error.getMessage()).isEqualTo("Email or password is incorrect.");
                });
        verify(store).audit(null, "LOGIN", "FAILURE", "corr");
    }

    @Test
    void incrementsLockoutStateAfterAWrongPassword() {
        UUID id = UUID.randomUUID();
        AuthStore.Account account = account(id, "an@example.com", true);
        doReturn(account).when(store).byEmail("an@example.com", true);

        assertThatThrownBy(() -> service.login(new AuthDtos.Login("an@example.com", "wrong-password"), "corr"))
                .isInstanceOf(ApiException.class);
        verify(jdbc).update(anyString(), eq(1), isNull(), eq(id));
        verify(store).audit(id, "LOGIN", "FAILURE", "corr");
    }

    @Test
    void blocksUnverifiedAccountsAfterACorrectPassword() {
        UUID id = UUID.randomUUID();
        AuthStore.Account account = new AuthStore.Account(id, "an@example.com", encoder.encode(PASSWORD), false, "ACTIVE", 0,
                "Nguyễn An", null, null, 0, null);
        doReturn(account).when(store).byEmail("an@example.com", true);

        assertThatThrownBy(() -> service.login(new AuthDtos.Login("an@example.com", PASSWORD), "corr"))
                .isInstanceOfSatisfying(ApiException.class, error -> assertThat(error.code()).isEqualTo("EMAIL_NOT_VERIFIED"));
        verify(store).audit(id, "LOGIN", "DENIED", "corr");
    }

    @Test
    void rejectsRefreshTokenForALockedOrDisabledAccount() {
        UUID id = UUID.randomUUID();
        UUID family = UUID.randomUUID();
        UUID tokenId = UUID.randomUUID();
        doReturn(List.of(java.util.Map.of("user_id", id))).when(jdbc).queryForList(anyString(), any(Object[].class));
        doReturn(new AuthStore.Account(id, "an@example.com", encoder.encode(PASSWORD), true, "DISABLED", 0,
                "Nguyễn An", null, null, 0, null)).when(store).byId(id, true);
        doReturn(java.util.Map.of("id", tokenId, "family_id", family,
                "revoked_at", java.sql.Timestamp.from(Instant.now().minusSeconds(10)),
                "expires_at", java.sql.Timestamp.from(Instant.now().plusSeconds(60))))
                .when(jdbc).queryForMap(anyString(), any(Object[].class));

        assertThatThrownBy(() -> service.refresh("token-value", "corr"))
                .isInstanceOfSatisfying(ApiException.class, error -> assertThat(error.code()).isEqualTo("SESSION_EXPIRED"));
        verify(jdbc).update("update refresh_token set revoked_at=coalesce(revoked_at,now()) where family_id=?", family);
    }

    private AuthStore.Account account(UUID id, String email, boolean verified) {
        return new AuthStore.Account(id, email, encoder.encode(PASSWORD), verified, "ACTIVE", 0,
                "Nguyễn An", null, null, 0, null);
    }

    private AuthService newService(MockEnvironment environment) {
        return new AuthService(store, new AuthTokens(), encoder,
                new NimbusJwtEncoder(new ImmutableSecret<>(key)), mock(EmailService.class), environment);
    }
}
