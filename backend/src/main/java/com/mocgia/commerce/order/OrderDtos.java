package com.mocgia.commerce.order;

import com.mocgia.commerce.checkout.CheckoutDtos.Item;
import com.mocgia.commerce.checkout.CheckoutDtos.Shipping;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class OrderDtos {
    private OrderDtos() {}
    public record Attempt(UUID id,String providerReference,String status,String amount,String currency,
                          Instant expiresAt,String simulationToken) {}
    public record Order(String orderNumber,String orderStatus,String paymentStatus,String paymentMethod,
            List<Item> items,Shipping shipping,String subtotal,String shippingFee,String total,String currency,
            String shippingLabel,Instant reservationExpiresAt,Instant createdAt,String fulfillmentStatus,
            String installationStatus,String returnStatus,String refundStatus,Attempt paymentAttempt,String guestAccessToken) {}
    public record History(List<Order> items,int page,int size,long total) {}
    public record Created(Order order,boolean replay) {}
}
