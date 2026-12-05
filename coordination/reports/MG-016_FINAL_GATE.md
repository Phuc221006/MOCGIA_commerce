# MG-016 — Final Baseline Gate

## Status

**READY FOR PRODUCT OWNER REVIEW — NOT MERGED**

Reviewed branch: `stabilization/mg-016a`  
Baseline: `origin/main` (`733ee819b4807af1078a051df20317e14484e85` at integration start)  
PR: [#9](https://github.com/Phuc221006/MOCGIA_commerce/pull/9)

## Scope and divergence check

- The PR contains the catalog/media integration, project documentation, MG-016B regression report, and test-fixture corrections already in scope for MG-016A/B.
- The only new source change for this gate is the dedicated COD overselling concurrency test in `backend/src/test/java/com/mocgia/commerce/checkout/CheckoutConcurrencyTest.java`.
- No file under `backend/src/main/java` changed in the PR diff.
- V1–V5 migration files are unchanged. V6 is the expected catalog migration: `V6__catalog_30_products.sql`.
- No database reset, migration edit, production deployment, or main merge was performed.

## COD concurrency

`CheckoutConcurrencyTest.twoOwnersCompetingForLastAvailableStockWithCodCannotOversell` uses two independent carts and two concurrent COD create requests for the last available ATP. It asserts exactly one success, one stock rejection, `CONFIRMED/UNPAID` COD state, non-negative ATP, one inventory consumption, and unchanged reservation total. The test restores the captured inventory rows in `finally`; immutable order history is retained in the isolated test database.

Result: **PASS** — class run `2/2`, failures `0`, errors `0`, skipped `0`.

## Backend regression

Executed with JDK 21.0.10 and independent PostgreSQL databases:

| Run | Database | Tests | Failures | Errors | Skipped |
|---|---|---:|---:|---:|---:|
| 1 | `mg016_final_full1` | 89 | 0 | 0 | 0 |
| 2 | `mg016_final_full2` | 89 | 0 | 0 | 0 |

The 89 tests include the new COD overselling test. Inventory validation after both runs: minimum ATP `0`, negative ATP rows `0`, and no duplicate idempotency keys.

## Catalog and migrations

- Flyway validated and reported schema version `6` on both regression databases.
- Both databases contain `30` published products from the catalog migration and `30` catalog product covers; the extra non-published fixture rows are test data created by integration tests.
- No V1–V5 migration file was modified.

## Browser E2E

Real browser run against the built frontend and isolated PostgreSQL-backed backend completed:

`Register → verify email → Login → Catalog → PDP → Cart → Checkout quote → COD → Confirmation`

Observed confirmation order `MG-328D24067C634F9286FD` with:

- order `CONFIRMED`;
- payment `UNPAID (COD)`;
- one SKU snapshot and server-calculated shipping total;
- no browser alert/error.

Frontend build/lint had already passed on this branch and no frontend file changed for MG-016B or this gate.

## Decision

No new regression was found in the reviewed scope. PR #9 is submission-ready for Product Owner review. It must remain unmerged until Product Owner approval.
