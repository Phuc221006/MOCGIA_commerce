# MG-017C Backend Runtime & Final Integration

## Scope

QA runtime and security verification for MG-017B. No main merge, production deployment, V1-V6 change, or MG-018 work was performed.

## PR state

- PR #9: open, not merged; reviewed baseline `b50a51ef5390b5144fe0d7c7359f586fa7813ebf`.
- PR #10: open, draft, not merged; backend commit `f130421784aca56ab5b15edd51448aa6a855bd8d`.

## Runtime

- Backend URL: `http://127.0.0.1:8081`.
- QA database: isolated PostgreSQL database `mg017c_qa2`.
- Flyway: V1, V2, V3, V4, V5, V6, V7 applied successfully.
- Catalog: 30 published products; 32 media rows after demo fixtures.
- Startup helper: `scripts/admin-qa-start.ps1`.
- All secrets and credentials are supplied through environment variables and are not stored in Git.

## Staff QA provisioning

Four staff roles were provisioned in the isolated QA database through an external, non-production setup operation and each completed MFA enrollment/activation:

- ADMIN
- OPERATIONS
- WAREHOUSE
- CUSTOMER_SERVICE

No migration-seeded account, fixed production credential, or MFA bypass was used.

## Security smoke evidence

- Pre-auth JWT to `/api/v1/admin/auth/session`: `403`.
- Pre-auth JWT to `/api/v1/admin/auth/refresh` without refresh cookie: `401`.
- CUSTOMER token to Admin session: `403`.
- Invalid bootstrap token: `403`.
- Valid MFA activation returned `AUTHENTICATED`.
- Audit response contained no password, TOTP secret, recovery code, refresh token, or JWT value.
- Existing backend integration suite covers recovery-code single-use, wrong TOTP, replay rejection, and MFA rate limiting.
- Staff role rows: ADMIN 2/2 MFA enabled, OPERATIONS 1/1, WAREHOUSE 1/1, CUSTOMER_SERVICE 1/1.

## Regression evidence

- Backend full regression on fresh PostgreSQL: 91/91, 0 failures, 0 errors, 0 skipped.
- Frontend lint: PASS.
- Frontend production build: PASS, 28 routes generated.
- Storefront browser smoke: `/`, `/catalog`, `/products/sofa-lua`, `/cart`, `/checkout` all HTTP 200; customer login reached `/account`.

## Integration blocker

The current Antigravity frontend commit `d89c05ab90c5f7cb633f41b6d3fbe2d8335d86e5` still calls legacy paths `/auth/mfa/setup`, `/auth/me`, and `/auth/mfa/recovery`, and expects token/challenge fields that do not match the backend contract. The backend runtime is ready, but Admin browser E2E is not a pass until Antigravity pushes the corrected frontend and hands it off for integration.

## Status

`CONDITIONAL PASS — BACKEND READY; ADMIN INTEGRATION PENDING FRONTEND CONTRACT FIX`.
