# MG-020-D — Simple Inventory Frontend & QA Report

**Status:** `FRONTEND_IMPLEMENTED / QA_BLOCKED_ON_BACKEND_P0`  
**Owner:** Antigravity (UI/UX Engineer & Independent QA)  
**Branch:** `feature/mg-020-inventory-management`  
**Backend SHA:** `ba7a136dfd878d60beec72e360f8faead138edcf` (JDK 21, port `8083`, Flyway V1–V9)  
**Frontend Runtime:** port `3006` (`npm run build` 33/33 routes)  
**Database:** `mg018b_qa4` (PostgreSQL 17.12, preserved without reset)

---

## 1. Implemented Frontend Files

- [admin-inventory-api.ts](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/frontend/src/lib/admin-inventory-api.ts): Typed API client for `/api/v1/admin/inventory/{summary,balances,transactions,adjustments,receipts,issues,adjustments/{id}/approve,reject}` using `adminRequest` and `Idempotency-Key`.
- [InventoryOperationModal.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/frontend/src/components/admin/inventory/InventoryOperationModal.tsx): Accessible Vietnamese modal for **Nhập kho** (`RECEIPT`), **Xuất kho** (`ISSUE`), and **Điều chỉnh tồn kho** (`ADJUSTMENT`) with live before/after `On-hand` & `ATP` preview, quantity/reason validation, over-ATP client rejection, `ADM-02` pending-approval notice, and per-submission UUID `Idempotency-Key`.
- [InventoryClient.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/frontend/src/components/admin/inventory/InventoryClient.tsx): Single-page `/admin/inventory` workspace with 5 KPI cards, search/warehouse/low-stock filters, pagination, `Danh sách tồn kho` / `Lịch sử giao dịch` / `Chờ duyệt` (`ADMIN` only) tabs, server-aligned RBAC button gating (`WAREHOUSE` write, `ADMIN` approve/reject, `OPERATIONS` read-only, `CUSTOMER_SERVICE` denied), and automatic table refresh after mutations.
- [page.tsx](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/frontend/src/app/admin/inventory/page.tsx): `/admin/inventory` route inside `AdminShell`.
- [types.ts](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/frontend/src/components/admin/types.ts): Enabled sidebar entry for `/admin/inventory` (`ADMIN`, `OPERATIONS`, `WAREHOUSE`).

---

## 2. Build & Verification Results

- **Frontend Lint & Build:** `npm run lint` PASS (`0` errors, `0` warnings); `npm run build` (`NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8083`) PASS (`33/33` routes).
- **Storefront & Checkout Regression:** `14/14 PASS` (`SF-01..14`, `0` uncaught `pageerror`, `0` HTTP `5xx`).
- **Inventory E2E (`8/10 PASS`):**
  - `INV-01` (Unauthenticated `401` & `/admin/login` redirect): **PASS**
  - `INV-02` (`WAREHOUSE` overview, balances, filters, action buttons, no `Chờ duyệt` tab): **PASS**
  - `INV-03` (Stock Receipt `+3` -> `POST /receipts` `201` + auto-refresh): **PASS**
  - `INV-04` (Over-ATP Issue rejected with Vietnamese validation error): **PASS**
  - `INV-05` (Stock Issue `-1` -> `POST /issues` `200` + auto-refresh): **PASS**
  - `INV-06` (Adjustment `-2` -> `POST /adjustments` `201` `PENDING` + `ADM-02` notice): **PASS**
  - `INV-07` (`Lịch sử giao dịch` tab): **FAIL / BLOCKED** (backend HTTP `500` on `GET /api/v1/admin/inventory/transactions?limit=50`)
  - `INV-08` (`ADMIN` `Chờ duyệt` tab & `ADM-02` approval): **FAIL / BLOCKED** (backend HTTP `500` on `GET /api/v1/admin/inventory/adjustments?limit=50`)
  - `INV-09` (RBAC: `OPERATIONS` read-only, `CUSTOMER_SERVICE` denied): **PASS**
  - `INV-10` (Responsive `1440x900` & `390x844` zero horizontal overflow, `0` `pageerror`): **PASS**

---

## 3. Open P0 Defect (`P0_OPEN = 1`)

- **`AdminInventoryService.java:51,57` (`ba7a136`):** `transactions(...)` and `adjustments(...)` use `(? is null or ...)` in `JdbcTemplate.queryForList`. When optional filter parameters (`warehouseId`, `skuId`, `status`) are `null`, PostgreSQL JDBC throws `org.postgresql.util.PSQLException: ERROR: could not determine data type of parameter $1` and returns **HTTP 500** (`10` unexpected HTTP `500` responses observed during E2E).
- **Recommended fix for Codex:** Build dynamic `WHERE` clauses in `transactions` and `adjustments` (matching `balances()` in `AdminInventoryService.java:32-35`) so `null` filter parameters are omitted rather than bound as untyped `? is null` parameters, then rebuild/restart `8083` for final `10/10` Inventory E2E verification.
