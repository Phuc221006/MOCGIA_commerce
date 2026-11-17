# MG-014 authentication acceptance criteria

Owner: BA / Architect, verified with QA evidence. Date: 2026-11-13. Status: ACCEPTED FOR USER REVIEW within the documented MG-014 scope. SRS v1.0 remains PENDING APPROVAL.

SRS refs: FR-IDN-01..12, NFR-SEC-01..16, NFR-A11Y-01..05, FE-03, SRS section 9.2. Evidence source: `../quality/MG014_AUTH_QA.md`, `../architecture/MG014_AUTH_ARCHITECTURE.md`, `../design/MG014_AUTH_UI_DESIGN.md`, `../data/MG014_AUTH_SCHEMA.md`.

Status vocabulary:

- **PASS** — exercised in this environment with recorded evidence.
- **PARTIAL** — the implemented slice works, but an SRS sub-item is explicitly deferred.
- **NOT IMPLEMENTED** — outside the authorized MG-014 slice.
- **BLOCKED** — could not be exercised here; must not be read as passing.

## A. Functional criteria

| ID | Criterion | SRS | Verification | Status |
|---|---|---|---|---|
| A1 | A visitor can register with full name, email and password. The new account is CUSTOMER, unverified, and receives a verification token. | FR-IDN-01 | Browser register flow; integration test; DB row check | PASS |
| A2 | Duplicate normalized email registration returns `409 EMAIL_IN_USE` and does not create a second account. | FR-IDN-01/12 | `AuthServiceTest`, DB unique constraint | PASS |
| A3 | A valid, unexpired verification token verifies the email exactly once; invalid/expired/consumed tokens return `400 INVALID_TOKEN`. | FR-IDN-01 | Browser valid + invalid token checks; integration test | PASS |
| A4 | Login with verified credentials returns a 300-second Bearer access token and sets an HttpOnly refresh cookie. | FR-IDN-02 | Browser login; `AuthControllerWebTest`; integration test | PASS |
| A5 | Wrong password, unknown email, disabled account and locked account return the same `401 INVALID_CREDENTIALS`. | FR-IDN-04 | `AuthServiceTest`; browser invalid login | PASS |
| A6 | An unverified account with a correct password is refused with `403 EMAIL_NOT_VERIFIED`. | FR-IDN-01 | `AuthServiceTest`; browser pre-verification login | PASS |
| A7 | Five consecutive wrong passwords trigger a temporary lock; a later successful login resets the counter. | FR-IDN-04 | `AuthServiceTest` lockout increment; DB state check | PARTIAL — escalation formula tested, 30-minute full wait not exercised |
| A8 | Refresh rotates the token, returns a new access token, and rejects a reused/revoked/expired token by revoking the family. | FR-IDN-02 | Integration flow; `AuthServiceTest` disabled/locked refresh | PASS |
| A9 | Logout revokes the current refresh-token family, clears the cookie, and the old refresh token no longer works. | FR-IDN-02 | Browser logout + protected redirect; integration test | PASS |
| A10 | Forgot-password always returns `202` with the same message and never discloses whether the email exists. | FR-IDN-03 | `AuthControllerWebTest`; browser forgot flow | PASS |
| A11 | A valid reset token updates the password once, revokes outstanding sessions, and the old password stops working. | FR-IDN-03 | Browser reset + new-password login; integration test | PASS |
| A12 | The authenticated user can read and update full name, phone and optional birth date; email is not editable. | FR-IDN-05 | Browser profile update; integration test | PASS |
| A13 | The authenticated user can list, create, edit and delete addresses. | FR-IDN-05 | Browser address add/edit/delete; integration test | PASS |
| A14 | At most one address per user is default; setting a new default clears the previous one. | FR-IDN-05 | Browser edit-default flow; partial unique index | PASS |
| A15 | Address reads/mutations are scoped to the caller; another user's address id is not accessible. | FR-IDN-05 | Integration test ownership checks; SQL scoping review | PASS |
| A16 | Unauthenticated access to `/api/v1/account/**` returns `401`; unknown paths are denied. | NFR-SEC-08 | `AuthControllerWebTest`; browser protected-route redirect | PASS |
| A17 | Logout-all-sessions, session/device listing, phone signup, consent, marketing preferences, account closure and data export are absent. | FR-IDN-01/02/06/08/09/10 | Route/API inventory | NOT IMPLEMENTED — documented gap |
| A18 | Admin MFA and admin RBAC management are absent. Role codes and a JWT `roles` claim exist only as foundation. | FR-IDN-07/11 | Code inventory | NOT IMPLEMENTED — documented gap |

