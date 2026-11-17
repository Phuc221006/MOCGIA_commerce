package com.mocgia.commerce.identity;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.mocgia.commerce.shared.api.ApiException;
import org.junit.jupiter.api.Test;

class AuthTokensTest {
    private final AuthTokens tokens = new AuthTokens();

    @Test
    void createsUrlSafeHighEntropyTokensWithoutPadding() {
        String first = tokens.create();
        String second = tokens.create();
        assertThat(first).matches("[A-Za-z0-9_-]{43}").isNotEqualTo(second);
    }

    @Test
    void hashesTokensToStableLowercaseSha256Hex() {
        String hash = tokens.hash("example-token");
        assertThat(hash).matches("[0-9a-f]{64}").hasSize(64).isEqualTo(tokens.hash("example-token"));
        assertThat(tokens.hash("other-token")).isNotEqualTo(hash);
    }

    @Test
    void acceptsPasswordsFromTwelveThroughSeventyTwoUtf8Bytes() {
        tokens.validatePassword("a".repeat(12));
        tokens.validatePassword("a".repeat(72));
        tokens.validatePassword("mật-khẩu-rất-dài");
    }

    @Test
    void rejectsShortAndOversizedPasswordsWithFieldError() {
        assertThatThrownBy(() -> tokens.validatePassword("a".repeat(11)))
                .isInstanceOfSatisfying(ApiException.class, error -> {
                    assertThat(error.code()).isEqualTo("INVALID_PASSWORD");
                    assertThat(error.fieldErrors()).singleElement()
                            .satisfies(fieldError -> assertThat(fieldError.field()).isEqualTo("password"));
                });
        assertThatThrownBy(() -> tokens.validatePassword("a".repeat(73)))
                .isInstanceOf(ApiException.class);
    }
}
