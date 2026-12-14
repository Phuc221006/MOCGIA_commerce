# Admin Security Design — MG-017B

## Approved policy decisions

- `PO-DEC-ADM-01` was superseded by the Product Owner in MG-022C: staff may sign in with email and password in all environments. MFA remains available as an optional future policy.
- `PO-DEC-ADM-02`: Inventory changes over 20 units or over 50,000,000 VND require Maker-Checker; the requester cannot approve their own request.
- `PO-DEC-ADM-03`: COD becomes `PAID` only after a separate reconciliation confirms actual receipt; `DELIVERED` alone does not imply `PAID`.
- `PO-DEC-ADM-04`: Least privilege, PII masking and audit logging apply to sensitive personal-data access.
- `PO-DEC-ADM-05` as amended by Product Owner approval MG-ADMIN (2026-12-14): ADMIN and OPERATIONS may manage catalog products and read/write their pricing; permanent product delete is ADMIN-only and limited to eligible DRAFT products without SKUs or business references. SKU hard delete remains prohibited. Products with SKUs or business history must be stopped from selling instead. Server-side checks and audit logging are mandatory; no business data is cascade-deleted. Physical media files are retained on product deletion because URLs may be shared.
- MG-ADMIN final permission clarification (Product Owner approval, 2026-12-14): ADMIN and OPERATIONS may read and write product pricing through the product-management workflow. Other role permissions remain unchanged.

These decisions do not approve SRS v1.0 as a whole.

## Authentication state machine

Default: `PASSWORD_OK → AUTHENTICATED`. Optional MFA policy: `PASSWORD_OK → PRE_AUTH → MFA_ENROLLMENT_REQUIRED or MFA_REQUIRED → AUTHENTICATED`.

Password-only sessions carry `admin_mfa=false` and `admin_pre_auth=false`; full admin API access still requires a staff role, active account state, current session version and an unrevoked refresh-token family. Optional MFA challenges use a five-minute pre-auth JWT that cannot enter admin APIs. Access JWTs expire after five minutes; refresh tokens rotate and are revoked on logout, password reset, role/session invalidation or account disablement.

## Secret handling

- TOTP secrets are generated with a cryptographic RNG and encrypted with AES-GCM using a key derived from the externally configured JWT secret.
- Recovery codes are random, stored only as SHA-256 hashes, and marked used atomically.
- Passwords use the existing BCrypt encoder.
- Secrets, passwords, JWTs, refresh tokens and recovery codes are excluded from responses after enrollment, audit metadata and application logs.
- No staff account or default password is seeded by V1–V7. First-staff bootstrap requires an external token and is one-time.

## Abuse controls

- Existing auth rate limiting protects the public password login endpoint.
- Each MFA challenge has a five-attempt ceiling; repeated failures temporarily lock MFA and produce `429 MFA_RATE_LIMITED`.
- TOTP verification accepts only a narrow clock window and rejects a step already recorded as verified.
- Challenge rows expire and are consumed after successful verification. Pre-auth session rows are revoked when the challenge is consumed.

## Authorization and audit

Server-side role checks are applied to every implemented admin controller. `ADMIN` is required for audit and staff reads; permission discovery is derived from claims and not from client menu state. Existing `security_audit_event` remains append-only. MG-017B records admin login outcomes, MFA enrollment/verification, refresh/logout, bootstrap, customer/admin denial and rate-limit outcomes with actor, event, outcome, correlation ID and filtered metadata.

## Deferred boundaries

Inventory Maker-Checker execution, staff role/lock mutation, PII views, COD reconciliation, product lifecycle and all Product Management CRUD are proposed/deferred to subsequent bounded tasks. Their approved invariants are recorded, but no endpoint is exposed here that could bypass them.
