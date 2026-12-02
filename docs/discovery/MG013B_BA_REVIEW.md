# MG-013B Catalog, Pricing & Inventory Backend Review

**Owner:** BA / Architect (Review Lead / Antigravity)  
**Date:** 2026-11-17  
**Status:** REVIEW HANDOFF COMPLETE — IMPLEMENTATION BLOCKED BY MISSING RUNTIME FOUNDATION  
**SRS Reference:** FR-CAT-01..11, FR-SRH-01..07, FR-PDP-01..10, BR-CAT-01..04, BR-PRC-01..02, BR-INV-01..04, BR-CAR-01, BR-CHK-01, DR-01/02  
**Coordination Authority:** [TASK_BOARD.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/coordination/TASK_BOARD.md), [DECISIONS.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/coordination/DECISIONS.md), [BLOCKERS.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/coordination/BLOCKERS.md)

---

## 1. Executive Summary & Review Scope

This review establishes the formal BA / Architecture assessment of **MG-013B (Catalog, Pricing & Inventory Backend Foundation)**. The objective is to verify that the proposed backend domain boundaries, pricing rules, inventory formulas, and API contracts conform to Mộc Gia SRS v1.0, and to evaluate current repository readiness.

> [!IMPORTANT]
> **Repository Reality Check**:
> Inspection of the working tree confirms that **no Catalog, Pricing, or Inventory implementation currently exists in the backend**. The packages `backend/src/main/java/com/mocgia/commerce/{catalog, pricing, inventory}` contain only `package-info.java`. Database migrations in `backend/src/main/resources/db/migration/schema/` contain only `V1__auth_foundation.sql`. The frontend routes `/catalog` and `/products/[slug]` currently read hardcoded mock fixtures in `frontend/src/lib/catalog.ts`.
> 
> Therefore, this review is an **architectural specification and readiness gate**. All runtime and integration checks are recorded as **BLOCKED** until Codex delivers the backend foundation.

---

## 2. Product vs. SKU Domain Boundaries (`FR-CAT-01..04`, `BR-CAT-01..04`)

### 2.1 Entity Role Separation

```mermaid
classDiagram
    class Product {
        +UUID id
        +String slug
        +String name
        +String description
        +UUID categoryId
        +String room
        +String style
        +ProductStatus status
        +Integer displayRank
        +DateTime publishedAt
    }

    class SKU {
        +UUID id
        +UUID productId
        +String skuCode
        +String barcode
        +FulfillmentType fulfillmentType
        +PackageDimensions packageDimensions
        +Weight packageWeight
        +SKUStatus status
    }

    class SKUOptionValue {
        +UUID id
        +UUID skuId
        +String attributeKey
        +String attributeValue
    }

    class SKUPrice {
        +UUID id
        +UUID skuId
        +String channel
        +Decimal basePrice
        +DateTime effectiveFrom
        +DateTime effectiveTo
    }

    class InventoryBalance {
        +UUID id
        +UUID skuId
        +UUID warehouseId
        +Integer onHand
        +Integer reserved
        +Integer blocked
        +Integer atp
    }

    Product "1" *-- "1..*" SKU : has variants
    SKU "1" *-- "1..*" SKUOptionValue : defines tuple
    SKU "1" *-- "0..*" SKUPrice : effective history
    SKU "1" *-- "0..*" InventoryBalance : stock per warehouse
```

1. **Product (SPU - Standard Product Unit)**:
   - **Role**: Merchandising aggregate, marketing identity, and routing anchor.
   - **Owns**: Canonical URL slug (`/products/[slug]`), title, editorial description, category hierarchy node, room/style tags, brand attributes, and display ranking.
   - **Publishing Invariant (`BR-CAT-01`)**: A Product CANNOT transition to `PUBLISHED` unless it possesses at least ONE valid, active SKU with defined options, packaging dimensions, an effective price, and valid inventory record.
   - **Non-Saleable**: Products cannot be placed into carts, ordered, or priced directly.

