package com.mocgia.commerce.admin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
@EnabledIfEnvironmentVariable(named = "MG_TEST_DB_URL", matches = ".+")
class AdminDashboardIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;

    @DynamicPropertySource
    static void database(DynamicPropertyRegistry r) {
        r.add("spring.datasource.url", () -> System.getenv("MG_TEST_DB_URL"));
        r.add("spring.datasource.username", () -> System.getenv("MG_TEST_DB_USERNAME"));
        r.add("spring.datasource.password", () -> System.getenv("MG_TEST_DB_PASSWORD"));
        r.add("spring.flyway.locations", () -> "classpath:db/migration/schema,classpath:db/migration/demo");
        r.add("auth.jwt-secret", () -> System.getenv("MG_TEST_JWT_SECRET"));
    }

    @Test
    void summarySeparatesCodSimulatorAndUnsupportedRealMoney() throws Exception {
        var admin = jwt().jwt(b -> b.subject("00000000-0000-0000-0000-000000000001")
            .claim("roles", List.of("ADMIN")).claim("admin_mfa", true));
        JsonNode data = body(mvc.perform(get("/api/v1/admin/dashboard/summary?from=1900-01-01&to=1900-01-02").with(admin))
            .andExpect(status().isOk()).andReturn()).path("data");
        assertThat(data.path("period").path("timezone").asText()).isEqualTo("Asia/Ho_Chi_Minh");
        assertThat(data.path("orderCount").path("count").asLong()).isZero();
        assertThat(data.path("orderedGmv").path("amount").decimalValue()).isZero();
        assertThat(data.path("capturedRealMoney").path("supported").asBoolean()).isFalse();
        assertThat(data.path("outstandingCod").path("amount").decimalValue()).isZero();
        assertThat(data.path("simulatedPaid").path("amount").decimalValue()).isZero();
    }

    @Test
    void dashboardEndpointsReturnDataWithoutCustomerPiiAndValidateRange() throws Exception {
        var operations = jwt().jwt(b -> b.subject("00000000-0000-0000-0000-000000000002")
            .claim("roles", List.of("OPERATIONS")).claim("admin_mfa", true));
        mvc.perform(get("/api/v1/admin/dashboard/sales-trend?from=2026-01-01&to=2026-12-31").with(operations)).andExpect(status().isOk());
        mvc.perform(get("/api/v1/admin/dashboard/order-status?from=2026-01-01&to=2026-12-31").with(operations)).andExpect(status().isOk());
        mvc.perform(get("/api/v1/admin/dashboard/summary").with(operations)).andExpect(status().isOk());
        mvc.perform(get("/api/v1/admin/dashboard/top-products?limit=5").with(operations)).andExpect(status().isOk());
        JsonNode recent = body(mvc.perform(get("/api/v1/admin/dashboard/recent-orders?limit=5").with(operations)).andExpect(status().isOk()).andReturn());
        assertThat(recent.toString()).doesNotContain("email").doesNotContain("phone").doesNotContain("recipientName");
        mvc.perform(get("/api/v1/admin/dashboard/summary?from=2026-12-31&to=2026-01-01").with(operations)).andExpect(status().isBadRequest());
        mvc.perform(get("/api/v1/admin/dashboard/recent-orders?limit=101").with(operations)).andExpect(status().isBadRequest());
    }

    @Test
    void dashboardUsesGroupSpecificRbacAndRejectsUnauthenticatedAccess() throws Exception {
        var warehouse = jwt().jwt(b -> b.subject("00000000-0000-0000-0000-000000000003")
            .claim("roles", List.of("WAREHOUSE")).claim("admin_mfa", true));
        mvc.perform(get("/api/v1/admin/dashboard/inventory-alerts").with(warehouse)).andExpect(status().isOk());
        mvc.perform(get("/api/v1/admin/dashboard/summary").with(warehouse)).andExpect(status().isForbidden());
        var customer = jwt().jwt(b -> b.subject("00000000-0000-0000-0000-000000000004").claim("roles", List.of("CUSTOMER")));
        mvc.perform(get("/api/v1/admin/dashboard/order-status").with(customer)).andExpect(status().isForbidden());
        mvc.perform(get("/api/v1/admin/dashboard/summary")).andExpect(status().isUnauthorized());
    }

    private JsonNode body(org.springframework.test.web.servlet.MvcResult result) throws Exception {
        return json.readTree(result.getResponse().getContentAsString());
    }
}
