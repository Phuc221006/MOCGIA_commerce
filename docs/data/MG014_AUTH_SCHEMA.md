# MG-014 authentication schema

Owner: Database agent. Date: 2026-11-13. Status: IMPLEMENTED AND RUNTIME-VERIFIED ON POSTGRESQL 17.11. SRS v1.0 remains pending approval. Source reviewed directly: `../SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx`, FR-IDN-01..05, NFR-SEC-03/04/08/12. The user's explicit MG-014 direction authorizes PostgreSQL/Flyway and BCrypt; the BCrypt choice is a recorded variance from the SRS memory-hard preference.

Migration: `../../backend/src/main/resources/db/migration/schema/V1__auth_foundation.sql`. No earlier migration exists in the repository. MG-013 catalog schema is deferred and must receive a later Flyway version. V1 seeds only static roles CUSTOMER, STAFF and ADMIN, with no users, credentials or tokens.

```mermaid
erDiagram
    app_user ||--o{ user_role : has
    role ||--o{ user_role : grants
    app_user ||--o{ refresh_token : owns
    app_user ||--o{ password_reset_token : receives
    app_user ||--o{ email_verification_token : receives
    app_user ||--o{ address : owns
    app_user o|--o{ security_audit_event : actor
    refresh_token o|--o{ refresh_token : rotates
```

## Data dictionary and constraints

- `app_user`: application-generated UUID; original email plus generated lowercase/trimmed `email_normalized` with a unique constraint; direct BCrypt `password_hash`; `email_verified`; ACTIVE/DISABLED status; `session_version`; profile name, nullable phone/birth date; failed login count/temporary lock deadline; timestamps and optimistic version. The application omits generated email_normalized on writes. The hash check accepts standard 60-character BCrypt strings only, without a `{bcrypt}` wrapper. It stores no plaintext password.
- `role` and `user_role`: stable uppercase role codes and unique `(user_id, role_code)` membership, with FKs. Registration assigns CUSTOMER; user input cannot choose roles.
- `refresh_token`: UUID identity, owning user, family and optional parent/replacement; globally unique lowercase SHA-256 hex token hash; creation/expiry and nullable rotation/revocation instants. Composite FKs prevent lineage crossing user or family. Expiry must follow creation. Parent/replacement cannot point to self; replacement FK is deferred for atomic rotation.
- `password_reset_token` and `email_verification_token`: UUID, owning user, unique SHA-256 hex token hash, creation/expiry and nullable consumption/revocation instants. Expiry must follow creation. Raw secrets never enter these rows. Development delivery exceptions belong to the local application profile, not database seed data.
- `address`: UUID and owning user; recipient name, phone, address line 1, district and province are nonblank; label, line 2, ward and postal code are nullable. A partial unique index permits at most one default address per user. Timestamps and optimistic version support updates. Ownership is checked by user-scoped application queries on every read/mutation.
- `security_audit_event`: UUID, nullable known user, nonblank event type/correlation ID, SUCCESS/FAILURE/DENIED outcome, optional hashed IP, object-shaped JSON details and event timestamp. Invalid-login attempts may have no user. The application must allowlist safe details and never include credentials, tokens or unnecessary personal data. UPDATE/DELETE triggers reject row changes. Database-owner/DDL access can bypass a trigger; least-privilege production roles and external protected audit storage remain deployment work.

## Transactions and indexes

Registration inserts the pending unverified user, CUSTOMER membership and hashed verification token atomically. Login locks the user row while applying lockout state and creating a session. Refresh locks the matching token row, validates its expiry/revocation/family, inserts its successor, then marks the previous row revoked/rotated in one transaction. Reuse must revoke the family. JWT session/version checks and cookie/CSRF rules belong to Spring Security, not a SQL constraint.

Verification and reset lock the one-time token and user, reject expired/revoked/consumed records, consume it once and change the user in the same transaction. Reset increments session_version and revokes existing refresh tokens. Security outcome events that must survive a rejected main transaction need an independent committed audit transaction; no failure path should silently roll back its only audit event.

Default-address replacement locks the owning user, clears the prior default and writes the selected address in one transaction. The unique index is the race guard. Delete/update always scopes by `(id, user_id)`; deletion must never mutate an order snapshot in future order modules. FKs do not cascade-delete user identity/history.

Unique token-hash indexes serve lookup; user/expiry indexes serve revocation/cleanup; refresh-family index serves replay revocation. Address user/time and audit user/type/correlation indexes support account and security reads. Application code maintains updated_at/version; there is no hidden timestamp mutation trigger.

## Verification and handoff

Executed 2026-11-13 against the embedded PostgreSQL 17.11 instance (UTF8, C locale) on `localhost:55432`, databases `mocgia` and `mocgia_test`:

- Flyway validated and applied V1 to the test database from an empty schema; the backend starts with Hibernate `ddl-auto=validate` and no schema mismatch.
- The unique normalized-email constraint rejects a second registration of the same address with different casing; the application maps it to `409 EMAIL_IN_USE`.
- The partial unique default-address index and the application transaction allow exactly one default address; changing the default clears the prior row.
- Check constraints reject malformed BCrypt hashes and non-64-hex token hashes.
- Refresh/reset/verification rows store only 64-character lowercase SHA-256 hashes; sampled password rows use 60-character BCrypt `$2a$12$...` hashes.
- The audit trigger rejects `UPDATE` with SQLSTATE `23514`; sampled audit rows contain event type, outcome, correlation id and no secrets.
- Roles are exactly CUSTOMER, STAFF and ADMIN; no users, credentials or tokens are seeded.
- `AuthFlowIntegrationTest` completed registration, duplicate-email rejection, invalid-token rejection, verification, login, refresh, logout, profile update, address create/edit/default/delete and password reset against the real database as part of a 37-test suite.

Remaining production-hardening checks (not blockers for MG-014 review): concurrent one-time reset/verification races and refresh replay under a parallel barrier; least-privilege runtime database role; encrypted backup and restore rehearsal; token/audit retention jobs; container-based Testcontainers CI. Docker/Testcontainers was unavailable in this environment, so the preferred container path remains BLOCKED and is not inferred as passing.

TASK: MG-014 auth database foundation. FILES CHANGED: V1 migration, this document, and the backend identity persistence code. DEPENDENCIES: backend JDBC mapping and a running PostgreSQL instance. RISKS: production mail, RBAC administration, MFA, consent, audit retention and cleanup jobs are outside this bounded database task; rate limiting and session management are application concerns, not SQL constraints. STATUS: RUNTIME-VERIFIED FOR MG-014; PRODUCTION HARDENING OPEN.
