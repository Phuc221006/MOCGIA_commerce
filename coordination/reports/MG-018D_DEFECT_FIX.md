# MG-018D Targeted Defect Fix

TASK: MG-018D  
SRS REFS: Catalog media/SKU integrity, Admin RBAC and audit, Checkout order creation  
BASELINE: `0dfb7c5ad2ae3b13d8f6d105eefe7fa8ed7de51c` (PR #12)

## Findings and fixes

- DEFECT-01: Retained the qualified product search predicate from baseline. `AdminProductIntegrationTest.productLifecycleUploadConflictReadinessAndAudit` exercises `GET /api/v1/admin/products?page=0&pageSize=2&search=Test` and expects 200 with an items array.
- DEFECT-02: Retained anonymous managed asset GET from baseline. The same test uploads PNG and GETs its public asset without a JWT (200); the Admin mutation endpoints still require full staff MFA and OPERATIONS role.
- DEFECT-03: `AdminProductService` now locks the product row during reorder, validates the complete ID set, partitions product-level and each SKU-level group, moves each group into a unique nonnegative temporary order range, then writes the final zero-based order. Cover uses the same path. The migration and its CHECK/unique indexes are unchanged. Integration tests upload three product images and two SKU images, cover/reorder both groups, reject missing/duplicate IDs, verify final order and audit events, and race two simultaneous reorder requests.
- DEFECT-04: SKU activation checks required option assignments and all physical/package dimensions and weight before changing status. An incomplete SKU gets HTTP 409 `SKU_NOT_READY`; tests verify the DRAFT state after rejection and successful activation after completion.
- Checkout payload: `frontend/src/lib/checkout.ts` sends `{quoteId,paymentMethod,termsAccepted:true}` with `Idempotency-Key` to POST `/api/v1/orders`, matching `OrderController.create` and `CheckoutDtos.CreateInput`. No backend checkout defect found in this payload.

## Verification

- JDK 21.0.10, PostgreSQL 17.12, fresh independent database `mg018d_qa` owned by `mg018b_app`.
- Flyway V1–V8 applied successfully; 30 published baseline products remain, with 31 product-level media records after demo seeds. Development/demo databases were not reset.
- Full Maven regression: **95 tests, 0 failures, 0 errors, 0 skipped**. `AdminProductIntegrationTest`: 4/4.
- Packaged JDK 21 JAR and restarted task-owned backend on `http://127.0.0.1:8083` (PID 53944), profiles `local,demo`, database `mg018b_qa4` at Flyway V8. Live storefront catalog GET returned 200; anonymous Admin products GET returned 401. Anonymous uploaded asset GET returned 200 in the integration test; the runtime QA database had no persisted managed upload to exercise that URL directly.
- Concurrency fixture removes its media/product/category after the test. QA staff identity and audit events remain because the audit table is append-only by design.

FILES CHANGED: `AdminProductService.java`, `AdminProductIntegrationTest.java`, this report.  
DEPENDENCIES: PR #12 stacked on Admin Foundation.  
RISKS: Browser E2E is outside this targeted backend defect retest; Antigravity should repeat its Admin media/SKU flow against the new runtime.  
STATUS: Backend defect fix, full regression and runtime startup PASS; independent browser QA pending.
