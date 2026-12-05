package com.mocgia.commerce.admin;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

final class AdminProductDtos {
    record Category(UUID id, String code, String slug, String name, UUID parentId, String status, int displayOrder) {}
    record Product(UUID id, String slug, String name, String description, UUID categoryId, String status, long version, UUID defaultSkuId) {}
    record Sku(UUID id, UUID productId, String skuCode, String status, String fulfillmentType, long version) {}
    record Price(UUID id, UUID skuId, BigDecimal amount, Instant effectiveFrom, Instant effectiveTo) {}
    record Media(UUID id, UUID productId, UUID skuId, String url, String alt, int width, int height, int displayOrder) {}
}
