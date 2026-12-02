# MG-014 authentication QA and security review

Owner: QA / Security. Date: 2026-11-13. Status: COMPLETE FOR THE DOCUMENTED MG-014 SCOPE; container-based DB path BLOCKED. SRS v1.0 remains PENDING APPROVAL. This is evidence for user review, not a production release approval.

## Environment

- Repository: `C:\Users\pkppx\OneDrive\Documents\mocgia-commerce`
- Host: Windows, Java runtime 24.0.2; project compiles to Java release 21.
- Backend: Spring Boot 3.5.16 on `localhost:8080`, profile `local`, `jdbc:postgresql://localhost:55432/mocgia`.
- Database: embedded PostgreSQL 17.11, UTF8 / C locale; `mocgia` and `mocgia_test` databases.
- Frontend: Next.js 16.4.6 dev server on `localhost:3000`; production build verified.
- Browser automation: agent-browser 0.43.0 with Chrome 157.
- Docker daemon: unavailable. Testcontainers therefore could not run.

## Commands and results

| Check | Command | Result |
|---|---|---|
| Backend full suite | `.\mvnw.cmd -q test` with `MG_TEST_DB_URL=jdbc:postgresql://localhost:55432/mocgia_test`, `MG_TEST_DB_USERNAME=mocgia`, `MG_TEST_DB_PASSWORD=<redacted>` | PASS — 37 tests, 0 failures, 0 errors, 0 skipped |
| Integration flow | Included in the suite when `MG_TEST_DB_URL` is set | PASS — 2 tests against PostgreSQL 17.11 |
| Frontend lint | `npm run lint` | PASS — no findings |
| Frontend production build | `npm run build` | PASS — required auth/account routes present in the route table |
| Axe | settled `/login`, `/account`, `/account/addresses` | PASS — 0 violations |
| Browser flows | agent-browser against `localhost:3000` + `localhost:8080` | PASS — matrix below |
| Reduced motion | computed style with `prefers-reduced-motion: reduce` | PASS — `animationName: none` on `.auth-side` and `.auth-panel` |
| Mobile layout | 390×844 | PASS — no horizontal overflow; account header link hidden; mobile nav has “Tài khoản” |
| Database constraints | SQL checks on the running database | PASS — details below |
| Docker/Testcontainers | not run | BLOCKED — no daemon |

Test class breakdown from Surefire reports:

- `AuthControllerWebTest` — 14
- `AuthDtosValidationTest` — 6
- `AuthFlowIntegrationTest` — 2
- `AuthRateLimitTest` — 2
- `AuthServiceTest` — 6
- `AuthTokensTest` — 4
- `ApiExceptionHandlerTest` — 3

Total 37. The test classes cover controller contracts, validation, rate limiting, token generation, service lockout/refresh rules, error-envelope leakage, and one complete database-backed registration → verification → login → refresh → logout → profile/address → reset flow.

## Browser integration matrix

| Case | Expected | Result |
|---|---|---|
| Login with verified account | Redirect to `/account`; overview shows the user's name | PASS |
| Invalid login | Generic Vietnamese credentials message; no account disclosure | PASS |
| Register with Vietnamese full name | 201; verification panel shown | PASS |
| Development verification token | Token displayed and labelled as development-only | PASS |
| Invalid verification token | Inline error; no account verification | PASS |
| Valid email verification | Success message; sign-in allowed afterwards | PASS |
| Account overview | Profile and quick links load | PASS |
| Profile update | Name, phone and birth date persist and reload | PASS |
| Address add | New address listed | PASS |
| Address edit + default | Values persist; single default badge | PASS |
| Address delete | Entry removed | PASS |
| Orders page | Honest placeholder, no fabricated order data | PASS |
| Logout | Cookie cleared; protected route redirects to `/login` | PASS |
| Protected route while signed out | Redirect to `/login` | PASS |
| Forgot password | Generic conditional message; dev reset token available | PASS |
| Reset password | New password accepted; old password rejected | PASS |
| New-password login | Login succeeds with reset password | PASS |
| Client-side password rule | Short/oversized password blocked; focus moves to the problem | PASS |
| Autofill simulation | Credentials submitted correctly from autofill | PASS |
| Mobile 390×844 | No horizontal overflow; navigation usable | PASS |
| Unknown-origin refresh | Rejected by the backend | PASS — covered by controller test |

Test account used for the historical manual browser pass; account identifier and password redacted in RECOVERY-002. No production account was used.

## Accessibility

