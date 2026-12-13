package com.mocgia.commerce.identity;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import java.net.URI;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.boot.test.mock.mockito.MockBean;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
@EnabledIfEnvironmentVariable(named = "MG_TEST_DB_URL", matches = ".+")
class GoogleOidcIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired ObjectMapper json;
    @Autowired PasswordEncoder encoder;
    @MockBean GoogleOidcClient google;

    @DynamicPropertySource
    static void database(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", () -> System.getenv("MG_TEST_DB_URL"));
        registry.add("spring.datasource.username", () -> System.getenv("MG_TEST_DB_USERNAME"));
        registry.add("spring.datasource.password", () -> System.getenv("MG_TEST_DB_PASSWORD"));
        registry.add("spring.flyway.locations", () -> "classpath:db/migration/schema,classpath:db/migration/demo");
        registry.add("auth.jwt-secret", () -> System.getenv("MG_TEST_JWT_SECRET"));
    }

    @BeforeEach
    void configured() {
        when(google.configured()).thenReturn(true);
        when(google.clientId()).thenReturn("mock-google-client");
        when(google.redirectUri()).thenReturn("http://localhost/api/v1/auth/google/callback");
    }

    @Test
    void createsCustomerBySubjectAndReusesSessionWithoutStaffAccess() throws Exception {
        String subject = "subject-" + UUID.randomUUID();
        String email = "google-" + UUID.randomUUID() + "@example.com";
        when(google.exchange(anyString(), anyString(), anyString())).thenReturn(new GoogleOidcClient.Identity(subject, email, "Google Customer"));
        MvcResult first = callback(start());
        assertThat(first.getResponse().getRedirectedUrl()).isEqualTo("http://localhost:3000/account");
        Cookie refresh = first.getResponse().getCookie("MG_REFRESH");
        assertThat(refresh).isNotNull();
        var session = json.readTree(mvc.perform(post("/api/v1/auth/refresh")
                .with(SecurityMockMvcRequestPostProcessors.csrf()).cookie(refresh))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).path("data");
        assertThat(session.path("user").path("roles").get(0).asText()).isEqualTo("CUSTOMER");
        mvc.perform(get("/api/v1/admin/auth/session").header("Authorization", "Bearer " + session.path("accessToken").asText()))
                .andExpect(status().isForbidden());
        assertThat(jdbc.queryForObject("select count(*) from customer_google_identity where subject=?", Integer.class, subject)).isEqualTo(1);
        mvc.perform(get("/api/v1/auth/google/callback").param("state", first.getRequest().getParameter("state"))
                .param("code", "mock-code").cookie(first.getRequest().getCookies()))
                .andExpect(status().isUnauthorized());
        callback(start());
        assertThat(jdbc.queryForObject("select count(*) from app_user where email_normalized=?", Integer.class, email)).isEqualTo(1);
    }

    @Test
    void neverLinksExistingPasswordAccountByEmail() throws Exception {
        String email = "password-" + UUID.randomUUID() + "@example.com";
        UUID id = UUID.randomUUID();
        jdbc.update("insert into app_user(id,email,password_hash,full_name,email_verified) values (?,?,?,?,true)",
                id, email, encoder.encode("password-2026!"), "Password Customer");
        jdbc.update("insert into user_role(user_id,role_code) values (?,'CUSTOMER')", id);
        when(google.exchange(anyString(), anyString(), anyString()))
                .thenReturn(new GoogleOidcClient.Identity("subject-" + UUID.randomUUID(), email, "Google Customer"));
        mvc.perform(get("/api/v1/auth/google/callback").param("state", start().state()).param("code", "mock-code"))
                .andExpect(status().isUnauthorized());
        Flow flow = start();
        mvc.perform(get("/api/v1/auth/google/callback").param("state", flow.state()).param("code", "mock-code")
                .cookie(flow.cookie())).andExpect(status().isConflict());
        assertThat(jdbc.queryForObject("select count(*) from customer_google_identity where user_id=?", Integer.class, id)).isZero();
        mvc.perform(post("/api/v1/auth/login").with(SecurityMockMvcRequestPostProcessors.csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"password\":\"password-2026!\"}"))
                .andExpect(status().isOk());
    }

    private Flow start() throws Exception {
        MvcResult result = mvc.perform(get("/api/v1/auth/google/start")).andExpect(status().is3xxRedirection()).andReturn();
        String query = URI.create(result.getResponse().getRedirectedUrl()).getRawQuery();
        assertThat(query).contains("scope=openid%20email%20profile", "code_challenge_method=S256", "nonce=");
        Cookie cookie = result.getResponse().getCookie("MG_GOOGLE_STATE");
        assertThat(cookie).isNotNull();
        return new Flow(cookie.getValue(), cookie);
    }
    private MvcResult callback(Flow flow) throws Exception {
        return mvc.perform(get("/api/v1/auth/google/callback").param("state", flow.state())
                .param("code", "mock-code").cookie(flow.cookie())).andExpect(status().is3xxRedirection()).andReturn();
    }
    private record Flow(String state, Cookie cookie) {}
}
