# MG-018G Frontend Audit

Date: 2026-12-08
Baseline SHA: `cb0b1c18bde7f869a7785fb93408e382d39276e7` (`integration/mg-018g`)
Scope: Storefront & Admin Portal source audit, RBAC alignment, API contract check, UI/UX polish, and frontend fixes (no backend/migration edits, no MG-019).

## 1. Audited Routes & Components

### Admin Portal (`/admin/*`) — Functional Classification
- `/admin/login` (`frontend/src/app/admin/login/page.tsx`): **IMPLEMENTED_PASS**
- `/admin/mfa/setup`, `/admin/mfa/verify`, `/admin/mfa/recovery`: **IMPLEMENTED_PASS**
- `/admin` (`frontend/src/app/admin/page.tsx`): **IMPLEMENTED_PASS** (real `/api/v1/admin/auth/permissions`, MG-019 KPIs marked `Chưa triển khai`)
- `/admin/audit` (`frontend/src/app/admin/audit/page.tsx`): **IMPLEMENTED_PASS** (ADMIN only; non-ADMIN denied)
- `/admin/categories` (`frontend/src/app/admin/categories/page.tsx`): **IMPLEMENTED_PASS** (search, create, update, archive, 409 handling)
- `/admin/products` (`frontend/src/app/admin/products/page.tsx`): **IMPLEMENTED_PASS** (server-side `categoryId`, `status`, `q`, pagination reset)
- `/admin/products/new` & `/admin/products/[id]`: **PARTIAL** (Product General metadata, SKU, Media, Pricing, Publish/Archive all **IMPLEMENTED_PASS**; `GET /api/v1/admin/attributes` returns HTTP 500 `MG-018G-BE-01` from backend `Map.of` null `swatch`, surfaced via non-blocking warning in `ProductGeneralTab.tsx`)
- `/admin/modules/[slug]` (`pricing`, `inventory`, `orders`, `customers`, `staff`): **FEATURE_GAP** (honest `Chưa triển khai` placeholder, RBAC permission-checked)

### Storefront — Functional Classification
- `/` (`Collection.tsx`), `/catalog` (`Filters.tsx`, `QueryForm.tsx`), `/products/[slug]` (`VariantSelector.tsx`, `Gallery.tsx`), `/cart`, `/register`, `/verify-email`, `/login`, `/account/*`, `/checkout`, `/orders`, `/orders/[orderNumber]`, `/orders/lookup`: **IMPLEMENTED_PASS**

## 2. Fixes Applied in MG-018G-B & MG-018G-D

1. **`frontend/src/components/admin/AdminSidebar.tsx` (`MG-018G-FE-01`, `MG-018G-FE-05`):** Enforced `requiredPermission` against `session.permissions` and highlighted parent menu items on nested routes.
2. **`frontend/src/app/admin/modules/[slug]/page.tsx` (`MG-018G-FE-02`):** Enforced `item.requiredPermission` in addition to `item.roles`.
3. **`frontend/src/lib/admin-api.ts` (`MG-018G-FE-06`):** Added single-retry silent `adminApi.refresh()` on `401` for `access` requests.
4. **`frontend/src/lib/admin-product-api.ts` (`MG-018G-FE-07`):** Added Vietnamese mapping for `SKU_NOT_READY` (409).
5. **`frontend/src/components/admin/products/ProductPriceTab.tsx` (`MG-018G-FE-10`):** Synced `effectiveSkuId` when `skus` updates.
6. **`frontend/src/components/catalog/QueryForm.tsx` (`MG-018G-FE-08`):** Auto-submit sort `<select>` on change.
7. **`frontend/src/app/admin/products/page.tsx` (`MG-018G-FE-03`):** Reset `page` to `1` when `categoryId` filter changes.
8. **`frontend/src/components/admin/products/ProductGeneralTab.tsx` (`MG-018G-FE-04`):** Removed duplicate read-only `warranty`/`careInstructions` block and added non-blocking `attributesError` notice when `GET /api/v1/admin/attributes` fails.

## 3. Build Verification

- `npm run lint`: PASS (0 errors).
- `npm run build` (`NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8083`): PASS (32/32 routes).
