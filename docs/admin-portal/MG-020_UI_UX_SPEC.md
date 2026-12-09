# MG-020 — Inventory Management UI/UX & Frontend Specification

**Status:** `DESIGN_COMPLETE — IMPLEMENTATION_BLOCKED` (awaiting Product Owner policy decisions and frozen backend DTO/permission contract from `MG-020A`).  
**Owner:** Antigravity (BA/Architecture Review Lead, UI/UX Engineer & Independent QA)  
**Baseline:** `feature/mg-020-inventory-management` (`4d0483d691164a32798fda2e86ce658936c02d38`, PR #16 merged to `main` at `dc91ff6`)  
**References:**
- [ADMIN_INVENTORY_API_CONTRACT.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/admin-portal/ADMIN_INVENTORY_API_CONTRACT.md)
- [INVENTORY_BUSINESS_RULES.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/admin-portal/INVENTORY_BUSINESS_RULES.md)
- [INVENTORY_PERMISSION_MATRIX.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/admin-portal/INVENTORY_PERMISSION_MATRIX.md)
- [MG-020A_BACKEND.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/coordination/reports/MG-020A_BACKEND.md)

---

## 1. Design System & Architectural Guardrails

- **Visual System:** Reuse existing Mộc Gia Admin tokens (`#7c4d2b` warm walnut primary, `#f5ede6` active tint, `#e5e2dc` hairline border, `#18181b` / `#71717a` text) and shared components (`AdminShell`, `PageHeader`, `FilterBar`, `DataTable`, `Pagination`, `StatusBadge`, `ConfirmDialog`, `LoadingState`, `EmptyState`, `ErrorState`, `ToastProvider`, `PermissionGuard`).
- **Language:** 100% Vietnamese operational UI (`On-hand` -> *Tồn thực tế*, `Reserved` -> *Đang giữ đơn*, `Blocked` -> *Đang khóa*, `ATP` -> *Khả dụng (ATP)*).
- **Authoritative State Rule:** Browser **never** computes authoritative stock mutations or bypasses `on_hand - reserved - blocked >= 0`. Before/after balance previews are informational only; server atomic ledger + balance update is authoritative.
- **Idempotency & Concurrency:** Every mutation form generates a UUID `Idempotency-Key` per submission attempt, disables submit while in-flight, and handles `409 Conflict` (stale `version` or negative ATP rejection) with explicit Vietnamese error messaging and a one-click refresh prompt.
- **No Unauthorized Actions:** Action buttons (Receipt, Issue, Adjust, Block/Unblock, Approve/Reject) render **only** when the authenticated staff session's `roles` + `permissions` + warehouse scope permit them.

---

## 2. Information Architecture & Route Map (10 Screens)

| # | Screen | Proposed Route | Primary Roles (Pending PO Freeze) | Core Purpose |
|---|---|---|---|---|
| 1 | **Tổng quan tồn kho** (Inventory Overview) | `/admin/inventory` | `ADMIN`, `OPERATIONS`, `WAREHOUSE`, `CUSTOMER_SERVICE` (read-only availability) | KPI summary (total SKUs, low/out-of-stock ATP `<= 3`, pending approvals count), quick warehouse filter, link to Dashboard alerts |
| 2 | **Danh sách tồn kho theo kho & SKU** | `/admin/inventory/balances` | `ADMIN`, `OPERATIONS`, `WAREHOUSE`, `CUSTOMER_SERVICE` (ATP-only if scoped) | Search by SKU/product name, filter by warehouse, stock status (`Còn hàng`, `Sắp hết (ATP <= 3)`, `Hết hàng (ATP = 0)`, `Có hàng khóa`), paginated table showing `On-hand`, `Reserved`, `Blocked`, `ATP`, `UpdatedAt` |
| 3 | **Chi tiết tồn kho SKU** | `/admin/inventory/balances/[skuId]` | `ADMIN`, `OPERATIONS`, `WAREHOUSE` | Per-warehouse breakdown of `On-hand`, `Reserved`, `Blocked`, `ATP`, `version`, active order-reservation count, quick action triggers (Receipt / Issue / Adjust / Block), recent ledger entries for SKU |
| 4 | **Phiếu nhập kho** (Stock Receipt) | `/admin/inventory/operations/receipt` (or drawer/modal from Detail) | `WAREHOUSE` (scoped) | Select warehouse + SKU, quantity (`> 0`), required `reason` & `reference` (PO/GRN), live before/after `On-hand` & `ATP` preview, `ConfirmDialog` |
| 5 | **Phiếu xuất kho** (Stock Issue) | `/admin/inventory/operations/issue` | `WAREHOUSE` (scoped) | Select warehouse + SKU, quantity (`> 0`, client check `<= ATP`), required `reason` & `reference`, live before/after `On-hand` & `ATP` preview, `ConfirmDialog` |
| 6 | **Yêu cầu điều chỉnh tồn kho** (Adjustment) | `/admin/inventory/operations/adjust` | `WAREHOUSE`, `OPERATIONS` (per frozen scope) | Signed delta (`+/-`), required `reason` & `reference`, before/after preview, **Maker-Checker threshold banner** when `|delta| > 20` units OR estimated VND value `> 50,000,000 ₫` (`ADM-02`), `ConfirmDialog` |
| 7 | **Khóa / Mở khóa tồn kho** (Block / Unblock) | `/admin/inventory/blocks` & action on Detail | `WAREHOUSE` (scoped) | Block available stock (`<= ATP`) with required reason/reference; release active block (`<= blocked`) with reason/reference; before/after `Blocked` & `ATP` preview |
| 8 | **Danh sách chờ duyệt Maker-Checker** | `/admin/inventory/approvals` | `ADMIN` (designated checker), `OPERATIONS` (if approved) | Queue of `PENDING_APPROVAL` adjustment requests (`id`, SKU, warehouse, delta, valuation, maker, createdAt), filter by status (`Chờ duyệt`, `Đã duyệt`, `Từ chối`) |
| 9 | **Chi tiết phiếu duyệt** (Approval Detail) | `/admin/inventory/approvals/[id]` | `ADMIN`, `OPERATIONS` (checker) | Full maker metadata, requested delta, snapshot vs current live balance, self-approval guard banner ("Bạn là người tạo yêu cầu — không thể tự phê duyệt"), Approve / Reject with mandatory checker note |
| 10 | **Lịch sử biến động tồn kho** (Movement History / Ledger) | `/admin/inventory/transactions` | `ADMIN`, `OPERATIONS`, `WAREHOUSE` | Append-only ledger table (`timestamp`, `type`, `SKU`, `warehouse`, `delta`, `before -> after`, `reason`, `reference`, `actor`, `approver`, `correlationId`), filters by warehouse, SKU, type, date range, paginated |

---

## 3. UX Requirements & Edge Cases

1. **Before/After Balance Preview:** Every mutation form fetches current `{ onHand, reserved, blocked, availableToPromise, version }` and renders a side-by-side preview card (`Hiện tại` -> `Dự kiến sau thao tác`). If `projectedAtp < 0` or `projectedOnHand < 0`, inline validation blocks submission before hitting the API.
2. **Maker-Checker (`PO-DEC-ADM-02`):**
   - When `|delta| > 20` units OR monetary value `> 50,000,000 ₫` (valuation basis pending PO decision), display an amber warning banner: *"Thao tác vượt ngưỡng ADM-02 (> 20 đơn vị hoặc > 50.000.000 ₫) — sẽ chuyển sang hàng đợi chờ người khác phê duyệt."*
   - On Approval Detail, if `currentUser.id === request.createdById`, disable the `Phê duyệt` button and display a clear self-approval restriction notice (backed by server 403/409 enforcement).
3. **Loading / Empty / Error / Retry States:** Every list, detail, and queue uses independent `LoadingState` skeletons, `EmptyState` guidance, and `ErrorState` with a retry button.
4. **Accessibility & Responsive:**
   - Desktop (`1440px`, `1280px`), Tablet (`768px`), Mobile (`390px`) with `0` horizontal overflow (`DataTable` horizontal scroll container on narrow viewports, stacked form layout on mobile).
   - All form controls use `FormField` with explicit `<label>`, `aria-invalid`, `role="alert"` error banners, keyboard-accessible `ConfirmDialog`, and visible focus outlines (`#7c4d2b`).

---

## 4. Blocking Dependencies (Pending Product Owner & Backend Freeze)

Frontend implementation (`Phase 4`) and browser QA (`Phase 5`) are **blocked** until:
1. Product Owner resolves the 5 open decisions in [MG-020A_BACKEND.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/coordination/reports/MG-020A_BACKEND.md):
   - Valuation basis for `ADM-02` `50,000,000 ₫` threshold.
   - Warehouse scope/allocation & transfer policy (`Q-04`).
   - Fulfillment / transfer / MTO semantics (`Q-07`, `DEC-032`).
   - Receipt / issue / block / unblock / reversal / stocktake semantics.
   - Below-threshold immediate apply vs review queue & idempotency retention.
2. Codex freezes DTO schemas, permission matrix (`admin:inventory:read` vs `admin:inventory:write` vs `admin:inventory:approve`), implements V9 ledger/request tables + `/api/v1/admin/inventory/*` endpoints, and grants frontend file locks.
