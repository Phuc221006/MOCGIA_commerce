# MG-018G Defect Register

Date: 2026-12-07
Baseline SHA: `5a8f914dc2d1f9c4782c29acb39446eaa404ddc8`

| ID | Severity | Route / File | Role | Description (Expected vs Actual) | Status |
|---|---|---|---|---|---|
| MG-018G-RT-01 | P0 | `http://127.0.0.1:3006` (`.next` build) | All | Running frontend build inlined `http://localhost:8081` instead of `http://127.0.0.1:8083`, causing all client-side API calls to fail with `Failed to fetch`. | FIXED (rebuilt with `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8083` & restarted `3006`) |
| MG-018G-FE-01 | P0 | `frontend/src/components/admin/AdminSidebar.tsx` | Staff (`ADMIN`, `WAREHOUSE`, `CUSTOMER_SERVICE`) | `requiredPermission` check was bypassed by `\|\| session.roles.some(...)` and skipped for `ADMIN`. | FIXED |
| MG-018G-FE-02 | P1 | `frontend/src/app/admin/modules/[slug]/page.tsx` | Staff | Module placeholder page checked `item.roles` only and ignored `item.requiredPermission`. | FIXED |
| MG-018G-FE-03 | P1 | `frontend/src/app/admin/products/page.tsx`, `backend/src/main/java/com/mocgia/commerce/admin/AdminProductController.java` | Staff | Category filter previously ran only against the current 20-item page; backend had no categoryId filter. | FIXED; server-side categoryId query, zero-based paging, and focused integration assertion |
| MG-018G-FE-04 | P1 | `frontend/src/components/admin/products/ProductGeneralTab.tsx`, `AdminProductService.java` | `OPERATIONS` | Product metadata fields were display-only and attribute discovery was unused. | FIXED; UI edits room/style IDs, warranty, care instructions and required attributes; PUT persists existing V2 columns/assignments with focused integration assertion |
| MG-018G-FE-05 | P2 | `frontend/src/components/admin/AdminSidebar.tsx` | Staff | Nested routes (`/admin/products/new`, `/admin/products/[id]`) did not highlight parent sidebar item. | FIXED |
| MG-018G-FE-06 | P2 | `frontend/src/lib/admin-api.ts` | Staff | In-page `401` on expired 5m access token did not attempt silent `refresh()` before failing. | FIXED |
| MG-018G-FE-07 | P2 | `frontend/src/lib/admin-product-api.ts` | `OPERATIONS` | Missing Vietnamese error mapping for `SKU_NOT_READY` (409). | FIXED |
| MG-018G-FE-08 | P2 | `frontend/src/components/catalog/QueryForm.tsx` | Customer / Guest | `/catalog` sort `<select>` did not auto-submit on change. | FIXED |
| MG-018G-FE-10 | P2 | `frontend/src/components/admin/products/ProductPriceTab.tsx` | `OPERATIONS` | `skuId` state could remain stale if `skus` updated after mount. | FIXED |
| MG-018G-FG-01 | FEATURE_GAP | `/admin`, `/admin/modules/*` | Staff | Dashboard KPIs (MG-019) and 5 modules (`pricing`, `inventory`, `orders`, `customers`, `staff`) are marked `Chưa triển khai` / `Sắp ra mắt`. | EXPECTED |
| MG-018G-EX-01 | EXPECTED | `AdminAuthorization.java` | `ADMIN` | `ADMIN` is denied catalog/pricing write (`403 INSUFFICIENT_PERMISSION`); only `OPERATIONS` has write access. | EXPECTED |
