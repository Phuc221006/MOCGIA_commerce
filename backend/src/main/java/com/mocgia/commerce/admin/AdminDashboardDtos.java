package com.mocgia.commerce.admin;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public final class AdminDashboardDtos {
    private AdminDashboardDtos() {}
    public record Period(String from, String to, String timezone) {}
    public record AmountMetric(BigDecimal amount, String currency, boolean supported, String reason) {}
    public record CountMetric(long count, boolean supported, String reason) {}
    public record Summary(Period period, AmountMetric orderedGmv, AmountMetric capturedRealMoney,
            AmountMetric outstandingCod, AmountMetric simulatedPaid, CountMetric orderCount,
            AmountMetric averageOrderValue, CountMetric publishedProductCount) {}
    public record SalesPoint(String date, BigDecimal orderedGmv, BigDecimal simulatedPaid, long orderCount) {}
    public record SalesTrend(Period period, List<SalesPoint> points) {}
    public record StatusCount(String status, long count) {}
    public record OrderStatus(Period period, List<StatusCount> statuses) {}
    public record TopProduct(UUID productId, String productName, long units, BigDecimal orderedGmv) {}
    public record RecentOrder(String orderNumber, String orderStatus, String paymentStatus,
            String paymentMethod, BigDecimal total, String currency, String createdAt) {}
    public record InventoryAlert(UUID skuId, UUID productId, String skuCode, String productName,
            String fulfillmentType, long availableToPromise) {}
}
