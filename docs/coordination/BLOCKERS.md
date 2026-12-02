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
## MG015-B01 - Missing MG-013 catalog authority

- Status: RESOLVED
- Owner: Codex / Backend + Database
- Resolution: MG-013B implemented V2/V3 PostgreSQL Catalog/Pricing/Inventory authority and live APIs.
- Verification: MG-013B full backend suite (56/56) and live Catalog/PDP smoke passed.
- Remaining risk: None blocking MG-015 start; large-catalog projection optimization remains deferred.

## MG013B-B01 - Missing Catalog/Pricing/Inventory runtime foundation

- Status: RESOLVED
- Owner: Codex Backend + Database; reviewer: Antigravity QA/Security
- Resolution: Implemented Catalog/Pricing/Inventory modules, V2 schema and opt-in V3 demo data.
- Verification: PostgreSQL integration and full backend suite pass; live list/PDP smoke passes.
- Remaining risk: In-memory bounded scan is not suitable for large catalogs; optimize with indexed projections before scale-up.

## MG013B-B02 - Frontend fixture data remains production source

- Status: RESOLVED FOR MG-013B
- Owner: Codex Frontend
- Resolution: Catalog/PDP now use `catalog-api.ts` with no fixture fallback, loading/error/empty/unavailable/media states and exact money strings.
- Verification: frontend lint/build pass; live API smoke confirmed list and PDP responses.
- Remaining risk: Homepage Collection cards remain fixture-backed and require a later alignment pass if treated as catalog API consumers.

## MG013B-B03 - Open catalog policy decisions

- Status: MEDIUM / OPEN
- Owner: Product Owner / BA / Architecture
- Resolution: Review identified pagination consistency under writes, transfer/MTO availability, price/tax/rounding, channel/currency and warehouse scope as unresolved.
- Verification: Recorded in BA and QA review documents.
- Remaining risk: Contract and migration semantics may change before implementation.

## MG015-B01 - Catalog/Pricing/Inventory prerequisite

- Status: RESOLVED. MG-013B V2/V3 authority is live and consumed by CartService.
- Verification: PostgreSQL-backed cart and full-suite tests pass.
- Remaining risk: large-catalog query optimization remains deferred.

## MG015-B02 - Browser re-verification

- Status: BLOCKED_BY_EXTERNAL_TOOLING. `/cart` lint/build pass; no browser host or local E2E runner is available.
- Verification: no independent browser PASS claimed.
- Remaining risk: responsive interaction review when tooling returns.

## MG015-B03 - Coordination Hub

- Status: TOOLING_DEBT / FILE_FALLBACK_ACTIVE. Hub returns `Transport closed`; durable coordination docs remain authoritative for this workflow.
- Verification: no Hub locks or acknowledgements claimed.
- Remaining risk: cross-orchestrator locking remains manual.
