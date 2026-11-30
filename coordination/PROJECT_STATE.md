# Mộc Gia Commerce project state — RECOVERY-001

Updated 2026-11-30. This is an implementation inventory, not SRS approval or a production readiness claim. The source of truth is `docs/SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx`; its approval is pending. Historical decisions remain in `docs/coordination/DECISIONS.md`.

## Stack and architecture

- Backend: Java 21, Spring Boot 3.5.16, Spring Security, Spring Data JPA, PostgreSQL, Flyway, Springdoc/OpenAPI and JUnit/Testcontainers (`backend/pom.xml`). Frontend: Next.js 16.4.6, React 19.3.0 and TypeScript (`frontend/package.json`). This is the implemented MG-013/MG-014 stack; see the scoped user authorization in `docs/coordination/DECISIONS.md` under MG-013. SRS v1.0 itself selects no stack.
- B2C single-seller modular monolith: backend packages `identity`, `catalog`, `pricing`, `inventory`, `cart`, and `shared`; one PostgreSQL database with Flyway migrations V1–V4. The storefront is in `frontend/src/app`. No admin application or separate service exists in the inspected source (`backend/src/main/java/com/mocgia/commerce`, `frontend/src/app`).

## Module and API inventory

| Module | State and evidence | SRS refs |
| --- | --- | --- |
| MG-014 identity/account | Bounded customer foundation implemented: registration, email verification, login/refresh/logout, reset flow, profile and addresses (`identity/AuthController.java`, `identity/AccountController.java`, V1). Production messaging provider, phone signup, admin MFA/RBAC, device management and consent remain open (`docs/coordination/TASK_BOARD.md`). | FR-IDN-01..12; NFR-SEC-03 |
| MG-013B catalog/pricing/inventory | Product/SKU, effective prices, inventory balance and ATP schema implemented in V2; public list/PDP API (`catalog/CatalogController.java`, `pricing/PricingService.java`, `inventory/InventoryService.java`). Catalog/PDP routes call `frontend/src/lib/catalog-api.ts`; homepage `components/Collection.tsx` still uses static cards. | FR-CAT-01..11; FR-SRH-01..07; FR-PDP-01..10; BR-CAT/PRC/INV |
| MG-015 cart | V4 cart schema, guest/account cart service and `/cart` UI implemented (`cart/CartController.java`, `cart/CartService.java`, `frontend/src/app/cart`). Cart is non-reserving and reprices from server authority (`docs/api/CART_API_CONTRACT.md`). | FR-CAR-01..10; BR-CAR-01; BR-PRC-01; BR-INV-01 |
| Checkout, orders, payment, fulfillment, returns/refunds, admin | No corresponding controllers, migrations or complete frontend flows in the inspected repository. The account orders view is a placeholder (`frontend/src/components/account/AccountPage.tsx`). | FR-CHK, FR-ORD, FR-PAY, FR-FUL, FR-AFT; admin requirements |

Implemented routes from controller annotations: `/api/v1/auth` (CSRF, register, verify-email, login, refresh, logout, forgot/reset password, me); `/api/v1/account` (profile, addresses); `/api/v1/products` (list and slug detail); `/api/v1/cart` (read, add/update/remove item, clear, merge). Evidence: `AuthController.java`, `AccountController.java`, `CatalogController.java`, `CartController.java` under `backend/src/main/java/com/mocgia/commerce`.

## Database and migration

- `V1__auth_foundation.sql`: customer identity, session and address foundation.
- `V2__catalog_foundation.sql`: product, SKU, price and inventory authority.
- `V3__catalog_demo_data.sql`: demo product/price/inventory inserts currently under the globally scanned `schema` migration location; a second copy exists under `demo`.
- `V4__cart_foundation.sql`: cart and cart-item persistence.

Evidence: `backend/src/main/resources/db/migration/{schema,demo}` and Flyway location in `backend/src/main/resources/application.yml`. **Production data risk:** the globally scanned schema location includes demo inserts; `application-prod.yml` does not currently exclude V3. The 2026-11-17 authorization in `docs/coordination/INTEGRATION_NOTES.md` refers to local demo seeding. Resolve before production migration.

RECOVERY-002 removed the globally active `local` profile from base `application.yml`; explicit profile selection is now required. The V3 SQL and Flyway locations were **not** changed. See `docs/architecture/RECOVERY-002_DEMO_MIGRATION_PROPOSAL.md` for compatibility analysis and a separate remediation plan.

## Current verification

At the RECOVERY-001 checkpoint, frontend `npm.cmd run lint` and `npm.cmd run build` passed; backend `.\mvnw.cmd -q test` and `.\mvnw.cmd -q -DskipTests package` passed. Surefire reported 68 tests, 43 executed, 25 skipped, 0 failures and 0 errors. The Auth, Catalog and Cart integration tests were unverified at that checkpoint because `MG_TEST_DB_URL` was absent. See `coordination/reports/RECOVERY-001.md`.

RECOVERY-002 reran `.\mvnw.cmd -q test` against a fresh, isolated PostgreSQL 17.12 database: **68 tests, 0 failures, 0 errors, 0 skipped**. AuthFlowIntegrationTest 2/2, CatalogIntegrationTest 11/11 and CartIntegrationTest 12/12 passed. Flyway history in that test database recorded successful V1–V4 application. This verifies the current test configuration, not production-profile migration safety. See `coordination/reports/RECOVERY-002.md`.

RECOVERY-002B rotated the project-controlled local development and isolated-test PostgreSQL credentials after DPAPI-encrypted backups. Recoverable old credentials are rejected, replacements authenticate through SCRAM, and the development dump/fingerprints are unchanged. The historical QA account was absent in both local databases. A post-rotation backend run again produced **68 tests, 0 failures, 0 errors, 0 skipped**. Secrets remain only in Git-ignored local storage. See `coordination/reports/RECOVERY-002B.md`.

## Known bugs and blockers

- Production demo seeding risk described above; schema docs still describe V3 as opt-in (`docs/data/MG013B_IMPLEMENTED_SCHEMA.md`).
- `docs/quality/MG013B_VERIFICATION_PLAN.md` still describes the pre-implementation state; historical Hub transport failures in `docs/coordination/BLOCKERS.md` differ from the functioning MCP Hub observed during RECOVERY-001.
- Homepage cards use static data while Catalog/PDP use the live API (`frontend/src/components/Collection.tsx`, `frontend/src/lib/catalog-api.ts`).
- Current browser QA for Catalog/Cart is unverified; account orders remain a placeholder (`docs/coordination/INTEGRATION_NOTES.md`, `frontend/src/components/account/AccountPage.tsx`).
- RECOVERY-001 database integration tests were skipped; RECOVERY-002 reran all 25 successfully in an isolated database. No production-profile migration test was run.
- SRS v1.0 approval and several product/provider policies remain open (`docs/coordination/DECISIONS.md`).
- Local development/test credentials were rotated in RECOVERY-002B. No remote/production credential consumer was identified or accessed; unknown remote reuse remains outside the verified scope (`coordination/reports/RECOVERY-002B.md`).

Recommended next tasks and their gates are in `coordination/BACKLOG.md` and `coordination/ROADMAP.md`.
