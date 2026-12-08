# MG-019-F Final Release Gate

Date: 2026-12-08
Workspace: `C:\Users\pkppx\OneDrive\Documents\mocgia-commerce`

## Baseline

- Branch: `feature/mg-019a-admin-dashboard` (PR #16)
- Backend source: `55ac427b293df23b94cacdba19f092043313639f`
- Frontend source: `63a410ee38aa9149e5f06791479e91945f10c1e3`
- Backend runtime: JDK 21, port `8083` (restarted after `55ac427`)
- Frontend runtime: port `3006`
- Database: `mg018b_qa4`, PostgreSQL 17.12, Flyway V1–V8 (preserved without reset)

## Verification (MG-019-F)

- **Backend & AOV Fix:** `AdminDashboardService.averageOrderValue` rounds VND AOV at scale 0 using `RoundingMode.HALF_UP`. Codex backend evidence: AOV unit `1/1 PASS`, Dashboard integration `3/3 PASS`, full isolated backend regression `103/103 PASS`.
- **PostgreSQL AOV Validation (`mg018b_qa4`, 30-day `Asia/Ho_Chi_Minh` window):**
  - `order_count = 28`, `ordered_gmv = 335,990,000 ₫`, `outstanding_cod = 223,420,000 ₫`, `simulated_paid = 112,570,000 ₫`.
  - Non-terminating division `335,990,000 / 28 = 11,999,642.857...` -> UI & API match `11.999.643 ₫` (`HALF_UP`), HTTP `200`.
- **Dashboard E2E (`14/14 PASS`):**
  - `DASH-01..02`: Unauthenticated API `401` and `/admin` -> `/admin/login` redirect **PASS**.
  - `DASH-03..04`: `ADMIN` login + TOTP MFA + live KPI cards (incl. rounded AOV `11.999.643 ₫`, `Chưa hỗ trợ` captured real money, `COD chưa thu`, `Thanh toán mô phỏng`), Sales Trend SVG chart, Top Products, non-PII Recent Orders, Inventory Alerts **PASS**.
  - `DASH-05..06`: Date-range validation & empty state (`2024-01-01..2024-01-31`) **PASS**.
  - `DASH-07`: Stale-response guard (out-of-order `90 ngày` delayed `1200ms` vs fast `7 ngày`, rapid switching) **PASS**.
  - `DASH-08..09`: Session refresh on reload, `401` silent refresh/retry, error/retry recovery **PASS**.
  - `DASH-10`: Responsive `1440/1280/768/390` (`0` horizontal overflow) **PASS**.
  - `DASH-11..14`: Approved `ADM-06` RBAC across all 4 non-PO QA staff roles (`ADMIN`, `OPERATIONS`, `WAREHOUSE`, `CUSTOMER_SERVICE`) + customer `403` (`/admin/forbidden`) **PASS**.
  - **Uncaught `pageerror`:** `0` | **Unexpected HTTP `5xx`:** `0`.
- **Storefront E2E (`14/14 PASS`):** Rerun against `55ac427` / `63a410e` (`SF-01..14`, including `/account/addresses` CRUD, reload persistence, checkout address selection, Guest COD, Simulator `SUCCEEDED -> PAID`, Order History, responsive `1440/1280/768/390`); `0` `pageerror`, `0` HTTP `5xx`.
- **Frontend lint & build:** `npm run lint` PASS (`0` errors, `0` warnings); `npm run build` (`NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8083`) PASS (`32/32` routes).

## Open Defects & Approvals

- `P0_OPEN = 0`, `P1_OPEN = 0`.
- `ADM-06` Dashboard RBAC approved by Product Owner Phùng Khắc Phúc (`coordination/DECISIONS.md`). SRS v1.0 remains pending approval.

## Gate decision

`FINAL_ACCEPTANCE: PASS` (`READY_FOR_PO_MERGE`).

All MG-019-F acceptance criteria pass on `feature/mg-019a-admin-dashboard` (Backend `55ac427b293df23b94cacdba19f092043313639f`, Frontend `63a410ee38aa9149e5f06791479e91945f10c1e3`). No `main` merge was performed; merge awaits Product Owner authorization.
