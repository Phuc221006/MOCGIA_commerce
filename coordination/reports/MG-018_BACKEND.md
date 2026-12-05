# MG-018 Backend Report

## TASK

Admin category, product lifecycle, SKU, managed media association and SKU pricing APIs on the MG-017C-integrated baseline.

## SRS REFS

SRS approval remains pending. This implementation follows the approved PO-DEC-ADM-01..05 policies and the existing V2 catalog/V7 admin schema.

## FILES CHANGED

- `backend/src/main/java/com/mocgia/commerce/admin/AdminProductController.java`
- `backend/src/main/java/com/mocgia/commerce/admin/AdminProductService.java`
- `backend/src/main/java/com/mocgia/commerce/admin/AdminProductDtos.java`
- `backend/src/main/java/com/mocgia/commerce/admin/AdminAuthorization.java`
- `backend/src/main/java/com/mocgia/commerce/admin/AdminAuthService.java`
- `docs/admin-portal/ADMIN_PRODUCT_API_CONTRACT.md`
- `docs/admin-portal/PRODUCT_LIFECYCLE.md`

## IMPLEMENTED

Category list/detail/create/update/reorder/archive; paginated product list/detail/create DRAFT/update with optimistic version/publish/archive; SKU list/create/update/activate/discontinue; managed HTTPS media list/add/cover/reorder/remove; current price list/create with database interval/history guards. Mutations require MFA and ADMIN/OPERATIONS server-side authorization and write filtered audit events. No inventory adjustment, upload filesystem, product hard delete, promotion, fulfillment or payment changes were added.

## TESTS

- `mvn -DskipTests compile`: PASS, release 21 compiler.
- `git diff --check`: PASS.
- `AdminAuthIntegrationTest`: BLOCKED by local PostgreSQL fixture provisioning. The configured `mg016a_test` role is not allowed to create a new database, and the existing container password for `mocgia` is unavailable; no development database was reset or modified.

## MIGRATION

No migration added. V2 constraints/triggers provide category hierarchy, SKU identity, publish readiness, inventory-balance requirement and non-overlapping immutable price history. V7 remains unchanged.

## DEPENDENCIES / RISKS

Antigravity must integrate the contract before UI wiring. The MVP media endpoint accepts only an already-managed HTTPS asset URL; secure multipart/object-storage upload is deferred. A PostgreSQL test owner or pre-created empty database is required before claiming integration-test PASS.

## STATUS

Implementation checkpoint is ready for review, but not a final QA PASS until the isolated PostgreSQL integration suite is executed.
