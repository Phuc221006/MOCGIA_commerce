# MG-018G Frontend Audit

Date: 2026-12-07
Baseline SHA: `5a8f914dc2d1f9c4782c29acb39446eaa404ddc8` (`integration/mg-018g`)
Scope: Storefront & Admin Portal source audit, RBAC alignment, API contract check, and frontend fixes (no backend/migration edits, no MG-019).

## 1. Audited Routes & Components

### Admin Portal (`/admin/*`)
- `/admin/login` (`frontend/src/app/admin/login/page.tsx`): Email/password validation, password toggle, MFA enrollment/verify redirect, `ADMIN_ACCESS_DENIED` -> `/admin/forbidden`.
- `/admin/mfa/setup`, `/admin/mfa/verify`, `/admin/mfa/recovery`: TOTP & single-use recovery code flows, in-memory `preAuthToken` only.
- `/admin` (`frontend/src/app/admin/page.tsx`): Dashboard displays real server permissions (`/api/v1/admin/auth/permissions`), explicitly marks MG-019 KPIs as `Chưa triển khai` with zero fake metrics.
- `/admin/categories` (`frontend/src/app/admin/categories/page.tsx`): Search, create, update, archive with `409` cycle/duplicate/in-use handling.
- `/admin/products`, `/admin/products/new`, `/admin/products/[id]` (`ProductGeneralTab`, `ProductSkuTab`, `ProductMediaTab`, `ProductPriceTab`, `ProductPublishTab`): CRUD, optimistic lock (`VERSION_CONFLICT`), SKU dimensions/activation, multipart media upload/cover/reorder/remove, VND price intervals, publish readiness checklist.
- `/admin/audit` (`frontend/src/app/admin/audit/page.tsx`): Read-only audit log restricted to `ADMIN`.
- `/admin/modules/[slug]` (`frontend/src/app/admin/modules/[slug]/page.tsx`): Placeholder for unimplemented modules (`pricing`, `inventory`, `orders`, `customers`, `staff`).

### Storefront
- `/` (`frontend/src/app/page.tsx`, `Collection.tsx`): Live 8-item featured catalog, `#product-search` -> `/catalog?q=`.
- `/catalog` (`frontend/src/app/catalog/page.tsx`, `Filters.tsx`, `QueryForm.tsx`): Search, facet filters, price range, sort, pagination.
- `/products/[slug]` (`frontend/src/app/products/[slug]/page.tsx`, `VariantSelector.tsx`, `Gallery.tsx`): Variant selection, stock/MTO guard, add to cart.
- `/cart` (`frontend/src/components/cart/CartPage.tsx`): Stepper, remove, server repricing notices, checkout guard.
- `/register`, `/verify-email`, `/login`, `/forgot-password`, `/reset-password`, `/account/*`: Customer auth, profile, address CRUD.
- `/checkout`, `/orders`, `/orders/[orderNumber]`, `/orders/lookup`: Quote, COD order, Payment Simulator (`SUCCEEDED`/`FAILED`/`CANCELLED`), order history, guest lookup.

## 2. Fixes Applied in Phase 4

1. **`frontend/src/components/admin/AdminSidebar.tsx` (`MG-018G-FE-01` P0, `MG-018G-FE-05` P2):**
   - Removed the `|| session.roles.some(...)` bypass and `!session.roles.includes("ADMIN")` exemption so `requiredPermission` is strictly enforced against `session.permissions`.
   - Updated active menu check to highlight parent items on nested routes (`/admin/products/new`, `/admin/products/[id]`).
2. **`frontend/src/app/admin/modules/[slug]/page.tsx` (`MG-018G-FE-02` P1):**
   - Enforced `item.requiredPermission` against `session.permissions` in addition to `item.roles`.
3. **`frontend/src/lib/admin-api.ts` (`MG-018G-FE-06` P2):**
   - Added single-retry silent `adminApi.refresh()` on `401` for `authMode === "access"` requests, clearing tokens if refresh fails.
4. **`frontend/src/lib/admin-product-api.ts` (`MG-018G-FE-07` P2):**
   - Added Vietnamese message for `SKU_NOT_READY` (409).
5. **`frontend/src/components/admin/products/ProductPriceTab.tsx` (`MG-018G-FE-10` P2):**
   - Derived `effectiveSkuId` so the selected SKU stays valid when `skus` updates.
6. **`frontend/src/components/catalog/QueryForm.tsx` (`MG-018G-FE-08` P2):**
   - Added `onChange` auto-submit for `<select>` elements (such as `/catalog` sort dropdown).
7. **Runtime Build Alignment (`MG-018G-RT-01` P0):**
   - Rebuilt `frontend` with `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8083` so client-side `fetch` calls target `127.0.0.1:8083` instead of falling back to `localhost:8081`.

## 3. Verification

- `npm run lint`: PASS (0 errors).
- `npm run build` (`NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8083`): PASS (32/32 routes).
