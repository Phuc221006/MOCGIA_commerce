package com.mocgia.commerce.cart;

import java.util.List;
import java.util.UUID;

public final class CartDtos {
    private CartDtos() {}
    public record Envelope<T>(T data) {}
    public record Item(UUID id,UUID skuId,String skuCode,String productName,String productSlug,String imageUrl,
            String variant,int quantity,int maxQuantity,String currentUnitPrice,String previousUnitPrice,String subtotal,
            String availability,List<String> warnings) {}
    public record Cart(List<Item> items,String subtotal,String discounts,String estimatedTotal,String currency,
            String totalsLabel,int totalItems,boolean canCheckout,List<String> warnings) {}
    public record Result(Cart cart,String newGuestToken,boolean clearGuestToken) {}
}
