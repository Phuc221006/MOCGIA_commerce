# MG-014B integration notes

## Coordination

`COORDINATION_MODE = FILE_FALLBACK` because the Coordination Hub MCP server returns `Transport closed`. No false Hub acknowledgements or locks were recorded. Production authentication fixes were restricted to Codex-owned backend/frontend files.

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
