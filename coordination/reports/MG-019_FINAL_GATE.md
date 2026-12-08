# MG-019-D Final Release Gate

Date: 2026-12-08
Workspace: `C:\Users\pkppx\OneDrive\Documents\mocgia-commerce`

## Baseline

- Branch: `feature/mg-019a-admin-dashboard` (PR #16)
- Backend source: `74adfa297c130acaa1f82e139b552691f5a55144`
- Frontend source: `63a410ee38aa9149e5f06791479e91945f10c1e3`
- Backend runtime: JDK 21, port `8083`
- Frontend runtime: port `3006`
- Database: `mg018b_qa4`, PostgreSQL 17.12, Flyway V1–V8 (preserved without reset)

## Verification (MG-019-D)

- **Frontend lint & build:** `npm run lint` PASS (`0` errors, `0` warnings); `npm run build` (`NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8083`) PASS (`32/32` routes).
- **Address CRUD & Checkout Selection:** PASS (list loading, create, edit, default selection, delete, reload persistence, `/checkout` address selection/switching; `0` `pageerror`, `0` `5xx`).
  - **Root cause of prior `/account/addresses` timeout:** Session-refresh rotation race when Playwright ran `page.goto('/account/addresses')` immediately after `/login` redirected to `/account` before `/account`'s in-flight `POST /api/v1/auth/refresh` completed, causing a `401` refresh-reuse denial and redirect to `/login`. Resolved by deterministic post-login readiness (`text=XIN CHÀO`) and explicit API/locator checks instead of `networkidle`.
- **Dashboard E2E (`13/14 PASS`):**
  - Stale-response guard (out-of-order `90 ngày` delayed `1200ms` vs fast `7 ngày`, rapid switching): **PASS**.
  - Session refresh on reload & `401` silent refresh/retry: **PASS**.
  - RBAC across all 4 non-PO QA staff roles (`ADMIN`, `OPERATIONS`, `WAREHOUSE`, `CUSTOMER_SERVICE`) + customer `403`: **PASS**.
  - Loading/empty/error-retry states & responsive `1440/1280/768/390`: **PASS**.
  - **`DASH-04` FAIL (P0 Critical):** `GET /api/v1/admin/dashboard/summary` returned **HTTP 500** (`6` unexpected `500` responses) on `mg018b_qa4` (`order_count = 21`, `ordered_gmv = 248,140,000`).
- **Storefront E2E (`14/14 PASS`):** Full critical-path regression passed on `63a410ee38aa9149e5f06791479e91945f10c1e3` with `0` uncaught `pageerror` and `0` unexpected HTTP `5xx`.

## Open Defects

1. **P0 Critical (`P0_OPEN = 1`):** `backend/src/main/java/com/mocgia/commerce/admin/AdminDashboardService.java:42` calls `gmv.divide(BigDecimal.valueOf(count))` without a `RoundingMode`. Whenever `orderedGmv / orderCount` is a non-terminating decimal (e.g. `248,140,000 / 21`), `BigDecimal.divide` throws `ArithmeticException` and crashes `/api/v1/admin/dashboard/summary` with HTTP `500`.
2. **Product Owner RBAC Approval:** `PENDING_PO_APPROVAL` (not received).

## Gate decision

`BLOCKED` (`FINAL_ACCEPTANCE: NO-GO`).

Merge to `main` remains blocked until Codex fixes the `BigDecimal.divide` rounding mode in `AdminDashboardService.java:42`, rebuilds/restarts backend on `8083`, and Antigravity verifies `14/14 PASS` on Dashboard E2E with `0` HTTP `5xx`. Product Owner RBAC sign-off also remains required.
