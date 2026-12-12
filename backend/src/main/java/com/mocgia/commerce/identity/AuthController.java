package com.mocgia.commerce.identity;

import com.mocgia.commerce.shared.api.ApiException;
import com.mocgia.commerce.shared.api.CorrelationIdFilter;
import jakarta.servlet.http.*;
import jakarta.validation.Valid;
import java.time.Duration;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.*;
import org.springframework.http.*;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import static com.mocgia.commerce.identity.AuthDtos.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private static final String COOKIE="MG_REFRESH";
    private final AuthService service;
    private final GoogleOidcService google;
    private final AuthRateLimit limits;
    private final AuthStore store;
    private final CsrfTokenRepository csrf;
    private final boolean secure;
    private final Set<String> origins;
    private final String publicBaseUrl;
    public AuthController(AuthService service,GoogleOidcService google,AuthRateLimit limits,AuthStore store,CsrfTokenRepository csrf,Environment environment,
            @Value("${auth.allowed-origins:http://localhost:3000}") String allowed,
            @Value("${app.public-base-url:http://localhost:3000}") String publicBaseUrl) {
        this.service=service; this.google=google; this.limits=limits; this.store=store; this.csrf=csrf;
        this.secure=!environment.acceptsProfiles(Profiles.of("local")) || environment.acceptsProfiles(Profiles.of("prod"));
        this.origins=Set.copyOf(Arrays.asList(allowed.split(",")));
        this.publicBaseUrl=publicBaseUrl.replaceAll("/$", "");
    }
    @GetMapping("/csrf")
    public Envelope<Map<String,String>> csrf(HttpServletRequest request,HttpServletResponse response) {
        noStore(response);
        CsrfToken token=csrf.loadToken(request);
        if(token==null) { token=csrf.generateToken(request); csrf.saveToken(token,request,response); }
        return new Envelope<>(Map.of("token",token.getToken()));
    }
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Envelope<Registered> register(@Valid @RequestBody Register input,HttpServletRequest request,HttpServletResponse response) {
        noStore(response); rate(request,"REGISTER",5); return new Envelope<>(service.register(input,correlation(request)));
    }
    @PostMapping("/verify-email")
    public Envelope<Message> verify(@Valid @RequestBody TokenRequest input,HttpServletRequest request,HttpServletResponse response) {
        noStore(response); rate(request,"VERIFY_EMAIL",10); service.verify(input.token(),correlation(request));
        return new Envelope<>(new Message("Email verified. You can now sign in."));
    }
    @PostMapping("/login")
    public Envelope<Session> login(@Valid @RequestBody Login input,HttpServletRequest request,HttpServletResponse response) {
        rate(request,"LOGIN",10); var issued=service.login(input,correlation(request));
        cookie(response,issued.refreshToken(),Duration.ofDays(14)); response.setHeader("Cache-Control","no-store");
        return new Envelope<>(issued.session());
    }
    @GetMapping("/google/start")
    public void googleStart(HttpServletRequest request,HttpServletResponse response) throws java.io.IOException {
        rate(request,"GOOGLE_LOGIN",10);
        var start=google.start();
        response.addHeader(HttpHeaders.SET_COOKIE,ResponseCookie.from("MG_GOOGLE_STATE",start.state()).httpOnly(true)
                .secure(secure).sameSite("Lax").path("/api/v1/auth/google").maxAge(Duration.ofMinutes(5)).build().toString());
        noStore(response);
        response.sendRedirect(start.authorizationUrl());
    }
    @GetMapping("/google/callback")
    public void googleCallback(@RequestParam(required=false) String state,@RequestParam(required=false) String code,
            HttpServletRequest request,HttpServletResponse response) throws java.io.IOException {
        noStore(response);
        response.addHeader(HttpHeaders.SET_COOKIE,ResponseCookie.from("MG_GOOGLE_STATE","").httpOnly(true)
                .secure(secure).sameSite("Lax").path("/api/v1/auth/google").maxAge(Duration.ZERO).build().toString());
        String cookieState=null;
        if(request.getCookies()!=null) for(Cookie candidate:request.getCookies())
            if("MG_GOOGLE_STATE".equals(candidate.getName())) cookieState=candidate.getValue();
        var issued=google.complete(state,cookieState,code,correlation(request));
        cookie(response,issued.refreshToken(),Duration.ofDays(14));
        response.sendRedirect(publicBaseUrl+"/account");
    }
    @PostMapping("/refresh")
    public Envelope<Session> refresh(HttpServletRequest request,HttpServletResponse response) {
        checkOrigin(request); rate(request,"REFRESH",30);
        try {
            var issued=service.refresh(refreshCookie(request),correlation(request));
            cookie(response,issued.refreshToken(),Duration.ofDays(14)); response.setHeader("Cache-Control","no-store");
            return new Envelope<>(issued.session());
        } catch(ApiException failure) { cookie(response,"",Duration.ZERO); throw failure; }
    }
    @PostMapping("/logout")
    public Envelope<Message> logout(HttpServletRequest request,HttpServletResponse response) {
        noStore(response); checkOrigin(request); service.logout(refreshCookie(request),correlation(request)); cookie(response,"",Duration.ZERO);
        return new Envelope<>(new Message("Signed out."));
    }
    @PostMapping("/forgot-password")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public Envelope<ResetRequested> forgot(@Valid @RequestBody EmailRequest input,HttpServletRequest request,HttpServletResponse response) {
        noStore(response); rate(request,"PASSWORD_RESET_REQUEST",5); return new Envelope<>(service.forgot(input.email(),correlation(request)));
    }
    @PostMapping("/reset-password")
    public Envelope<Message> reset(@Valid @RequestBody Reset input,HttpServletRequest request,HttpServletResponse response) {
        noStore(response); rate(request,"PASSWORD_RESET",10); service.reset(input,correlation(request)); cookie(response,"",Duration.ZERO);
        return new Envelope<>(new Message("Password updated. Please sign in again."));
    }
    @GetMapping("/me")
    public Envelope<User> me(@org.springframework.security.core.annotation.AuthenticationPrincipal Jwt jwt) {
        return new Envelope<>(service.profile(UUID.fromString(jwt.getSubject())));
    }
    private void noStore(HttpServletResponse response) { response.setHeader("Cache-Control","no-store"); }
    private void cookie(HttpServletResponse response,String raw,Duration age) {
        response.addHeader(HttpHeaders.SET_COOKIE,ResponseCookie.from(COOKIE,raw).httpOnly(true).secure(secure)
                .sameSite("Lax").path("/api/v1/auth").maxAge(age).build().toString());
    }
    private String refreshCookie(HttpServletRequest request) {
        Cookie[] cookies=request.getCookies();
        if(cookies!=null) for(Cookie cookie:cookies) if(COOKIE.equals(cookie.getName())) return cookie.getValue();
        return null;
    }
    private void checkOrigin(HttpServletRequest request) {
        String origin=request.getHeader("Origin");
        // Non-browser clients may omit Origin but must still present the CSRF token.
        if(origin!=null && !origins.contains(origin)) throw new ApiException(HttpStatus.FORBIDDEN,"INVALID_ORIGIN","Request is not permitted.");
    }
    private void rate(HttpServletRequest request,String event,int count) {
        try { limits.check(event+":"+request.getRemoteAddr(),count); }
        catch(ApiException denied) { store.audit(null,event,"DENIED",correlation(request)); throw denied; }
    }
    public static String correlation(HttpServletRequest request) {
        Object value=request.getAttribute(CorrelationIdFilter.ATTRIBUTE);
        return value instanceof String id?id:UUID.randomUUID().toString();
    }
}
