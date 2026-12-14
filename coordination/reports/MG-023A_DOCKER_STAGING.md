# MG-023A — Docker & Local Staging Acceptance

## Scope and baseline

- Branch: `feature/mg-023-docker-staging`
- Base: PR #23 merge `7e4dd183099e8cc59cf4f1a1f23bd6f6d335f79e`
- Runtime: isolated Compose project `mocgia-mg023a`; it does not connect to `mg018b_qa4`.
- Local configuration `.env.staging` is ignored by Git and ACL-restricted. No credential values are recorded here.

## Implemented

- Multi-stage Java 21 backend and Next.js standalone frontend images.
- Compose services: PostgreSQL 17, backend, frontend, Caddy, and local-only Mailpit.
- Caddy routes same-origin `/api/*` to the private backend and other paths to the frontend. HTTPS staging uses Caddy's local internal CA; HTTP is a loopback redirect/health listener.
- PostgreSQL and media use named persistent volumes. The database is on an internal network and backend/database ports are not published. Caddy and Mailpit bind to loopback.
- Production profile uses schema migrations only, password-only staff login, Secure cookies via local HTTPS, and disables Payment Simulator in frontend and backend.
- Google OAuth variables and DPAPI startup loading are wired through the existing helper. Real Google provider sign-in was not exercised in this task.
- `START_DOCKER.ps1`, `STOP_DOCKER.ps1`, `BACKUP_DOCKER.ps1`, and `RESTORE_DOCKER.ps1` are included. Restore was corrected to restart the backend before extracting its media archive and now waits for healthy services.
- Schema migration V13 provisions the single active `MOCGIA-DEFAULT` warehouse idempotently and initializes SKU balances there at zero. New Admin-created SKUs receive a zero balance in that warehouse in the same transaction. No products or positive/fake inventory are seeded; stock remains managed through the existing inventory receipt API.
- `scripts/PROVISION_STAGING_WAREHOUSE.ps1` starts a profile- and database-restricted non-web CLI. It provisions only `warehouse.qa@mocgia.local` as WAREHOUSE after an ADMIN exists, takes a confirmed password through hidden terminal input, refuses to alter an existing account, and writes an audit event. It does not add an HTTP provisioning endpoint.

## Verification evidence

