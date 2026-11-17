package com.mocgia.commerce.identity;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import java.time.LocalDate;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

class AuthDtosValidationTest {
    private static jakarta.validation.ValidatorFactory factory;
    private static Validator validator;

    @BeforeAll
    static void setUp() {
        factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @AfterAll
    static void tearDown() {
        factory.close();
    }

    @Test
    void acceptsAValidRegistration() {
        assertThat(validator.validate(new AuthDtos.Register("Nguyễn An", "an@example.com", "a".repeat(12)))).isEmpty();
    }

    @Test
    void rejectsMalformedEmailAndBlankName() {
        var errors = validator.validate(new AuthDtos.Register("  ", "not-an-email", "a".repeat(12)));
        assertThat(errors).extracting(error -> error.getPropertyPath().toString()).contains("fullName", "email");
    }

    @Test
    void rejectsUnsafeAddressInput() {
        var input = new AuthDtos.AddressInput("Nhà", "", "abc", "", null, null, "", "", null, false);
        var fields = validator.validate(input).stream().map(error -> error.getPropertyPath().toString()).toList();
        assertThat(fields).contains("recipientName", "phone", "line1", "district", "province");
    }

    @Test
    void acceptsACompleteAddressInput() {
        var input = new AuthDtos.AddressInput("Nhà", "Nguyễn An", "+84 912 345 678", "12 Nguyễn Huệ", null,
                "Bến Nghé", "Quận 1", "TP. Hồ Chí Minh", "700000", true);
        assertThat(validator.validate(input)).isEmpty();
    }

    @Test
    void rejectsFutureBirthDateAndUnsafePhone() {
        var errors = validator.validate(new AuthDtos.ProfileUpdate("Nguyễn An", "call-me", LocalDate.now().plusDays(1)));
        assertThat(errors).extracting(error -> error.getPropertyPath().toString()).contains("birthDate", "phone");
    }

    @Test
    void acceptsOptionalProfileFieldsAsNull() {
        assertThat(validator.validate(new AuthDtos.ProfileUpdate("Nguyễn An", null, null))).isEmpty();
    }
}
