# RECOVERY-002B — Credential Rotation & Final GitHub Sync

Date: 2026-11-30. Owner: Codex Integration Lead. Scope: local development/test credential rotation, verification and private recovery-branch synchronization. SRS v1.0 remains pending approval. No Checkout, Order, Payment or V3 migration implementation was performed.

## Credential scope and rotation

- Product Owner authorized rotation only for project-controlled local development and test credentials. Repository inspection found no deployment manifests or identified remote/production credential consumer. No remote, production or external service was accessed.
- The PostgreSQL development role in `mocgia-dev-postgres-1` was rotated. A strong replacement is stored only in ignored `backend/.env`; the tracked configuration still reads environment variables.
- The isolated RECOVERY test role in `mocgia-rec002-pg-20261130` was rotated. Its environment is DPAPI-protected for the current Windows user at `.coordination/recovery-002b/test-environment.dpapi`.
- The historical manual QA account was absent in both the development and isolated test databases, so there was no account row to rotate or disable. Current documentation already redacts its former identifier and password.

No credential value is stored in this report, terminal transcript or Git commit.

## Backup and recovery

Before rotation, a full development cluster dump and the prior role verifier were encrypted with Windows DPAPI for the current user. The isolated test database was also backed up. Evidence is ignored by Git under `.coordination/recovery-002b/`:

- `development-pg_dumpall.sql.dpapi`
- `development-role-verifier-before.dpapi`
- `test-pg_dumpall.sql.dpapi`
- `rotation-complete.json`
- `final-auth-audit.json`

DPAPI encryption/decryption roundtrip passed. No database, container, volume, migration or row was deleted. After rotation, the normalized full development dump matched the pre-rotation backup and table row fingerprints were unchanged.

## Authentication verification

- New development and isolated-test credentials authenticate through PostgreSQL SCRAM.
- Both recoverable old development candidates, the prior isolated-test credential and the historical test credential are rejected.
- The development role verifier changed.
- One former uncommitted plaintext was no longer recoverable and could not be replayed. Its stored role verifier was replaced, so it cannot remain valid for that rotated role; no claim is made about unknown remote reuse.
- An initial in-container loopback check was rejected as evidence because PostgreSQL `pg_hba.conf` uses `trust` there. Final checks used a container-network path governed by SCRAM; HBA was not changed.

## Verification

- Development data preservation: PASS by normalized full-dump comparison and row fingerprints.
- Backend database integration: PASS. A bounded Maven run produced Surefire XML for 68 tests, 0 failures, 0 errors and 0 skipped. Groups include AuthFlow 2/2, Catalog 11/11 and Cart 12/12.
- The first smoke/test runner emitted no result and was stopped; no task-owned Java/Maven/backend process remained. The separate direct test run supplied the successful evidence above.
- Frontend build was not rerun because RECOVERY-002B changed no frontend source or dependency.
- Secret storage: `backend/.env` and `.coordination/` are confirmed ignored by Git.

## Known risk and synchronization

Production demo migration V3 remains a known risk documented in `docs/architecture/RECOVERY-002_DEMO_MIGRATION_PROPOSAL.md`. RECOVERY-002B did not edit migration SQL or Flyway locations. The recovery PR must remain Draft and must not be merged until independent review and a later approved migration task address release safety.

Repository visibility was rechecked as Private. The selective recovery commit is `a7160af7baf5fe472e0066658759a071b38134ab`; unrelated local `.codex/config.toml` and `coordination/reports/RECOVERY-003A_AUDIT.md` changes were excluded. Branch `recovery/project-sync` was pushed normally without force, and Draft PR [#1](https://github.com/Phuc221006/MOCGIA_commerce/pull/1) targets `main`. The PR is not merged and records the V3 production risk.
