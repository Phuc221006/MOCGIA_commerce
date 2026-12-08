# MG-019-E Final Release Gate

Date: 2026-12-08
Workspace: `C:\Users\pkppx\OneDrive\Documents\mocgia-commerce`

## Baseline

- Branch: `feature/mg-019a-admin-dashboard` (PR #16)
- Backend source: `74adfa297c130acaa1f82e139b552691f5a55144`
- Frontend source: `63a410ee38aa9149e5f06791479e91945f10c1e3`
- Backend runtime: JDK 21, port `8083`
- Frontend runtime: port `3006`
- Database: `mg018b_qa4`, PostgreSQL 17.12, Flyway V1–V8 (preserved without reset)

## Verification (MG-019-E)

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
- **AOV fix:** `AdminDashboardService` now rounds VND AOV to scale 0 with `RoundingMode.HALF_UP`. Focused AOV unit coverage `1/1 PASS`; Dashboard integration `3/3 PASS`; full isolated backend regression `103/103 PASS`, 0 failures/errors/skipped, JDK 21/PostgreSQL 17.12.
- **Runtime:** Rebuilt with JDK 21 and restarted only the canonical backend on port `8083`; startup helper catalog smoke passed. `mg018b_qa4` was not reset or modified by tests.

## Open Defects

1. No open P0/P1 defect remains from MG-019-D. The AOV non-terminating division defect is fixed and covered.
2. `ADM-06` Dashboard RBAC approval is recorded in `coordination/DECISIONS.md` and `docs/coordination/DECISIONS.md`. This does not approve SRS v1.0.

## Gate decision

`READY_FOR_ANTIGRAVITY_FINAL_E2E`.

Backend merge readiness is conditional only on Antigravity's final Dashboard E2E retest against the exact backend SHA. Main merge remains blocked until Product Owner approval.
