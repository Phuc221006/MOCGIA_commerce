# MG-018B — Frontend Contract Alignment & Live QA Integration Report

**Date:** 2026-12-05  
**Branch:** `feature/mg-018-product-frontend`  
**Status:** `BLOCKED — CONTRACT ALIGNMENT & BUILD PASS; LIVE PRODUCT E2E BLOCKED BY BACKEND AuthSecurity.java (403 ACCESS_DENIED)`

---

## 1. Contract Alignment Summary (`ADMIN_PRODUCT_API_CONTRACT.md` & `AdminProductController.java`)

Aligned [admin-product-api.ts](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce-mg-018-fe/frontend/src/lib/admin-product-api.ts) and all Admin Product/Category pages & tabs with the actual merged backend (`origin/feature/mg-017b-admin-foundation` @ `3b31263`):

| Area | Before (MG-018 UI Draft) | Aligned (MG-018B) |
| --- | --- | --- |
| Product / Category / SKU Update | `PATCH` | `PUT /api/v1/admin/products/{id}`, `PUT /categories/{id}`, `PUT /skus/{id}` (with `version` for product & SKU) |
| Product List Query & Pagination | `q`, 1-based `page` | `search`, 0-based `page` (`page=0`), `pageSize=20`, `status`; maps `{ items, page, pageSize, totalItems }` |
| Snake_case DTO Mapping | Assumed camelCase | Maps PostgreSQL `jdbc.queryForList` snake_case fields (`category_id`, `sku_code`, `fulfillment_type`, `display_order`, `effective_from`, `effective_to`, etc.) |
| Pricing Endpoints | `/products/{id}/pricing` | `GET /skus/{id}/prices` & `POST /skus/{id}/prices` |
| Media Endpoints | `PATCH /products/{id}/media/reorder`, XHR multipart | `POST /products/{id}/media` (managed HTTPS JSON `{ url, alt, width, height, displayOrder, skuId }`), `POST /media/{id}/cover`, `POST /media/{id}/reorder`, `DELETE /media/{id}`; local drag/drop preview only (no fake upload success) |
| Unimplemented Endpoints Removed | `/attributes`, `/products/{id}/publish-readiness` | Removed; readiness preview computed from loaded category/SKUs/media/prices and validated server-side via `POST /products/{id}/publish` |
| Permissions (`types.ts`) | Included `WAREHOUSE`/`CUSTOMER_SERVICE` | Restricted `products` & `categories` nav items to `["ADMIN", "OPERATIONS"]` matching `AdminAuthorization.requireCatalogRead` |
| Error Handling (`formatCatalogError`) | Generic error text | Explicit handling for `VERSION_CONFLICT`, `PRICE_OVERLAP`, `CATEGORY_CYCLE`, `CATEGORY_IN_USE`, `PUBLISH_NOT_READY`, `SKU_IDENTITY_IMMUTABLE`, `INVALID_MEDIA_URL`, `PRODUCT_DUPLICATE`, `CATEGORY_DUPLICATE` |

---

## 2. Blocking Defect Found During Live QA

### `MG-018B-DEFECT-01` (P0 Blocker) — `AuthSecurity.java` Denies All MG-018 Admin Product Endpoints
- **File:** `backend/src/main/java/com/mocgia/commerce/identity/AuthSecurity.java` (lines 80–82)
- **Observed Behavior:** `AuthSecurity` only lists `/api/v1/admin/auth/mfa/**`, `/api/v1/admin/auth/session`, `/api/v1/admin/auth/permissions`, `/api/v1/admin/audit-events`, and `/api/v1/admin/staff` in `.authenticated()`, and falls through to `.anyRequest().denyAll()`.
- **Impact:** Every request to `/api/v1/admin/products/**`, `/api/v1/admin/categories/**`, `/api/v1/admin/skus/**`, and `/api/v1/admin/media/**` fails at Spring Security's filter chain with `403 ACCESS_DENIED` (`"Request is not permitted."`) — verified against live PostgreSQL 17 + Spring Boot (`local,demo`) for both `ADMIN` and `OPERATIONS` MFA-verified JWTs.
- **Coordination:** Reported to Codex via `mocgia-coordination` (Message ID 40, priority `urgent`). Backend files were **not** modified by Frontend/QA.

---

## 3. Live Runtime Verification Results

| Check | Result | Evidence |
| --- | --- | --- |
| `npm run lint` | **PASS** | 0 errors, 0 warnings |
| `npm run build` | **PASS** | Next.js 16.4.6 Turbopack compiled all 32 routes cleanly |
| Live Admin Login + TOTP MFA (`/admin/login` -> `/admin/mfa/verify` -> `/admin`) | **PASS** | `OPERATIONS` & `ADMIN` authenticated against live PostgreSQL 17 + Spring Boot (`127.0.0.1:8081`) |
| Live Storefront Regression (`/`, `/catalog`, `/cart`) | **PASS** | HTTP `200`, `pageErrors: []`, `scrollWidth === innerWidth` at `1440x900` and `390x844` |
| Live Product/Category CRUD, Media Upload, Publish, Purchase, Archive, Negative QA, RBAC & Audit | **BLOCKED** | Blocked by `MG-018B-DEFECT-01` (`403 ACCESS_DENIED` from `AuthSecurity.java`) and pending Codex multipart upload storage endpoint |
