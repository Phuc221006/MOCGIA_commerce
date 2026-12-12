package com.mocgia.commerce.identity;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mocgia.commerce.shared.api.ApiError;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import java.util.*;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.core.env.Environment;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.server.resource.authentication.*;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.*;
import org.springframework.web.cors.*;

@Configuration
public class AuthSecurity {
    @Bean PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(12); }
    @Bean CsrfTokenRepository csrfTokenRepository() {
        var repository = CookieCsrfTokenRepository.withHttpOnlyFalse();
        repository.setCookiePath("/");
        return repository;
    }
    @Bean SecretKey jwtKey(Environment environment, @Value("${auth.jwt-secret:}") String secret) {
        if (secret.isBlank()) {
            if (!environment.acceptsProfiles(org.springframework.core.env.Profiles.of("local"))
                    || environment.acceptsProfiles(org.springframework.core.env.Profiles.of("prod")))
                throw new IllegalStateException("AUTH_JWT_SECRET is required outside the local profile");
            byte[] bytes = new byte[32]; new java.security.SecureRandom().nextBytes(bytes);
            return new SecretKeySpec(bytes, "HmacSHA256");
        }
        byte[] bytes = Base64.getDecoder().decode(secret);
        if (bytes.length < 32) throw new IllegalStateException("AUTH_JWT_SECRET must encode at least 32 random bytes");
        return new SecretKeySpec(bytes,"HmacSHA256");
    }
    @Bean JwtEncoder jwtEncoder(SecretKey key) { return new NimbusJwtEncoder(new ImmutableSecret<>(key)); }
    @Bean JwtDecoder jwtDecoder(SecretKey key, AuthStore store, Environment environment) {
        NimbusJwtDecoder decoder = NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build();
        OAuth2TokenValidator<Jwt> session = jwt -> {
            try {
                boolean active = store.activeSession(UUID.fromString(jwt.getSubject()),UUID.fromString(jwt.getClaimAsString("sid")),
                        ((Number)jwt.getClaim("uv")).longValue());
                if (active) {
                    boolean production = environment.acceptsProfiles(org.springframework.core.env.Profiles.of("prod"));
                    Object roleClaim = jwt.getClaim("roles");
                    boolean staff = roleClaim instanceof Collection<?> values && values.stream().anyMatch(value ->
                            Set.of("ADMIN", "OPERATIONS", "WAREHOUSE", "CUSTOMER_SERVICE").contains(String.valueOf(value)));
                    if (production && staff && !Boolean.TRUE.equals(jwt.getClaim("admin_pre_auth"))
                            && !Boolean.TRUE.equals(store.jdbc().queryForObject(
                                    "select exists(select 1 from staff_mfa_session where family_id=? and user_id=?)",
                                    Boolean.class, UUID.fromString(jwt.getClaimAsString("sid")), UUID.fromString(jwt.getSubject()))))
                        return OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token", "Staff MFA verification is required", null));
                    return OAuth2TokenValidatorResult.success();
                }
            } catch (IllegalArgumentException | NullPointerException ignored) { }
            return OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token","Session is no longer valid",null));
        };
        decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(JwtValidators.createDefaultWithIssuer("mocgia-commerce"),session));
        return decoder;
    }
    @Bean
    @ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
    SecurityFilterChain securityFilterChain(HttpSecurity http, ObjectMapper mapper, CsrfTokenRepository csrf,
            @Value("${auth.allowed-origins:http://localhost:3000}") String origins) throws Exception {
        var converter = new JwtAuthenticationConverter();
        var roles = new JwtGrantedAuthoritiesConverter(); roles.setAuthoritiesClaimName("roles"); roles.setAuthorityPrefix("ROLE_");
        converter.setJwtGrantedAuthoritiesConverter(roles);
        var cors = new CorsConfiguration(); cors.setAllowedOrigins(Arrays.asList(origins.split(",")));
        cors.setAllowedMethods(List.of("GET","POST","PUT","PATCH","DELETE","OPTIONS"));
        cors.setAllowedHeaders(List.of("Authorization","Content-Type","X-XSRF-TOKEN","Idempotency-Key","X-Guest-Order-Token")); cors.setAllowCredentials(true);
        var source = new UrlBasedCorsConfigurationSource(); source.registerCorsConfiguration("/**",cors);
        http.cors(c -> c.configurationSource(source))
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .csrf(c -> c.csrfTokenRepository(csrf).csrfTokenRequestHandler(new CsrfTokenRequestAttributeHandler())
                    .ignoringRequestMatchers(r -> r.getRequestURI().startsWith("/api/v1/account/")))
            .authorizeHttpRequests(a -> a.requestMatchers(HttpMethod.OPTIONS,"/**").permitAll()
                    .requestMatchers("/actuator/health/**", "/actuator/info").permitAll()
                    .requestMatchers("/api/v1/auth/csrf","/api/v1/auth/register","/api/v1/auth/verify-email",
                            "/api/v1/auth/login","/api/v1/auth/refresh","/api/v1/auth/logout",
                            "/api/v1/auth/forgot-password","/api/v1/auth/reset-password",
                            "/api/v1/products/**","/api/v1/cart/**","/api/v1/checkout/**","/api/v1/orders/**","/api/v1/demo/payments/**","/v3/api-docs/**","/swagger-ui/**","/swagger-ui.html","/error").permitAll()
                    .requestMatchers("/api/v1/auth/me").authenticated()
                    .requestMatchers("/api/v1/account/**").authenticated()
                    .requestMatchers("/api/v1/admin/auth/login","/api/v1/admin/auth/bootstrap",
                            "/api/v1/admin/auth/refresh","/api/v1/admin/auth/logout").permitAll()
                    .requestMatchers(HttpMethod.GET,"/api/v1/admin/media/assets/**").permitAll()
                    .requestMatchers("/api/v1/admin/auth/mfa/**","/api/v1/admin/auth/session","/api/v1/admin/auth/permissions",
                            "/api/v1/admin/audit-events","/api/v1/admin/staff",
                            "/api/v1/admin/dashboard/**",
                            "/api/v1/admin/orders/**",
                            "/api/v1/admin/inventory/**",
                            "/api/v1/admin/categories/**","/api/v1/admin/products/**","/api/v1/admin/skus/**",
                            "/api/v1/admin/media/**","/api/v1/admin/attributes").authenticated()
                    .anyRequest().denyAll())
            .oauth2ResourceServer(o -> o.jwt(j -> j.jwtAuthenticationConverter(converter)))
            .exceptionHandling(e -> e.authenticationEntryPoint((request,response,error) -> {
                response.setStatus(401); response.setContentType("application/json");
                mapper.writeValue(response.getOutputStream(),new ApiError(new ApiError.ErrorBody("UNAUTHENTICATED","Please sign in.",List.of(),UUID.randomUUID().toString())));
            }).accessDeniedHandler((request,response,error) -> {
                response.setStatus(403); response.setContentType("application/json");
                mapper.writeValue(response.getOutputStream(),new ApiError(new ApiError.ErrorBody("ACCESS_DENIED","Request is not permitted.",List.of(),UUID.randomUUID().toString())));
            }));
        return http.build();
    }
}
