# MG-014 authentication and account architecture

Owner: BA / Architect, integrated by the main agent. Date: 2026-11-13. Status: IMPLEMENTED AND VERIFIED FOR USER REVIEW. SRS v1.0 remains PENDING APPROVAL; this document records the bounded MG-014 interpretation, not a sign-off.

Sources reviewed directly: `../SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx`, FR-IDN-01..12, NFR-SEC-01..16, SRS sections 9.2 and 12; `../coordination/DECISIONS.md` MG-014 entries; `../data/MG014_AUTH_SCHEMA.md`; the implemented backend identity package and frontend account routes.

## Scope

MG-014 delivers the customer identity foundation for a single-seller storefront:

- Email/password registration with one-time email verification.
- Login, current-user lookup, access-token refresh, and logout of the current session.
- Development-only password reset that returns a reset token to the caller instead of sending mail.
- Self-service profile update.
- Address create, edit, delete, list, and default-address selection.
- Protected `/account` pages in the Next.js storefront.

Explicitly out of scope: social login, phone/OTP registration, admin MFA, admin RBAC management, session/device listing, logout-all-sessions, consent versioning, marketing preferences, account closure, personal-data export, production email/SMTP delivery, Cart, Checkout, Payment, Orders and Admin Portal implementation. MG-013 catalog work also remains incomplete and is not claimed here.

## Runtime topology

```mermaid
flowchart LR
    Browser[Next.js customer browser] -->|HTTPS JSON| API[Spring Boot modular monolith]
    Browser -->|HttpOnly MG_REFRESH cookie| API
    API --> Identity[identity package]
    Identity --> PG[(PostgreSQL)]
    Flyway[Flyway V1 auth migration] --> PG
    API --> Audit[security_audit_event append-only table]
```

One Spring Boot application, one PostgreSQL database, one Flyway migration path. The identity package is `backend/src/main/java/com/mocgia/commerce/identity/`; the frontend consumes it through `frontend/src/lib/account-api.ts`. The browser never imports JPA entities or reads the database.

### Trust boundaries

- The access token is a short-lived Bearer JWT kept only in frontend runtime memory. It is not written to localStorage, sessionStorage, cookies or logs.
- The refresh token is an opaque high-entropy value delivered in an HttpOnly, SameSite=Lax cookie scoped to `/api/v1/auth`; `Secure` is forced outside the `local` profile. The database stores only its SHA-256 hash.
- Passwords are hashed with BCrypt before storage. Raw passwords, refresh tokens, reset tokens and verification tokens never enter the database or audit details.
- Verification and reset tokens are persisted only as SHA-256 hashes. The raw values are returned by the API only under the `local` Spring profile because no mail provider is approved; production responses contain `null`.
- Security-sensitive responses set `Cache-Control: no-store`.

## Components

| Component | Responsibility |
|---|---|
| `AuthController` | `/api/v1/auth/**` endpoints, refresh cookie issuance/clearing, CSRF token endpoint, Origin checks, per-endpoint rate limits. |
| `AccountController` | Authenticated `/api/v1/account/**` endpoints: profile read/update and address CRUD. |
| `AuthService` | Registration, verification, login, lockout, JWT issuance, refresh rotation and family revocation, logout, reset, profile and address rules. |
| `AuthStore` | Parameterized JDBC reads/writes, account projections, audit inserts, session-version check. |
| `AuthSecurity` | Stateless Spring Security chain, BCrypt cost 12, HS256 JWT encoder/decoder, session-version validator, CORS, CSRF double-submit repository, deny-by-default routing. |
| `AuthTokens` | URL-safe high-entropy token creation, SHA-256 hashing, password byte-length validation. |
| `AuthRateLimit` | Process-local fixed one-minute windows per event and client address. |
| `AuthDtos` | Request/response records with Jakarta Validation constraints. |
| `AuthFlowIntegrationTest` | Env-guarded full flow against a real PostgreSQL database. |

## API surface

