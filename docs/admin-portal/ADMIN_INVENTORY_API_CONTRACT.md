# Admin Inventory API Contract — MG-020A

Status: MG-020C MVP contract. Read, receipt, issue and adjustment approval
endpoints are implemented. Automatic below-threshold adjustment application is
deferred until PO confirms the valuation basis and lifecycle rule.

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
| GET | `/balances` | Filter by `warehouseId`, `skuId`, `lowStock`, page/pageSize | Implemented |
| GET | `/summary` | Aggregate on-hand/reserved/blocked/ATP and low-stock count | Implemented |
| GET | `/transactions` | Append-only ledger history | Implemented |
| GET | `/adjustments` | Adjustment request history and status | Implemented |
| GET | `/warehouses` | List active warehouses | Deferred; existing catalog source remains authoritative |
| GET | `/alerts` | Low/out-of-stock ATP alerts | Dashboard endpoint remains authoritative |

## Proposed mutation endpoints

| Method | Path | Purpose | Current status |
|---|---|---|---|
| POST | `/receipts` | `{skuId,warehouseId,quantity,reason}`; increments on_hand | Implemented for WAREHOUSE |
| POST | `/issues` | `{skuId,warehouseId,quantity,reason}`; decrements only available ATP | Implemented for WAREHOUSE |
| POST | `/adjustments` | `{skuId,warehouseId,quantityDelta,reason}`; creates PENDING request | Implemented for WAREHOUSE |
| POST | `/adjustments/{id}/approve` | Admin-only atomic apply; requester cannot approve | Implemented for ADMIN |
| POST | `/adjustments/{id}/reject` | Admin-only rejection; requester cannot reject | Implemented for ADMIN |
| POST | `/blocks` | Blocked-stock workflow | Deferred |
| POST | `/blocks/{id}/release` | Release a block workflow | Deferred |

## Existing implemented endpoint boundary

All MVP mutation requests require `Idempotency-Key`. Receipt/issue operations
are applied atomically with an `inventory_ledger` row. Adjustment requests are
always conservative `PENDING` until a different ADMIN approves them; this
avoids activating the unapproved monetary valuation rule.

V9 adds only `inventory_ledger` and `inventory_adjustment_request`; V1–V8 are
unchanged. No transfer, lot/serial, manufacturing or advanced stocktake API is
included.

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