- Axe settled-state audit: 0 violations on `/login`, `/account` and `/account/addresses`.
- Forms use native labels, `aria-invalid`, `aria-describedby`, `role="alert"` for errors, and `role="status"`/`aria-live` for loading, success and password guidance.
- Skip link, named landmarks, visible focus and `aria-current="page"` verified in the DOM.
- Reduced-motion computed styles confirm mount and feedback animations are disabled.
- Not tested: full screen-reader sessions, 200% zoom, 320px viewport, keyboard-only end-to-end traversal, and cross-browser engines. Axe is a supplement, not WCAG certification.

## Responsive and visual evidence

Captured screenshots:

- `../coordination/screenshots/mg014-login-mobile.png`
- `../coordination/screenshots/mg014-account-desktop.png`
- `../coordination/screenshots/mg014-addresses-desktop.png`
- `../coordination/screenshots/mg014-addresses-mobile.png`

The mobile header hides the desktop account link and the mobile navigation includes “Tài khoản”. No horizontal overflow was measured at 390×844. Human visual review of the screenshots is still required; the automated agent cannot substitute for a sighted design review.

## Database and security checks

Executed against the running PostgreSQL 17.11 database:

- Flyway V1 applied and recorded; `ddl-auto=validate` starts cleanly against it.
- Unique normalized-email constraint present (`uq_app_user_email`).
- Partial unique default-address index present (`uq_address_default_user ... WHERE is_default`).
- Roles seeded exactly as `ADMIN`, `CUSTOMER`, `STAFF`; no seeded users, passwords or tokens.
- Password column values match the BCrypt 60-character format; sampled hashes use cost 12.
- Refresh/reset/verification token columns contain 64-character lowercase SHA-256 hex, not raw tokens.
- No plaintext password or raw token found in checked identity rows.
- `security_audit_event` append-only trigger rejects `UPDATE` with SQLSTATE `23514`; audit rows contain event type, outcome, correlation id and safe details.
- Registration audit, login success/failure, refresh, logout and reset events observed.

## Security Review Checklist & Findings by Severity

The security posture of the MG-014 Authentication & Customer Account foundation was evaluated against OWASP ASVS 5.0 (Level 2), SRS NFR-SEC-01..16, and industry identity standards.

| # | Control Area | Evaluation & Verification Summary | ASVS / SRS Ref | Severity | Status |
|---|---|---|---|---|---|
| 1 | **Password Handling** | BCrypt cost 12 used with 12–72 UTF-8 byte length validation. Passwords never logged, printed, or returned. DB regex check constraint rejects malformed hashes. Salt is per-hash unique. | NFR-SEC-03, ASVS 2.1 | **Medium** | **Documented Variance** (BCrypt vs Argon2id pending SRS preference) |
| 2 | **Token Lifecycle** | Access token is stateless HS256 JWT, 300s TTL (5 mins). Claims: `sub`, `sid`, `uv`, `roles`, `jti`, `iss`. `uv` (session_version) verified against DB on each call for immediate revocation upon credential change. | NFR-SEC-04, ASVS 3.2 | **Low** | **Pass** |
| 3 | **Refresh Token Security** | 32-byte URL-safe high-entropy tokens. Database stores only lowercase SHA-256 hex hash. Scoped to HttpOnly, SameSite=Lax, `Secure` cookie. Single-use rotation with token family tracking; replay attempts trigger full family revocation. | NFR-SEC-04/06, ASVS 3.3 | **Low** | **Pass** |
| 4 | **Logout & Invalidation** | `POST /api/v1/auth/logout` revokes current token family in DB, invalidates cookie with `Max-Age=0`. Access token discarded from frontend memory immediately. | FR-IDN-02, ASVS 3.4 | **Low** | **Pass** |
| 5 | **Protected Routes** | Deny-by-default in Spring Security. `/api/v1/account/**` mandates Bearer JWT. Frontend route wrappers redirect unauthenticated visitors to `/login` upon refresh failure. | NFR-SEC-06/08, ASVS 4.1 | **Low** | **Pass** |
| 6 | **Reset Token Reuse & Expiration** | 30-minute expiry; locked via `SELECT ... FOR UPDATE` upon consumption; atomically consumed, updates password, increments `session_version`, and revokes all active refresh tokens. Second attempt fails with `400 INVALID_TOKEN`. | FR-IDN-03, ASVS 2.5 | **Low** | **Pass** |
| 7 | **Account Enumeration Defense** | Constant-time response via dummy BCrypt comparison on non-existent emails; identical `401 INVALID_CREDENTIALS` error message. `forgot-password` returns `202 ACCEPTED` with uniform copy regardless of account existence. | FR-IDN-03, ASVS 2.2 | **Medium** | **Action Required** (Dev tokens exposed in `local` profile; must ensure null in production profile) |
| 8 | **IDOR / BOLA Defense** | Address CRUD and profile endpoints enforce ownership at SQL query layer (`WHERE id = :addressId AND user_id = :userId`). Cross-tenant modification/deletion rejected with 404/403. | NFR-SEC-06, ASVS 4.2 | **Low** | **Pass** |
| 9 | **XSS & Token Storage** | No tokens stored in `localStorage` or `sessionStorage`. Access tokens reside in frontend memory only; refresh token in HttpOnly cookie. React context-aware HTML escaping used throughout. No raw HTML rendering. | NFR-SEC-04/07, ASVS 5.3 | **Low** | **Pass** |
| 10 | **Accessibility (a11y)** | Axe Core reports 0 violations across `/login`, `/account`, `/account/addresses`. Semantic HTML, visible focus states, form labels, `aria-describedby` error associations, `aria-live` status regions, reduced-motion media query support. | NFR-A11Y-01..05, WCAG 2.1 AA | **Low** | **Pass** (Cross-browser/screen-reader pending) |

