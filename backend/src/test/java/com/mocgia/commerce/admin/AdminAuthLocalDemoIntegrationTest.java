package com.mocgia.commerce.admin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
@EnabledIfEnvironmentVariable(named = "MG_TEST_DB_URL", matches = ".+")
class AdminAuthLocalDemoIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;

    @DynamicPropertySource
    static void database(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", () -> System.getenv("MG_TEST_DB_URL"));
        registry.add("spring.datasource.username", () -> System.getenv("MG_TEST_DB_USERNAME"));
        registry.add("spring.datasource.password", () -> System.getenv("MG_TEST_DB_PASSWORD"));
        registry.add("spring.flyway.locations", () -> "classpath:db/migration/schema,classpath:db/migration/demo");
        registry.add("auth.jwt-secret", () -> System.getenv("MG_TEST_JWT_SECRET"));
        registry.add("admin.bootstrap-token", () -> System.getenv("MG_TEST_ADMIN_BOOTSTRAP_TOKEN"));
        registry.add("auth.admin-mfa-required", () -> "false");
    }

    @Test
    void localDemoPasswordLoginIssuesAuthenticatedSessionWithoutMfaEnrollment() throws Exception {
        String email = "local-admin-" + UUID.randomUUID() + "@example.com";
        String password = "local-admin-password-2026!";
        mvc.perform(post("/api/v1/admin/auth/bootstrap").with(csrf())
                .header("X-Admin-Bootstrap-Token", System.getenv("MG_TEST_ADMIN_BOOTSTRAP_TOKEN"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(new AdminDtos.Bootstrap("Local Admin", email, password, "ADMIN"))))
                .andExpect(status().isCreated());

        MvcResult loginResult = mvc.perform(post("/api/v1/admin/auth/login").with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(new AdminDtos.Login(email, password))))
                .andExpect(status().isOk()).andReturn();
        JsonNode login = body(loginResult);
        assertThat(login.path("data").path("status").asText()).isEqualTo("AUTHENTICATED");
        assertThat(login.path("data").path("accessToken").asText()).isNotBlank();
        assertThat(login.path("data").path("preAuthToken").isNull()).isTrue();
        Cookie refresh = loginResult.getResponse().getCookie("MG_ADMIN_REFRESH");
        assertThat(refresh).isNotNull();
        mvc.perform(post("/api/v1/admin/auth/refresh").with(csrf()).cookie(refresh))
                .andExpect(status().isOk());
    }

    private JsonNode body(MvcResult result) throws Exception { return json.readTree(result.getResponse().getContentAsString()); }
}
