package com.mocgia.commerce.admin;

import com.mocgia.commerce.identity.AuthDtos;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminAuditController {
    private final AdminAuthService service;
    public AdminAuditController(AdminAuthService service) { this.service = service; }

    @GetMapping("/audit-events")
    public AuthDtos.Envelope<List<AdminDtos.AuditEvent>> audit(@AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue = "50") int limit) { return new AuthDtos.Envelope<>(service.auditEvents(jwt, limit)); }

    @GetMapping("/staff")
    public AuthDtos.Envelope<List<AdminDtos.Staff>> staff(@AuthenticationPrincipal Jwt jwt) { return new AuthDtos.Envelope<>(service.staff(jwt)); }
}
