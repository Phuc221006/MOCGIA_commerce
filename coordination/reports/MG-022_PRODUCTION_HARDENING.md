# MG-022 Production Hardening

Status: IMPLEMENTED — awaiting Product Owner review; not deployed and not merged to main.

## Scope delivered

- Production and unknown profiles fail closed when `AUTH_JWT_SECRET` is absent. A `prod` profile cannot be weakened by `AUTH_ADMIN_MFA_REQUIRED=false`; local/demo remains the only password-only staff mode.
- Production account verification and password reset use configurable SMTP. Dev verification/reset tokens remain local-only.
- Payment Simulator is controlled by a backend profile/flag and is not registered in production; the production frontend build hides the Simulator option.
- Added actuator health/info exposure, production-safe environment templates, and `scripts/START.ps1` / `scripts/STOP.ps1` wrappers.
- Preserved existing migrations V1–V10 and existing local data. No business feature outside hardening was added.

## Evidence

| Gate | Result |
|---|---|
| Backend regression | PASS — 114 tests, 0 failures, 0 errors, 0 skipped; JDK 21; isolated PostgreSQL `mg022_acceptance_20261212c` |
| Security policy | PASS — production/unknown JWT-secret fail-closed tests; production MFA override test; refresh/pre-auth coverage retained |
| Simulator production rejection | PASS — profile/flag unit coverage; `DemoPaymentController` is absent outside `qa,demo`, and service rejects disabled mode |
| Frontend | PASS — lint and production build, 34 routes, `NEXT_PUBLIC_PAYMENT_SIMULATOR_ENABLED=false` |
| Schema-only | PASS — fresh `mg022_schema_20261212c`, Flyway v10, 0 product/SKU/price demo rows, production JAR health 200 |
| Local runtime | PASS — `START.ps1` smoke on PostgreSQL 5432, backend 8083, frontend 3006; health/catalog/admin returned 200 |
| Existing QA data | Preserved — `mg018b_qa4` was not reset; current runtime data remains intact |

## Production deployment blockers

- Product Owner must provide real deployment secrets through the secret store: database credentials, `AUTH_JWT_SECRET`, `ADMIN_BOOTSTRAP_TOKEN`, SMTP settings, `AUTH_ALLOWED_ORIGINS`, `PUBLIC_BASE_URL` and persistent media storage configuration.
- Production SMTP delivery and real-domain same-origin routing require deployment-environment verification.
- Rate limiting is process-local; a shared edge/distributed limiter is required before horizontal scaling.
- Backup/restore, monitoring, TLS termination and operational alerting remain deployment work.

COMMIT_SHA: 63fd2cecd69b07fd84a3daa8cf87f7f777181cd2
