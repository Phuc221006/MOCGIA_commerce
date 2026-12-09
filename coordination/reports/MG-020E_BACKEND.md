# MG-020E Backend — Inventory API Fix

Status: FIXED — ready for Antigravity retest.

## Defect and fix

`GET /api/v1/admin/inventory/transactions` and
`GET /api/v1/admin/inventory/adjustments` no longer bind nullable parameters in
`(? IS NULL OR ...)`. Each method now builds a parameterized dynamic `WHERE`
clause, supporting no filter, each individual filter and combined filters.

Idempotency replay now verifies the original SKU, warehouse, operation type,
delta, reason and actor. A reused key with different payload or actor returns
`409 IDEMPOTENCY_CONFLICT` and cannot return another user's transaction.

## Verification

- Focused `AdminInventoryIntegrationTest`: 5/5 PASS, JDK 21.0.10,
  PostgreSQL 17.12, isolated `mg019a_regression_20261208c`.
- Full backend regression: 108/108 PASS, 0 failures/errors/skips, JDK 21,
  isolated `mg019a_regression_20261208e`; Flyway V1–V9 validated.
- Covered: filter combinations, HTTP 200, approve/reject, self-approval,
  duplicate transactions, cross-payload/actor idempotency and ATP safety.
- Runtime smoke: backend 8083 HTTP 200; frontend 3006 HTTP 200.
- `mg018b_qa4` was not reset or modified.

## Handoff

Frontend runtime remains at `http://127.0.0.1:3006`; backend is rebuilt and
running at `http://127.0.0.1:8083` from the updated JAR. Adjustment requests
remain `PENDING` until a different ADMIN approves because the valuation policy
is not yet PO-confirmed.
