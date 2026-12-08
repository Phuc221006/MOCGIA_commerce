package com.mocgia.commerce.inventory;

import java.util.List;
import java.util.UUID;

public final class InventoryDtos {
    private InventoryDtos() {}
    public record Balance(UUID skuId, UUID warehouseId, String skuCode, String productName,
            long onHand, long reserved, long blocked, long availableToPromise, long version, String updatedAt) {}
    public record Summary(long skuCount, long warehouseCount, long onHand, long reserved, long blocked,
            long availableToPromise, long lowStockCount) {}
    public record Page(List<?> items, int page, int pageSize, long total, int totalPages) {}
}
