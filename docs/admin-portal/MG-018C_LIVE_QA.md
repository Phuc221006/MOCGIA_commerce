# MG-018C — Live Retest Report Against Backend `a9b70a9`

**Date:** 2026-12-06  
**Backend Tested:** `feature/mg-018b-backend-recovery` (`a9b70a9218ff465cc20134ab8542333b2a1e90f5`)  
**Frontend Branch:** `feature/mg-018-product-frontend`  
**Status:** `BLOCKED — FRONTEND ALIGNED & BUILD PASS; 4 BACKEND DEFECTS FOUND ON a9b70a9`

---

## 1. Live E2E & RBAC Summary (Real PostgreSQL 17, Flyway V1–V8, OPERATIONS MFA)

| Flow | Result | Notes |
| --- | --- | --- |
| `npm run lint` + `npm run build` | **PASS** | 0 errors, all 32 routes compiled |
| `OPERATIONS` Login + TOTP MFA | **PASS** | Reached `/admin` via UI |
| Category Create (`/admin/categories`) | **PASS** | `CAT-QA-018C` persisted in PostgreSQL |
| Product `DRAFT` Create (`/admin/products/new`) | **PASS** | Redirected to `/admin/products/{id}` |
| SKU Create & Activate | **PASS** | `MG-QA-018C-SKU1` activated with full dimensions & package dimensions |
| Multipart PNG Upload + SVG Rejection | **PASS** | 2 PNGs uploaded (`POST /products/{id}/media`), `.svg` rejected (`400`) |
| Media Cover & Reorder | **FAIL (500)** | `MG-018C-DEFECT-03`: negative `display_order` violates `CHECK (display_order >= 0)` |
| Product List (`GET /api/v1/admin/products`) | **FAIL (500)** | `MG-018C-DEFECT-01`: ambiguous `name`/`slug` in `LEFT JOIN category` |
| Guest Image Visibility (`/api/v1/admin/media/assets/...`) | **FAIL (401)** | `MG-018C-DEFECT-02`: guest receives `401`, `naturalWidth === 0` on Storefront PDP |
| Pricing Create (`15.500.000 ₫`) | **PASS** | Persisted in `sku_price` |
| Publish Readiness & Publish | **PASS** | Blocked (`409 PUBLISH_NOT_READY`) without stock; `PUBLISHED` after stock seeded |
| Archive & Storefront Hide | **PASS** | `ARCHIVED` via UI; absent from `/api/v1/catalog/products` |
| Audit Log (`ADMIN`) | **PASS** | 42 events; `CATEGORY_CREATED`, `PRODUCT_CREATED`, `SKU_CREATED`, `SKU_ACTIVE`, `MEDIA_CHANGED`, `PRICE_CHANGED`, `PRODUCT_PUBLISHED`, `PRODUCT_ARCHIVED` present |
| RBAC & Negative QA | **PARTIAL** | `ADMIN`/`WAREHOUSE`/`CS`/`CUSTOMER` writes & forbidden reads return `403`; `PRODUCT_DUPLICATE`, `VERSION_CONFLICT`, `PRICE_OVERLAP`, `CATEGORY_CYCLE` verified; `ADMIN`/`WAREHOUSE` `GET /products` hit `500` (`MG-018C-DEFECT-01`) |
| Responsive (`768x1024`, `390x844`) & Storefront Regression | **PASS** | Zero `pageerror`, `hasOverflow: false` on `/`, `/catalog`, `/cart`, `/admin/products`, `/admin/categories`, `/admin/products/[id]` |

---

## 2. Backend Defects Identified on `a9b70a9`

1. **`MG-018C-DEFECT-01` (P0):** `GET /api/v1/admin/products` returns `500 INTERNAL_ERROR` (`AdminProductService.java:31` uses unqualified `lower(name)` / `lower(slug)` with `LEFT JOIN category c`).
2. **`MG-018C-DEFECT-02` (P0):** `GET /api/v1/admin/media/assets/{filename}` returns `401 UNAUTHENTICATED` to guests (`AuthSecurity.java` requires auth on `/api/v1/admin/media/**`).
3. **`MG-018C-DEFECT-03` (P1):** `POST /api/v1/admin/media/{id}/cover` and `PUT /api/v1/admin/products/{id}/media/reorder` return `500 INTERNAL_ERROR` (`AdminProductService.java:49,51` sets `display_order = -(display_order + 1)` violating `CHECK (display_order >= 0)`).
4. **`MG-018C-DEFECT-04` (P2):** `POST /api/v1/admin/skus/{id}/activate` returns `500 INTERNAL_ERROR` instead of `409` when SKU lacks package dimensions/weight (`AdminProductService.java:41`).
