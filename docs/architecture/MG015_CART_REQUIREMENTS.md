# MG-015 Cart & Server-Side Pricing Revalidation Requirements

**Owner:** BA / Architect (Review Lead)  
**Date:** 2026-11-17  
**Status:** SPECIFICATION & ARCHITECTURE REVIEW COMPLETE FOR CODEX IMPLEMENTATION  
**SRS Reference:** FR-CAR-01..10, BR-CAR-01, BR-PRC-01..02, BR-INV-01..04, FE-04, UC-04, NFR-SEC-01..16, ASVS 5.0 L2  
**Coordination Authority:** [TASK_BOARD.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/coordination/TASK_BOARD.md), [DECISIONS.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/coordination/DECISIONS.md)

---

## 1. Executive Summary & Core Architectural Invariants

MG-015 defines the Cart and Server-side Pricing Revalidation foundation for Mộc Gia Commerce. The Cart acts as a temporary, non-binding customer staging area for selected SKUs before entering Checkout.

In accordance with business rules, SRS requirements, and explicit Product Owner approvals, the following four invariants are inviolable across all backend and frontend layers:

> [!IMPORTANT]
> 1. **Cart does NOT lock price**: Prices displayed in the cart are indicative and ephemeral. The server re-evaluates effective channel prices on every cart fetch and mutation. Price changes are flagged to the user (`BR-CAR-01`, `BR-PRC-01`).
> 2. **Cart does NOT reserve stock**: Adding an item to the cart does not decrement inventory ATP (`on_hand - reserved - blocked`). Physical or virtual stock reservation occurs ONLY during Checkout submission with an expiring TTL (`BR-INV-01`, `BR-INV-02`, `UC-04`).
> 3. **Server values are strictly authoritative**: Clients submit only identifiers (`sku_id`, `quantity`, `service_ids`). Clients NEVER submit prices, discounts, or line totals. All pricing, availability, and totals are computed server-side (`FR-CAR-02`).
> 4. **Guest Checkout remains APPROVED**: Under approved decision `DEC-039`, visitors can browse, maintain a guest cart, and proceed directly to checkout without forcing account registration. Authenticated accounts gain persistent multi-device carts, saved addresses, and order history.

---

## 2. Cart Domain Model & State Transitions

### 2.1 Entity Relationship Overview

```mermaid
erDiagram
    app_user ||--o| cart : owns
    cart ||--o{ cart_item : contains
    sku ||--o{ cart_item : references
    product ||--o{ sku : has
    sku_price ||--o{ sku : prices
    inventory_item ||--o{ sku : tracks

    cart {
        uuid id PK
        uuid user_id FK "nullable for guest"
        varchar guest_token_hash "nullable for auth"
        varchar status "ACTIVE, MERGED, CONVERTED, ABANDONED"
        timestamptz created_at
        timestamptz updated_at
        timestamptz expires_at
    }

    cart_item {
        uuid id PK
        uuid cart_id FK
        uuid sku_id FK
        int quantity "1..10"
        jsonb selected_services "assembly, custom finish"
        decimal last_unit_price "snapshot of last seen price"
        timestamptz created_at
        timestamptz updated_at
    }
```

### 2.2 Cart Types & Identity Management

1. **Guest Cart**:
   - Associated with an unauthenticated visitor.
   - Identified by an opaque, high-entropy `cart_token` (32 random bytes or UUIDv4).
   - Stored in the browser via an `HttpOnly`, `SameSite=Lax`, path-scoped (`/api/v1/cart`), `Secure` (in prod) cookie named `MG_CART`.
   - The database persists only the SHA-256 hash (`guest_token_hash`) to prevent token leakage via database dumps.
   - **Inactivity TTL:** 14 days from the latest mutation or retrieval.

2. **Authenticated Cart**:
   - Bound directly to `app_user.id` through the verified JWT Bearer access token established in MG-014.
   - Accessible across any authenticated device/browser session.
   - **Inactivity TTL:** 30 days from the latest mutation.

---

## 3. Detailed Business Flows

### 3.1 Guest-to-User Cart Merge Flow (`FR-CAR-03`)

When a guest signs in or verifies a newly registered account, their client presents both the active `MG_CART` guest cookie and the authenticated Bearer token.

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant Frontend as Next.js Storefront
    participant API as Spring Boot API
    participant DB as PostgreSQL Database

    Customer->>Frontend: Logs in with credentials
    Frontend->>API: POST /api/v1/auth/login
    API-->>Frontend: 200 OK + JWT Access Token + MG_REFRESH cookie
    Note over Frontend,API: Frontend detects existing MG_CART cookie
    Frontend->>API: POST /api/v1/cart/merge (Bearer JWT, MG_CART cookie, CSRF)
    API->>DB: Lock User Cart & Guest Cart FOR UPDATE
    alt User has no active cart
        API->>DB: Reassign Guest Cart: user_id = auth_user.id, clear guest_token_hash
    else User already has active cart
        loop For each guest cart item
            alt SKU already in user cart
                API->>DB: Sum quantities: qty = min(MAX_QTY, user_qty + guest_qty)
            else SKU not in user cart
                API->>DB: Insert guest item into user cart
            end
        end
        API->>DB: Mark guest cart status = 'MERGED', expires_at = NOW()
    end
    API->>API: Re-run authoritative pricing & stock availability check
    API->>DB: Commit transaction
    API-->>Frontend: 200 OK + Merged Cart DTO + Set-Cookie: MG_CART=deleted
    Frontend-->>Customer: Display merged cart with conflict/notice alerts