2. **SKU (Stock Keeping Unit)**:
   - **Role**: The unique saleable inventory unit.
   - **Owns**: Globally unique `sku_code`, barcode/EAN, physical and packaging dimensions (`length_mm`, `width_mm`, `height_mm`), package weight (`weight_g`) (mandatory under SRS 8.2.1 / `FR-CAT-04`), fulfillment category (`IN_STOCK`, `MADE_TO_ORDER`, `TRANSFER`), and option attribute bindings.
   - **Global Uniqueness Invariant (`BR-CAT-02`)**: `sku.sku_code` MUST be globally unique across all products in the database. A discontinued SKU code can never be reassigned.
   - **Variant Tuple Uniqueness Invariant (`BR-CAT-03`)**: Within a single Product, the complete set of attribute key-value pairs (e.g., `{color: 'Walnut', size: 'M', material: 'Oak'}`) MUST be unique. Variant options canonicalize to an order-independent set representation so that reordering keys does not permit duplicate variants.

---

## 3. Price Effective-Date & Channel Rules (`BR-PRC-01..02`)

### 3.1 Mathematical Interval Definition

Base prices are channel-specific, time-delimited, and immutable:

$$\text{ActivePrice}(SKU, \text{channel}, T) = \{ P \mid P.sku\_id = SKU \land P.channel = \text{channel} \land P.effective\_from \le T < P.effective\_to \}$$

Where $P.effective\_to = \infty$ (or SQL `NULL`) denotes an indefinite current price.

### 3.2 Invariants & Rules

1. **No Temporal Overlap (`BR-PRC-01`)**:
   - For any pair of prices $(P_1, P_2)$ for the same `(sku_id, channel)`:
     $$[P_1.effective\_from, P_1.effective\_to) \cap [P_2.effective\_from, P_2.effective\_to) = \emptyset$$
   - Enforced in PostgreSQL via a exclusion constraint or serialized transactional update.
2. **Immutability & Audit Trail**:
   - Price records are NEVER updated in place. Modifying an active price closes the existing record (`SET effective_to = NOW()`) and inserts a successor record (`effective_from = NOW()`).
   - Order items store prices, discounts, and tax as an immutable snapshot (`BR-PRC-02`), ensuring historical financial auditability regardless of catalog changes.
3. **Missing Price Handling**:
   - If no price row satisfies $T$, the API returns `price: null` and `priceStatus: "unavailable"`.
   - The system NEVER defaults a missing price to `0`, negative numbers, or fixture values.
   - An SKU with `priceStatus: "unavailable"` cannot be added to cart or purchased.

---

## 4. Inventory ATP Rules & Qualitative Exposure (`BR-INV-01..04`)

### 4.1 Available-to-Promise (ATP) Formula

$$\text{ATP} = \text{on\_hand} - \text{reserved} - \text{blocked}$$

- **Non-Negativity Invariant (`BR-INV-01`, `BR-INV-04`)**:
  - ATP MUST NEVER be negative ($\text{ATP} \ge 0$).
  - Enforced via database `CHECK (on_hand >= reserved + blocked)` on the `inventory_balance` table.
- **Reservation Boundary (`BR-INV-02`, `BR-CAR-01`)**:
  - Browsing, searching, and adding SKUs to Cart NEVER allocate or hold stock.
  - Reservations (`reserved`) are created ONLY upon Checkout commitment with a 15-minute expiring TTL (`DEC-031`).

### 4.2 Qualitative Public Exposure Contract (`FR-PDP-03`)

To prevent competitor scraping and protect warehouse operational security, the public storefront API **NEVER exposes raw numerical balances** (`on_hand`, `reserved`, `blocked`, or integer `atp`). It exposes strictly qualitative mapped states:

