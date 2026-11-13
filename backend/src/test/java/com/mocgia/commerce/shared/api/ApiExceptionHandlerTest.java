package com.mocgia.commerce.shared.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

class ApiExceptionHandlerTest {
    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        LocalValidatorFactoryBean validator = new LocalValidatorFactoryBean();
        validator.afterPropertiesSet();
        mvc = MockMvcBuilders.standaloneSetup(new TestController()).setControllerAdvice(new ApiExceptionHandler())
                .setValidator(validator).addFilters(new CorrelationIdFilter()).build();
    }

    @Test
    void returnsSafeStructuredErrorWithMatchingCorrelationId() throws Exception {
        var result = mvc.perform(get("/test/invalid")).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.code").value("INVALID_QUERY"))
                .andExpect(jsonPath("$.error.correlation_id").isNotEmpty()).andReturn();
        assertThat(result.getResponse().getContentAsString()).contains(result.getResponse().getHeader("X-Correlation-Id"));
    }

    @Test
    void validatesBodyWithoutReturningRejectedValues() throws Exception {
        mvc.perform(post("/test/body").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"\"}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.error.code").value("INVALID_REQUEST"))
                .andExpect(jsonPath("$.error.field_errors[0].field").value("name"))
                .andExpect(jsonPath("$.error.field_errors[0].code").value("INVALID_VALUE"));
    }

    @Test
    void hidesUnexpectedExceptionDetails() throws Exception {
        var result = mvc.perform(get("/test/failure")).andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.error.code").value("INTERNAL_ERROR")).andReturn();
        assertThat(result.getResponse().getContentAsString()).doesNotContain("private-internal-detail", "stackTrace");
    }

    @RestController
    static class TestController {
        @GetMapping("/test/invalid")
        void invalid() { throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_QUERY", "Tham số không hợp lệ."); }
        @GetMapping("/test/failure")
        void failure() { throw new IllegalStateException("private-internal-detail"); }
        @PostMapping("/test/body")
        void body(@Valid @RequestBody TestBody body) {}
    }

    record TestBody(@NotBlank String name) {}
}
