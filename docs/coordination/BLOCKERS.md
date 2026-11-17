# MG-014B blocker ledger

Coordination mode: `FILE_FALLBACK`

Reason: Coordination Hub MCP calls return `Transport closed`; no locks or acknowledgements are claimed.

## MG014-B01 — Missing `/api/v1/auth/me`

- Status: RESOLVED
- Owner: Codex / Backend
- Resolution: Added authenticated `GET /api/v1/auth/me`; retained `/api/v1/account/me` compatibility alias.
- Verification: Added controller tests for authenticated and unauthenticated requests; frontend now reads `/auth/me`.
- Remaining risk: None known for this route.

## MG014-B02 — Unsafe default local profile

- Status: RESOLVED
- Owner: Codex / Backend
- Resolution: Removed the default `local` profile. Development token responses require both the `local` profile and `auth.dev-token-exposure=true`; default and `prod` configurations set it to false.
- Verification: Added default, production and explicitly enabled local token-exposure tests.
- Remaining risk: Operators must explicitly set `SPRING_PROFILES_ACTIVE=local` for local conveniences.

## MG014-B03 — PostgreSQL integration unavailable

- Status: RESOLVED
- Owner: Codex / DevOps
- Resolution: Started the repository-defined `postgres` Compose service on port 5432 and aligned the persisted local role password with the developer-provided local credential. No schema or migration was changed.
- Verification: `AuthFlowIntegrationTest` passed 2/2 against PostgreSQL 17.12; full backend suite passed 42/42. A disposable empty database also passed the integration suite and applied V1 from empty.
- Remaining risk: Local Compose volume credentials are stateful; recreate/reset only with explicit developer intent.

## MG014-B04 — Browser verification unavailable

- Status: BLOCKED_BY_EXTERNAL_TOOLING
- Owner: Antigravity / QA
- Resolution: Browser host reported unavailable. Historical Antigravity evidence remains historical and is not reclassified as independent Codex evidence.
- Verification: Frontend lint/build passed; no local Playwright/Cypress/Vitest runner is installed and the browser host remains unavailable.
- Remaining risk: Critical browser flows need a functioning browser host.

## MG014-B05 — Coordination Hub transport closed

- Status: TOOLING_DEBT / FILE_FALLBACK_ACTIVE
- Owner: Codex / DevOps
- Resolution: Used this file fallback without claiming Hub locks or acknowledgements.
- Verification: Registration/inbox/status calls still return `Transport closed`.
- Remaining risk: Cross-orchestrator task locking and acknowledgements remain unavailable.
