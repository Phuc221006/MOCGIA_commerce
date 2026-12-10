package com.mocgia.commerce.order;

import com.mocgia.commerce.checkout.CheckoutDtos.Item;
import com.mocgia.commerce.checkout.CheckoutDtos.Shipping;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class AdminOrderDtos {
    private AdminOrderDtos() {}
    public record Page(List<Summary> items, int page, int size, long total, int totalPages) {}
    public record Summary(String orderNumber, String orderStatus, String paymentStatus,
            String paymentMethod, String fulfillmentStatus, String total, String currency, Instant createdAt) {}
    public record Event(String eventType, Map<String, Object> details, Instant createdAt) {}
    public record Detail(String orderNumber, String orderStatus, String paymentStatus,
            String paymentMethod, String fulfillmentStatus, List<Item> items, Shipping shipping,
            String subtotal, String shippingFee, String total, String currency,
            Instant reservationExpiresAt, Instant createdAt, List<Event> events) {}
}
