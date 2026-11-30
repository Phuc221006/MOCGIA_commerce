# MG-013B Catalog, Pricing & Inventory Verification Plan

**Owner:** QA / Security (Review Lead / Antigravity)  
**Date:** 2026-11-17  
**Status:** VERIFICATION PLAN COMPLETE — EXECUTION BLOCKED PENDING BACKEND IMPLEMENTATION  
**SRS Reference:** FR-CAT-01..11, FR-SRH-01..07, FR-PDP-01..10, BR-CAT-01..04, BR-PRC-01..02, BR-INV-01..04, NFR-SEC-01..16, NFR-A11Y-01..05  
**Coordination Authority:** [TASK_BOARD.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/coordination/TASK_BOARD.md), [BLOCKERS.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/coordination/BLOCKERS.md)

---

## 1. Scope & Execution Boundary

This verification plan specifies the mandatory test matrix, automated assertion procedures, and security audit rules for **MG-013B (Catalog, Pricing & Inventory Backend Foundation)**.

> [!WARNING]
> **Execution Status**:
> All test cases in this plan are currently **BLOCKED**. Inspection of the codebase reveals that backend packages `catalog`, `pricing`, and `inventory` contain only `package-info.java`, Flyway contains only `V1__auth_foundation.sql`, and the storefront routes read mock data from `frontend/src/lib/catalog.ts`.
> 
> No test in this matrix can be marked as PASS until Codex delivers the PostgreSQL migration `V2`, Spring Boot REST controllers, and live frontend integration.

---

## 2. Comprehensive 12-Pillar Verification Matrix

| Test ID | Area Under Verification | Test Objective & Execution Procedure | Acceptance Threshold & DB Assertion | Severity on Failure | Current Status |
|---|---|---|---|---|---|
| **VER-01** | **SKU Uniqueness** | Attempt inserting two SKUs with identical `sku_code` (e.g., `MG-CHAIR-01`) across different products. | Database raises unique constraint violation (`23505`); duplicate row rejected atomically. | **Critical** | **BLOCKED** (No SKU table) |
| **VER-02** | **Duplicate Variant Combinations** | Insert two SKUs for the same Product with identical option key-value tuples, permuting attribute order (`{A:1, B:2}` vs `{B:2, A:1}`). | Database raises unique constraint violation on canonical tuple representation; no orphan rows. | **Critical** | **BLOCKED** (No option tables) |
| **VER-03** | **Unpublished Products** | Query `GET /api/v1/products` and `/api/v1/products/{slug}` for products with status `DRAFT` or `ARCHIVED`. | Catalog list excludes unpublished rows; detail route returns public `404 NOT_FOUND` with error envelope. | **High** | **BLOCKED** (No Catalog API) |
| **VER-04** | **Server-Authoritative Pricing** | Transmit client request with manipulated price payload (e.g., `{ price: 1000 }`). | Server ignores client price; returns authoritative price from `sku_price` table. | **Critical** | **BLOCKED** (No Pricing module) |
| **VER-05** | **Effective Price History** | Insert adjacent effective price intervals `[T0, T1)` and `[T1, T2)`. Then attempt inserting overlapping interval `[T0.5, T1.5)`. | Adjacent intervals succeed; overlapping interval fails constraint check or transaction rollback. Historical prices preserved. | **High** | **BLOCKED** (No Price table) |
| **VER-06** | **ATP Calculations** | Query SKU availability when `on_hand = 10, reserved = 3, blocked = 2` (ATP = 5). Attempt setting `reserved = 11`. | ATP calculated as 5 (`in_stock`). Negative ATP update rejected by `CHECK (on_hand >= reserved + blocked)`. | **Critical** | **BLOCKED** (No Inventory module) |
| **VER-07** | **Invalid Query Parameters** | Submit queries with unknown keys (`?foo=bar`), malformed integers (`?page=abc`), negative numbers (`?minPrice=-100`). | Server returns `400 BAD_REQUEST` with structured `field_errors` and `correlation_id`. | **Medium** | **BLOCKED** (No API endpoints) |
| **VER-08** | **Pagination Limits** | Test boundary query values: `page=0`, `pageSize=0`, `pageSize=49`, and `page=9999` (beyond last page). | `page=0` and `pageSize=49` rejected with `400`; `page=9999` returns `200 OK` with `items: []` and total count. No clamping. | **Medium** | **BLOCKED** (No API endpoints) |
| **VER-09** | **Catalog Filters (Same-SKU)** | Product P has SKU 1 (Beige, 10M) and SKU 2 (Black, 20M). Query `?color=be&minPrice=15000000`. | Product P is NOT returned because no single SKU satisfies both conditions simultaneously (`FR-SRH-04/05`). | **High** | **BLOCKED** (No API endpoints) |
| **VER-10** | **PDP Variant Resolution** | Request `/products/sofa-nang?color=be&size=m`. Then request `/products/sofa-nang?color=be&size=xxx`. | Valid combination resolves exact `selectedSkuId`; invalid combination returns `selectedSkuId: null` + `SKU_UNAVAILABLE` notice. | **High** | **BLOCKED** (No API endpoints) |
| **VER-11** | **PostgreSQL Migration** | Apply Flyway migration `V2__catalog_foundation.sql` over existing `V1__auth_foundation.sql` and on an empty test database. | Migration applies cleanly with 0 errors; tables, constraints, foreign keys, and indexes verified in `information_schema`. | **Critical** | **BLOCKED** (No V2 migration) |
| **VER-12** | **Frontend Fixture Removal** | Inspect Next.js runtime network requests on `/catalog` and `/products/[slug]`. Disconnect API to test error state. | Pages fetch from `/api/v1/products`; `catalog.ts` mock array is removed; API failure shows error panel (no silent fallback). | **High** | **BLOCKED** (Fixtures still in use) |

