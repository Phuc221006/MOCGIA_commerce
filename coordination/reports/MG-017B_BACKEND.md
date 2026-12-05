# MG-017B Backend Foundation Report

## TASK

Implement the backend Admin Foundation on verified PR #9 HEAD without merging main, changing V1–V6, implementing Product Management, or changing Antigravity-owned frontend files.

## SRS REFS

SRS v1.0 remains pending approval. This implementation follows the Product Owner decisions `PO-DEC-ADM-01..05` and the admin design/API documents on `design/admin-portal`.

## FILES CHANGED

- `backend/src/main/resources/db/migration/schema/V7__admin_foundation.sql`
- `backend/src/main/java/com/mocgia/commerce/admin/*`
- `backend/src/main/java/com/mocgia/commerce/identity/AuthController.java`
- `backend/src/main/java/com/mocgia/commerce/identity/AuthSecurity.java`
- `backend/src/test/java/com/mocgia/commerce/admin/AdminAuthIntegrationTest.java`
- `docs/admin-portal/ADMIN_FOUNDATION_API_CONTRACT.md`
- `docs/admin-portal/ADMIN_SECURITY_DESIGN.md`
- `coordination/DECISIONS.md`, `docs/coordination/DECISIONS.md`
- `coordination/PROJECT_STATE.md`, `coordination/BACKLOG.md`, `coordination/ROADMAP.md`

No frontend files, V1–V6 migrations, checkout/inventory/payment business source or production data were changed.

## IMPLEMENTED SECURITY SCOPE

- Staff roles: `ADMIN`, `OPERATIONS`, `WAREHOUSE`, `CUSTOMER_SERVICE`; customer tokens are denied from Admin APIs.
- Password success creates only a five-minute pre-auth challenge JWT.
- TOTP is mandatory before a staff JWT receives `admin_mfa=true`.
- TOTP secret is AES-GCM encrypted at rest; recovery codes are SHA-256 hashed and atomically single-use.
- TOTP replay is rejected by the stored verification step; five failed attempts cause temporary MFA lock/rate limit.
- Admin refresh tokens use the existing refresh-token/session-version model with a separate HttpOnly `MG_ADMIN_REFRESH` cookie.
- Bootstrap has no migration-seeded account/password and requires an externally configured one-time token.
- Audit events are append-only and include actor, event/outcome, correlation ID and filtered metadata; read access is ADMIN-only.

## TESTS

Environment: JDK 21.0.10, PostgreSQL 17.12, isolated database `mg017b_full7` on `localhost:5432`.

- `mvn -DskipTests compile`: PASS.
- `mvn -DskipTests test-compile`: PASS.
- `AdminAuthIntegrationTest`: 2 tests, 0 failures, 0 errors, 0 skipped.
- Full backend regression: 91 tests, 0 failures, 0 errors, 0 skipped.
- Full backend regression preceding this final run: 91 tests, 0 failures, 0 errors, 0 skipped.
- Fresh Flyway history: V1, V2, V3, V4, V5, V6, V7 applied successfully.
- Final database validation: 30 published products, 0 negative ATP rows. The final media count is 32 because integration fixtures add two media rows; V6 itself contains the 30 catalog products and their demo media.

The integration tests prove customer isolation, password-only staff isolation, enrollment, TOTP verification, secret/recovery-code non-disclosure after activation, wrong-code rejection, one-time recovery-code use, admin session access and audit access. Existing storefront, checkout, inventory and payment tests all passed in the full run.

## DEPENDENCIES

- Antigravity must use `docs/admin-portal/ADMIN_FOUNDATION_API_CONTRACT.md` for the admin frontend.
- Admin browser QA requires a QA-only staff provisioned with an external bootstrap token; no credential is committed.
- Product Management, Maker-Checker execution, COD reconciliation, PII detail workflows and staff role/lock mutation are deferred.

## RISKS / LIMITATIONS

- The current rate limiter is process-local, matching existing identity behavior; a shared limiter is required before horizontal production deployment.
- The frontend/admin browser E2E is not executed by Codex in this backend-owned task; it is handed off to Antigravity.
- The design document's broader admin modules remain contract/design scope only; no unsafe CRUD endpoint is exposed by MG-017B.

## STATUS

Backend foundation implementation complete and ready for Antigravity frontend/QA handoff. No main merge or production deployment performed. Browser E2E and admin frontend validation remain explicitly pending with Antigravity.

## MG-017C RUNTIME UPDATE

The isolated runtime verification is recorded in `coordination/reports/MG-017C_FINAL.md`. Backend security smoke passed and the runtime is available at `http://127.0.0.1:8081` with external credentials. Admin browser integration remains blocked until the frontend switches from the legacy MFA paths to the committed Admin Foundation API contract.
