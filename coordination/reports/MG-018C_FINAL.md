# MG-018C Final Integrated Runtime

TASK: MG-018C
BASELINE: PR #12 backend `a9b70a9218ff465cc20134ab8542333b2a1e90f5`
TARGET: `feature/mg-017b-admin-foundation` (PR #12 remains unmerged)

## Runtime

- Backend: commit `a9b70a9`, JDK 21.0.10, `local,demo`, `http://127.0.0.1:8083`.
- Database: independent PostgreSQL QA `mg018b_qa4`, PostgreSQL 17.12.
- Flyway: V1–V8 validated; 30 PUBLISHED baseline products, 31 total products, 32 media rows.
- Frontend: Antigravity commit `13297ed7804a055c50084b8f436e9237e70b1941`, `http://localhost:3006`, built against backend 8083.

## Security and API evidence

- OPERATIONS fully MFA-authenticated token: product list HTTP 200; product list response returned zero-based pagination and baseline catalog data.
- ADMIN fully MFA-authenticated token: product read HTTP 200; catalog write HTTP 403.
- Pre-auth JWT: product API HTTP 403.
- Unauthenticated product API: HTTP 401.
- Customer-to-admin denial is covered by `AdminAuthIntegrationTest`.
- Managed media upload validates and serves an asset to anonymous MockMvc GET; invalid/missing public asset returns HTTP 404. Only `GET /api/v1/admin/media/assets/**` is public; the remaining Admin API remains authenticated.

## Regression and integration

- Final fresh QA database `mg018c_qa7`: JDK 21 full regression 92/92, 0 failures, 0 errors, 0 skipped.
- Targeted product integration after final security change: 1/1 PASS, including product list, optimistic conflict, multipart upload, anonymous asset access, readiness, publish and audit.
- Frontend `feature/mg-018-product-frontend` at `13297ed`: lint PASS and Next production build PASS; integrated HTTP smoke: Admin `/admin/products` 200, storefront `/catalog` 200, backend catalog API 200.
- The historical “91 to 90” count reduction was not reproduced from source. Current executed count is 92 because MG-018 adds `AdminProductIntegrationTest`; no existing regression class was removed. The prior 90-test MG-018B run and current 92-test run both retain all existing suites, with the added admin product coverage.

## Defect fixed during final runtime

`AdminProductService.products` generated `orp.status` in SQL because of a missing separator during qualification. Fixed to use an explicit qualified predicate and added an integration assertion for product-list response shape.

`AuthSecurity` now permits only anonymous GET access to managed media assets. This fixes storefront image delivery without exposing catalog mutation or other Admin API routes.

## Handoff / decision

Frontend changes were integrated selectively from Antigravity commit `13297ed`; backend changes were not overwritten. PR #12 is the correct stacked integration target: `feature/mg-017b-admin-foundation`.

STATUS: Backend and frontend runtime integration verified. Browser-native E2E was not executed because the CUA native pipe was unavailable; HTTP runtime smoke and backend integration evidence are recorded instead. Do not merge without Product Owner approval.
