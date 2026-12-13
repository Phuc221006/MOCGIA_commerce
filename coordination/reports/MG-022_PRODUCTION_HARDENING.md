# MG-022 Production Hardening

Status: MG-022C verified locally — awaiting Product Owner review; not deployed and not merged to main.

## MG-022D OAuth startup repair evidence

- Root cause confirmed on Windows PowerShell 5.1.26100: `[Security.Cryptography.ProtectedData]` was unavailable until `System.Security` was explicitly loaded. The file at `%LOCALAPPDATA%\MocGia\Commerce\google-oauth.dpapi.json` was 470 bytes and successfully decrypted for the current Windows user after loading the assembly. Protect/Unprotect used DPAPI `CurrentUser`, null entropy, UTF-8 JSON bytes, and raw byte-array file I/O consistently.
- Added differentiated errors for assembly/type loading, file read/permissions, truncated/corrupt payload, DPAPI user/scope decryption and JSON validation. Added DPAPI config script, which uses SecureString input and does not print credentials.
- Dummy DPAPI byte-array round trip PASS; fresh Windows PowerShell process launch `powershell.exe -NoProfile -NonInteractive -File .\scripts\START.ps1` PASS, reporting existing PostgreSQL 5432/backend 8083/frontend 3006. OAuth ID/secret presence was validated without printing values.
- No actual Google OAuth login after restart was executed in this shell; Product Owner previously confirmed real Google login on localhost. Existing DPAPI credentials were preserved.

## Dependency scan (MG-022D)

- Reverted the non-resolvable Spring Boot 3.5.18 attempt; baseline remains Boot 3.5.16.
- Exact runtime tree remains Tomcat 10.1.55, Spring Web/Spring MVC 6.2.19, Jackson 2.21.4, PostgreSQL JDBC 42.7.11, Commons Lang 3.17.0, Log4j API 2.24.3. Earlier OSV query identified five CRITICAL advisories across embedded Tomcat and Spring WebMVC, plus HIGH/MODERATE entries listed in the task record. Spring Boot 3.5.16 BOM does not patch those versions. No compatible override has yet passed full regression; this is still an open release gate. The earlier scan is evidence of unresolved findings, not a PASS.

## MG-022 baseline closeout (2026-12-13)

- Reverted only unverified dependency version overrides; `backend/pom.xml` is restored to the last working Spring Boot 3.5.16 configuration.
- `coordination/reports/MG-022_DEPENDENCY_DEBT.md` lists all 24 OSV findings, their advisory IDs, CVE aliases, affected resolved versions, fixed versions, and severity. Count: 7 CRITICAL, 7 HIGH, 10 MODERATE. Any unresolved CRITICAL/HIGH is a production go-live blocker. No security scan PASS is claimed.
- Backend package on JDK 21: PASS. Frontend lint and production build: PASS (34 routes).
- Full backend integration regression could not be run: Docker engine/QA PostgreSQL on 5432 was unavailable and no `MG_TEST_DB_*` variables were configured. The full suite relies on those variables for integration classes; no zero-skip result is claimed. Local project runtime ports were not listening at verification time.
- Therefore this is a development-baseline checkpoint only; production exposure remains blocked pending remediation/applicability review and full regression.

## MG-022C authentication policy update (2026-12-12)

The Product Owner superseded mandatory staff MFA for production. Password-only staff login is the default in local and production; such access/refresh sessions carry `admin_mfa=false`. Existing MFA records and optional challenge code remain. Server-side staff roles, account lockout, session revocation and audit remain enforced.

Customer Google sign-in uses a backend authorization-code exchange with state, nonce and S256 PKCE. Google ID tokens are signature-, issuer-, audience-, expiry-, nonce- and verified-email-checked. New identities receive only CUSTOMER; existing password-account email collisions are rejected without linking. Google OAuth credentials are deployment configuration and no real Google client is configured in this repository.

MG-022C acceptance evidence: JDK 21 backend regression **120/120 PASS, 0 skipped** on isolated PostgreSQL `mg022c_final_20261212`; production staff password login, secure cookie, refresh/logout and schema-only migrations checked on separate `mg022c_prod_final_20261212`; mocked Google OIDC flow, replay denial, verified claims, email collision and CUSTOMER-only RBAC checked. Frontend lint and Next.js build PASS (34 routes). Real Google OAuth cannot be exercised until a web client ID/secret and registered redirect URI are provisioned; this remains an external deployment check. The MG-022B statements below are historical evidence for their tested SHA and do not describe the current MG-022C policy.

## MG-022B follow-up (conditional)

- MFA bypass now requires local/demo without production. V11 records session families created only after MFA verification; production JWT validation and refresh both require this provenance. Default and unknown profiles fail closed.
- Production plus demo rejects Simulator payment events/retry; the order creation controller rejects Simulator before checkout. Existing CheckoutService local edits remain uncommitted.
- Production media requires an explicit absolute path outside the system temporary directory. Storage reopen test verifies uploaded bytes persist. SMTP production requires STARTTLS and 5-second connection/read/write timeouts.
- `START.ps1 -Build` stopped only project listeners, rebuilt JDK 21 backend and frontend, and restarted ports 8083/3006. Frontend lint/build PASS. Backend full regression 116/116, 0 failures/errors/skips, isolated PostgreSQL `mg022b_final`.
- `npm audit --omit=dev --audit-level=high`: 0 vulnerabilities. `git diff --check`: PASS. Auth and order lookup use process-local rate limiting.

Remaining acceptance evidence: an isolated SMTP service with registration/reset link delivery and a fresh production database provisioning plus production cookie/API smoke have not been run. This report does not claim final production PASS.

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

## MG-022 development baseline review — 2026-12-13

- Runtime test environment: existing isolated Docker PostgreSQL service `mocgia-dev-postgres-1` (healthy, PostgreSQL on 5432). Existing QA databases were left intact. Because the previously used full-suite databases contained persistent staff fixtures and the schema-only database intentionally lacked demo migration history, a separate empty QA database `mg022c_closeout_20261213` was created in the same QA service; no database was reset.
- JDK 21.0.10, `MG_TEST_DB_URL` and `MG_TEST_PROD_DB_URL` were configured. Backend full regression: **120/120 PASS, 0 failures, 0 errors, 0 skipped**. Surefire reports: 31 suites. The suite exercised the schema+demo Flyway locations and the separate production-profile DB tests.
- Tested source SHA: `7d5432e5c3e21549d37da7723431c9f2ce3c1778`. No source or dependency changes were made for this run. Frontend source was unchanged; prior lint/build evidence remains applicable to this SHA.
- PR #22 is marked Ready for review for the **development baseline only**. The unresolved dependency report still records 24 OSV findings (7 CRITICAL, 7 HIGH, 10 MODERATE); no dependency scan PASS is claimed. Public production exposure remains blocked until the CRITICAL/HIGH findings are remediated or proven not applicable.
- Existing uncommitted `backend/src/main/java/com/mocgia/commerce/checkout/CheckoutService.java` and untracked `tkadmin.txt` were preserved and excluded.
