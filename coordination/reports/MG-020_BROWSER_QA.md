# MG-020 — Inventory Management Browser QA Report

**Status:** `BLOCKED_PENDING_IMPLEMENTATION`  
**Owner:** Antigravity (Independent QA & Security Lead)  
**Branch:** `feature/mg-020-inventory-management`  
**Backend Baseline:** `4d0483d691164a32798fda2e86ce658936c02d38` (`MG-020A_BACKEND.md`)  
**Frontend Baseline:** `dc91ff6be5144d6442ad897c5facf05a2eecdb2b` (no MG-020 frontend code implemented yet)

---

## 1. Execution Status

Independent browser QA (`Phase 5`) cannot execute until Product Owner business decisions are approved, Codex implements the V9 inventory ledger/mutation backend (`MG-020A`), and Antigravity integrates the `/admin/inventory/*` frontend (`MG-020-B` Phase 4).

## 2. Planned Acceptance Test Matrix (Ready for Execution Once Unblocked)

| Test ID | Scenario | Verification Criteria | Status |
|---|---|---|---|
| `INV-01` | Inventory overview & filters | Search, warehouse/status filters, pagination, `On-hand`/`Reserved`/`Blocked`/`ATP` accuracy | `BLOCKED` |
| `INV-02` | Stock receipt & issue | Required reason/reference, before/after preview, `ConfirmDialog`, atomic balance update | `BLOCKED` |
| `INV-03` | Adjustment & Maker-Checker approval | Above-threshold (`>20` units or `>50M VND`) creates `PENDING_APPROVAL`; designated checker approves & applies | `BLOCKED` |
| `INV-04` | Self-approval denial | Maker cannot approve own request (UI disabled + server `403`/`409` rejection) | `BLOCKED` |
| `INV-05` | Negative stock / ATP rejection | Issue/adjust/block causing `ATP < 0` or `on_hand < 0` blocked client-side & rejected by server | `BLOCKED` |
| `INV-06` | Duplicate submission protection | Double-click / same `Idempotency-Key` produces single ledger entry | `BLOCKED` |
| `INV-07` | Ledger persistence & refresh | Movement history displays immutable before/after balances; reload preserves state | `BLOCKED` |
| `INV-08` | Checkout & Dashboard consistency | Inventory mutation updates `/checkout` ATP availability and Dashboard `/inventory-alerts` (`ATP <= 3`) | `BLOCKED` |
| `INV-09` | Role-based access (non-PO QA staff) | `ADMIN`, `OPERATIONS`, `WAREHOUSE`, `CUSTOMER_SERVICE` + customer `403` + unauthenticated `401` | `BLOCKED` |
| `INV-10` | Responsive & Console Health | `1440/1280/768/390` zero horizontal overflow, `0` `pageerror`, `0` unexpected HTTP `5xx` | `BLOCKED` |