```

**Merge Invariants:**
- **Merge Idempotency:** If `POST /api/v1/cart/merge` is repeated with an already-merged or expired `MG_CART`, the API returns the active user cart without duplicating items.
- **Quantity Overflow Handling:** If combined quantity exceeds maximum allowed per-line quantity (10 units), the quantity is clamped to 10, and a user-facing notice (`QUANTITY_CLAMPED_TO_LIMIT`) is returned.
- **Unavailable Items:** Any guest item whose SKU is currently inactive or deleted is retained with an `UNAVAILABLE` flag so the customer knows why it cannot be purchased.

### 3.2 Server-Side Repricing & Availability Engine (`FR-CAR-04`)

On every cart query (`GET /api/v1/cart`) and mutation (`POST/PATCH/DELETE`):
1. **Effective Price Lookup**:
   - Query `sku_price` where `channel = 'storefront'`, `effective_from <= NOW()`, and `(effective_to IS NULL OR effective_to > NOW())`.
   - Compute line subtotal: `current_unit_price * quantity`.
   - Compare `current_unit_price` with `cart_item.last_unit_price`:
     - If changed, compute difference and emit a line-level notice:
       ```json
       {
         "type": "PRICE_CHANGED",
         "old_unit_price": 12500000,
         "new_unit_price": 11900000,
         "difference": -600000,
         "severity": "INFO"
       }
       ```
     - Set cart-level flag: `has_price_changes: true`.
     - Update `cart_item.last_unit_price = current_unit_price` in the database.
2. **SKU Availability State Evaluation**:
   - Evaluate available-to-promise: `ATP = on_hand - reserved - blocked`.
   - Map each SKU to an authoritative availability status:
     - `AVAILABLE`: `ATP >= quantity`
     - `LOW_STOCK`: `0 < ATP < quantity` (or `ATP <= 3`)
     - `OUT_OF_STOCK`: `ATP == 0`
     - `MADE_TO_ORDER`: SKU flagged as made-to-order (`FR-CAT-08`, lead time applies)
     - `DISCONTINUED` / `UNPUBLISHED`: Product or SKU deactivated in catalog
3. **Checkout Feasibility Calculation**:
   - Cart `can_checkout` is `true` ONLY IF:
     - Cart contains at least 1 item (`total_items > 0`).
     - Every item has availability `AVAILABLE` or `MADE_TO_ORDER`.
     - No unacknowledged price changes exist if policy requires explicit acceptance.
   - If any line is `OUT_OF_STOCK` or `DISCONTINUED`, `can_checkout = false` and `checkout_blockers` array contains the offending SKU IDs.

### 3.3 Quantity Rules & Validation (`FR-CAR-09`)

- **Minimum Line Quantity:** 1 unit. Setting quantity to 0 triggers automatic line removal (or validation failure if sent via PATCH).
- **Maximum Line Quantity:** 10 units for retail furniture SKUs (configurable via system parameter).
- **Maximum Cart Distinct Lines:** 50 distinct SKUs per cart.
- **Input Sanitization:** Quantity MUST be a positive integer (`@Min(1) @Max(10)`). Decimals, negatives, non-numeric strings, and exponents (`1e5`) are rejected with `400 BAD_REQUEST`.

### 3.4 Cart Expiration & Abandonment (`FR-CAR-10`)

- Guest carts automatically expire after 14 days of dormancy.
- Expired guest carts return `404 NOT_FOUND` or are transparently recreated as empty carts with a new `MG_CART` token upon the next add-to-cart action.
- Background cleanup worker periodically purges carts with `expires_at < NOW() - INTERVAL '30 days'` to preserve database storage.

---

## 4. API Contract Specification (Proposed v0.4)

All responses conform to the standard Mộc Gia JSON envelope: `{ "data": ... }` or `{ "error": { "code", "message", "field_errors", "correlation_id" } }`.

### 4.1 Endpoints Summary

| Method | Path | Auth / Context | Description |
|---|---|---|---|
| `GET` | `/api/v1/cart` | Bearer OR `MG_CART` cookie | Retrieve active cart with authoritative repricing and stock checks. |
| `POST` | `/api/v1/cart/items` | Bearer OR `MG_CART` cookie + CSRF | Add a SKU to cart with requested quantity and services. |
| `PATCH` | `/api/v1/cart/items/{itemId}` | Bearer OR `MG_CART` cookie + CSRF | Update quantity or options for an existing line. |
| `DELETE` | `/api/v1/cart/items/{itemId}` | Bearer OR `MG_CART` cookie + CSRF | Remove an item from the cart. |
| `DELETE` | `/api/v1/cart` | Bearer OR `MG_CART` cookie + CSRF | Clear all items from the cart. |
| `POST` | `/api/v1/cart/merge` | Bearer JWT + `MG_CART` cookie + CSRF | Merge guest cart into authenticated customer cart upon login. |

### 4.2 Cart DTO Schema

```json
{
  "data": {
    "id": "c1f7a31b-7b24-4f81-a6e5-22d7d8e6a120",
    "cart_type": "GUEST",
    "items": [
      {
        "id": "item-9981",
        "sku_id": "b3e94f1c-77d0-4d98-89c0-82a17fbc8201",
        "product_id": "p-1001",
        "product_name": "Bàn trà tròn Chubu",
        "product_slug": "ban-tra-tron-chubu",
        "sku_code": "BAN-CHUBU-WALNUT-M",
        "thumbnail_url": "/images/products/chubu-thumb.jpg",
        "options": {
          "color": "Gỗ óc chó",
          "material": "Gỗ tự nhiên",
          "dimensions": "Đường kính 80cm, Cao 42cm"
        },
        "quantity": 2,
        "unit_price": 11900000,
        "line_subtotal": 23800000,
        "currency": "VND",
        "availability": "AVAILABLE",
        "available_quantity": 8,
        "lead_time_days": 3,
        "notices": [
          {
            "code": "PRICE_UPDATED",
            "message": "Giá sản phẩm đã được cập nhật từ 12.500.000₫ thành 11.900.000₫.",
            "old_unit_price": 12500000,
            "new_unit_price": 11900000,
            "severity": "INFO"
          }
        ]
      }
    ],
    "total_items": 2,
    "distinct_items": 1,
    "subtotal": 23800000,
    "estimated_shipping": 0,
    "estimated_installation": 0,
    "estimated_total": 23800000,
    "currency": "VND",
    "can_checkout": true,
    "checkout_blockers": [],
    "notices": [
      {
        "code": "PRICE_REVALIDATED",
        "message": "Giá giỏ hàng đã được đồng bộ với hệ thống thời gian thực.",
        "severity": "INFO"
      }
    ],
    "updated_at": "2026-11-17T12:00:00Z"
  }
}
```

---

## 5. Relationship Between Cart and Future Checkout

The Cart is an uncommitted staging entity. The transition from Cart to Checkout operates under strict safety gates:

1. **Pre-Checkout Validation (`POST /api/v1/checkout/initiate` or `validate`)**:
   - Cart must have `can_checkout == true`.
   - Re-runs real-time pricing and stock validation.
   - If price changed between viewing cart and clicking "Tiến hành đặt hàng", the client is redirected back to `/cart` with a clear notice.
2. **Order & Stock Reservation Separation**:
   - Stock reservation (`BR-INV-02`) does NOT occur when viewing or editing `/cart`.
   - Stock reservation is created ONLY when the customer confirms delivery details and commits to payment during Checkout Step 4 (`Review & Consent`), with a strict 15-minute expiration timer (`DEC-031`).
3. **Cart Conversion**:
   - Upon successful order creation, the Cart is marked `status = 'CONVERTED'` and its items are transferred into the immutable `order_item` snapshots (`BR-PRC-02`). The user/guest receives a clean empty cart for subsequent browsing.

---

## 6. Action Items & Boundaries for Codex Integration Lead

1. **Database Migration (`V4__cart_foundation.sql`)**:
   - Create `cart` and `cart_item` tables with appropriate UUID PKs, FK constraints, and indexes on `(user_id, status)` and `(guest_token_hash, status)`.
   - Migration MUST be version `V4` (or next sequential version after V2 catalog and V3 demo) to preserve `V1` and `V2` history.
2. **Backend Domain Implementation (`backend/src/main/java/com/mocgia/commerce/cart/`)**:
   - Implement `CartController`, `CartService`, and `CartStore`.
   - Integrate with `SkuPriceRepository` and `InventoryRepository` for authoritative lookups.
   - Enforce CSRF double-submit token on all cart mutation endpoints.
3. **Frontend Storefront Integration (`frontend/src/app/(customer)/cart/`)**:
   - Build `/cart` page and mini-cart drawer following the UX Specification in [MG015_CART_UI_DESIGN.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/design/MG015_CART_UI_DESIGN.md).
   - Consume `/api/v1/cart/**` using typed DTOs.
   - Maintain client-side optimism for quantity changes while gracefully handling server rejections.
