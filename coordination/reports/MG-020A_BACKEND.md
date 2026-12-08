# MG-020A Backend Audit

## Status

DESIGN/AUDIT COMPLETE — mutation implementation BLOCKED pending business-policy
decisions. No business source code or migration was changed.

## Baseline

- PR #16 is merged into `main` at `dc91ff6be5144d6442ad897c5facf05a2eecdb2b`.
- Branch: `feature/mg-020-inventory-management`.
- Canonical workspace only; no new folder, clone or worktree created.
- Pre-existing untracked `tkadmin.txt` was preserved and excluded from the
  commit.

## Verified capabilities

| Area | Result | Evidence |
|---|---|---|
| Balance/ATP | IMPLEMENTED_PASS for current aggregate reads and DB guards | `V2__catalog_foundation.sql` inventory_balance; `InventoryService.availableToPromise()` |
| Checkout reservation | IMPLEMENTED_PASS for reserve/release/consume paths | `CheckoutService.create()`; `InventoryService.reserve/release/consume()` |
| COD demo consumption | IMPLEMENTED_PASS for current demo behavior | `CheckoutService.create()` consumes COD reservation |
| Simulator lifecycle | IMPLEMENTED_PASS for current demo success/failure/cancel flow | `PaymentService.retry/event()` |
| Dashboard alerts | IMPLEMENTED_PASS within Dashboard scope | `AdminDashboardService.inventoryAlerts()` and ADM-06 RBAC |
| Ledger | NOT_IMPLEMENTED | No inventory ledger table or service found |
| Receipt/issue/adjustment | NOT_IMPLEMENTED | No inventory controller/API found |
| Maker-Checker execution | NOT_IMPLEMENTED / policy-dependent | ADM-02 is approved, execution remains deferred in decision log |
| Transfer/block/unblock | NOT_IMPLEMENTED / policy-dependent | No source endpoint or persisted workflow found |

## Risks and verified boundaries

- `inventory_balance` is an aggregate, not the SRS-described ledger source of
  truth. It must not be extended with ad-hoc mutation endpoints.
- `InventoryService` locks selected balance rows during reservation and order
  rows during settlement; new mutation flows must define lock ordering before
  concurrent implementation.
- Current payment/COD behavior and reservation policy include open decisions
  around expiry, late payment and re-reservation (`DEC-031`). MG-020A does not
  change them.
- `mg018b_qa4` was not reset or modified.

## Test evidence

Existing `InventoryReservationIntegrationTest` covers replay, release,
consume idempotency, expiry, shortage and non-negative ATP. No new tests were
added because no executable behavior was changed. Mutation acceptance tests
remain pending the approved V9 contract and policy decisions.

## Pending Product Owner decisions

1. Approve valuation basis for ADM-02's VND threshold.
2. Resolve warehouse scope/allocation and transfer policy (Q-04).
3. Resolve fulfillment/transfer/MTO semantics (Q-07, DEC-032).
4. Approve receipt/issue/block/unblock, reversal and stocktake semantics.
5. Approve whether below-threshold changes apply immediately and define
   idempotency retention.

## Handoff

Antigravity receives the three inventory documents in this commit as a
proposal-only contract. Frontend implementation must wait for the pending
decisions and a frozen DTO/permission contract.
