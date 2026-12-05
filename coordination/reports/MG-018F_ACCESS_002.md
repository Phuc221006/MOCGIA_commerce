# MG-018F-ACCESS-002 — Secure QA Staff Provisioning

## Scope

Implemented a local-only, one-shot provisioning CLI for the approved QA/demo database. It accepts passwords only through `Console.readPassword`, uses the existing BCrypt `PasswordEncoder(12)`, creates no HTTP endpoint, and is active only under `local` or `demo` profiles.

The CLI accepts exactly these targets and refuses to modify an existing account:

- `owner@mocgia.local` — `ADMIN`
- `operations@mocgia.local` — `OPERATIONS`

Each account is created email-verified and without a `staff_mfa` row. The first login returns `MFA_ENROLLMENT_REQUIRED`; the user then scans the one-time QR/secret and verifies a TOTP code. Provisioning writes a redacted `STAFF_PROVISIONED` audit event containing only role and `mfa: not_enrolled`.

## Run locally

From the repository root, in a PowerShell terminal with the current QA runtime/database available:

```powershell
.\scripts\provision-qa-staff.ps1
```

The helper uses `127.0.0.1:5432/mg018b_qa4` and `mg018b_app` by default. It reads the existing local DB password from `%TEMP%\mg018b_qa_pass.tmp` if `MG018B_QA_DB_PASSWORD` is not set. It never prints or stores that password. The helper starts a non-web one-shot Spring process and does not restart the existing backend.

The CLI prompts twice for each password. Password policy is the existing 12–72 UTF-8 byte rule. Passwords are not command-line arguments, logs, files, or audit details.

## First login and MFA

1. Open `http://127.0.0.1:3006/admin/login`.
2. Sign in as `owner@mocgia.local` or `operations@mocgia.local` with the password entered during provisioning.
3. When `MFA_ENROLLMENT_REQUIRED` is shown, choose MFA enrollment.
4. Scan the one-time QR with Google Authenticator, or add the displayed secret manually.
5. Save the returned recovery codes in a private password manager, then enter the current six-digit code to activate MFA.
6. `ADMIN` can open `/admin/audit`; `OPERATIONS` can open `/admin/products` and perform catalog operations according to server-side permissions.

The enrollment response contains the secret and recovery codes only for the authenticated pre-auth flow. Do not copy them into chat, GitHub, reports, screenshots, or Coordination Hub.

## Verification

- `AdminQaProvisioningTest`: 1/1 PASS; rejects targets outside the two approved emails.
- Backend compile/package with repackage skipped: PASS. A normal repackage could not replace the currently running JAR, so the helper deliberately uses `spring-boot:run` and does not restart the live backend.
- Provisioning against `mg018b_qa4` and the subsequent browser login remain operator steps because the Product Owner must choose and enter the passwords privately.

No V1–V8 migration changed. Existing `admin-mg018c@example.com` and `ops-mg018c@example.com` are untouched. No database reset, SQL password update, MFA bypass, or public provisioning endpoint was added.
