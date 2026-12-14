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
| Flyway | PASS — fresh schema-only database applied 10 schema migrations through V12; demo migrations V3 and V6 were absent. |
| Existing runtime/data | PASS — `mg018b_qa4`, its Docker PostgreSQL container/volume, and existing local backend/frontend were not reset or stopped. |
| Git hygiene | PASS — no `.env.staging`, credentials, `tkadmin.txt`, or `CheckoutService.java` edit staged. `git diff --check` and PowerShell parser checks passed. |

## Remaining acceptance blockers

- The fresh schema has no warehouse or inventory rows. No warehouse provisioning endpoint exists in the current API; publish readiness correctly remains false for the staging DRAFT product. Therefore a published storefront product, stock receipt, and successful COD checkout could not be exercised without demo migrations, direct data mutation, or a new provisioning feature. None was introduced.
- Browser-based E2E was not run. HTTP/API smoke checks passed, but this is not a substitute for Antigravity's browser acceptance.
- Full backend regression was not run. The Docker package command explicitly uses `-DskipTests`; no backend test pass is claimed.
- Real Google OAuth was not exercised; local provider credentials remain private and optional.
- Existing dependency security debt remains unchanged and continues to block public production exposure. No dependency scan was run for this infrastructure task.

## Runtime commands

```powershell
.\scripts\START_DOCKER.ps1
.\scripts\STOP_DOCKER.ps1
.\scripts\BACKUP_DOCKER.ps1
.\scripts\RESTORE_DOCKER.ps1 -BackupDirectory <backup-directory>
```

Default local staging URL: `https://localhost:8443/` (the browser may need to trust Caddy's local CA). Mailpit UI: `http://127.0.0.1:8029/`.
