# MG-019 Browser QA Report

Date: 2026-12-08
Frontend: `http://127.0.0.1:3006` (`63a410ee38aa9149e5f06791479e91945f10c1e3`)
Backend: `http://127.0.0.1:8083` (`74adfa297c130acaa1f82e139b552691f5a55144`)
Database: `mg018b_qa4` (PostgreSQL 17.12, Flyway V1–V8, preserved without reset)
Tool: Playwright Chromium (`@playwright/test` 1.65.1)

## MG-019-D Final Independent Browser Acceptance

- **Exact tested baseline:** Backend `74adfa297c130acaa1f82e139b552691f5a55144`, Frontend `63a410ee38aa9149e5f06791479e91945f10c1e3`.
- **Frontend lint & build:** `npm run lint` PASS (`0` errors, `0` warnings); `npm run build` (`NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8083`) PASS (`32/32` routes).
- **Task 1 — `/account/addresses` timeout resolution:**
  - **Reproduced & Root Cause:** Session refresh rotation race during Playwright navigation (`page.goto('/account/addresses')` immediately after `/login` redirected to `/account`, while `/account`'s `AccountPage` `useEffect` `POST /api/v1/auth/refresh` was still in-flight because `<h1>` renders before `loading` finishes). Aborting `/account`'s in-flight `refresh()` after server-side token rotation caused `/account/addresses` to send the consumed refresh token, receive `401`, and redirect to `/login`, so `/api/v1/account/addresses` was never called.
  - **Verification (deterministic locator + explicit API response checks, no `networkidle`):** With post-login readiness (`text=XIN CHÀO` / `/api/v1/auth/me` 200), `/account/addresses` loads in `< 1s` (`200 OK`) and **PASSES** all flows: empty/populated list loading, create default & non-default address, edit & default switch, delete, reload persistence, and `/checkout` saved-address selection/switching (`0` `pageerror`, `0` HTTP `5xx`).
- **Task 2 — Dashboard regression & stale-response guard:**
  - **Stale-response guard (`PASS`):** Out-of-order test (delayed `90 ngày` response `1200ms` arriving after fast `7 ngày` response) + rapid switching (`30 ngày -> 90 ngày -> 7 ngày`) confirmed final UI always matches `7 ngày`.
  - **Session refresh & 401 handling (`PASS`):** Reload triggers `POST /api/v1/admin/auth/refresh` (`200`); forced `401` on dashboard API triggers silent refresh + retry (`200`).
  - **RBAC across all 4 staff roles + customer 403 (`PASS`):** Tested with 4 dedicated non-PO QA accounts (`qa-admin-*`, `qa-operations-*`, `qa-warehouse-*`, `qa-customer_service-*`) via real `/admin/login` + `/admin/mfa/setup` TOTP.
  - **Responsive (`PASS`):** `1440x900`, `1280x800`, `768x1024`, `390x844` all `0` horizontal overflow.
  - **P0 CRITICAL DEFECT FOUND (`DASH-04` FAIL):** On `74adfa297c130acaa1f82e139b552691f5a55144` against `mg018b_qa4` (`order_count = 21`, `ordered_gmv = 248,140,000`), `GET /api/v1/admin/dashboard/summary` throws `java.lang.ArithmeticException: Non-terminating decimal expansion; no exact representable decimal result.` at `AdminDashboardService.java:42` (`gmv.divide(BigDecimal.valueOf(count))` without `RoundingMode`) and returns **HTTP 500** (`6` unexpected `500` responses observed).
- **Task 3 — Browser E2E Counts (Current Run):**
  - **Dashboard E2E:** `13/14 PASS` (`DASH-04` blocked by real backend HTTP `500` on `/api/v1/admin/dashboard/summary`).
  - **Storefront E2E:** `14/14 PASS` on current source (`63a410ee38aa9149e5f06791479e91945f10c1e3`), `0` uncaught `pageerror`, `0` unexpected HTTP `5xx`.
- **Gate Status:** `BLOCKED` (`P0_OPEN = 1`, `P1_OPEN = 0`, Product Owner RBAC approval pending).

## 1. PostgreSQL Metric Validation (30-Day `Asia/Ho_Chi_Minh` Window)

| Metric | PostgreSQL (`mg018b_qa4`) | `/api/v1/admin/dashboard/summary` & UI | Match |
|---|---:|---:|---|
| Ordered GMV (`CONFIRMED`) | `245,900,000 ₫` | `245,900,000 ₫` | PASS |
| Captured Real Money | Unsupported | `supported=false` (`Chưa hỗ trợ`) | PASS |
| Outstanding COD (`COD` + `UNPAID`) | `145,880,000 ₫` | `145,880,000 ₫` | PASS |
| Simulated Paid (`SIMULATOR` + `PAID`) | `100,020,000 ₫` | `100,020,000 ₫` | PASS |
| Confirmed Order Count | `20` | `20` | PASS |
| Published Product Count | `33` | `33` | PASS |

## 2. Dashboard Functional, RBAC & Responsive E2E (14/14 PASS)

Tested with 4 dedicated non-PO QA accounts (`qa-admin-*`, `qa-operations-*`, `qa-warehouse-*`, `qa-customer_service-*`) using real `/admin/login` + `/admin/mfa/setup` TOTP:

- **Unauthenticated API:** `GET /api/v1/admin/dashboard/summary` -> HTTP `401`.
- **ADMIN & OPERATIONS:** Full KPI cards, Sales Trend SVG chart + keyboard-focusable tooltip, Order Status distribution, Top Products, Recent Orders (verified non-PII, no `@`), Inventory Alerts (`ATP <= 3`).
- **WAREHOUSE:** Sees Order Status, Recent Orders, Inventory Alerts; financial GMV and Top Products hidden.
- **CUSTOMER_SERVICE:** Sees Order Status, Recent Orders; financial GMV, Top Products, Inventory Alerts hidden.
- **Date Range & Empty States:** `from > to` shows Vietnamese validation error; `2024-01-01..2024-01-31` shows empty states cleanly; `7 ngày` preset re-fetches and updates.
- **Responsive (0 horizontal overflow):** `1440x900`, `1280x800`, `768x1024`, `390x844` all PASS.
- **Screenshots:** `coordination/reports/screenshots/mg019b-dashboard-1440.png`, `coordination/reports/screenshots/mg019b-dashboard-390.png` (no passwords/MFA/recovery codes).

## 3. Storefront Critical-Path Regression

- Verified via `qa_browser.cjs` against `127.0.0.1:3006` -> `127.0.0.1:8083`: Homepage, Catalog Search, Sort Auto-Submit, Pagination, PDP, Cart Persistence, Guest COD Checkout, Customer Register/Verify/Login, Address CRUD, Simulator Checkout, Order History, Admin RBAC Negative Tests, Mobile/Tablet Responsive.
- **Uncaught `pageerror`:** `0` | **Unexpected HTTP `5xx`:** `0`.
