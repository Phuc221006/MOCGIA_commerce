package com.mocgia.commerce.identity;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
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
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

/**
 * End-to-end identity flow against a real PostgreSQL database.
 *
 * <p>Disabled unless MG_TEST_DB_URL is provided. Testcontainers remains the preferred CI path;
 * this guard keeps the default build independent of Docker while still allowing a full local
 * verification with an external PostgreSQL instance.</p>
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
@EnabledIfEnvironmentVariable(named = "MG_TEST_DB_URL", matches = ".+")
class AuthFlowIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired JdbcTemplate jdbc;

    @DynamicPropertySource
    static void database(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", () -> System.getenv("MG_TEST_DB_URL"));
        registry.add("spring.datasource.username", () -> System.getenv("MG_TEST_DB_USERNAME"));
        registry.add("spring.datasource.password", () -> System.getenv("MG_TEST_DB_PASSWORD"));
        registry.add("spring.flyway.locations", () -> "classpath:db/migration/schema,classpath:db/migration/demo");
        registry.add("auth.jwt-secret", () -> System.getenv("MG_TEST_JWT_SECRET"));
        registry.add("auth.allowed-origins", () -> "http://localhost:3000");
    }

    @Test
    void completesRegistrationLoginRefreshLogoutProfileAddressAndResetFlow() throws Exception {
        String email = "flow-" + UUID.randomUUID() + "@example.com";
        String password = "mat-khau-rat-dai-01";
        String newPassword = "mat-khau-rat-dai-02";

        MvcResult registered = mvc.perform(post("/api/v1/auth/register").with(csrf())
                        .contentType("application/json")
                        .content("{\"fullName\":\"Nguyễn An\",\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.verificationRequired").value(true))
                .andReturn();
        String verificationToken = body(registered).path("data").path("devVerificationToken").asText();
        assertThat(verificationToken).isNotBlank();

        mvc.perform(post("/api/v1/auth/register").with(csrf()).contentType("application/json")
                        .content("{\"fullName\":\"Nguyễn An\",\"email\":\"" + email.toUpperCase() + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error.code").value("EMAIL_IN_USE"));

        mvc.perform(post("/api/v1/auth/login").with(csrf()).contentType("application/json")
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error.code").value("EMAIL_NOT_VERIFIED"));

        mvc.perform(post("/api/v1/auth/verify-email").with(csrf()).contentType("application/json")
                        .content("{\"token\":\"" + verificationToken + "\"}"))
                .andExpect(status().isOk());
        mvc.perform(post("/api/v1/auth/verify-email").with(csrf()).contentType("application/json")
                        .content("{\"token\":\"" + verificationToken + "\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.code").value("INVALID_TOKEN"));

        Session first = login(email, password);
        mvc.perform(get("/api/v1/account/profile").header("Authorization", "Bearer " + first.access))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.email").value(email))
                .andExpect(jsonPath("$.data.roles[0]").value("CUSTOMER"));

        mvc.perform(patch("/api/v1/account/profile").with(csrf()).header("Authorization", "Bearer " + first.access)
                        .contentType("application/json")
                        .content("{\"fullName\":\"Nguyễn An Nhiên\",\"phone\":\"+84 912 345 678\",\"birthDate\":\"1990-05-20\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.fullName").value("Nguyễn An Nhiên"))
                .andExpect(jsonPath("$.data.phone").value("+84 912 345 678"));

        MvcResult createdAddress = mvc.perform(post("/api/v1/account/addresses").with(csrf())
                        .header("Authorization", "Bearer " + first.access).contentType("application/json")
                        .content("{\"label\":\"Nhà\",\"recipientName\":\"Nguyễn An\",\"phone\":\"+84 912 345 678\",\"line1\":\"12 Nguyễn Huệ\",\"ward\":\"Bến Nghé\",\"district\":\"Quận 1\",\"province\":\"TP. Hồ Chí Minh\",\"isDefault\":true}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.isDefault").value(true))
                .andReturn();
        String firstAddress = body(createdAddress).path("data").path("id").asText();

        MvcResult secondAddress = mvc.perform(post("/api/v1/account/addresses").with(csrf())
                        .header("Authorization", "Bearer " + first.access).contentType("application/json")
                        .content("{\"label\":\"Văn phòng\",\"recipientName\":\"Nguyễn An\",\"phone\":\"+84 912 345 678\",\"line1\":\"1 Lê Lợi\",\"district\":\"Quận 1\",\"province\":\"TP. Hồ Chí Minh\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.isDefault").value(false))
                .andReturn();
        String secondAddressId = body(secondAddress).path("data").path("id").asText();

        mvc.perform(patch("/api/v1/account/addresses/" + secondAddressId).with(csrf())
                        .header("Authorization", "Bearer " + first.access).contentType("application/json")
                        .content("{\"label\":\"Văn phòng\",\"recipientName\":\"Nguyễn An\",\"phone\":\"+84 912 345 678\",\"line1\":\"1 Lê Lợi\",\"district\":\"Quận 1\",\"province\":\"TP. Hồ Chí Minh\",\"isDefault\":true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.isDefault").value(true));
        mvc.perform(get("/api/v1/account/addresses").header("Authorization", "Bearer " + first.access))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(secondAddressId))
                .andExpect(jsonPath("$.data[1].id").value(firstAddress));

        mvc.perform(delete("/api/v1/account/addresses/" + secondAddressId).with(csrf())
                        .header("Authorization", "Bearer " + first.access))
                .andExpect(status().isOk());
        mvc.perform(get("/api/v1/account/addresses").header("Authorization", "Bearer " + first.access))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(1))
                .andExpect(jsonPath("$.data[0].isDefault").value(true));

        Session refreshed = refresh(first.refresh);
        assertThat(refreshed.access).isNotEqualTo(first.access).isNotEqualTo(refreshed.refresh).isNotBlank();
        mvc.perform(get("/api/v1/account/profile").header("Authorization", "Bearer " + refreshed.access))
                .andExpect(status().isOk());

        mvc.perform(post("/api/v1/auth/refresh").with(csrf()).header("Origin", "http://localhost:3000")
                        .cookie(new Cookie("MG_REFRESH", first.refresh)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error.code").value("SESSION_EXPIRED"));
        mvc.perform(get("/api/v1/account/profile").header("Authorization", "Bearer " + refreshed.access))
                .andExpect(status().isUnauthorized());

        Session loggedOut = login(email, password);
        mvc.perform(post("/api/v1/auth/logout").with(csrf()).header("Origin", "http://localhost:3000")
                        .cookie(new Cookie("MG_REFRESH", loggedOut.refresh)))
                .andExpect(status().isOk());
        mvc.perform(get("/api/v1/account/profile").header("Authorization", "Bearer " + loggedOut.access))
                .andExpect(status().isUnauthorized());

        MvcResult forgot = mvc.perform(post("/api/v1/auth/forgot-password").with(csrf())
                        .contentType("application/json").content("{\"email\":\"" + email + "\"}"))
                .andExpect(status().isAccepted()).andReturn();
        String resetToken = body(forgot).path("data").path("devResetToken").asText();
        assertThat(resetToken).isNotBlank();
        mvc.perform(post("/api/v1/auth/reset-password").with(csrf()).contentType("application/json")
                        .content("{\"token\":\"" + resetToken + "\",\"newPassword\":\"" + newPassword + "\"}"))
                .andExpect(status().isOk());
        mvc.perform(post("/api/v1/auth/login").with(csrf()).contentType("application/json")
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isUnauthorized());
        login(email, newPassword);

        String hash = jdbc.queryForObject("select password_hash from app_user where email_normalized=?",
                String.class, email.toLowerCase());
        assertThat(hash).startsWith("$2").isNotEqualTo(newPassword).doesNotContain(password);
        assertThat(jdbc.queryForObject("select count(*) from security_audit_event where event_type='LOGIN' and outcome='SUCCESS' and user_id=(select id from app_user where email_normalized=?)",
                Integer.class, email.toLowerCase())).isGreaterThanOrEqualTo(2);
        assertThat(jdbc.queryForObject("select count(*) from security_audit_event where event_type='PASSWORD_RESET' and outcome='SUCCESS'",
                Integer.class)).isGreaterThanOrEqualTo(1);
        assertThat(jdbc.queryForObject("select count(*) from security_audit_event where event_type='VERIFY_EMAIL' and outcome='DENIED'",
                Integer.class)).isGreaterThanOrEqualTo(1);
    }

    @Test
    void rejectsAnonymousAccountAccessAndMissingRefreshCookie() throws Exception {
        mvc.perform(get("/api/v1/account/profile")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/v1/auth/refresh").with(csrf()).header("Origin", "http://localhost:3000"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error.code").value("SESSION_EXPIRED"));
    }

    private Session login(String email, String password) throws Exception {
        MvcResult result = mvc.perform(post("/api/v1/auth/login").with(csrf()).contentType("application/json")
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk()).andReturn();
        Cookie cookie = result.getResponse().getCookie("MG_REFRESH");
        assertThat(cookie).isNotNull();
        return new Session(body(result).path("data").path("accessToken").asText(), cookie.getValue());
    }

    private Session refresh(String refreshToken) throws Exception {
        MvcResult result = mvc.perform(post("/api/v1/auth/refresh").with(csrf()).header("Origin", "http://localhost:3000")
                        .cookie(new Cookie("MG_REFRESH", refreshToken)))
                .andExpect(status().isOk()).andReturn();
        Cookie cookie = result.getResponse().getCookie("MG_REFRESH");
        assertThat(cookie).isNotNull();
        return new Session(body(result).path("data").path("accessToken").asText(), cookie.getValue());
    }

    private JsonNode body(MvcResult result) throws Exception {
        return json.readTree(result.getResponse().getContentAsString());
    }

    private record Session(String access, String refresh) {}
}