| Check | Result |
|---|---|
| Backend image | PASS — built with Java 21 from committed `CheckoutService.java` source; Maven package succeeded with tests explicitly skipped by Dockerfile. |
| Frontend image | PASS — Next.js standalone production build completed in Docker. |
| Frontend lint | PASS — `npm run lint`. |
| Compose health | PASS — db, backend, frontend, Caddy, Mailpit all healthy. |
| Host exposure | PASS — only Caddy (127.0.0.1:8088/8443) and Mailpit UI (127.0.0.1:8029) publish ports. PostgreSQL/backend have no host port. |
| HTTP routing | PASS — HTTPS health, storefront, and public catalog endpoints returned 200. |
| Customer auth | PASS — QA registration, Mailpit verification, login, Secure-cookie refresh, logout, and revoked-session denial. |
| Staff auth | PASS — one-time staging bootstrap, password-only ADMIN login, and ADMIN permission discovery. |
| Product management | PASS — Admin API created category and DRAFT product, created/activated SKU, created price, uploaded PNG, and anonymous media GET returned 200. |
| Inventory | PASS — authenticated balances read returned 200. Empty inventory is expected on schema-only database. |
| Payment simulator | PASS — production-profile `POST /api/v1/orders` with `SIMULATOR` returned HTTP 400. |
| Persistence | PASS — recreated PostgreSQL container retained row counts; after `STOP_DOCKER` and Compose recreation, database rows and uploaded file remained. |
| Backup | PASS — PostgreSQL custom dump and media archive created outside the repository; manifest hashes matched both artifacts. |
| Restore | PASS — interactive restore from that backup completed and services returned healthy; restored counts and public media were checked. |
| Flyway / default warehouse | PASS — V13 applied to staging (`mocgia_staging`): schema history v13; demo migrations V3/V6 absent; one active `MOCGIA-DEFAULT` warehouse; zero balances with positive on-hand/reserved/blocked. A separate fresh production-profile DB also applied schema-only V1–V13 with zero products, zero positive balances, one default warehouse, and no V3/V6. |
| Default warehouse / SKU stock receipt | PASS — focused Admin integration test created category/product/SKU through Admin APIs; verified its default-warehouse balance starts at 0; used the existing authenticated inventory receipt API and verified on-hand 7 plus one ledger receipt. |
| Secure staging WAREHOUSE CLI | PASS — isolated schema-only PostgreSQL 17.12 with `prod,staging` and `WebApplicationType.NONE`: existing Admin bootstrap service created the prerequisite QA admin fixture, CLI accepted hidden test input, created the fixed WAREHOUSE identity with encoded password and one audit event, left MFA table untouched, and refused a duplicate. Focused test 1/1, 0 failures/errors/skips. Actual staging account creation still requires an operator to run the interactive script. |
| Product publication / COD / fulfillment / reconciliation | PASS — `AdminCreatedCheckoutIntegrationTest` created a non-demo product and SKU, received stock through the existing WAREHOUSE API, activated SKU, added media and price, published it, checked public listing/PDP, placed COD order, moved fulfillment PREPARING → SHIPPING → DELIVERED, reconciled the exact received COD amount, and verified PAID/DELIVERED plus one reconciliation record and preserved order history. This is API integration evidence; browser acceptance remains with Antigravity. |
| Full backend regression | PASS — JDK 21, isolated PostgreSQL 17.12 QA DB and separate production-profile schema-only DB: 128 tests, 0 failures, 0 errors, 0 skipped. Focused checkout/concurrency rerun: 13 tests, 0 failures/errors/skips. |
| Frontend production build | PASS — Docker Compose rebuilt the standalone Next.js production image from the current frontend source; the rebuilt frontend container is healthy. Frontend source was unchanged in this closeout. |
| Existing runtime/data | PASS — `mg018b_qa4`, its Docker PostgreSQL container/volume, and existing local backend/frontend were not reset or stopped. |
| Git hygiene | PASS — no `.env.staging`, credentials, `tkadmin.txt`, or `CheckoutService.java` edit staged. `git diff --check` and PowerShell parser checks passed. |

## Remaining acceptance blockers

- Remaining acceptance: Antigravity browser E2E on the exact committed-source runtime. Runtime URL is `https://localhost:8443/`. Run `scripts/PROVISION_STAGING_WAREHOUSE.ps1` from an interactive terminal to create the dedicated staging role account; use the authorized Admin account through its secure local credential source for product setup. Never put credentials in Coordination Hub or GitHub.
- The staging DB already contained one product created through the prior Admin API smoke (not a Flyway/demo seed). V13 did not add products; staging has zero positive inventory. No staging test product or stock receipt has been created in this closeout yet because no Admin credentials are available to Codex; the end-to-end authenticated API workflow is covered by isolated integration tests. Do not use direct SQL to bypass this blocker.
- Docker image packaging uses `-DskipTests`; backend regression evidence is the separate full Maven run above. Dependency security debt remains unchanged and continues to block public production exposure. No dependency scan was run for this infrastructure task.
- Real Google OAuth was not exercised; local provider credentials remain private and optional.
- Google OAuth configuration was checked without printing values: the DPAPI store exists, the running staging container has non-empty client ID/secret, and its callback equals `https://localhost:8443/api/v1/auth/google/callback`.

## Runtime commands

```powershell
.\scripts\START_DOCKER.ps1
.\scripts\STOP_DOCKER.ps1
.\scripts\BACKUP_DOCKER.ps1
.\scripts\RESTORE_DOCKER.ps1 -BackupDirectory <backup-directory>
```

Default local staging URL: `https://localhost:8443/` (the browser may need to trust Caddy's local CA). Google OAuth's exact authorized redirect URI is `https://localhost:8443/api/v1/auth/google/callback`; keep its client secret in the DPAPI-protected local config. For first staff provisioning, use one-time `POST /api/v1/admin/auth/bootstrap` over loopback HTTPS with `X-Admin-Bootstrap-Token` from private `.env.staging`; provide the password through a trusted local client without command history/request logging. Mailpit UI: `http://127.0.0.1:8029/`.
