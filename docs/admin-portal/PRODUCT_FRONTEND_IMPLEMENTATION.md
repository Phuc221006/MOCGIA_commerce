# MG-018 — Admin Product Management Frontend Implementation

**Branch:** `feature/mg-018-product-frontend`  
**Worktree:** `mocgia-commerce-mg-018-fe`  
**Status:** `UI & BUILD READY — BLOCKED ON CODEX MG-018 BACKEND & ADMIN_PRODUCT_API_CONTRACT.md`

---

## 1. Scope & Architecture

Reused the MG-017B/C Admin Design System (`AdminShell`, `AdminSidebar`, `AdminHeader`, `DataTable`, `PageHeader`, `FilterBar`, `Pagination`, `ConfirmDialog`, `FormField`, `StatusBadge`, `PermissionGuard`, `ToastProvider`) without modifying backend Java code, Flyway migrations, or Storefront flows.

### Routes Implemented

| Route | Purpose | File |
| --- | --- | --- |
| `/admin/products` | Product list, counts (`total`, `PUBLISHED`, `DRAFT`, `ARCHIVED`), search, category/status filters, sort, server-side pagination, archive/publish actions (no hard delete) | [page.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce-mg-018-fe/frontend/src/app/admin/products/page.tsx) |
| `/admin/products/new` | Create new product in `DRAFT` status via `ProductGeneralTab` | [page.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce-mg-018-fe/frontend/src/app/admin/products/new/page.tsx) |
| `/admin/products/[id]` | 5-tab product editor (`Thông tin chung`, `SKU & Biến thể`, `Hình ảnh`, `Giá bán`, `Kiểm tra xuất bản`) wrapped in `<Suspense>` for Next.js 16 Cache Components | [page.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce-mg-018-fe/frontend/src/app/admin/products/%5Bid%5D/page.tsx) |
| `/admin/categories` | Category hierarchy management (parent/child, display order, archive-only, cycle/in-use error display) | [page.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce-mg-018-fe/frontend/src/app/admin/categories/page.tsx) |

### Product Editor Components & API Client

| File | Responsibility |
| --- | --- |
| [admin-product-api.ts](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce-mg-018-fe/frontend/src/lib/admin-product-api.ts) | Typed API client aligned with `V2__catalog_foundation.sql` (`product`, `category`, `sku`, `product_media`, `sku_price`, `product_attribute`) and `admin-api.ts` CSRF/JWT helpers |
| [ProductGeneralTab.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce-mg-018-fe/frontend/src/components/admin/products/ProductGeneralTab.tsx) | General info, slug, category, rooms/styles, warranty, care instructions, required variant attributes, `beforeunload` unsaved warning, `409` optimistic lock conflict alert |
| [ProductSkuTab.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce-mg-018-fe/frontend/src/components/admin/products/ProductSkuTab.tsx) | Variant SKUs, immutable `skuCode`, product & package dimensions (mm), weight (grams), `fulfillmentType` (`stock`/`transfer`/`made_to_order`), lead time, default SKU, activate/discontinue |
| [ProductMediaTab.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce-mg-018-fe/frontend/src/components/admin/products/ProductMediaTab.tsx) | Drag-drop + file picker, `XMLHttpRequest` upload progress, alt text, SKU-specific assignment, reorder (`displayOrder`), cover badge, confirm remove (no base64/localStorage storage) |
| [ProductPriceTab.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce-mg-018-fe/frontend/src/components/admin/products/ProductPriceTab.tsx) | VND integer prices, active/scheduled/expired timeline, `409` overlap conflict handling (no fake discount/promotion UI) |
| [ProductPublishTab.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce-mg-018-fe/frontend/src/components/admin/products/ProductPublishTab.tsx) | Backend-driven publish readiness checklist with jump-to-tab actions and publish/archive confirmation (no inventory adjustment UI) |

---

## 2. Business & Security Rules Enforced in UI

1. **Archive-only policy:** No hard-delete action exists on `/admin/products` or `/admin/categories`.
2. **Immutable SKU identity:** `skuCode` cannot be edited after creation (`guard_sku_identity`).
3. **VND integer pricing:** Price input accepts integer VND amounts (`> 0`) and surfaces backend `409` overlap errors (`ex_sku_price_no_overlap`).
4. **No inventory mutation:** Stock/inventory adjustment is excluded from the product editor (deferred to dedicated Inventory module).
5. **Contract alignment pending:** `docs/admin-portal/ADMIN_PRODUCT_API_CONTRACT.md` and MG-018 backend endpoints are not yet available on `feature/mg-018-product-management`. Once Codex publishes the contract and endpoints, `admin-product-api.ts` paths/DTOs must be verified and runtime E2E executed.
