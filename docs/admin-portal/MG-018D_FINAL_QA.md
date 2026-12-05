# MG-018D — Independent Final Retest Report

**Date:** 2026-12-06  
**Backend Tested SHA:** `0dfb7c5ad2ae3b13d8f6d105eefe7fa8ed7de51c` (`origin/feature/mg-018b-backend-recovery`, PR #12)  
**Frontend Branch:** `feature/mg-018-product-frontend`  
**Database & Runtime:** Ephemeral PostgreSQL 17 (`Flyway V1–V8`, `local,demo`), Spring Boot (`8081`), Next.js `16.4.6` production build (`3006`), Playwright Chromium  
**Overall Status:** `BLOCKED — 2/4 MG-018C DEFECTS RESOLVED; 2 REMAINING + 1 NEW CHECKOUT GATE DEFECT`

---

## 1. Defect Retest Matrix (vs MG-018C)

| Defect ID | Description | Status on `0dfb7c5` | Evidence |
| --- | --- | --- | --- |
| `MG-018C-DEFECT-01` | `GET /api/v1/admin/products` 500 ambiguous `name`/`slug` | **RESOLVED** | `page0Status: 200` (20 items), `page1Status: 200` (11 items, `totalItems: 31`), `searchStatus: 200` (`q=ban`, 8 items) |
| `MG-018C-DEFECT-02` | `GET /api/v1/admin/media/assets/{filename}` 401 for guests | **RESOLVED** | `guestAssetStatus: 200`; `guestStorefrontPdpImageLoaded: true` (`naturalWidth > 0` on `/products/{slug}`) |
| `MG-018C-DEFECT-03` | `POST /media/{id}/cover` & `PUT /products/{id}/media/reorder` 500 | **OPEN (UNRESOLVED)** | `coverStatus: 500`, `reorderStatus: 500` (`AdminProductService.java:49,51` negative `display_order` violates `CHECK (display_order >= 0)`) |
| `MG-018C-DEFECT-04` | `POST /skus/{id}/activate` 500 instead of 409 when missing dimensions | **OPEN (UNRESOLVED)** | `missingDimensionsActivateStatus: 500` (`INTERNAL_ERROR`); valid SKU with full dimensions returns `200` |
| `MG-018D-DEFECT-05` (New) | Admin-created products have `is_demo = false`, causing `POST /api/v1/checkout/quote` to reject with `409 CHECKOUT_UNAVAILABLE` | **OPEN (NEW)** | `CheckoutService.java:102` gates checkout on `p.is_demo = true`; `AdminProductService.createProduct` leaves `is_demo = false` |

---

## 2. Live E2E, RBAC, Audit & UI Quality Summary

| Area | Result | Evidence |
| --- | --- | --- |
| Product List, Search, Pagination | **PASS** | `page0` (20), `page1` (11), `totalItems: 31`, `search` (`q=ban`, 8) all HTTP `200` |
| Product Create -> SKU -> Media -> Price -> Publish | **PASS** | Created category `CAT-QA-018D`, product `DRAFT` -> valid SKU `MG-QA-018D-GOOD` (`200`) -> 2 PNGs uploaded -> price `15.500.000 ₫` -> `PUBLISHED` |
| Image Upload & Guest PDP Visibility | **PARTIAL_PASS** | Multipart PNG upload (`2` files) & guest PDP image display **PASS** (`200`, `naturalWidth > 0`); `cover` (`500`) & `reorder` (`500`) **FAIL** |
| SKU Validation | **PARTIAL_PASS** | Valid SKU activation `200`; missing-dimensions SKU returns `500 INTERNAL_ERROR` instead of `409` |
| Purchase E2E (COD & Simulator) | **PARTIAL_PASS** | Without `is_demo=true`, `checkout/quote` returns `409 CHECKOUT_UNAVAILABLE`. With QA fixture `is_demo=true`: COD order `MG-B3CF64F45CAA4708BD06` (`201`, `CONFIRMED`/`UNPAID`, preserved after Archive) & Simulator order `MG-466626FED06B479693C8` (`201`) created (`demo/payments/.../events` with `"CAPTURED"` returned `400`) |
| Archive & Order History | **PASS** | Product archived via UI (`ARCHIVED`); COD order `MG-B3CF64F45CAA4708BD06` preserved (`200`, items intact) |
| RBAC (4 Staff Roles + Customer) | **PASS** | `ADMIN` catalog/pricing read `200`, catalog write `403`; `WAREHOUSE` catalog read `200`, write `403`; `CUSTOMER_SERVICE` pricing read `200`, catalog read `403`; `CUSTOMER` `403` |
| Audit Log (`ADMIN`) | **PASS** | `38` events; `CATEGORY_CREATED`, `PRODUCT_CREATED`, `SKU_CREATED`, `MEDIA_CHANGED`, `PRICE_CHANGED`, `PRODUCT_PUBLISHED`, `PRODUCT_ARCHIVED` present |
| Frontend Build & Responsive QA | **PASS** | `npm run lint` & `npm run build` PASS; `768x1024` & `390x844` `hasOverflow: false`; Storefront `/`, `/catalog`, `/cart` HTTP `200`, `hasOverflow: false`, `pageErrors: []` |
