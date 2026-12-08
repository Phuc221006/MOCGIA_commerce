# MG-018G Backend Functional Audit

## Evidence boundary

Reviewed the controllers, services, DTOs, migrations V1–V8, admin contracts, targeted tests and QA runtime. No behavior was inferred from names alone. SRS v1.0 remains pending approval.

## Finding MG-018G-01 — pre-auth refresh boundary

- Severity: P1 security.
- Location: `backend/src/main/java/com/mocgia/commerce/admin/AdminAuthService.java:135`.
- Before fix: the login challenge creates a refresh-session row so the pre-auth JWT can pass active-session validation. The refresh path did not reject a refresh row whose `family_id` was an `admin_auth_challenge`, allowing a legacy/obtained challenge refresh token to be treated as a fully MFA-authenticated session.
- Source evidence: login inserts the challenge-backed session at line 58; full MFA inserts a random family at line 98; the old refresh path issued `admin_mfa=true` without checking the challenge family.
- Exact fix: retain the challenge session record needed by JWT validation, but reject any refresh whose family matches a staff MFA challenge with `MFA_REQUIRED`. Added regression assertion that pre-auth login has exactly the challenge session row and never removes session validation.
- Verification: `AdminAuthIntegrationTest` 2/2 pass; full regression 98/98 pass.

## Finding MG-018G-02 — provisioning test Flyway isolation

- Severity: P2 test-environment reliability.
- Location: `backend/src/test/java/com/mocgia/commerce/admin/QaStaffProvisioningNoneIntegrationTest.java:36`.
- Before fix: the test overrode Flyway to schema-only while the shared QA database could already have demo migrations V3/V6 applied, producing false `Detected applied migration not resolved locally` errors.
- Exact fix: use `classpath:db/migration/schema,classpath:db/migration/demo`, matching the other integration tests and the provisioning helper.
- Verification: fresh `mg018g_qa4`, JDK 21, PostgreSQL 17.12; NONE-context provisioning test 1/1 pass and full regression 98/98 pass.

## Functional conclusions

- Identity/account/profile/address, catalog/PDP, cart, quote/order, COD, simulator, retry, reservation and order snapshot paths are covered by passing integration tests.
- Staff login/MFA/recovery, RBAC, audit, provisioning and product lifecycle paths are covered by passing admin tests.
- Category/product/SKU/media/price endpoints use the V8 schema and current admin contract. OPERATIONS write enforcement and non-write staff/customer denial are server-side.
- No migration V1–V8 was edited. No MG-019 dashboard business API exists; this is deferred, not a defect.

## Remaining limitations

- Inventory adjustment/Maker-Checker execution, COD reconciliation UI/workflow, PII masking workflow, staff role/lock mutation and real payment gateway are not implemented in this scope.
- Browser QA ownership remains with Antigravity. The local runtime helper and HTTP smoke were verified here; no Product Owner account or MFA secret was used.
