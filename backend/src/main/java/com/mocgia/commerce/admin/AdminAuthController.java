package com.mocgia.commerce.admin;

import com.mocgia.commerce.identity.AuthController;
import com.mocgia.commerce.identity.AuthDtos;
import com.mocgia.commerce.identity.AuthRateLimit;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import java.time.Duration;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.HttpStatus;
import org.springframework.core.env.Environment;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/auth")
public class AdminAuthController {
    private static final String COOKIE = "MG_ADMIN_REFRESH";
    private final AdminAuthService service;
    private final AuthRateLimit limits;
    private final boolean secure;
    private final String bootstrapToken;

    public AdminAuthController(AdminAuthService service, AuthRateLimit limits, Environment environment,
            @Value("${admin.bootstrap-token:}") String bootstrapToken) {
        this.service = service; this.limits = limits; this.secure = !environment.acceptsProfiles(org.springframework.core.env.Profiles.of("local")) || environment.acceptsProfiles(org.springframework.core.env.Profiles.of("prod")); this.bootstrapToken = bootstrapToken;
    }

    @PostMapping("/login")
    public AuthDtos.Envelope<AdminDtos.Session> login(@Valid @RequestBody AdminDtos.Login input, HttpServletRequest request, HttpServletResponse response) {
        noStore(response);
        limits.check("ADMIN_LOGIN:" + request.getRemoteAddr(), 10);
        var session = service.login(input, AuthController.correlation(request));
        if ("AUTHENTICATED".equals(session.status())) cookie(response, session, Duration.ofDays(14));
        return new AuthDtos.Envelope<>(session);
    }

    @PostMapping("/mfa/enroll")
    public AuthDtos.Envelope<AdminDtos.Enrollment> enroll(@AuthenticationPrincipal Jwt jwt, HttpServletRequest request, HttpServletResponse response) {
        noStore(response); return new AuthDtos.Envelope<>(service.enroll(jwt, AuthController.correlation(request)));
    }

    @PostMapping("/mfa/verify")
    public AuthDtos.Envelope<AdminDtos.Session> verify(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody AdminDtos.MfaVerify input,
            HttpServletRequest request, HttpServletResponse response) {
        var session = service.verify(jwt, input, AuthController.correlation(request)); cookie(response, session, Duration.ofDays(14)); noStore(response);
        return new AuthDtos.Envelope<>(session);
    }

    @PostMapping("/refresh")
    public AuthDtos.Envelope<AdminDtos.Session> refresh(HttpServletRequest request, HttpServletResponse response) {
        var session = service.refresh(cookie(request), AuthController.correlation(request)); cookie(response, session, Duration.ofDays(14)); noStore(response);
        return new AuthDtos.Envelope<>(session);
    }

    @PostMapping("/logout")
    public AuthDtos.Envelope<AdminDtos.Session> logout(HttpServletRequest request, HttpServletResponse response) {
        service.logout(cookie(request), AuthController.correlation(request)); cookie(response, null, Duration.ZERO); noStore(response);
        return new AuthDtos.Envelope<>(new AdminDtos.Session(null, null, 0, null, "SIGNED_OUT", null, java.util.List.of(), null));
    }

    @GetMapping("/session")
    public AuthDtos.Envelope<AdminDtos.Session> session(@AuthenticationPrincipal Jwt jwt) { return new AuthDtos.Envelope<>(service.session(jwt)); }

    @GetMapping("/permissions")
    public AuthDtos.Envelope<AdminDtos.Permissions> permissions(@AuthenticationPrincipal Jwt jwt) { return new AuthDtos.Envelope<>(service.permissions(jwt)); }

    @PostMapping("/bootstrap")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthDtos.Envelope<AdminDtos.Staff> bootstrap(@Valid @RequestBody AdminDtos.Bootstrap input,
            @RequestHeader(value = "X-Admin-Bootstrap-Token", required = false) String supplied, HttpServletRequest request) {
        return new AuthDtos.Envelope<>(service.bootstrap(input, bootstrapToken, supplied, AuthController.correlation(request)));
    }

    private void noStore(HttpServletResponse response) { response.setHeader("Cache-Control", "no-store"); }
    private void cookie(HttpServletResponse response, AdminDtos.Session session, Duration age) {
        String value = session == null ? "" : java.util.Objects.requireNonNullElse(session.refreshToken(), "");
        response.addHeader(HttpHeaders.SET_COOKIE, ResponseCookie.from(COOKIE, value).httpOnly(true).secure(secure).sameSite("Lax").path("/api/v1/admin").maxAge(age).build().toString());
    }
    private String cookie(HttpServletRequest request) { Cookie[] cookies=request.getCookies(); if(cookies!=null) for(Cookie c:cookies) if(COOKIE.equals(c.getName())) return c.getValue(); return null; }
}
