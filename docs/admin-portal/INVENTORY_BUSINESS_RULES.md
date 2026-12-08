# Inventory Business Rules — MG-020A

Status: design/audit baseline. This document does not approve SRS v1.0 or any
inventory mutation policy beyond the decisions explicitly recorded below.

## Verified current authority

- `inventory_balance` is the current aggregate authority. It contains
  `on_hand`, `reserved`, `blocked`, generated `available_to_promise`,
  `updated_at` and `version`.
- The enforced invariant is `ATP = on_hand - reserved - blocked >= 0`, with
  non-negative `on_hand`, `reserved` and `blocked`.
- `inventory_reservation` is the current order-hold record. It is keyed by
  `(order_id, sku_id, warehouse_id)` and supports `ACTIVE`, `RELEASED`,
  `CONSUMED` and `EXPIRED`.
- Checkout creates the order and reservation atomically. COD consumes the
  reservation immediately in the current demo implementation. Simulator
  success consumes it; failed/cancelled payment releases it.
- No inventory ledger or inventory-adjustment API exists in the current source.

## Approved policy

`PO-DEC-ADM-02` is approved: an inventory adjustment exceeding 20 units **or**
50,000,000 VND requires Maker-Checker, and the requester cannot approve their
own request. This is scoped approval, not SRS approval.

## Rules to implement only after the open decisions are resolved

1. All stock changes must be append-only ledger transactions; aggregates must
   be updated atomically from the transaction and never edited as a shortcut.
2. Every mutation must identify SKU, warehouse, delta, reason, actor,
   correlation ID and idempotency key, and capture before/after balances.
3. A mutation that would make `on_hand`, `reserved`, `blocked` or ATP negative
   must be rejected atomically.
4. Approval must lock and re-check the current balance/version. A stale request
   must be rejected or explicitly re-calculated; it must not apply a stale
   quantity.
5. The maker and checker must be different staff identities. Both must satisfy
   staff MFA and server-side permission checks.
6. Reservation rows remain authoritative for order holds. Receipt, issue,
   block/unblock and transfer operations must not silently rewrite or consume
   an order reservation.

## Not yet approved / blocked decisions

- Monetary valuation for the 50,000,000 VND threshold: cost, current selling
  price, effective SKU price, or another Finance-approved valuation.
- Warehouse scope and allocation/transfer rules (`Q-04`).
- SKU fulfillment semantics for `stock`, `transfer` and `made_to_order`
  (`Q-07`, `DEC-032`).
- Exact receipt/issue/block/unblock semantics, cancellation and reversal rules.
- Whether below-threshold adjustments apply immediately or still require a
  review queue.
- Lot/serial/expiry requirements and stocktake/import behavior.
- Idempotency scope and retention period for inventory commands.

Until these are approved, MG-020A does not implement mutation endpoints,
Maker-Checker state transitions, transfers or a new migration.