## B. Security criteria

| ID | Criterion | SRS | Verification | Status |
|---|---|---|---|---|
| B1 | Passwords are stored only as BCrypt hashes at cost 12; no plaintext password appears in the database or API responses. | NFR-SEC-03 | DB hash-format query; response review; `AuthTokensTest` | PASS |
| B2 | BCrypt cost 12 is recorded as a deliberate variance from the SRS memory-hard preference. | NFR-SEC-03 | `../coordination/DECISIONS.md`; architecture doc | PASS — documented variance |
| B3 | Access tokens expire in 300 seconds, carry a unique `jti`, and are validated for issuer and active session. | NFR-SEC-04 | `AuthServiceTest`; token claims review | PASS |
| B4 | Refresh tokens are stored only as SHA-256 hashes, rotate on use, and are revocable per family. | NFR-SEC-04/06 | DB token-hash check; integration test | PASS |
| B5 | The refresh cookie is HttpOnly, SameSite=Lax, path-scoped and `Secure` outside `local`. | NFR-SEC-04 | `AuthControllerWebTest` cookie assertion; config review | PASS |
| B6 | Cookie-authenticated POSTs require CSRF double-submit; requests from unknown Origins are rejected. | NFR-SEC-06 | `AuthControllerWebTest` missing-CSRF and bad-Origin tests | PASS |
| B7 | CORS allows only configured origins and the required headers/methods. | NFR-SEC-06 | `AuthSecurity` config review | PASS |
| B8 | Login/registration/reset/refresh/verify endpoints are rate limited. | FR-IDN-04 | `AuthRateLimitTest`; controller unit review | PARTIAL — process-local limiter |
| B9 | Security events are written to an append-only audit table without secrets. | NFR-SEC-12 | DB trigger check (`23514`); audit rows review | PASS |
| B10 | Error responses use one envelope with `correlation_id`, no SQL/stack traces/secrets. | NFR-SEC-08/13 | `ApiExceptionHandler` review; browser error states | PASS |
| B11 | Server-side validation rejects malformed email, blank names, unsafe phone/address input, future birth dates, and passwords outside 12–72 UTF-8 bytes. | NFR-SEC-08 | `AuthDtosValidationTest`; `AuthTokensTest`; browser validation | PASS |
| B12 | Access tokens are not persisted in browser storage; refresh tokens are never exposed to JavaScript. | NFR-SEC-04 | `account-api.ts` review; browser storage inspection | PASS |
| B13 | Development token disclosure is restricted to the `local` profile and is not a production behavior. | NFR-SEC-08 | `AuthService` profile guard; prod config review | PASS — with operational warning |

## C. Frontend and UX criteria

