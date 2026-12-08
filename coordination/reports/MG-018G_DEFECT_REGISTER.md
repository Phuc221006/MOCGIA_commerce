# MG-018G Defect Register

Date: 2026-12-08
Branch: `integration/mg-018g`
Backend SHA: `6b28788fc01974dd050db3381ea0336074a0d858` (fix `c1d405d`, HEAD `488ded8b2c87ca9ed4910bffc1125a10a90d1e47`)
Frontend SHA: `5750f16dd6f148c2f61f105a66e40784ef1ee5e1`

| ID | Severity | Route / File | Role | Description (Expected vs Actual) | Status |
|---|---|---|---|---|---|
| MG-018G-RT-01 | P0 | `http://127.0.0.1:3006` (`.next` build) | All | Running frontend build inlined `http://localhost:8081` instead of `http://127.0.0.1:8083`, causing client-side API calls to fail with `Failed to fetch`. | FIXED (rebuilt with `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8083` & restarted `3006`) |
| MG-018G-FE-01 | P0 | `frontend/src/components/admin/AdminSidebar.tsx` | Staff (`ADMIN`, `WAREHOUSE`, `CUSTOMER_SERVICE`) | `requiredPermission` check was bypassed by `\|\| session.roles.some(...)` and skipped for `ADMIN`. | FIXED (`d2b2705`) |
| MG-018G-FE-02 | P1 | `frontend/src/app/admin/modules/[slug]/page.tsx` | Staff | Module placeholder page checked `item.roles` only and ignored `item.requiredPermission`. | FIXED (`d2b2705`) |
| MG-018G-FE-03 | P1 | `frontend/src/app/admin/products/page.tsx` & `AdminProductController/Service` | Staff | Category filter (`categoryId`) filtered only 20 items client-side and did not reset pagination when category changed. | FIXED (`3f76c00` + `5750f16`) |
| MG-018G-FE-04 | P1 | `frontend/src/components/admin/products/ProductGeneralTab.tsx` | `OPERATIONS` | `ProductGeneralTab` lacked editable inputs for `roomIds`, `styleIds`, `warranty`, `careInstructions`, `requiredAttributeIds`. | FIXED (`3f76c00` + `5750f16`) |
| MG-018G-BE-01 | P1 | `backend/src/main/java/com/mocgia/commerce/admin/AdminProductService.java:58` (`GET /api/v1/admin/attributes`) | Staff (`ADMIN`, `OPERATIONS`, `WAREHOUSE`) | `Map.of("id", ..., "swatch", row.get("swatch"))` threw `NullPointerException` (HTTP 500) when `swatch` was `NULL`. | FIXED (`c1d405d`; verified HTTP 200 with null & non-null swatches) |
| MG-018G-FE-05 | P2 | `frontend/src/components/admin/AdminSidebar.tsx` | Staff | Nested routes (`/admin/products/new`, `/admin/products/[id]`) did not highlight parent sidebar item. | FIXED (`d2b2705`) |
| MG-018G-FE-06 | P2 | `frontend/src/lib/admin-api.ts` | Staff | In-page `401` on expired 5m access token did not attempt silent `refresh()` before failing. | FIXED (`d2b2705`) |
| MG-018G-FE-07 | P2 | `frontend/src/lib/admin-product-api.ts` | `OPERATIONS` | Missing Vietnamese error mapping for `SKU_NOT_READY` (409). | FIXED (`d2b2705`) |
| MG-018G-FE-08 | P2 | `frontend/src/components/catalog/QueryForm.tsx` | Customer / Guest | `/catalog` sort `<select>` did not auto-submit on change. | FIXED (`d2b2705`) |
| MG-018G-FE-10 | P2 | `frontend/src/components/admin/products/ProductPriceTab.tsx` | `OPERATIONS` | `skuId` state could remain stale if `skus` updated after mount. | FIXED (`d2b2705`) |
| MG-018G-FG-01 | FEATURE_GAP | `/admin`, `/admin/modules/*` | Staff | Dashboard KPIs (MG-019) and 5 modules (`pricing`, `inventory`, `orders`, `customers`, `staff`) are marked `Chưa triển khai` / `Sắp ra mắt`. | EXPECTED |
| MG-018G-EX-01 | EXPECTED | `AdminAuthorization.java` | `ADMIN`, `WAREHOUSE`, `CUSTOMER_SERVICE` | `ADMIN` is denied catalog/pricing write; `WAREHOUSE` is denied `admin:catalog:read`/`admin:audit:read`; `CUSTOMER_SERVICE` is denied catalog/audit. | EXPECTED |
