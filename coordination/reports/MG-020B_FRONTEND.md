# MG-020B — Inventory Management Frontend Report

**Status:** `DESIGN_COMPLETE / IMPLEMENTATION_BLOCKED`  
**Owner:** Antigravity (UI/UX Engineer & Review Lead)  
**Branch:** `feature/mg-020-inventory-management`  
**Backend Baseline:** `4d0483d691164a32798fda2e86ce658936c02d38` (`MG-020A_BACKEND.md`)  
**Frontend Baseline:** `dc91ff6be5144d6442ad897c5facf05a2eecdb2b` (unchanged; no shared source modified)

---

## 1. Completed Work (Phase 1 & Phase 2)

- Audited `V2__catalog_foundation.sql` (`warehouse`, `inventory_balance`), `docs/discovery/SRS_EXTRACT.txt` (`FR-FUL-01..12`), `PO-DEC-ADM-02`, `ADM-06`, existing Admin design system (`AdminShell`, `AdminSidebar`, `types.ts`), and Codex's `MG-020A` proposal documents.
- Authored [MG-020_UI_UX_SPEC.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/admin-portal/MG-020_UI_UX_SPEC.md) covering all **10 required screens**, Vietnamese operational copy, before/after balance previews, Maker-Checker (`> 20` units or `> 50,000,000 ₫`) threshold warnings, self-approval UI guard, `Idempotency-Key` & `409` stale-version handling, responsive `1440/1280/768/390` layouts, and WCAG AA accessibility.

## 2. Why Phase 4 (Frontend Implementation) Is Blocked

Per `MG-020A_BACKEND.md` and `MG-020-B` rules (*"Do not modify shared source until Codex hands off the approved API contract and file locks"* and *"Do not fake successful inventory operations"*):
- No `/api/v1/admin/inventory/*` endpoints or V9 ledger/request tables exist yet in backend `4d0483d`.
- 5 Product Owner policy decisions remain open:
  1. Valuation basis for `ADM-02` `50,000,000 ₫` threshold.
  2. Warehouse scope/allocation & transfer policy (`Q-04`).
  3. Fulfillment / transfer / MTO semantics (`Q-07`, `DEC-032`).
  4. Receipt / issue / block / unblock / reversal / stocktake semantics.
  5. Below-threshold immediate apply vs review queue & idempotency retention.
- `AdminSidebar` (`frontend/src/components/admin/types.ts:19`) currently gates `/admin/modules/inventory` behind `admin:inventory:write` and `["ADMIN", "WAREHOUSE"]` — this must be reconciled once the final RBAC matrix is frozen.

## 3. Next Step

Upon Product Owner policy approval and Codex's frozen API contract + backend implementation + file locks, Antigravity will implement `frontend/src/lib/admin-inventory-api.ts` and the `/admin/inventory/*` routes against live APIs.
