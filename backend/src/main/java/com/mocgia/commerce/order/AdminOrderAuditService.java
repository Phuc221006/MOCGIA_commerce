package com.mocgia.commerce.order;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminOrderAuditService {
    private final JdbcTemplate jdbc;
    private final ObjectMapper json;

    public AdminOrderAuditService(JdbcTemplate jdbc, ObjectMapper json) {
        this.jdbc = jdbc;
        this.json = json;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordDetailAccess(Jwt jwt, UUID orderId, String orderNumber) {
        try {
            Map<String, Object> details = new LinkedHashMap<>();
            details.put("resourceId", orderId.toString());
            details.put("orderNumber", orderNumber);
            jdbc.update("insert into security_audit_event(id,user_id,event_type,outcome,correlation_id,details) values(?,?,?,?,?,cast(? as jsonb))",
                UUID.randomUUID(), UUID.fromString(jwt.getSubject()), "ORDER_PII_ACCESSED", "SUCCESS", "admin-order-detail", json.writeValueAsString(details));
        } catch (Exception e) {
            throw new IllegalStateException("Audit write failed", e);
        }
    }
}
