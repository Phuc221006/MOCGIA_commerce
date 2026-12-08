# Admin Inventory API Contract — MG-020A

Status: proposed contract; mutation endpoints are not implemented in MG-020A
until the pending business decisions in `INVENTORY_BUSINESS_RULES.md` are
approved.

## Common contract

- Base path: `/api/v1/admin/inventory`.
- Every endpoint requires a staff JWT with completed MFA and server-side
  permission enforcement.
- Customer, anonymous and pre-auth tokens are denied.
- Mutations require an `Idempotency-Key`, correlation ID, reason and the
  caller's warehouse scope where applicable.
- Amounts are VND integer monetary values. Quantities are integer units.
- Responses use the existing admin envelope/error conventions. Exact DTO field
  names must be frozen with the frontend after policy approval.

## Proposed read endpoints

| Method | Path | Purpose | Current status |
|---|---|---|---|
| GET | `/warehouses` | List active warehouses visible to the staff scope | Not implemented |
| GET | `/balances` | Filter by `warehouseId`, `skuId`, status and ATP range | Not implemented |
| GET | `/balances/{skuId}` | Warehouse-level balance detail and ATP | Not implemented |
| GET | `/transactions` | Append-only ledger history with page/pageSize | Not implemented |
| GET | `/adjustments` | Adjustment request history and status | Not implemented |
| GET | `/adjustments/pending` | Pending checker queue | Not implemented |
| GET | `/alerts` | Low/out-of-stock ATP alerts | Existing dashboard-only equivalent |

## Proposed mutation endpoints

| Method | Path | Purpose | Current status |
|---|---|---|---|
| POST | `/receipts` | Receive stock through a ledger entry | Deferred |
| POST | `/issues` | Issue stock through a ledger entry | Deferred |
| POST | `/adjustments` | Create immediate or pending adjustment request | Deferred |
| POST | `/adjustments/{id}/approve` | Checker approval and atomic apply | Deferred |
| POST | `/adjustments/{id}/reject` | Reject a pending request | Deferred |
| POST | `/blocks` | Create a blocked quantity ledger entry | Deferred |
| POST | `/blocks/{id}/release` | Release a block through a ledger entry | Deferred |

## Existing implemented endpoint boundary

The current source exposes only dashboard inventory alerts at
`GET /api/v1/admin/dashboard/inventory-alerts`. It reads generated ATP from
`inventory_balance`; it does not mutate inventory or expose a ledger.

No V9 migration is created by MG-020A. A future V9 must add only the approved
append-only ledger/request/audit structures, with foreign keys, idempotency and
constraints proven on PostgreSQL before implementation.

## Proposed DTO shapes

Read DTOs are intentionally limited to operational data:

```json
{
  "warehouseId": "uuid",
  "skuId": "uuid",
  "skuCode": "string",
  "onHand": 0,
  "reserved": 0,
  "blocked": 0,
  "availableToPromise": 0,
  "version": 0,
  "updatedAt": "ISO-8601"
}
```

Ledger and request DTOs remain proposed until the valuation, approval and
warehouse-scope policies are approved. They must contain `id`, `status`,
`skuId`, `warehouseId`, `quantityDelta`, `reason`, `createdBy`,
`approvedBy` (nullable), `correlationId`, `idempotencyKey`, `beforeBalance`,
`afterBalance`, `createdAt` and `approvedAt` (nullable); secrets and customer
PII are excluded.

## Acceptance criteria for the future implementation

- Each approved mutation creates exactly one ledger record and one idempotent
  business result.
- Balance and ledger commit atomically or neither changes.
- Concurrent operations cannot create negative ATP or double-apply a request.
- Threshold requests cannot be self-approved and stale approvals are rejected.
- Reservation rows, order snapshots and payment state machines remain intact.
