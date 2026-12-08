package com.mocgia.commerce.admin;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import org.junit.jupiter.api.Test;

class AdminDashboardAovTest {
    @Test
    void roundsVndAovHalfUpAtScaleZero() {
        assertThat(AdminDashboardService.averageOrderValue(new BigDecimal("248140000"), 21))
                .isEqualByComparingTo("11816190");
        assertThat(AdminDashboardService.averageOrderValue(BigDecimal.ZERO, 0)).isEqualByComparingTo("0");
        assertThat(AdminDashboardService.averageOrderValue(new BigDecimal("248140000"), 1)).isEqualByComparingTo("248140000");
        assertThat(AdminDashboardService.averageOrderValue(new BigDecimal("100"), 4)).isEqualByComparingTo("25");
        assertThat(AdminDashboardService.averageOrderValue(new BigDecimal("1"), 3)).isEqualByComparingTo("0");
        assertThat(AdminDashboardService.averageOrderValue(new BigDecimal("5"), 2)).isEqualByComparingTo("3");
        assertThat(AdminDashboardService.averageOrderValue(new BigDecimal("4"), 2)).isEqualByComparingTo("2");
    }
}
