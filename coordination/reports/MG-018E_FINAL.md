# MG-018E — Checkout Eligibility Final Fix

TASK: MG-018E
SRS REFS: Catalog saleability, cart, checkout, COD, demo payment, order snapshot, inventory reservation
BASELINE: `85a3dadc7de545617f77bf7cf0c163cbd20c8ca9` (PR #12)

## Root cause and change

`product.is_demo` was introduced by the demo catalog seeds (V3/V6) and defaults to `false` in V2. Catalog uses it for response metadata (`dataSource`); Cart and Inventory do not use it as saleability policy. `CheckoutService.items` alone required `is_demo=true`, so an Admin-created PUBLISHED product visible in storefront and cart failed quote with 409 `CHECKOUT_UNAVAILABLE`.

Removed that one gate from checkout. Retained PUBLISHED product, ACTIVE category/SKU, valid published date, stock fulfillment, current server price, ATP and quantity/max-per-order checks. Checkout order idempotency, order snapshots and reservation/consumption code are unchanged. New products remain `is_demo=false`. Simulator remains enabled only under `qa` or `demo` profiles; no real payment method was added.

## Integration evidence

`AdminCreatedCheckoutIntegrationTest` uses real Admin HTTP APIs under an OPERATIONS MFA JWT to create category, product, SKU, media and effective price, then inserts isolated QA stock and publishes. It asserts `is_demo=false` before and after publish, storefront PDP/listing, customer cart add, checkout quote, COD order (`CONFIRMED`/`UNPAID`, stock consumed), Simulator order and verified `SUCCEEDED` event (`PAID`, reservation consumed), archive hiding the product from storefront, and both order records/snapshots retained in history. It also asserts that a `CAPTURED` event returns 400.

Payment event contract: `POST /api/v1/demo/payments/{attemptId}/events` in `qa`/`demo`, JSON `{ "status": "SUCCEEDED" | "FAILED" | "CANCELLED", "eventId": "8–128 valid characters", "simulationToken": "43-character token" }`, with order ownership and CSRF. `CAPTURED` is not a valid `PaymentService.EventInput.status`; Antigravity's 400 was a payload mismatch, not a backend payment defect. The integrated frontend sends the documented `SUCCEEDED` status.

## Verification

- JDK 21.0.10, PostgreSQL 17.12, independent `mg018e_qa` database: Flyway V1–V8, 30 PUBLISHED baseline products.
- Targeted new integration test: 1/1 PASS.
- Full Maven regression: **96 tests, 0 failures, 0 errors, 0 skipped**.
- Frontend source integrated only from tested Antigravity branch `feature/mg-018-product-frontend` at `72df703` (functional changes from `5ee95a9`); no Antigravity report/screenshots or backend source from that branch were copied. `npm run lint` PASS; Next.js production build with `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8083` PASS (32 routes).
- Packaged JDK 21 backend JAR and started the combined runtime: `http://127.0.0.1:8083` (PID 60444, `local,demo`, PostgreSQL `mg018b_qa4`, Flyway V8, 30 published products) and `http://127.0.0.1:3006` (PID 67428). Live HTTP smoke: backend catalog 200, frontend `/admin/products` 200 and `/catalog` 200. The backend JAR was built from the exact source tree committed below.

FILES CHANGED: `CheckoutService.java`, new `AdminCreatedCheckoutIntegrationTest.java`, tested Admin frontend paths, this report.
DEPENDENCIES: PR #12 stacked on Admin Foundation; Antigravity browser acceptance on integrated runtime.
RISKS: Backend integration test covers the complete HTTP business flow, while a fresh browser run on the final combined commit remains for Antigravity.
STATUS: Backend regression, frontend lint/build and combined runtime startup PASS; Antigravity browser QA requested before merge.
