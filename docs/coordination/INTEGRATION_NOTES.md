# MG-014B integration notes

## Coordination

`COORDINATION_MODE = FILE_FALLBACK` because the Coordination Hub MCP server returns `Transport closed`. No false Hub acknowledgements or locks were recorded. Production authentication fixes were restricted to Codex-owned backend/frontend files.

## MG-015 prerequisite check

MG-015 is blocked before implementation. Repository inspection found no production Catalog/Pricing/Inventory Java modules, tables, Flyway migrations, or APIs; those packages contain only `package-info.java`, and frontend Catalog/PDP still use typed fixtures. A cart built without that authority would violate BR-CAR-01 / BR-CHK-01 and the required valid-SKU foreign-key invariant. No cart migration, backend cart code, or frontend cart code was started.

## MG-013B review handoff

Review-only handoff completed on 2026-11-17. No production backend, frontend, or database files were modified.

- BA/Architecture: Product is the merchandising aggregate; SKU is the saleable unit. SKU code is globally unique; complete option tuples are unique per Product; prices are immutable effective-dated half-open intervals; ATP is `on_hand - reserved - blocked`; public APIs expose qualitative availability only.
- UI/UX: Existing fixtures demonstrate missing price, out-of-stock, unavailable-link and empty-result states. Loading, API failure/retry, general unavailable state, exact money formatting and empty-media fallback still require live API integration.
- QA/Security: Verification matrix is prepared, but all database/API/fixture-removal checks are blocked until the missing Catalog/Pricing/Inventory foundation exists.
- Coordination mode remains `FILE_FALLBACK`; Hub registration returned `Transport closed`.

## MG-013B implementation verification

- Database: V2 structural migration plus opt-in `db/migration/demo/V3__catalog_demo_data.sql`; V1 unchanged. PostgreSQL 17.12 fresh database migration and constraint checks passed.
- Backend: CatalogController/Service/Repository, PricingService and InventoryService implemented. Full direct Maven suite: 56 tests, 56 passed, 0 failures, 0 errors, 0 skipped. Catalog integration: 11 tests; query tests: 3 tests.
- Live API: `GET /api/v1/products?page=1&pageSize=24` returned 7 items; `GET /api/v1/products/ghe-sofa-nang` returned 2 SKUs with current server price; unknown query returned structured `INVALID_QUERY`; draft PDP returned 404; raw inventory fields were absent.
- Frontend: `npm.cmd run lint` PASS; `npm.cmd run build` PASS. Catalog/PDP runtime reads use the API client without fixture fallback. Browser re-verification was not run because the browser host remains unavailable.
- MG-015 remains blocked until this foundation is reviewed and explicitly resumed.

## MG-015 resumed

MG-013B prerequisite is now resolved. Cart implementation is authorized against PostgreSQL `sku`, `sku_price`, `inventory_balance` and `app_user` authority. Cart must remain non-reserving and non-price-locking. No Checkout, Payment, Order or reservation code is authorized.

## Endpoint compatibility

`GET /api/v1/auth/me` is now the canonical authenticated session identity endpoint. `/api/v1/account/me` remains as a compatibility alias. The frontend account shell uses `/api/v1/auth/me`.

## Profile safety

The application no longer defaults to the `local` profile. Development token exposure requires explicit `SPRING_PROFILES_ACTIVE=local` plus `auth.dev-token-exposure=true`. The default and `prod` configurations set exposure to false.

## Database strategy

The repository documents PostgreSQL via `backend/compose.yaml` for local development and Testcontainers for CI. The historical `localhost:55432` fallback was not used; Compose PostgreSQL on port 5432 was used. No H2 substitute was introduced and `V1__auth_foundation.sql` was not modified.

Validation evidence: `.\mvnw.cmd test` still fails in this PowerShell environment because the Maven wrapper cannot start. Direct Maven against PostgreSQL passed the complete suite: 42 tests total, 42 passed, 0 failed, 0 errors, 0 skipped. The clean-database integration run applied V1 and passed 2/2.

