package com.mocgia.commerce.admin;

import com.mocgia.commerce.shared.api.ApiException;
import java.util.Collection;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

@Component
public final class AdminAuthorization {
    public static final Set<String> STAFF_ROLES = Set.of("ADMIN", "OPERATIONS", "WAREHOUSE", "CUSTOMER_SERVICE");

    public void requireStaff(Jwt jwt) {
        if (jwt == null || !roles(jwt).stream().anyMatch(STAFF_ROLES::contains)) deny("ADMIN_ACCESS_DENIED", "Staff access is required.");
    }

    public void requirePreAuth(Jwt jwt) {
        requireStaff(jwt);
        if (!Boolean.TRUE.equals(jwt.getClaim("admin_pre_auth"))) deny("MFA_REQUIRED", "Complete staff MFA before accessing the admin portal.");
    }

    public void requireFull(Jwt jwt, String... allowed) {
        requireStaff(jwt);
        if (Boolean.TRUE.equals(jwt.getClaim("admin_pre_auth"))) deny("ADMIN_AUTH_INCOMPLETE", "Complete staff sign-in before accessing the admin portal.");
        if (allowed.length > 0 && roles(jwt).stream().noneMatch(Set.of(allowed)::contains)) deny("INSUFFICIENT_PERMISSION", "The staff role is not permitted for this action.");
    }

    public void requireCatalogRead(Jwt jwt) { requireFull(jwt, "ADMIN", "OPERATIONS", "WAREHOUSE"); }
    public void requireCatalogWrite(Jwt jwt) { requireFull(jwt, "ADMIN", "OPERATIONS"); }
    public void requireCatalogDelete(Jwt jwt) { requireFull(jwt, "ADMIN"); }
    public void requirePricingRead(Jwt jwt) { requireFull(jwt, "ADMIN", "OPERATIONS", "CUSTOMER_SERVICE"); }
    public void requirePricingWrite(Jwt jwt) { requireFull(jwt, "ADMIN", "OPERATIONS"); }
    public void requireInventoryRead(Jwt jwt) { requireFull(jwt, "ADMIN", "OPERATIONS", "WAREHOUSE"); }
    public void requireInventoryWrite(Jwt jwt) { requireFull(jwt, "WAREHOUSE"); }
    public void requireInventoryApprove(Jwt jwt) { requireFull(jwt, "ADMIN"); }
    public void requireOrderRead(Jwt jwt) { requireFull(jwt, "ADMIN", "OPERATIONS", "WAREHOUSE", "CUSTOMER_SERVICE"); }
    public void requireOrderWrite(Jwt jwt) { requireFull(jwt, "ADMIN", "OPERATIONS"); }
    public void requireCodReconcile(Jwt jwt) { requireFull(jwt, "ADMIN", "OPERATIONS"); }

    public void requireDashboard(Jwt jwt, String group) {
        requireFull(jwt);
        Set<String> roles = roles(jwt);
        boolean allowed = switch (group) {
            case "SUMMARY", "SALES_TREND", "TOP_PRODUCTS" -> roles.stream().anyMatch(Set.of("ADMIN", "OPERATIONS")::contains);
            case "ORDER_STATUS", "RECENT_ORDERS" -> roles.stream().anyMatch(Set.of("ADMIN", "OPERATIONS", "WAREHOUSE", "CUSTOMER_SERVICE")::contains);
            case "INVENTORY_ALERTS" -> roles.stream().anyMatch(Set.of("ADMIN", "OPERATIONS", "WAREHOUSE")::contains);
            default -> false;
        };
        if (!allowed) deny("INSUFFICIENT_PERMISSION", "The staff role is not permitted for this dashboard metric.");
    }

    public Set<String> roles(Jwt jwt) {
        Object value = jwt == null ? null : jwt.getClaim("roles");
        if (value instanceof Collection<?> values) return values.stream().map(Object::toString).collect(java.util.stream.Collectors.toUnmodifiableSet());
        return Set.of();
    }

    private void deny(String code, String message) { throw new ApiException(HttpStatus.FORBIDDEN, code, message); }
}
