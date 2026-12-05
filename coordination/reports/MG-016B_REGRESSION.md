# MG-016B — Backend Regression Recovery

Date: 2026-12-04  
Branch: `stabilization/mg-016a`  
Baseline: `ac7be674655f22712a6ce8fa2d4db5e5b83818ee`  
SRS status: v1.0 remains pending approval; this report is runtime/test evidence, not SRS sign-off.

## Root cause

The 1 failure and 14 errors from MG-016A were caused by inconsistent test fixtures, not V6 or a new catalog regression.

- `CheckoutConcurrencyTest` created `COD` orders, then called `expireLocked` as if they were `PENDING_PAYMENT` reservations. The implemented/QA contract says COD is `CONFIRMED`/`UNPAID` and consumes demo stock immediately; its cleanup therefore could not release the hold, leaving `on_hand=5` instead of the original `10`.
- `CheckoutIntegrationTest` expected COD to leave `reserved` incremented. The same contract and `CheckoutService` consume COD immediately, so the correct postcondition is unchanged `reserved` and `on_hand - 1`.
- `InventoryReservationIntegrationTest` passed independently on a fresh database. Its previous errors were downstream contamination from the failed shared checkout run, not an inventory-service defect.
- `CheckoutIntegrationTest` and `InventoryReservationIntegrationTest` are transactional; `CheckoutConcurrencyTest` deliberately exercises real concurrent transactions and was the contaminating non-rollback fixture.

Evidence cross-checked against `coordination/reports/DEMO-1201_FINAL.md`, `docs/api/DEMO_CHECKOUT_ORDER_PAYMENT_CONTRACT.md`, `docs/data/DEMO_CHECKOUT_ORDER_PAYMENT_IMPLEMENTED_SCHEMA.md`, source `CheckoutService`, and the previous Surefire reports.

## Fix

- `CheckoutConcurrencyTest` now uses `SIMULATOR` so the race tests an active expiring reservation and its cleanup restores the original balance.
- `CheckoutIntegrationTest` now asserts COD's existing behavior: reservation remains unchanged and `on_hand` decreases by one. No assertion was removed and no business source or migration was changed.

## Verification

Environment: JDK 21.0.10, PostgreSQL 17.12, two newly created isolated test databases, demo Flyway locations `schema,demo`. Development/demo databases were not reset or modified.

### Independent classes

- `CheckoutConcurrencyTest`: 1/1 PASS, 0 failures/errors/skips.
- `CheckoutIntegrationTest`: 11/11 PASS, 0 failures/errors/skips.
- `InventoryReservationIntegrationTest`: 5/5 PASS, 0 failures/errors/skips.

### Full regression

- Run 1 on `mg016b_full1`: **88 tests, 0 failures, 0 errors, 0 skipped**, Maven exit 0.
- Run 2 on `mg016b_full2`: **88 tests, 0 failures, 0 errors, 0 skipped**, Maven exit 0.

The full suite covers COD, simulator success/failure/retry, idempotency, expiry, reservation replay/release/consume, authentication, cart and catalog integration. Database checks on both full-run databases reported `negative_atp=0`, `duplicate_idempotency=0`, Flyway V6 applied, 30 published products and 30 distinct published covers.

API/browser smoke after the fix: Catalog API `pageSize=48` returned 30 items/30 total; `/catalog`, `/login`, `/cart`, `/checkout` and `/orders` returned HTTP 200; Catalog rendered 48 product links and 24 image elements on the paginated page.

## Required handoff

TASK: MG-016B Backend Regression Recovery  
SRS REFS: demo checkout/payment contract and inventory invariants; SRS v1.0 approval remains pending  
FILES CHANGED: `backend/src/test/java/com/mocgia/commerce/checkout/CheckoutConcurrencyTest.java`, `backend/src/test/java/com/mocgia/commerce/checkout/CheckoutIntegrationTest.java`, this report  
TESTS: independent 1/11/5 PASS; full regression twice 88/88 PASS; API/browser smoke PASS  
DEPENDENCIES: JDK 21.0.10, PostgreSQL 17.12, isolated test databases, explicit demo Flyway location  
RISKS: COD immediate demo stock consumption remains a provisional classroom-demo policy; no production fulfillment or Admin behavior is introduced  
STATUS: READY FOR REVIEW; do not merge main from this task
