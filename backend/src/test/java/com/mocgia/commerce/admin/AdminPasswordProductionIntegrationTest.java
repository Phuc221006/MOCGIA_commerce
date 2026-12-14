package com.mocgia.commerce.admin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import java.nio.file.Path;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("prod")
@EnabledIfEnvironmentVariable(named = "MG_TEST_PROD_DB_URL", matches = ".+")
class AdminPasswordProductionIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired ObjectMapper json;
    @Autowired PasswordEncoder encoder;
    @Autowired JwtDecoder decoder;

    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry r) {
        r.add("spring.datasource.url", () -> System.getenv("MG_TEST_PROD_DB_URL"));
        r.add("spring.datasource.username", () -> System.getenv("MG_TEST_DB_USERNAME"));
        r.add("spring.datasource.password", () -> System.getenv("MG_TEST_DB_PASSWORD"));
        r.add("spring.flyway.locations", () -> "classpath:db/migration/schema");
        r.add("auth.jwt-secret", () -> System.getenv("MG_TEST_JWT_SECRET"));
        r.add("auth.allowed-origins", () -> "https://shop.example.com");
        r.add("admin.media-storage-path", () -> Path.of(System.getProperty("user.dir"), "target", "prod-test-media").toAbsolutePath().toString());
        r.add("spring.mail.host", () -> "localhost");
        r.add("spring.mail.username", () -> "test");
        r.add("spring.mail.password", () -> "test");
        r.add("app.mail.enabled", () -> "false");
        r.add("app.mail.from", () -> "no-reply@example.com");
        r.add("app.public-base-url", () -> "https://shop.example.com");
    }

    @Test
    void productionPasswordSessionIsNotFalselyMfaVerifiedAndStillEnforcesRbac() throws Exception {
        String email = "prod-staff-" + UUID.randomUUID() + "@example.com";
        String password = "test-password-2026!";
        UUID id = UUID.randomUUID();
        jdbc.update("insert into app_user(id,email,password_hash,email_verified,full_name) values (?,?,?,?,?)",
                id, email, encoder.encode(password), true, "Production Test Staff");
        jdbc.update("insert into user_role(user_id,role_code) values (?,'ADMIN')", id);
        MvcResult login = mvc.perform(post("/api/v1/admin/auth/login").with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(new AdminDtos.Login(email, password))))
                .andExpect(status().isOk()).andReturn();
        JsonNode body = json.readTree(login.getResponse().getContentAsString()).path("data");
        assertThat(body.path("status").asText()).isEqualTo("AUTHENTICATED");
        String access = body.path("accessToken").asText();
        assertThat((Boolean) decoder.decode(access).getClaim("admin_mfa")).isFalse();
        mvc.perform(get("/api/v1/admin/auth/session").header("Authorization", "Bearer " + access)).andExpect(status().isOk());
        Cookie refresh = login.getResponse().getCookie("MG_ADMIN_REFRESH");
        assertThat(refresh).isNotNull();
        assertThat(refresh.getSecure()).isTrue();
        // CSRF denials occur before the refresh service and must not consume or revoke the cookie.
        mvc.perform(post("/api/v1/admin/auth/refresh").cookie(refresh)).andExpect(status().isForbidden());
        mvc.perform(post("/api/v1/admin/auth/refresh").cookie(refresh)).andExpect(status().isForbidden());
        MvcResult renewed = mvc.perform(post("/api/v1/admin/auth/refresh").with(csrf()).cookie(refresh))
                .andExpect(status().isOk()).andReturn();
        String nextAccess = json.readTree(renewed.getResponse().getContentAsString()).path("data").path("accessToken").asText();
        assertThat((Boolean) decoder.decode(nextAccess).getClaim("admin_mfa")).isFalse();
        mvc.perform(post("/api/v1/admin/auth/logout").with(csrf()).cookie(renewed.getResponse().getCookie("MG_ADMIN_REFRESH")))
                .andExpect(status().isOk());
        mvc.perform(get("/api/v1/admin/auth/session").header("Authorization", "Bearer " + nextAccess)).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/v1/admin/auth/login").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(new AdminDtos.Login(email, "wrong-password"))))
                .andExpect(status().isUnauthorized());
    }
}