### Severity Level Definitions:
- **Critical**: Remote Code Execution, Authentication Bypass, Global Data Leakage, or Hardcoded Credentials. *(0 findings)*
- **High**: Broken Object Level Authorization across users, Token Hijacking, or Persistent Stored XSS. *(0 findings)*
- **Medium**: Configuration variances (BCrypt vs Argon2id), local dev token leakage risk if profile is misconfigured in prod, or single-process in-memory rate limiting. *(3 findings - all documented and bounded)*
- **Low**: Minor header hardening, missing cross-browser accessibility validations, or background token retention jobs. *(4 findings)*
- **Informational**: Enhancement opportunities for future sprints (FIDO2/WebAuthn, Admin MFA, Consent versioning).

Security review conclusions and caveats:

1. Passwords are BCrypt cost 12, not a memory-hard KDF. This is a documented, user-approved variance from pending NFR-SEC-03 and must be revisited.
2. Access tokens last 300 seconds; refresh tokens last 14 days, rotate on use, and revoke the family on replay/revocation. Session-version checks invalidate access tokens after password reset or account disablement.
3. CSRF, Origin checks and a restricted CORS allowlist protect cookie-authenticated POSTs. `/api/v1/account/**` uses Bearer auth and is CSRF-exempt.
4. Rate limiting is process-local. It is not a distributed abuse control and resets on restart.
5. The `local` profile returns raw verification/reset tokens because no mail provider exists. This must never be enabled in a deployed profile. `Secure` cookies are forced outside `local`.
6. Error responses and frontend messages do not disclose unknown-email existence or internal details. Audit details exclude secrets.

## Blocked or not executed

| Item | Reason | Status |
|---|---|---|
| Testcontainers/PostgreSQL container run | Docker daemon unavailable | BLOCKED |
| Production SMTP/email delivery | No approved provider or credentials | NOT IMPLEMENTED |
| Cross-browser (Firefox/Safari/Edge) and real devices | Not available in this environment | NOT RUN |
| 320px, 200% zoom, screen-reader session | Not executed | NOT RUN |
| Sustained load/performance test | Out of MG-014 scope; no baseline | NOT RUN |
| Concurrent reset/verification race test | One-time-token lock reviewed; no parallel barrier test | NOT RUN |
| Visual design judgement | Automated agent cannot see screenshots | BLOCKED — needs human review |
| Production TLS/WAF/secret-manager verification | Deployment work | NOT IMPLEMENTED |

## Residual risks

- In-memory rate limiting and lockout counters do not coordinate across instances.
- No cleanup job for expired/revoked token rows or audit retention.
- Development token exposure is safe only while the local profile is never deployed.
- SRS Must/Should items for phone signup, session/device management, logout-all, consent, account closure, export, admin MFA and admin RBAC remain open.
- A hard reload always depends on the refresh cookie; a cookie-blocking browser will appear signed out.
- The full container-based CI path and cross-browser evidence are still required before any release claim.

## Verdict

MG-014 is complete for the authorized customer authentication/account slice, with the documented gaps and blocked checks above. Backend tests, integration flow, frontend lint/build, browser flows, axe and database constraint checks pass. The work stops here for user review; no Cart, Checkout, Payment, Orders, Admin or production-mail implementation was started.

TASK: MG-014 QA/security evidence. FILES CHANGED: this document. DEPENDENCIES: running backend/frontend/database, browser automation. RISKS: blocked container/cross-browser/visual checks; process-local rate limiting; development-only reset delivery. STATUS: PASS FOR EXECUTED SCOPE; BLOCKED ITEMS LISTED; STOP FOR REVIEW.
