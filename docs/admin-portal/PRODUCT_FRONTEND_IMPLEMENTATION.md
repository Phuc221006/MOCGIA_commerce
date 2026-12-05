# MG-018 — Admin Product Management Frontend Implementation

**Branch:** `feature/mg-018-product-frontend`  
**Worktree:** `mocgia-commerce-mg-018-fe`  
**Status:** `CONTRACT ALIGNED & BUILD PASS — LIVE E2E BLOCKED BY BACKEND AuthSecurity.java (MG-018B-DEFECT-01)`

---

## 1. Scope & Architecture

Reused the MG-017B/C Admin Design System (`AdminShell`, `AdminSidebar`, `AdminHeader`, `DataTable`, `PageHeader`, `FilterBar`, `Pagination`, `ConfirmDialog`, `FormField`, `StatusBadge`, `PermissionGuard`, `ToastProvider`) integrated with `origin/feature/mg-017b-admin-foundation` (`3b31263`).

### Routes Implemented

| Route | Purpose | File |
| --- | --- | --- |
| `/admin/products` | Product list (`totalItems`, `search`, `status`, 0-based backend pagination, category filter, `DRAFT` publish & archive actions; no hard delete) | [page.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce-mg-018-fe/frontend/src/app/admin/products/page.tsx) |
| `/admin/products/new` | Create new product in `DRAFT` status via `ProductGeneralTab` | [page.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce-mg-018-fe/frontend/src/app/admin/products/new/page.tsx) |
| `/admin/products/[id]` | 5-tab product editor (`Thông tin chung`, `SKU & Biến thể`, `Hình ảnh`, `Giá bán`, `Kiểm tra xuất bản`) wrapped in `<Suspense>` | [page.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce-mg-018-fe/frontend/src/app/admin/products/%5Bid%5D/page.tsx) |
| `/admin/categories` | Category hierarchy management (`PUT` update, `POST` create/archive, cycle & in-use `409` handling) | [page.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce-mg-018-fe/frontend/src/app/admin/categories/page.tsx) |

### Product Editor Components & API Client

| File | Responsibility |
| --- | --- |
| [admin-product-api.ts](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce-mg-018-fe/frontend/src/lib/admin-product-api.ts) | Contract-aligned API client (`PUT` updates, `search` & 0-based `page`, `/skus/{id}/prices`, `/media/{id}/cover`, `/media/{id}/reorder`, snake_case mapping, `formatCatalogError`) |
| [ProductGeneralTab.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce-mg-018-fe/frontend/src/components/admin/products/ProductGeneralTab.tsx) | General info, slug, active category selection, optimistic lock `version`, `beforeunload` unsaved warning, `VERSION_CONFLICT` alert |
| [ProductSkuTab.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce-mg-018-fe/frontend/src/components/admin/products/ProductSkuTab.tsx) | Variant SKUs (`POST /products/{id}/skus`, `PUT /skus/{id}`), immutable `skuCode`, dimensions/weight, `fulfillmentType`, lead time, activate/discontinue |
| [ProductMediaTab.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce-mg-018-fe/frontend/src/components/admin/products/ProductMediaTab.tsx) | Managed HTTPS URL submission, drag/drop local preview (no fake upload success), cover selection, reorder, SKU-specific media, confirm remove |
| [ProductPriceTab.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce-mg-018-fe/frontend/src/components/admin/products/ProductPriceTab.tsx) | VND integer prices via `GET/POST /skus/{id}/prices`, `PRICE_OVERLAP` (`409`) handling (no fake discount UI) |
| [ProductPublishTab.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce-mg-018-fe/frontend/src/components/admin/products/ProductPublishTab.tsx) | Client readiness preview + server-enforced `POST /products/{id}/publish` (`PUBLISH_NOT_READY` alert) & `POST /products/{id}/archive` (no inventory mutation UI) |
