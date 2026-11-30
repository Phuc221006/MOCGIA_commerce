package com.mocgia.commerce.catalog;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class CatalogDtos {
    private CatalogDtos() {}
    public record Envelope<T>(T data, Meta meta) {}
    public record Meta(String contractVersion, String dataSource, Instant asOf, Instant availabilityExpiresAt) {}
    public record Money(String amount, String currency) {}
    public record Media(String id, String url, String alt, int width, int height, int order) {}
    public record LeadTime(int min, int max) {}
    public record Availability(String status, String label, Instant asOf, Instant expiresAt, LeadTime leadTimeDays) {}
    public record PriceRange(Money min, Money max) {}
    public record Rating(java.math.BigDecimal average, int count) {}
    public record Card(String id, String slug, String name, String categoryId, String categoryLabel,
            List<String> roomIds, List<String> styleIds, String subtitle, String materialId, String materialLabel,
            String colorId, String colorLabel, Media image, String representativeSkuId, PriceRange priceRange,
            String priceStatus, Availability availability, Rating rating) {}
    public record FacetValue(String id, String label, int count) {}
    public record Facet(String id, String label, List<FacetValue> values, Object range) {}
    public record Pagination(int page, int pageSize, int totalItems, int totalPages) {}
    public record AppliedQuery(String q, String sort, Map<String,List<String>> values, Map<String,Map<String,String>> ranges) {}
    public record Listing(List<Card> items, List<Facet> facets, Pagination pagination, AppliedQuery appliedQuery) {}
    public record Dimensions(int width, int depth, int height) {}
    public record QuantityPolicy(int minimum, int maxPerOrder) {}
    public record ProductSku(String id, String code, Map<String,String> optionValueIds, Money price, String priceStatus,
            List<Media> media, Dimensions dimensionsMm, Dimensions packageDimensionsMm, int weightGrams,
            String materialId, String materialLabel, String colorId, String colorLabel, String fulfillmentType,
            Availability availability, QuantityPolicy quantityPolicy, Object returnPolicy, boolean madeToOrderAcknowledgementRequired) {}
    public record OptionValue(String id, String label, String swatch) {}
    public record Option(String id, String label, List<OptionValue> values) {}
    public record Category(String id, String label, String slug) {}
    public record Seo(String title, String description, String canonicalPath) {}
    public record Detail(String id, String slug, String name, String description, Category category,
            List<String> roomIds, List<String> styleIds, Seo seo, List<Media> media, List<Option> options,
            List<ProductSku> skus, String defaultSkuId, String selectedSkuId, String selectionNotice,
            String warranty, List<String> careInstructions, Object measurementGuide, Rating rating, List<String> relatedProductSlugs) {}
}
