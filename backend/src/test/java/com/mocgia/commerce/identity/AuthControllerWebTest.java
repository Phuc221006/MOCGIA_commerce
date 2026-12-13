package com.mocgia.commerce.identity;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(controllers = {AuthController.class, AccountController.class})
@Import(AuthSecurity.class)
@ActiveProfiles("test")
@TestPropertySource(properties = {
        "auth.jwt-secret=MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=",
        "auth.allowed-origins=http://localhost:3000"
})
class AuthControllerWebTest {
    @Autowired MockMvc mvc;
    @MockitoBean AuthService service;
    @MockitoBean GoogleOidcService google;
    @MockitoBean AuthRateLimit limits;
    @MockitoBean AuthStore store;

    @Test
    void registerReturnsCreatedEnvelope() throws Exception {
        var user = new AuthDtos.User(UUID.randomUUID(), "an@example.com", false, "Nguyễn An", null, null, List.of("CUSTOMER"));
        org.mockito.Mockito.when(service.register(org.mockito.ArgumentMatchers.any(), org.mockito.ArgumentMatchers.anyString()))
                .thenReturn(new AuthDtos.Registered(user, true, null));

        mvc.perform(post("/api/v1/auth/register").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"Nguyễn An\",\"email\":\"an@example.com\",\"password\":\"a-long-password\"}"))
                .andExpect(status().isCreated())
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(jsonPath("$.data.verificationRequired").value(true))
                .andExpect(jsonPath("$.data.user.email").value("an@example.com"));
    }

    @Test
    void registerRejectsInvalidInputWithoutCallingTheService() throws Exception {
        mvc.perform(post("/api/v1/auth/register").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"\",\"email\":\"not-an-email\",\"password\":\"a-long-password\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.code").value("INVALID_REQUEST"))
                .andExpect(jsonPath("$.error.field_errors[*].field").value(org.hamcrest.Matchers.containsInAnyOrder("fullName", "email")));
    }

    @Test
    void loginSetsHttpOnlySecureRefreshCookieAndReturnsTheAccessToken() throws Exception {
        var user = new AuthDtos.User(UUID.randomUUID(), "an@example.com", true, "Nguyễn An", null, null, List.of("CUSTOMER"));
        org.mockito.Mockito.when(service.login(org.mockito.ArgumentMatchers.any(), org.mockito.ArgumentMatchers.anyString()))
                .thenReturn(new AuthService.Issued(new AuthDtos.Session("access-token", "Bearer", 300, user), "refresh-token"));

        mvc.perform(post("/api/v1/auth/login").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"an@example.com\",\"password\":\"a-long-password\"}"))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(header().string("Set-Cookie", org.hamcrest.Matchers.allOf(
                        org.hamcrest.Matchers.containsString("MG_REFRESH=refresh-token"),
                        org.hamcrest.Matchers.containsString("HttpOnly"),
                        org.hamcrest.Matchers.containsString("Secure"),
                        org.hamcrest.Matchers.containsString("SameSite=Lax"),
                        org.hamcrest.Matchers.containsString("Path=/api/v1/auth"))))
                .andExpect(jsonPath("$.data.accessToken").value("access-token"))
                .andExpect(jsonPath("$.data.expiresIn").value(300));
    }

    @Test
    void loginRequiresCsrfToken() throws Exception {
        mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"an@example.com\",\"password\":\"a-long-password\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void refreshRejectsUnknownOriginBeforeCallingTheService() throws Exception {
        mvc.perform(post("/api/v1/auth/refresh").with(csrf()).header("Origin", "https://evil.example")
                        .cookie(new jakarta.servlet.http.Cookie("MG_REFRESH", "stolen")))
                .andExpect(status().isForbidden());
        org.mockito.Mockito.verifyNoInteractions(service);
    }

    @Test
    void refreshFailureClearsTheCookie() throws Exception {
        org.mockito.Mockito.when(service.refresh(org.mockito.ArgumentMatchers.isNull(), org.mockito.ArgumentMatchers.anyString()))
                .thenThrow(new com.mocgia.commerce.shared.api.ApiException(HttpStatus.UNAUTHORIZED, "SESSION_EXPIRED", "Please sign in again."));

        mvc.perform(post("/api/v1/auth/refresh").with(csrf()).header("Origin", "http://localhost:3000"))
                .andExpect(status().isUnauthorized())
                .andExpect(cookie().maxAge("MG_REFRESH", 0))
                .andExpect(jsonPath("$.error.code").value("SESSION_EXPIRED"));
    }

    @Test
    void logoutClearsTheRefreshCookie() throws Exception {
        mvc.perform(post("/api/v1/auth/logout").with(csrf()).header("Origin", "http://localhost:3000")
                        .cookie(new jakarta.servlet.http.Cookie("MG_REFRESH", "refresh-token")))
                .andExpect(status().isOk())
                .andExpect(cookie().maxAge("MG_REFRESH", 0))
                .andExpect(jsonPath("$.data.message").value("Signed out."));
    }

    @Test
    void csrfEndpointReturnsAnEnvelopeAndSetsTheCookie() throws Exception {
        mvc.perform(get("/api/v1/auth/csrf"))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(cookie().exists("XSRF-TOKEN"))
                .andExpect(jsonPath("$.data.token").isNotEmpty());
    }

    @Test
    void forgotPasswordAlwaysReturnsTheSameAcceptedMessage() throws Exception {
        org.mockito.Mockito.when(service.forgot(org.mockito.ArgumentMatchers.anyString(), org.mockito.ArgumentMatchers.anyString()))
                .thenReturn(new AuthDtos.ResetRequested("If this email is registered, password reset instructions will be sent.", null));

        mvc.perform(post("/api/v1/auth/forgot-password").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"unknown@example.com\"}"))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.data.message").value("If this email is registered, password reset instructions will be sent."));
    }

    @Test
    void accountEndpointsRequireAuthentication() throws Exception {
        mvc.perform(get("/api/v1/account/profile"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error.code").value("UNAUTHENTICATED"));
    }

    @Test
    void authMeRequiresAuthentication() throws Exception {
        mvc.perform(get("/api/v1/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error.code").value("UNAUTHENTICATED"));
    }

    @Test
    void authMeUsesTheAuthenticatedSubject() throws Exception {
        UUID id = UUID.randomUUID();
        org.mockito.Mockito.when(service.profile(id)).thenReturn(
                new AuthDtos.User(id, "an@example.com", true, "Nguyá»…n An", null, null, List.of("CUSTOMER")));

        mvc.perform(get("/api/v1/auth/me").with(jwtFor(id)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(id.toString()))
                .andExpect(jsonPath("$.data.email").value("an@example.com"));
    }

    @Test
    void accountProfileUsesTheAuthenticatedSubject() throws Exception {
        UUID id = UUID.randomUUID();
        org.mockito.Mockito.when(service.profile(id)).thenReturn(
                new AuthDtos.User(id, "an@example.com", true, "Nguyễn An", null, null, List.of("CUSTOMER")));

        mvc.perform(get("/api/v1/account/profile").with(jwtFor(id)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(id.toString()))
                .andExpect(jsonPath("$.data.email").value("an@example.com"));
    }

    @Test
    void profilePatchValidatesInput() throws Exception {
        UUID id = UUID.randomUUID();
        mvc.perform(patch("/api/v1/account/profile").with(jwtFor(id)).with(csrf())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"fullName\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.code").value("INVALID_REQUEST"));
    }

    @Test
    void addressCrudIsDelegatedToTheAuthenticatedUser() throws Exception {
        UUID id = UUID.randomUUID();
        UUID addressId = UUID.randomUUID();
        org.mockito.Mockito.when(service.saveAddress(org.mockito.ArgumentMatchers.eq(id), org.mockito.ArgumentMatchers.isNull(),
                        org.mockito.ArgumentMatchers.any(), org.mockito.ArgumentMatchers.anyString()))
                .thenReturn(new AuthDtos.Address(addressId, "Nhà", "Nguyễn An", "+84 912 345 678", "12 Nguyễn Huệ",
                        null, "Bến Nghé", "Quận 1", "TP. Hồ Chí Minh", "700000", true));

        mvc.perform(post("/api/v1/account/addresses").with(jwtFor(id)).with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"recipientName\":\"Nguyễn An\",\"phone\":\"+84 912 345 678\",\"line1\":\"12 Nguyễn Huệ\",\"district\":\"Quận 1\",\"province\":\"TP. Hồ Chí Minh\",\"isDefault\":true}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.id").value(addressId.toString()));

        mvc.perform(delete("/api/v1/account/addresses/" + addressId).with(jwtFor(id)).with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.message").value("Address deleted."));
    }

    @Test
    void unlistedPathsAreDenied() throws Exception {
        mvc.perform(get("/api/v1/admin/users").with(jwtFor(UUID.randomUUID())))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error.code").value("ACCESS_DENIED"));
    }

    private static org.springframework.test.web.servlet.request.RequestPostProcessor jwtFor(UUID id) {
        return jwt().jwt(builder -> builder.subject(id.toString())
                .claim("sid", UUID.randomUUID().toString()).claim("uv", 0).claim("roles", List.of("CUSTOMER")));
    }
}
