package com.mocgia.commerce.admin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mocgia.commerce.identity.AuthDtos;
import jakarta.servlet.http.Cookie;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.jdbc.core.JdbcTemplate;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
@EnabledIfEnvironmentVariable(named = "MG_TEST_DB_URL", matches = ".+")
class AdminAuthIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired MfaCrypto mfa;
    @Autowired JdbcTemplate jdbc;

    @DynamicPropertySource
    static void database(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", () -> System.getenv("MG_TEST_DB_URL"));
        registry.add("spring.datasource.username", () -> System.getenv("MG_TEST_DB_USERNAME"));
        registry.add("spring.datasource.password", () -> System.getenv("MG_TEST_DB_PASSWORD"));
        registry.add("spring.flyway.locations", () -> "classpath:db/migration/schema,classpath:db/migration/demo");
        registry.add("auth.jwt-secret", () -> System.getenv("MG_TEST_JWT_SECRET"));
        registry.add("admin.bootstrap-token", () -> System.getenv("MG_TEST_ADMIN_BOOTSTRAP_TOKEN"));
        registry.add("auth.admin-mfa-required", () -> "true");
    }

    @Test
    void requiresMfaForStaffAndDoesNotLeakSecretsAfterVerification() throws Exception {
        String adminEmail = "admin-" + UUID.randomUUID() + "@example.com";
        String password = "admin-password-2026!";
        MvcResult bootstrap = mvc.perform(post("/api/v1/admin/auth/bootstrap").with(csrf())
                        .header("X-Admin-Bootstrap-Token", System.getenv("MG_TEST_ADMIN_BOOTSTRAP_TOKEN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(new AdminDtos.Bootstrap("First Admin", adminEmail, password, "ADMIN"))))
                .andExpect(status().isCreated()).andReturn();
        assertThat(bootstrap.getResponse().getContentAsString()).doesNotContain(password);

        JsonNode login = body(mvc.perform(post("/api/v1/admin/auth/login").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(new AdminDtos.Login(adminEmail, password)))).andExpect(status().isOk()).andReturn());
        assertThat(login.path("data").path("status").asText()).isEqualTo("MFA_ENROLLMENT_REQUIRED");
        String preAuth = login.path("data").path("preAuthToken").asText();
        assertThat(jdbc.queryForObject("select count(*) from refresh_token where user_id=(select id from app_user where email_normalized=?)", Integer.class, adminEmail)).isEqualTo(1);
        JsonNode enrollment = body(mvc.perform(post("/api/v1/admin/auth/mfa/enroll").with(csrf()).header("Authorization", "Bearer " + preAuth))
                .andExpect(status().isOk()).andReturn());
        String secret = enrollment.path("data").path("secret").asText();
        String recovery = enrollment.path("data").path("recoveryCodes").get(0).asText();
        assertThat(secret).isNotBlank();
        MvcResult verifiedResult = mvc.perform(post("/api/v1/admin/auth/mfa/verify").with(csrf()).header("Authorization", "Bearer " + preAuth)
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(new AdminDtos.MfaVerify(mfa.totp(secret, mfa.step()), null))))
                .andExpect(status().isOk()).andReturn();
        JsonNode verified = body(verifiedResult);
        assertThat(verified.toString()).doesNotContain(secret).doesNotContain(recovery).doesNotContain("refreshToken");
        String access = verified.path("data").path("accessToken").asText();
        mvc.perform(get("/api/v1/admin/auth/session").header("Authorization", "Bearer " + access)).andExpect(status().isOk());
        mvc.perform(get("/api/v1/admin/audit-events").header("Authorization", "Bearer " + access)).andExpect(status().isOk());

        JsonNode secondLogin = body(mvc.perform(post("/api/v1/admin/auth/login").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(new AdminDtos.Login(adminEmail, password)))).andExpect(status().isOk()).andReturn());
        String secondPreAuth = secondLogin.path("data").path("preAuthToken").asText();
        mvc.perform(post("/api/v1/admin/auth/mfa/verify").with(csrf()).header("Authorization", "Bearer " + secondPreAuth)
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(new AdminDtos.MfaVerify("000000", null))))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/v1/admin/auth/mfa/verify").with(csrf()).header("Authorization", "Bearer " + secondPreAuth)
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(new AdminDtos.MfaVerify(null, recovery))))
                .andExpect(status().isOk());
        mvc.perform(post("/api/v1/admin/auth/mfa/verify").with(csrf()).header("Authorization", "Bearer " + secondPreAuth)
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(new AdminDtos.MfaVerify(null, recovery))))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void customerTokenCannotReachAdminApi() throws Exception {
        String email = "customer-" + UUID.randomUUID() + "@example.com";
        MvcResult registered = mvc.perform(post("/api/v1/auth/register").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"fullName\":\"Customer\",\"email\":\"" + email + "\",\"password\":\"customer-password-2026!\"}"))
                .andExpect(status().isCreated()).andReturn();
        String token = body(registered).path("data").path("devVerificationToken").asText();
        mvc.perform(post("/api/v1/auth/verify-email").with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"token\":\"" + token + "\"}"))
                .andExpect(status().isOk());
        MvcResult customerLogin = mvc.perform(post("/api/v1/auth/login").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"password\":\"customer-password-2026!\"}"))
                .andExpect(status().isOk()).andReturn();
        JsonNode login = body(customerLogin);
        mvc.perform(get("/api/v1/admin/auth/session").header("Authorization", "Bearer " + login.path("data").path("accessToken").asText()))
                .andExpect(status().isForbidden());
    }

    private JsonNode body(MvcResult result) throws Exception { return json.readTree(result.getResponse().getContentAsString()); }
}
