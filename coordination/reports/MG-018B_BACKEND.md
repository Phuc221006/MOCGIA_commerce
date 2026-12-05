# MG-018B Backend Integration Recovery

TASK: MG-018B
SRS REFS: Admin Product Management; PO-DEC-ADM-01..05
BASELINE: `3b312639cee8f388340504638aa89c113af83184` (merged PR #11)

## Evidence

- QA database: `mg018b_qa4`, PostgreSQL 17.12, independent local database. Application role `mg018b_app` is `NOSUPERUSER` and `NOCREATEDB`; no development/demo database was reset.
- Flyway validated and applied V1–V8. V1–V7 remain unchanged; V8 is the narrow managed-media URL constraint needed for upload storage.
- Baseline catalog after migration: 30 `PUBLISHED` products and 32 media rows. The existing 30 baseline product images remain present.
- JDK 21 full backend regression: 90 tests, 0 failures, 0 errors, 0 skipped on fresh `mg018b_qa4`.
- Admin targeted coverage: `AdminAuthIntegrationTest` 2/2 and `AdminProductIntegrationTest` 1/1, both passing in the full run.
- Frontend reference worktree `feature/mg-018-product-frontend` at `3ef3a17`: lint PASS and Next build PASS. Frontend source was not modified by Codex.

## Implemented recovery

- Added secure JPG/PNG/WebP multipart upload with MIME, magic-byte, dimensions and 10 MiB checks, UUID filenames, normalized storage paths, and persistent storage outside Git.
- Added managed local media URL support without external URL fetching; SVG/HTML and path traversal are rejected.
- Corrected admin security matchers for MG-018 routes and corrected DTO serialization for PostgreSQL arrays and camelCase frontend responses.
- Corrected RBAC: OPERATIONS owns catalog/pricing writes; ADMIN has catalog/pricing read only; WAREHOUSE has catalog read; CUSTOMER_SERVICE has pricing read.
- Completed zero-based product pagination, search compatibility (`q` and `search`), product counts/total pages, publish readiness, nested attributes, media reorder/cover, and canonical `/skus/{id}/prices` contract.

## Root causes found

1. MG-018 endpoints were not included in the Spring Security matcher, causing valid MFA staff calls to be denied before controller authorization.
2. Raw JDBC rows exposed snake_case keys and PostgreSQL arrays, causing frontend DTO mismatch/serialization failures.
3. Reusing a QA database after one-time admin bootstrap causes the expected `BOOTSTRAP_ALREADY_DONE`; final regression used a fresh independent QA database.

## Handoff and limitations

Contract: `docs/admin-portal/ADMIN_PRODUCT_API_CONTRACT.md`.

Antigravity must update `admin-product-api.ts` to canonical PUT operations, `/skus/{id}/prices`, multipart media, and the documented permission/error contract. This backend task did not edit Antigravity-owned frontend source. Browser E2E against the final combined runtime remains an integration handoff item.

FILES CHANGED: backend admin authorization/controller/service/security, V8 media migration, media storage, admin product integration test, API contract, this report.
DEPENDENCIES: Antigravity frontend contract alignment; QA credentials remain local-only and are not committed.
RISKS: V8 is a forward migration and must be reviewed before production rollout; local media storage is an MVP adapter and should be replaced/configured with managed object storage for multi-instance production.
STATUS: Backend recovery verified; awaiting frontend contract integration and combined browser QA.
