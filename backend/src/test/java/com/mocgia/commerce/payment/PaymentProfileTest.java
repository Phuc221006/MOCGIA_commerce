package com.mocgia.commerce.payment;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;
import com.mocgia.commerce.identity.AuthTokens;
import com.mocgia.commerce.inventory.InventoryService;
import com.mocgia.commerce.order.OrderService;
import com.mocgia.commerce.shared.api.ApiException;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.env.MockEnvironment;

class PaymentProfileTest {
    @Test void simulatorRejectsRequestsWithoutExplicitDemoOrQaProfileBeforeTouchingDatabase() {
        var jdbc=mock(JdbcTemplate.class);var orders=mock(OrderService.class);
        var payments=new PaymentService(jdbc,orders,mock(InventoryService.class),new AuthTokens(),new MockEnvironment());
        assertThatThrownBy(()->payments.retry("MG-TEST",null,null,"retry-key-1")).isInstanceOf(ApiException.class).extracting(e->((ApiException)e).status().value()).isEqualTo(404);
        assertThatThrownBy(()->payments.event(UUID.randomUUID(),null,null,new PaymentService.EventInput("SUCCEEDED","profile-event-1","A".repeat(43)))).isInstanceOf(ApiException.class).extracting(e->((ApiException)e).status().value()).isEqualTo(404);
        verifyNoInteractions(jdbc,orders);
    }

    @Test void simulatorRejectsDemoProfileWhenFeatureFlagIsDisabled() {
        var jdbc=mock(JdbcTemplate.class);var orders=mock(OrderService.class);
        var environment=new MockEnvironment().withProperty("auth.payment-simulator-enabled", "false");
        environment.setActiveProfiles("demo");
        var payments=new PaymentService(jdbc,orders,mock(InventoryService.class),new AuthTokens(),environment);
        assertThatThrownBy(()->payments.event(UUID.randomUUID(),null,null,new PaymentService.EventInput("SUCCEEDED","profile-event-2","A".repeat(43))))
                .isInstanceOf(ApiException.class).extracting(e->((ApiException)e).status().value()).isEqualTo(404);
        verifyNoInteractions(jdbc,orders);
    }
    @Test void productionOverridesDemoProfileAndSimulatorFlag() {
        var jdbc=mock(JdbcTemplate.class);var orders=mock(OrderService.class);
        var environment=new MockEnvironment().withProperty("auth.payment-simulator-enabled", "true");
        environment.setActiveProfiles("prod", "demo");
        var payments=new PaymentService(jdbc,orders,mock(InventoryService.class),new AuthTokens(),environment);
        assertThatThrownBy(()->payments.retry("MG-TEST",null,null,"retry-key-2"))
                .isInstanceOf(ApiException.class).extracting(e->((ApiException)e).status().value()).isEqualTo(404);
        assertThatThrownBy(()->payments.event(UUID.randomUUID(),null,null,new PaymentService.EventInput("SUCCEEDED","profile-event-3","A".repeat(43))))
                .isInstanceOf(ApiException.class).extracting(e->((ApiException)e).status().value()).isEqualTo(404);
        verifyNoInteractions(jdbc,orders);
    }
}
