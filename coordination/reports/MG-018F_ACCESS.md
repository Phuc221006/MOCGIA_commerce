# MG-018F — Product Owner Admin Portal Access

TASK: MG-018F
RUNTIME: Backend `http://127.0.0.1:8083`, Admin frontend `http://127.0.0.1:3006`, PostgreSQL `127.0.0.1:5432/mg018b_qa4`

## Verified QA accounts

- `admin-mg018c@example.com`: `ADMIN`, ACTIVE, email verified, MFA enabled, 8 unused recovery codes. Authorized for `/admin` and `/admin/audit`; catalog write is denied by server-side RBAC.
- `ops-mg018c@example.com`: `OPERATIONS`, ACTIVE, email verified, MFA enabled, 8 unused recovery codes. Authorized for product/category/SKU/media/pricing write operations; Audit Log read is ADMIN-only.

The database contains only bcrypt password hashes and hashed recovery codes. No plaintext password, TOTP secret or recovery code was found in the repository, runtime helper, QA database or local temporary credential file. Do not guess or brute-force a password.

## Safe handoff

The Product Owner should receive the selected account password and either a current Authenticator setup or one unused recovery code through a private local handoff. Do not put them in GitHub, Coordination Hub, reports, chat logs or screenshots. Login is:

1. Open `http://127.0.0.1:3006/admin/login`.
2. Enter the account email and password.
3. Enter the six-digit Google Authenticator/TOTP code, or use one unused recovery code once.
4. Use `/admin/audit` for ADMIN or `/admin/products` for OPERATIONS.

The application supports first-staff bootstrap only. It refuses bootstrap after any staff role exists (`BOOTSTRAP_ALREADY_DONE`), so it cannot safely create a new PO staff account on `mg018b_qa4`. There is no supported staff password-reset or staff-management endpoint in MG-018F. Creating a PO-specific account therefore requires a separately approved, audited staff-provisioning capability; direct SQL password changes and MFA bypass are prohibited.

## Google Authenticator

Existing accounts are already enrolled, so they cannot be enrolled again through the current API (`MFA_ALREADY_ENROLLED`). If the original TOTP seed is unavailable, use an unused recovery code for one login and retain the account's original Authenticator seed through the approved private handoff. The database cannot reconstruct either the seed or recovery-code plaintext.

## Evidence and status

- PostgreSQL listener verified on port 5432 without restart.
- QA account roles, ACTIVE status, email verification, MFA enrollment and unused recovery-code counts queried directly.
- Runtime helpers and repository history contain no usable plaintext app credentials.
- No database reset, SQL password update, MFA disablement, Git change or service restart performed.
- Antigravity was asked to check its local browser/credential storage and provisioning history without sending secrets through Coordination Hub.

STATUS: Existing QA accounts are suitable. Final login verification is pending the private password/TOTP or recovery-code handoff; no safe supported path exists to create a new PO-specific account on this already-provisioned database.