---

## 3. Concrete Test Procedures & Assertion Scripts

### 3.1 Procedure for VER-05 (Price Overlap & Immutability)
```sql
-- Step 1: Create base price
INSERT INTO sku_price (id, sku_id, channel, base_price, effective_from, effective_to)
VALUES (gen_random_uuid(), 'sku-1', 'storefront', 18900000, '2026-01-01 00:00:00Z', '2026-06-01 00:00:00Z');

-- Step 2: Attempt overlapping price (Expected: EXCLUSION / CONSTRAINT ERROR)
INSERT INTO sku_price (id, sku_id, channel, base_price, effective_from, effective_to)
VALUES (gen_random_uuid(), 'sku-1', 'storefront', 16900000, '2026-03-01 00:00:00Z', '2026-09-01 00:00:00Z');
-- Assertion: Must fail with constraint violation or transaction rollback
```

### 3.2 Procedure for VER-06 (ATP Non-Negativity)
```sql
-- Step 1: Initialize balance
INSERT INTO inventory_balance (id, sku_id, warehouse_id, on_hand, reserved, blocked)
VALUES (gen_random_uuid(), 'sku-1', 'wh-1', 5, 2, 0);

-- Step 2: Attempt illegal reservation exceeding on_hand (Expected: CHECK CONSTRAINT VIOLATION)
UPDATE inventory_balance
SET reserved = 6
WHERE sku_id = 'sku-1';
-- Assertion: Fails with CHECK constraint violation on ATP (5 - 6 - 0 = -1 < 0)
```

### 3.3 Procedure for VER-09 (Same-SKU Filter Conjunction)
```http
GET /api/v1/products?color=be&minPrice=15000000 HTTP/1.1
Host: localhost:8080
Accept: application/json

# Assertion:
# Response data.items MUST NOT include products whose Beige SKU is < 15M,
# even if another SKU under the same product (e.g. Leather) is > 15M.
```

---

## 4. Blockers & Handoff Criteria for Codex

To unblock QA verification, Codex must deliver:
1. **Migration Artifact**: `backend/src/main/resources/db/migration/schema/V2__catalog_foundation.sql` containing tables: `product`, `sku`, `category`, `sku_option_value`, `sku_price`, `inventory_balance`.
2. **Backend Services & REST Endpoints**:
   - `GET /api/v1/products` (Catalog list with filtering, sorting, pagination, facet aggregation).
   - `GET /api/v1/products/{slug}` (Product detail with variant resolution).
3. **Frontend API Client**:
   - Replace `frontend/src/lib/catalog.ts` hardcoded products with `frontend/src/lib/catalog-api.ts`.
   - Wire `/catalog` and `/products/[slug]` to live API responses.
   - Implement asynchronous loading and API error recovery states.

Upon receipt of the handoff commit, Antigravity QA will execute the 12 verification test suites against the running PostgreSQL database and Next.js storefront.
