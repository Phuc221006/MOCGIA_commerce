package com.mocgia.commerce.admin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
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
    @Autowired JdbcTemplate jdbc;
    @Autowired PasswordEncoder passwordEncoder;
    @Autowired org.springframework.security.oauth2.jwt.JwtDecoder jwtDecoder;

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
        UUID userId = UUID.randomUUID();
        jdbc.update("insert into app_user(id,email,password_hash,email_verified,full_name) values (?,?,?,?,?)",
                userId, email, passwordEncoder.encode(password), true, "Local Admin");
        jdbc.update("insert into user_role(user_id,role_code) values (?,?)", userId, "ADMIN");

        MvcResult loginResult = mvc.perform(post("/api/v1/admin/auth/login").with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(new AdminDtos.Login(email, password))))
                .andExpect(status().isOk()).andReturn();
        JsonNode login = body(loginResult);
        assertThat(login.path("data").path("status").asText()).isEqualTo("AUTHENTICATED");
        assertThat(login.path("data").path("accessToken").asText()).isNotBlank();
        assertThat(login.path("data").path("preAuthToken").isNull()).isTrue();
        assertThat((Boolean) jwtDecoder.decode(login.path("data").path("accessToken").asText()).getClaim("admin_mfa")).isFalse();
        Cookie refresh = loginResult.getResponse().getCookie("MG_ADMIN_REFRESH");
        assertThat(refresh).isNotNull();
        JsonNode refreshed = body(mvc.perform(post("/api/v1/admin/auth/refresh").with(csrf()).cookie(refresh))
                .andExpect(status().isOk()).andReturn());
        assertThat((Boolean) jwtDecoder.decode(refreshed.path("data").path("accessToken").asText()).getClaim("admin_mfa")).isFalse();
    }

    private JsonNode body(MvcResult result) throws Exception { return json.readTree(result.getResponse().getContentAsString()); }
}
