# MG-020C Backend — Simple Inventory Management

Status: IMPLEMENTED — backend MVP on `feature/mg-020-inventory-management`.

## Baseline and scope

- Baseline: `dc91ff6be5144d6442ad897c5facf05a2eecdb2b` (main after PR #16).
- Database: isolated `mg019a_regression_20261208c`; `mg018b_qa4` was not reset or modified.
- Implemented: inventory balances/summary/low-stock view, receipts, manual issues,
  adjustment requests, Maker-Checker approve/reject, transaction history,
  idempotency and audit events.
- Out of scope: warehouse transfer, block/unblock, lot/serial, manufacturing,
  advanced stocktake and inventory mutation for Customer Service.

## API and permissions

Base path: `/api/v1/admin/inventory`.

- `GET /balances`, `/summary`, `/transactions`, `/adjustments`: ADMIN,
  OPERATIONS and WAREHOUSE after MFA.
- `POST /receipts`, `/issues`, `/adjustments`: WAREHOUSE after MFA.
- `POST /adjustments/{id}/approve` and `/reject`: ADMIN after MFA; requester
  cannot approve or reject their own request.
- `Idempotency-Key` is required for receipt/issue commands. Duplicate execution
  returns the existing result without a second ledger mutation.
- CUSTOMER, pre-auth tokens and CUSTOMER_SERVICE are denied by server-side RBAC.

Full DTOs and examples: `docs/admin-portal/ADMIN_INVENTORY_API_CONTRACT.md`.

## Data and invariants

Migration `V9__inventory_management.sql` adds `inventory_ledger` and
`inventory_adjustment_request` with foreign keys, status checks, idempotency
uniqueness and balance/ATP consistency checks. V1–V8 were not changed.

All mutations lock the balance row, validate `on_hand >= 0` and
`ATP = on_hand - reserved - blocked >= 0`, and write balance plus ledger in one
transaction. Reserved stock is never edited by these APIs.

ADM-02 is enforced for the approval workflow. The requested valuation basis is
current effective SKU selling price when available, but this remains a proposed
policy pending PO/Finance confirmation. Therefore adjustment requests stay
`PENDING` until an ADMIN explicitly approves them; no automatic below-threshold
application is introduced.

## Verification

- JDK 21.0.10; PostgreSQL 17.12.
- Compile: PASS.
- Focused inventory + reservation tests: 8/8 PASS, 0 failures/errors/skips.
- Full backend regression on clean isolated QA database: 106/106 PASS,
  0 failures/errors/skips; Flyway V1–V9 validated and V9 applied.
- `git diff --check`: PASS.
- Product Owner database/accounts, uploaded media and order history were not
  used by destructive tests and remain preserved.

## Handoff

Antigravity can integrate the documented endpoints and DTOs against the branch
after this commit. No main merge was performed.
