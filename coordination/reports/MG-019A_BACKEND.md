# MG-019A Backend Report

Date: 2026-12-08
Workspace: `C:\Users\pkppx\OneDrive\Documents\mocgia-commerce`
Baseline: `1619dbdda7194f5dd8c1e9a96d231433c871461f`

## Scope

Implemented read-only PostgreSQL dashboard APIs under `/api/v1/admin/dashboard`. No migration, inventory mutation, fulfillment, COD reconciliation, real gateway or MG-020 work was added.

## Implementation

- `AdminDashboardService` uses `commerce_order`, `order_item`, `sku`, `product`, `inventory_balance` and `warehouse` with separate aggregation queries.
- Confirmed-order GMV, outstanding unpaid COD, simulator-paid totals, order counts and AOV are kept distinct.
- Real captured money returns an explicit unsupported metric because the current schema has no verified real capture/reconciliation source.
- Order snapshots supply ranking values; no customer PII is returned.
- Range and limit validation are server-side; timezone is `Asia/Ho_Chi_Minh`.
- `AdminAuthorization` enforces metric-group role checks after full MFA authentication.

## Files

- `backend/src/main/java/com/mocgia/commerce/admin/AdminDashboardController.java`
- `backend/src/main/java/com/mocgia/commerce/admin/AdminDashboardService.java`
- `backend/src/main/java/com/mocgia/commerce/admin/AdminDashboardDtos.java`
- `backend/src/main/java/com/mocgia/commerce/admin/AdminAuthorization.java`
- `backend/src/main/java/com/mocgia/commerce/admin/AdminAuthService.java`
- `backend/src/test/java/com/mocgia/commerce/admin/AdminDashboardIntegrationTest.java`
- `docs/admin-portal/ADMIN_DASHBOARD_API_CONTRACT.md`

## Verification plan/results

- Compile/package with JDK 21: PASS.
- Focused dashboard integration test: PASS 3/3 on isolated `mg019a_regression_20261208g`; covers empty date range, metric separation, summary/top-products query paths, date/limit validation, PII absence and role denial.
- Full regression: PASS 102/102, 0 failures, 0 errors, 0 skipped on isolated `mg019a_regression_20261208h` with PostgreSQL 17.12 and Flyway V1-V8.
- Existing `mg018b_qa4` is not used for destructive test fixtures.

## Runtime verification

- Canonical runtime restarted from the packaged JAR with JDK 21 on `http://127.0.0.1:8083`; frontend remained on `http://127.0.0.1:3006`.
- Catalog endpoint returned HTTP 200; unauthenticated dashboard returned HTTP 401; admin login page returned HTTP 200.
- Read-only check of `mg018b_qa4`: Flyway v8, 42 products, 51 media rows, 21 orders, both Product Owner accounts present, and 2 MFA rows present.

## Known limitations / pending PO decision

- The role-specific dashboard matrix is a least-privilege proposal and requires Product Owner confirmation.
- Real captured money remains unsupported until an approved reconciliation/payment source exists.
- No new database index was added; current indexed paths are documented in the API contract.
