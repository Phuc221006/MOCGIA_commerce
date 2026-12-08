# MG-018G Browser QA Report

Date: 2026-12-08
Frontend: `http://127.0.0.1:3006` (`5750f16dd6f148c2f61f105a66e40784ef1ee5e1`)
Backend: `http://127.0.0.1:8083` (`6b28788fc01974dd050db3381ea0336074a0d858` / `488ded8b2c87ca9ed4910bffc1125a10a90d1e47`)
Database: `mg018b_qa4` (PostgreSQL 17.12, Flyway V1–V8)
Tool: Playwright Chromium (`@playwright/test` 1.65.1)

## 1. MG-018G-F Attributes & Authenticated Admin E2E (25/25 PASS)

Tested with 4 dedicated non-PO QA accounts (`qa-admin-*`, `qa-operations-*`, `qa-warehouse-*`, `qa-customer_service-*`) using real `/admin/login` + `/admin/mfa/setup` TOTP enrollment & verification:

- **Attributes API & UI (`MG-018G-BE-01` retest):**
  - `GET /api/v1/admin/attributes` returned **HTTP 200** (`attrs=3`, `hasNullSwatch=true`).
  - Attribute values with `null` swatch rendered cleanly; **0** `attributesError` warnings (`errCount=0`).
  - `OPERATIONS` assigned a required product attribute (`Thuộc tính bắt buộc của sản phẩm`), saved, reloaded, and verified checkbox persistence (`isChecked=true`).
  - SKU creation and activation (`200 ACTIVE`) verified.
- **ADMIN / WAREHOUSE / CUSTOMER_SERVICE RBAC:**
  - `ADMIN`: Login + MFA PASS; sidebar shows `Nhật ký kiểm toán` and hides `Bảng giá bán`; `/admin/audit` loads 50 events; `/admin/products` server-side `categoryId` filter 200 and `+ Thêm sản phẩm` hidden; `/admin/modules/pricing` denied; Logout redirects to `/admin/login`.
  - `WAREHOUSE` & `CUSTOMER_SERVICE`: Sidebar & `/admin/audit` denials match server permissions.
- **OPERATIONS (Full 21-step lifecycle):** Login + MFA -> Category CRUD & reload persist -> Product DRAFT -> Metadata & required attributes edit & reload persist -> SKU create & activate -> 2 PNG upload, cover & reload persist -> VND pricing -> QA inventory fixture (`DEMO-HCM`, `on_hand=10`) -> Publish Readiness & Publish -> Server-side `categoryId` filter -> Storefront `/catalog?q=...` & PDP -> COD Checkout (`CONFIRMED`/`UNPAID`) -> Simulator Checkout (`SUCCEEDED` -> `PAID`) -> Archive Product -> Storefront hidden (404) while both order histories remain preserved.

## 2. Storefront Critical-Path Regression E2E (14/14 PASS)

- Homepage (`/`), Catalog search (`?q=sofa`), Sort auto-submit, Pagination, PDP, Add to Cart (`POST /api/v1/cart/items` 200), Cart reload persistence, Guest COD Checkout, Customer Register/Verify/Login, Address CRUD & reload persistence, Simulator Checkout (`SUCCEEDED`), Order History, Admin unauthenticated redirect & customer 403 denial.

## 3. Responsive & Console Health

- **1440x900**, **1280x800**, **768x1024**, **390x844**: `0` horizontal overflow on `/` and `/catalog`.
- **Uncaught `pageerror`:** `0`
- **HTTP `5xx` responses:** `0`