| Internal Condition | Public Availability State | Storefront UX Presentation |
|---|---|---|
| $\text{ATP} > 3$ | `in_stock` | "Có sẵn hàng" (In stock, normal fulfillment) |
| $0 < \text{ATP} \le 3$ | `low_stock` | "Chỉ còn lại vài sản phẩm" (Low stock urgency notice) |
| $\text{ATP} == 0 \land \text{fulfillment} == \text{MADE\_TO\_ORDER}$ | `made_to_order` | "Đặt làm thủ công (7-14 ngày)" (MTO lead-time disclosure) |
| $\text{ATP} == 0 \land \text{fulfillment} \ne \text{MADE\_TO\_ORDER}$ | `out_of_stock` | "Tạm hết hàng" (Out of stock, purchase disabled) |
| $\text{SKU inactive or Product unpublished}$ | `unavailable` | "Ngừng kinh doanh" (Discontinued / unavailable) |

---

## 5. Catalog & Product Detail API Contract Review (v0.3 Baseline)

Review of `docs/api/CATALOG_PRODUCT_API_CONTRACT.md` against SRS requirements:

### 5.1 Query & Filter Semantics (`FR-SRH-01..07`)
1. **Parameter Wire Format**:
   - Standard SRS snake_case error keys: `field_errors`, `correlation_id`.
   - Strict query validation: Rejects unknown keys, duplicate singletons, and malformed numeric parameters with structured `400 BAD_REQUEST`.
2. **Facet Conjunction Rules (`FR-SRH-04/05`)**:
   - **OR** within the same repeated facet: `?color=be,xam` matches products having variants in Be OR Xám.
   - **AND** across different facet groups: `?category=sofa&material=vai` matches Sofa AND Fabric.
   - **Same-SKU Conjunction Invariant**: Multi-attribute filtering (e.g., `?color=be&minPrice=15000000`) MUST match against the **same SKU**, preventing false positive matches where Product has a cheap Black SKU and an expensive Beige SKU.
3. **Pagination & Offset Stability**:
   - Bounds: `page >= 1`, `1 <= pageSize <= 48` (default 24).
   - Pages beyond result total return `200 OK` with `items: []` and accurate `total_elements`; no silent clamping or 500 errors.

### 5.2 PDP Variant Resolution Semantics (`FR-PDP-01..10`)
1. **Selected SKU Resolution**:
   - `GET /api/v1/products/{slug}` optionally takes `?sku=MG-CODE` or `?color=be&size=m`.
   - If query matches a valid active SKU: `selectedSkuId` is set, returning the exact media gallery, effective price, and qualitative availability for that SKU.
   - If query specifies an invalid or inactive option combination: Server returns `200 OK` with `selectedSkuId: null`, `selectionNotice: "SKU_UNAVAILABLE"`, and list of available option matrices. It NEVER silently substitutes another variant.

---

## 6. Blockers & Action Items for Codex Integration Lead

| Blocker ID | Domain | Impact | Required Codex Implementation |
|---|---|---|---|
| **MG013B-B01** | Backend | **Critical Blocker** | Implement `Product`, `SKU`, `Category`, `Price`, and `Inventory` entities, repositories, and services in `com.mocgia.commerce.catalog/pricing/inventory`. |
| **MG013B-B02** | Database | **Critical Blocker** | Author Flyway migration `V2__catalog_foundation.sql` (after `V1__auth_foundation.sql`) with tables, foreign keys, unique constraints, and check constraints. |
| **MG013B-B03** | Frontend | **High** | Replace typed mock fixtures in `frontend/src/lib/catalog.ts` with API client calls to `GET /api/v1/products` and `/api/v1/products/{slug}`. |
| **MG013B-B04** | API | **High** | Implement Spring MVC REST controllers matching contract v0.3 with standard Mộc Gia JSON error envelopes. |

---

## 7. BA Gate Decision

MG-013B is **BLOCKED for production readiness pending Codex backend implementation**. The requirements, domain boundaries, pricing invariants, and API contracts are fully validated and approved. Proceeding with Cart (MG-015) implementation is strictly dependent on completing this catalog authority foundation (`DEC-MG015-001`).
