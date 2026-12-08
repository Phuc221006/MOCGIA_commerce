# MG-019 Browser QA Report

Date: 2026-12-08
Frontend: `http://127.0.0.1:3006`
Backend: `http://127.0.0.1:8083` (`74adfa297c130acaa1f82e139b552691f5a55144`)
Database: `mg018b_qa4` (PostgreSQL 17.12, Flyway V1–V8, preserved without reset)
Tool: Playwright Chromium (`@playwright/test` 1.65.1)

## MG-019-C release-gate recheck

- Exact source baseline verified: backend `74adfa297c130acaa1f82e139b552691f5a55144`, frontend `9922be18e27d685e33a0c3974238c25029e3b310`.
- Backend dashboard focused test: `3/3 PASS`; prior isolated backend regression remains valid at `102/102 PASS` because backend source is unchanged.
- Frontend lint/build after stale-response guard: PASS, 32/32 routes.
- Runtime smoke: catalog HTTP 200, unauthenticated dashboard HTTP 401, `/admin/login` HTTP 200; `/api/v1/account/addresses` unauthenticated HTTP 401 in 430 ms.
- Confirmed source defect on the supplied frontend SHA: dashboard date-range requests lacked response identity checks, allowing an older response to overwrite newer state. A per-request guard was added in the current working tree; authenticated browser retest is still required.
- The reported authenticated `/account/addresses` timeout was not reproduced without a valid QA customer session. Antigravity was asked to reproduce it with its non-PO fixture and provide the missing Storefront rerun evidence.
- Therefore this report is **CONDITIONAL / NOT FINAL PASS** until authenticated address flow and Storefront 14/14 are rerun after the frontend change.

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