## Browser verification

Status: `BLOCKED_BY_EXTERNAL_TOOLING`. The browser access host was unavailable. Frontend lint/build passed; existing Antigravity browser evidence remains historical.

## DEC-039

Guest Checkout is `APPROVED`: guest purchase is allowed and account creation is optional. Authenticated customers receive saved addresses and order history. Approved by: Product Owner. No checkout implementation was started.

## MG-014C environment result

- Docker CLI `29.6.2` and Compose `v5.3.1` are installed. Repository service `postgres` is healthy (`postgres:17-alpine`) on `127.0.0.1:5432`, database `mocgia`, user `mocgia`. Host `psql` is absent; `psql` inside the container was used for verification.
- The prior `localhost:55432` target was historical QA configuration. The repository Compose port 5432 was used without changing it. The persisted local role password was aligned to the developer-provided credential.
- Flyway V1 applied successfully from a new disposable database `mocgia_mg014c`; V1 was not edited.
- Backend: direct Maven full suite passed 42/42 (0 failures, 0 errors, 0 skipped); `AuthFlowIntegrationTest` passed 2/2 on the clean database.
- Live smoke on temporary backend port 8081: register 201, verify-email 200, login 200, auth/me 200, profile 200, address create 201, address list 200, logout 200.
- Browser re-verification remains `BLOCKED_BY_EXTERNAL_TOOLING`; no local Playwright/Cypress/Vitest browser runner is present. Historical Antigravity evidence remains historical.

- Maven Wrapper remains a tooling defect; direct Maven is available for non-database verification.
- Coordination Hub remains tooling debt; FILE_FALLBACK remains active.

## MG-015 verification — 2026-11-17

- Database: V4 cart migration applied after V1→V2→V3 on PostgreSQL 17.12; V1–V3 unchanged. Ownership, guest hash, active-customer, quantity and merge constraints verified.
- Backend: direct Maven test against disposable `mocgia_mg015` completed 68 tests: 68 passed, 0 failures, 0 errors, 0 skipped. Cart coverage includes CRUD, ownership isolation, merge replay/caps, repricing, unavailable items, CSRF/tampering, expiry and zero inventory drift.
- Live API smoke on port 8083: CSRF 200; guest cart GET 200; add SKU 200 with server price; client price field rejected 400; anonymous profile rejected. Raw inventory fields absent.
- Frontend: `npm.cmd run lint` PASS; `npm.cmd run build` PASS and `/cart` generated. No fixture fallback.
- Browser: `BLOCKED_BY_EXTERNAL_TOOLING`; no independent browser PASS claimed.
- Tooling: Maven wrapper remains a Windows defect; direct Maven used. `COORDINATION_MODE = FILE_FALLBACK` remains active.
- Known limitation: merge clamp warnings are response-only and are not persisted across a later cart reload; correctness and authority are unaffected.

## Demo Catalog Auto-Seeding & Database Configuration Fix — 2026-11-17

- Product Owner explicitly authorized Antigravity to configure default database connectivity and enable automatic demo catalog seeding for local environments.
- Change 1: `V3__catalog_demo_data.sql` added to `backend/src/main/resources/db/migration/schema/V3__catalog_demo_data.sql` so that standard Flyway migrations automatically seed the 7 catalog products, SKUs, initial prices, and inventory balances.
- Change 2: backend datasource defaults were added for local development in 2026-11-17; RECOVERY-001 removed the password default. Flyway migration location remained classpath:db/migration/schema.
- Change 3: application-local.yml previously had a password fallback; RECOVERY-001 now requires DB_PASSWORD.
- Change 4: compose.yaml previously had a local password fallback; RECOVERY-001 now requires DB_PASSWORD.
- Change 5: Integration test configurations (`CatalogIntegrationTest.java`, `CartIntegrationTest.java`) unified to scan `classpath:db/migration/schema`.