| ID | Criterion | SRS | Verification | Status |
|---|---|---|---|---|
| C1 | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/account`, `/account/profile`, `/account/addresses` and `/account/orders` exist and build. | FE-03 | `npm run build` route list; browser navigation | PASS |
| C2 | Each auth page has its own metadata title/description and a single clear primary action. | FE-03 | Source review; build output | PASS |
| C3 | The design follows the approved quiet-luxury Mộc Gia system: paper/ivory/ink/walnut palette, serif display, square controls, thin rules. | Design system | CSS review; screenshots | PASS |
| C4 | Layout is mobile-first and does not overflow horizontally at 390×844. | NFR-A11Y | Browser viewport check; screenshots | PASS |
| C5 | Validation feedback is field-level, associated with `aria-invalid`/`aria-describedby`, and announced. | NFR-A11Y | Browser checks; DOM review | PASS |
| C6 | Password guidance reflects the 12–72 byte rule and communicates strength/requirements. | FR-IDN-01 | Browser register/reset checks | PASS |
| C7 | Submit actions show pending/disabled state and success/error feedback. | FE-03 | Browser flows; source review | PASS |
| C8 | Fade/slide mount motion is subtle and disabled under `prefers-reduced-motion: reduce`. | ANIMATION_SPEC | Computed-style check | PASS |
| C9 | Header exposes account navigation on desktop and mobile. | FE-03 | Browser desktop/mobile checks | PASS |
| C10 | API errors are mapped to clear Vietnamese messages; field errors land on the right input. | FE-03 | Browser invalid login/register/reset checks | PASS |
| C11 | Autofilled credentials are read correctly at submit. | FE-03 | Browser simulated-autofill login | PASS |
| C12 | Orders page is an honest placeholder and does not fabricate order data. | FE-03 | Source/browser review | PASS |

## D. Accessibility and quality criteria

| ID | Criterion | SRS | Verification | Status |
|---|---|---|---|---|
| D1 | Axe reports 0 violations on settled `/login`, `/account` and `/account/addresses`. | NFR-A11Y | Axe runs in QA report | PASS |
| D2 | Keyboard focus is visible and form controls have labels. | NFR-A11Y | DOM/source review; axe | PASS |
| D3 | Reduced-motion preference removes nonessential animation. | NFR-A11Y | Computed-style check | PASS |
| D4 | No horizontal overflow at 390×844; header account link hidden, mobile nav account link present. | NFR-A11Y | Browser dimension/nav checks | PASS |
| D5 | Frontend lint passes. | FE-03 | `npm run lint` | PASS |
| D6 | Frontend production build passes. | FE-03 | `npm run build` | PASS |
| D7 | Backend test suite passes. | NFR-SEC | Maven test run: 37 tests | PASS |
| D8 | Full-flow integration test passes against PostgreSQL. | NFR-SEC | `AuthFlowIntegrationTest` with `MG_TEST_DB_*` | PASS |
| D9 | The same test runs through Docker/Testcontainers as originally preferred. | NFR-SEC | Docker daemon unavailable | BLOCKED |
| D10 | Visual review of screenshots by a sighted reviewer. | Design | Screenshots captured; automated agent cannot visually judge | BLOCKED — needs human review |

## E. Definition of Done checklist

1. All required customer auth/account pages exist and build — PASS.
2. All required backend auth/account endpoints exist — PASS.
3. Spring Security, short-lived JWT access token, revocable refresh token, BCrypt, PostgreSQL, Flyway and Jakarta Validation are in use — PASS.
4. Passwords are never plaintext and access tokens are short-lived — PASS.
5. Refresh revocation and rotation work — PASS.
6. Email uniqueness is enforced — PASS.
7. Protected endpoints reject anonymous access — PASS.
8. Sensitive data is not exposed in responses/logs, and validation is server-side — PASS, with the documented local-dev token exception.
9. Login and password-reset endpoints are rate limited and security events are audited — PASS, with the process-local limiter caveat.
10. Frontend design, validation, loading, password strength, responsive layout and reduced motion are implemented — PASS, pending human visual review.
11. Frontend lint/build, backend tests, browser integration and a security review are documented — PASS; container-based DB test is BLOCKED.
12. Work stops for user review before Cart/Checkout — PASS.

## F. Open items carried forward

- SRS v1.0 approval and commercial/retention/legal policy decisions.
- Production mail delivery for verification and reset.
- Shared/edge rate limiting and distributed session abuse controls.
- Argon2id reconsideration versus the recorded BCrypt variance.
- Session/device management and logout-all.
- Consent, marketing preferences, account closure and data export.
- Admin MFA and admin RBAC management.
- Token/audit cleanup jobs, monitoring, backup and retention.
- Docker/Testcontainers CI path and cross-browser/real-device verification.
- Human visual review of the captured screenshots.

TASK: MG-014 acceptance. FILES CHANGED: this document. DEPENDENCIES: implemented backend/frontend, PostgreSQL runtime, browser QA evidence. RISKS: SRS-pending interpretation; process-local limits; development-only mail substitute. STATUS: ACCEPTED FOR USER REVIEW WITH DOCUMENTED GAPS.