All responses use the shared envelope: success is `{ "data": ... }`; failure is `{ "error": { "code", "message", "field_errors", "correlation_id" } }`.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/v1/auth/csrf` | None | Issue/read the `XSRF-TOKEN` cookie and return its value. |
| POST | `/api/v1/auth/register` | CSRF | Create an unverified CUSTOMER account and a 24-hour verification token. |
| POST | `/api/v1/auth/verify-email` | CSRF | Consume the one-time token and mark the email verified. |
| POST | `/api/v1/auth/login` | CSRF | Validate credentials, apply lockout/unverified rules, set refresh cookie, return a 300-second access token and user. |
| POST | `/api/v1/auth/refresh` | CSRF + cookie + Origin | Rotate the refresh token and return a new access token. |
| POST | `/api/v1/auth/logout` | CSRF + cookie + Origin | Revoke the current refresh-token family and clear the cookie. |
| POST | `/api/v1/auth/forgot-password` | CSRF | Return a generic accepted message; create a 30-minute reset token when the account exists. |
| POST | `/api/v1/auth/reset-password` | CSRF | Consume the reset token, replace the password, invalidate sessions. |
| GET | `/api/v1/auth/me` | Bearer | Canonical current authentication identity. |
| GET | `/api/v1/account/profile` | Bearer | Current user. `/api/v1/account/me` is an alias. |
| PATCH | `/api/v1/account/profile` | Bearer | Update full name, phone and optional birth date. |
| GET | `/api/v1/account/addresses` | Bearer | List the caller's addresses. |
| POST | `/api/v1/account/addresses` | Bearer | Create an address. |
| PATCH | `/api/v1/account/addresses/{addressId}` | Bearer | Edit an owned address or change the default. |
| DELETE | `/api/v1/account/addresses/{addressId}` | Bearer | Delete an owned address. |

`/api/v1/auth/**` and the public catalog are permit-all at the routing layer; auth endpoints enforce their own CSRF/Origin/cookie rules. `/api/v1/account/**` requires a valid Bearer JWT. Every other path is denied.

## Flows

### Registration and verification

1. `AuthService.register` validates the password byte length (12–72 UTF-8 bytes), rejects an existing normalized email, and inserts the user with a BCrypt hash, `email_verified=false`, and the CUSTOMER role in one transaction.
2. Any earlier unconsumed verification token is revoked; a new raw token is generated, hashed with SHA-256, and stored with a 24-hour expiry.
3. In the `local` profile only, the raw token is returned as `devVerificationToken`.
4. `verify-email` locks the token row `FOR UPDATE`, rejects consumed/revoked/expired/unknown tokens with `INVALID_TOKEN`, consumes it once, and sets `email_verified=true`.
5. Login with a correct password but an unverified email returns `403 EMAIL_NOT_VERIFIED`.

### Login, lockout and session creation

1. Lookup is by normalized email. A missing account runs a dummy BCrypt comparison so timing does not disclose existence.
2. Disabled or temporarily locked accounts and wrong passwords return the same `401 INVALID_CREDENTIALS` message.
3. A wrong password increments `failed_login_attempts`; from the fifth consecutive failure a temporary lock is set for `min(30, failures - 4)` minutes. A successful login resets the counters.
4. Successful login creates a refresh-token family and returns a JWT with issuer `mocgia-commerce`, subject = user id, `sid` = family id, `uv` = `session_version`, `roles`, unique `jti`, 300-second expiry and HS256 signature.

### Refresh rotation and replay handling

1. The raw cookie value is hashed and looked up. Unknown values fail as `SESSION_EXPIRED`.
2. The user row and token row are locked. Expired, revoked, rotated, disabled or unverified states revoke the whole family and fail.
3. A valid refresh inserts a successor in the same family, then marks the predecessor `revoked_at`/`rotated_at` and links `replaced_by_id`.
4. Presenting an already-rotated token after that point falls into the revoked branch, revoking the family. This is the replay guard.
5. Rotation and audit run in one transaction; the successor relation is protected by composite foreign keys and a deferred replacement FK.

### Logout and invalidation

- Logout revokes the entire family represented by the presented refresh cookie, audits `LOGOUT`, and clears the cookie.
- Password reset increments `session_version` and revokes the user's refresh tokens, so existing access and refresh tokens stop working.
- The JWT decoder validates `sid` + `uv` against the database on every authenticated request (`activeSession`), so disabling an account or bumping `session_version` invalidates outstanding access tokens before their 5-minute expiry.

### Password reset

1. `forgot-password` always returns `202` with the same message. For an existing ACTIVE account it revokes old reset tokens and creates a new 30-minute token; in `local` the raw token is returned.
2. `reset-password` consumes the token once, validates the new password, replaces the BCrypt hash, clears lockout state, bumps `session_version`, and revokes outstanding refresh and reset tokens.
3. The response does not disclose whether the email existed.

### Profile and addresses

- Profile read returns id, email, verification state, name, phone, birth date and roles. Email is read-only in the UI; changing it is not implemented.
- Profile update requires a nonblank name up to 120 characters, an optional phone matching `^$|[+0-9() .-]{8,30}$`, and an optional past birth date.
- Address mutations always scope by `(id, user_id)`. Creating/editing with `isDefault=true` clears the previous default in the same transaction; a partial unique index is the race guard.
- Delete does not cascade to identity or (future) order snapshots.

## Security controls

| Control | Implementation |
|---|---|
| Password hashing | Spring Security `BCryptPasswordEncoder(12)`. Explicit user-approved variance from pending-SRS NFR-SEC-03 memory-hard preference. |
| Access token | HS256 JWT, 300-second expiry, issuer validation, `jti` uniqueness, `sid`/`uv` session validation. Outside `local`, `AUTH_JWT_SECRET` is required and must encode at least 32 random bytes; `local` may generate an ephemeral key. |
| Refresh token | 32 random bytes, URL-safe; only SHA-256 hash stored; 14-day expiry; rotation with family revocation. |
| Cookie | `MG_REFRESH`, HttpOnly, SameSite=Lax, path `/api/v1/auth`, `Secure` outside `local`, cleared on logout/reset/refresh failure. |
| CSRF | Spring double-submit cookie `XSRF-TOKEN` / header `X-XSRF-TOKEN` for auth POSTs; `/api/v1/account/**` uses Bearer auth and is CSRF-exempt. |
| Origin | Refresh/logout require a configured allowed Origin when one is supplied; non-browser clients may omit Origin but still need CSRF. |
| CORS | Configured origins, credentials allowed, methods GET/POST/PATCH/DELETE/OPTIONS, headers `Authorization`, `Content-Type`, `X-XSRF-TOKEN`. |
| Rate limiting | Fixed 60-second windows per event + remote address: register 5, login 10, refresh 30, verify 10, forgot 5, reset 10. Process-local only. |
| Lockout | Five failures escalate temporary lockout; disabled accounts cannot authenticate. |
| Enumeration | Generic forgot-password response; generic login failure; dummy hash for unknown accounts. Local dev token exposure is a deliberate non-production exception. |
| Validation | Jakarta Validation on request records plus service-level password byte-length rules. Parameterized JDBC throughout. |
| Audit | Append-only `security_audit_event` for REGISTER, VERIFY_EMAIL, LOGIN, REFRESH, LOGOUT, PASSWORD_RESET_REQUEST, PASSWORD_RESET; outcome SUCCESS/FAILURE/DENIED; correlation id; no secrets. |
| Error handling | Uniform error envelope, Vietnamese user-facing messages, `correlation_id`, no stack traces/SQL. |
| Storage | No plaintext passwords or tokens; check constraints enforce BCrypt format and 64-hex token hashes. |

## Data and migration ownership

`backend/src/main/resources/db/migration/schema/V1__auth_foundation.sql` is the only migration in the repository. It creates `app_user`, `role`, `user_role`, `refresh_token`, `password_reset_token`, `email_verification_token`, `address` and `security_audit_event`, seeds only the CUSTOMER/STAFF/ADMIN role codes, and adds an append-only trigger to the audit table. A later MG-013 catalog migration must use V2 or later and must not rewrite V1 history. Details and runtime checks are in `../data/MG014_AUTH_SCHEMA.md`.

## SRS coverage and explicit gaps

| SRS ref | MG-014 status |
|---|---|
| FR-IDN-01 | PARTIAL. Email registration + email verification implemented. Phone-based registration/verification not implemented; the SRS allows email or phone, so the email path is a valid alternative, but the phone path is absent. |
| FR-IDN-02 | PARTIAL. Login/logout of the current session and secure token lifetimes implemented. Logout-all-sessions and session/device management are absent. |
| FR-IDN-03 | PARTIAL. One-time reset token implemented; delivery is development-only, so no real email/OTP channel exists. |
| FR-IDN-04 | PARTIAL. Rate limits and progressive lockout implemented in-process; anomaly/stuffing detection is limited to audit events. |
| FR-IDN-05 | IMPLEMENTED for profile and multiple addresses, including add/edit/delete and one default. Order-snapshot interaction cannot be tested until Orders exists. |
| FR-IDN-06 | NOT IMPLEMENTED. No device/session list or revoke-other-sessions UI/API. |
| FR-IDN-07 | NOT IMPLEMENTED. No admin MFA or admin password/SSO policy. |
| FR-IDN-08 | NOT IMPLEMENTED. No versioned terms/privacy consent records. |
| FR-IDN-09 | NOT IMPLEMENTED. No marketing-consent withdrawal or channel preferences. |
| FR-IDN-10 | NOT IMPLEMENTED. No data export or account closure. |
| FR-IDN-11 | PARTIAL. Role codes and a `roles` JWT claim exist, but no admin RBAC management or admin portal. |
| FR-IDN-12 | PARTIAL. Normalized email uniqueness prevents duplicate registration/reassignment; phone uniqueness/verification is absent. |
| NFR-SEC-03 | VARIANCE. BCrypt cost 12, not a memory-hard KDF. Revisit Argon2id after this milestone. |
| NFR-SEC-04/-06/-08/-12/-13 | Covered for this slice by short token lifetimes, server-side revocation, CSRF/CORS/Origin, generic errors, audit and no secret leakage; deployment TLS/WAF/secret-manager controls remain operational work. |

## Known limitations and risks

1. `AuthRateLimit` is an in-memory map. It protects one process only and resets on restart; horizontal scaling needs a shared edge or Redis-backed limiter.
2. There is no production mail sender. The `local` profile exposes raw verification/reset tokens, which must never be enabled in a deployed environment.
3. No background cleanup job for expired/revoked token rows or audit retention. Tables will grow until a later scheduled job is approved.
4. No session/device listing, logout-all, consent, account closure, export, MFA or admin RBAC. These are Must/Should SRS items still open.
5. Refresh/logout Origin checking is application-level; production deployment must terminate TLS and enforce a tight allowed-origin list.
6. The frontend uses runtime-memory access tokens, so a hard page reload requires a refresh-cookie round trip. On refresh failure it redirects to login; this is intended, not an error state.
7. The SRS is pending approval. This document does not approve business policy, production stack, retention or legal text.
8. Docker/Testcontainers were unavailable in this environment. Full-flow verification used an embedded PostgreSQL 17.11 instance instead; the container-based path remains blocked.

## Unresolved decisions requiring Product Owner approval

1. **DEC-037: Password KDF Selection**
   - Context: The SRS pending NFR-SEC-03 specifies a memory-hard KDF (Argon2id). Currently BCrypt cost 12 is implemented per user authorization.
   - Impact: Transitioning to Argon2id requires `bouncycastle` or `argon2-jvm` dependency and computational benchmarking on target deployment hardware.
2. **DEC-038: Production Email / SMS Delivery Provider**
   - Context: No production SMTP/SES/Twilio credentials or vendors are approved. Local profile currently exposes development tokens in JSON response for verification and reset.
   - Impact: Production go-live strictly blocks on provider selection and legal template sign-off.
3. **DEC-039: Guest Checkout vs Mandatory Customer Account (Q-02)**
   - Context: The relation between customer identity foundation (MG-014) and future Cart/Checkout (MG-015+) depends on whether guest orders create shadow accounts, require checkout registration, or remain anonymous.
4. **DEC-040: Consent Versioning & Marketing Preferences (FR-IDN-08/09)**
   - Context: Terms of Service, Privacy Policy versioning and marketing opt-ins are deferred from the initial auth foundation. Required before commercial launch.
5. **DEC-041: Multi-Session Listing & Remote Device Revocation (FR-IDN-06)**
   - Context: Session family rotation and single-session logout are implemented; listing devices or revoking specific external sessions is deferred to Phase 2.

## Action items and blockers for Codex implementation

The following technical items are identified by the Review Lead for Codex (Integration Lead) to implement or harden:

1. **Production Notification Service (Blocker for Production)**:
   - Implement an asynchronous email/SMS adapter (e.g., Spring Mail / SES / SendGrid) to deliver verification links and password reset tokens.
   - Ensure raw tokens are strictly `null` in non-local profiles (`application-prod.yml`).
2. **Distributed Rate Limiting & Lockout Storage (Blocker for Multi-Instance)**:
   - Migrate in-memory `AuthRateLimit` to Redis or delegate IP rate limiting to reverse proxy / WAF (Cloudflare/Nginx) before deploying more than one backend container.
3. **Token & Audit Retention Background Jobs**:
   - Provide a scheduled task (e.g., Spring `@Scheduled` or pg_cron) to delete expired/revoked `refresh_token`, `password_reset_token`, and `email_verification_token` records older than 30 days.
4. **Coordination Hub Server Unicode Fix (DevOps)**:
   - In `coordination/hub/server.py`, add `if sys.platform == "win32": sys.stdout.reconfigure(encoding="utf-8")` at startup to prevent cp1252 charmap encoding crashes when logging Vietnamese characters over stdio MCP.
5. **Flyway Migration Sequencing Gate**:
   - Any future migration (e.g., MG-013 Catalog & PDP) MUST begin at `V2__catalog_foundation.sql`. Do not alter or re-order `V1__auth_foundation.sql`.

## Handoff

Backend tests, frontend lint/build, browser flows, accessibility checks and database constraint checks are recorded in `../quality/MG014_AUTH_QA.md`. Acceptance criteria are in `../discovery/MG014_AUTH_ACCEPTANCE.md`; UI specification is in `../design/MG014_AUTH_UI_DESIGN.md`. Stop for user review before any Cart/Checkout work or further identity scope.
