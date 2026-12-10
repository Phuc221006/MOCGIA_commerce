# MG-021 Backend Report

## TASK

Implement the MVP Admin Order Management and manual COD reconciliation backend from baseline `ad48474e63083a44b20f70ae2dcfefcc8e638fde` on `feature/mg-021-order-management`.

## SRS REFS

Order lifecycle, server-authoritative order snapshots, inventory reservation/idempotency, RBAC/audit and ADM-03. SRS v1.0 is not approved.

## FILES CHANGED

- Admin order controller, DTOs, service and integration tests.
- `AdminAuthorization`, `AuthSecurity` and dashboard COD aggregation.
- Forward migration `V10__order_management_cod.sql`.
- `docs/admin-portal/ADMIN_ORDER_API_CONTRACT.md`, README and project state.

## IMPLEMENTED

- Admin order list/search/filter/detail with zero-based pagination.
- Valid fulfillment transitions: UNFULFILLED → PREPARING → SHIPPING → DELIVERED.
- Safe cancellation before shipping; active reservations release, consumed reservations restore `on_hand` exactly once and transition to `RELEASED`.
- Immutable, idempotent manual COD reconciliation. Delivery does not mark COD paid.
- Captured dashboard money now includes only reconciled COD, filtered by `cod_reconciliation.created_at`; simulator totals stay separate.
- Detail PII access is audited; list responses exclude customer PII. Customer and insufficient staff roles are denied server-side.

## TESTS

- Focused: 5/5 PASS (`AdminDashboardIntegrationTest`, `AdminOrderIntegrationTest`) on PostgreSQL 17.12, JDK 21, including consumed-COD restock-once, detail audit isolation, payload/actor idempotency and reconciliation-date dashboard assertions.
- Full backend: 110/110 PASS, 0 failures, 0 errors, 0 skipped, on isolated `mg017c_qa` with Flyway validation and V8–V10 applied out-of-order because that existing QA database was at V7.
- `mg018b_qa4` was not used or modified.

- Final full run: 110/110 PASS, 0 failures, 0 errors, 0 skipped on isolated `mg019a_regression_20261208b` with JDK 21, test-only bootstrap/password environment variables, schema+demo validation and catalog fixture. A comparison run on `mg017c_qa` was not accepted as release evidence because that reused QA already contained the PO accounts and lacked the test-only environment variables; no source defect was inferred from those two setup errors.

## FINAL FIX EVIDENCE

- `AdminOrderService.detail()` is read-only; `ORDER_PII_ACCESSED` is written by a separate `REQUIRES_NEW` audit service. Detail is restricted to authorized staff, list responses contain no customer PII, and audit details contain only resource identifiers.
- COD idempotency rejects key reuse when order, amount, actor or `note` payload differs. Missing/null/blank notes are rejected before persistence.
- Cancellation locks the order and reservations; ACTIVE holds release `reserved`, CONSUMED holds restore `on_hand`, and the status predicate prevents a second restock.
- Schema-only Flyway validation is a separate release gate; demo migrations are not used for that check.

## DEPENDENCIES

Antigravity must integrate the contract and perform authenticated Admin browser E2E. Existing storefront/frontend source is unchanged by this task.

## RISKS AND PENDING PO DECISIONS

- Cancellation is intentionally minimal: no cancellation after shipping and no automatic refund for paid orders. Product Owner should confirm this policy before production use.
- COD reconciliation currently permits ADMIN and OPERATIONS, matching the existing admin authorization boundary; PO may refine the role matrix later.
- No carrier integration, automatic fulfillment, refund workflow or real payment gateway is included.

## STATUS

Backend implementation and regression evidence are complete; not merged to main. See the API contract for exact DTOs and endpoints.

