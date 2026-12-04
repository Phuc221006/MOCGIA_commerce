# Admin Foundation API Contract — MG-017B

Status: implemented backend contract on `feature/mg-017b-admin-foundation`. This document covers authentication, MFA, permission discovery, staff bootstrap and audit read only. Product, SKU, inventory, order and customer CRUD remain deferred to MG-018 or later.

## Security model

- Every endpoint is under `/api/v1/admin/**`.
- Customer JWTs are rejected with `403 ADMIN_ACCESS_DENIED`.
- Staff password authentication creates a short-lived pre-auth JWT only. It has no admin API access.
- A staff JWT is admin-authorized only when it contains the server-issued `admin_mfa=true` claim and the account/session is still active.
- Staff roles are `ADMIN`, `OPERATIONS`, `WAREHOUSE`, and `CUSTOMER_SERVICE`. `CUSTOMER` is never an admin role.
- Existing CSRF, JWT expiry, refresh-token rotation and session-version revocation remain active.
- Admin refresh uses the HttpOnly `MG_ADMIN_REFRESH` cookie. The refresh token is never returned in JSON.

## Endpoints

### `POST /api/v1/admin/auth/login`

Request: `{ "email": string, "password": string }`

Response is `Envelope<Session>` with `status` either `MFA_ENROLLMENT_REQUIRED` or `MFA_REQUIRED`, and a five-minute `preAuthToken`. No refresh cookie is issued at this step. Non-staff accounts receive `403 ADMIN_ACCESS_DENIED`; invalid credentials receive `401 INVALID_CREDENTIALS`.

### `POST /api/v1/admin/auth/mfa/enroll`

Authorization: `Bearer <preAuthToken>`.

Returns `PENDING_VERIFICATION` with one-time enrollment material: `secret`, `otpauthUri`, and eight recovery codes. The secret and recovery codes are returned only before activation; they are encrypted/hashed at rest and are not returned by verification, session or refresh responses. Re-enrollment after activation returns `409 MFA_ALREADY_ENROLLED`.

### `POST /api/v1/admin/auth/mfa/verify`

Authorization: `Bearer <preAuthToken>`.

Request: `{ "code": "123456" }` or `{ "recoveryCode": "MG-..." }`. A successful TOTP or unused recovery code activates MFA, consumes the challenge, issues the five-minute access JWT and sets `MG_ADMIN_REFRESH`. TOTP replay is rejected by the stored verification step. Five failed attempts cause a temporary MFA lock and `429 MFA_RATE_LIMITED`.

### `POST /api/v1/admin/auth/refresh`, `POST /api/v1/admin/auth/logout`

Use the HttpOnly admin refresh cookie. Refresh rotates the database token and returns a new access session. Logout revokes the token family and clears the cookie.

### `GET /api/v1/admin/auth/session`

Requires fully verified staff MFA. Returns staff identity, roles and `AUTHENTICATED` status.

### `GET /api/v1/admin/auth/permissions`

Requires fully verified staff MFA. Returns effective roles and server-derived permission identifiers. Menu hiding is not an authorization mechanism.

### `POST /api/v1/admin/auth/bootstrap`

One-time provisioning endpoint. Requires the externally configured `ADMIN_BOOTSTRAP_TOKEN` equivalent (`admin.bootstrap-token`) in `X-Admin-Bootstrap-Token`, creates the first verified staff account with one approved role, and refuses to run after any staff role exists. No default credential is present in migrations. The token must be supplied outside Git and is absent in production unless explicitly provisioned.

### `GET /api/v1/admin/audit-events?limit=50`

Requires `ADMIN`. Returns append-only security events with actor, action/event, outcome, correlation ID, timestamp and filtered JSON metadata. There is no update or delete API.

### `GET /api/v1/admin/staff`

Requires `ADMIN`. Returns staff identity, status, roles and MFA-enabled flag. Staff role mutation, disable/lock workflows and last-admin protection are reserved for the staff-management slice; no unsafe mutation endpoint is exposed in MG-017B.

## Stable error codes

`ADMIN_ACCESS_DENIED`, `MFA_REQUIRED`, `MFA_ALREADY_ENROLLED`, `MFA_CHALLENGE_EXPIRED`, `INVALID_MFA_CODE`, `MFA_RATE_LIMITED`, `SESSION_EXPIRED`, `BOOTSTRAP_DENIED`, `BOOTSTRAP_ALREADY_DONE`, `INVALID_ROLE`, `INSUFFICIENT_PERMISSION`.

## QA acceptance

The backend test proves customer isolation, password-only pre-auth isolation, TOTP enrollment/verification, recovery-code one-time use, secret non-disclosure after activation, MFA failure handling, admin session access and audit access. Browser/admin UI integration is owned by Antigravity after handoff.
