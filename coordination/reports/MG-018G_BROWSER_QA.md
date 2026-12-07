# MG-018G Browser QA Report

Date: 2026-12-08
Frontend: `http://127.0.0.1:3006`
Backend: `http://127.0.0.1:8083` (`cb0b1c18bde7f869a7785fb93408e382d39276e7`)
Database: `mg018b_qa4` (PostgreSQL 17.12, Flyway V1–V8)
Tool: Playwright Chromium (`@playwright/test` 1.65.1)

## 1. Authenticated Admin E2E (24/24 PASS — Non-PO QA Accounts)

Tested with 4 dedicated non-PO QA accounts (`qa-admin-*`, `qa-operations-*`, `qa-warehouse-*`, `qa-customer_service-*`) using real `/admin/login` + `/admin/mfa/setup` TOTP enrollment & verification:

- **ADMIN:** Login + MFA enrollment/verify PASS; sidebar shows `Nhật ký kiểm toán` and hides `Bảng giá bán` (`admin:pricing:write`); `/admin/audit` loads 50 events; `/admin/products` server-side `categoryId` filter returns 200 and `+ Thêm sản phẩm` is hidden; `/admin/modules/pricing` denied; Logout redirects to `/admin/login`.
- **WAREHOUSE:** Login + MFA PASS; sidebar shows `Tồn kho đa kho` & `Đơn hàng`, hides `Danh sách sản phẩm` (`admin:catalog:read`), `Nhật ký kiểm toán`, `Bảng giá bán`; `/admin/audit` denied.
- **CUSTOMER_SERVICE:** Login + MFA PASS; sidebar shows `Đơn hàng` & `Khách hàng`, hides `Danh sách sản phẩm` & `Nhật ký kiểm toán`.
- **OPERATIONS (Full 21-step lifecycle):** Login + MFA -> Create Category & reload persist -> Create DRAFT Product -> Edit metadata (`warranty`, `roomIds`, `styleIds`, `careInstructions`) & reload persist -> Create & Activate SKU -> Upload 2 PNGs, set cover & reload persist -> Add VND price -> Insert QA inventory fixture (`DEMO-HCM`, `on_hand=10`) -> Publish Readiness & Publish -> Server-side `categoryId` filter across >30 products -> Storefront `/catalog?q=...` & PDP visible -> COD Checkout (`CONFIRMED`/`UNPAID`) -> Simulator Checkout (`SUCCEEDED` -> `PAID`) -> Archive Product -> Storefront PDP returns 404/notFound while both COD & Simulator order histories remain preserved.

## 2. Storefront Regression E2E (14/14 PASS)

- Homepage (`/`): 8 featured products, 0 broken images.
- Catalog Search (`?q=sofa`): 6 matching products.
- Catalog Listing & Sort Auto-Submit (`/catalog`): 33 products, pagination, `sort=price_asc` auto-submits.
- PDP, Add to Cart (`POST /api/v1/cart/items` 200), Cart reload persistence.
- Guest COD Checkout (`/orders/MG-...`).
- Customer Register -> Verify Email -> Login -> Account Address CRUD & reload persistence -> Simulator Checkout (`SUCCEEDED`) -> Order History (`/orders`).
- Admin unauthenticated redirect & customer 403 RBAC denial.

## 3. Responsive & Visual Verification

- Tested at **1440x900**, **1280x800**, **768x1024**, and **390x844**: `0` horizontal overflow on `/` and `/catalog`.
- Screenshots (no passwords/MFA secrets/recovery codes):
  - `coordination/reports/screenshots/admin-dashboard.png`
  - `coordination/reports/screenshots/admin-product-published.png`
  - `coordination/reports/screenshots/storefront-1440.png`
  - `coordination/reports/screenshots/storefront-390.png`

## 4. Console & Network Health

- Uncaught `pageerror`: `0`
- Unexpected HTTP `5xx`: `0` in Storefront; in Admin Product Detail, `GET /api/v1/admin/attributes` returned HTTP `500` (`MG-018G-BE-01`, `NullPointerException` in `AdminProductService.java:58` on null `swatch`), handled gracefully on frontend with a non-blocking warning.
