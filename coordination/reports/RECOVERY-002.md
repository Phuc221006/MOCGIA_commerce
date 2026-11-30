# RECOVERY-002 — Security Clearance & Repository Synchronization

Date: 2026-11-30. Owner: Codex Integration Lead. SRS v1.0 remains pending approval. Scope: credential provenance, isolated DB integration verification, production migration review and recovery-branch synchronization. SRS refs: FR-IDN, FR-CAT, FR-CAR, BR-CAT/PRC/INV. No Checkout, Order or Payment implementation was changed.

## Baseline and safety

- The connected GitHub repository lookup returned `Phuc221006/MOCGIA_commerce` visibility `private` on 2026-11-30. Local branch was `recovery/project-sync`, HEAD `aa1b768b60dcc8f1c83c4897cdaee34f285cc709`. Initial working tree had only a modified `.codex/config.toml`, preserved and excluded from RECOVERY-002 staging.
- RECOVERY-002 was created/claimed in the Coordination Hub. Inbox and team status were read; repository-relative edit locks were acquired. No database, volume or existing data was deleted; no Git history rewrite, force push, hard reset or clean was used.

## Credential scope and status

- **Local development / Compose:** `docs/coordination/INTEGRATION_NOTES.md` records that the persisted local PostgreSQL role password was aligned to a developer-provided credential. The stopped development container was not accessed or changed during credential audit. Current process/user/machine environment has no `DB_PASSWORD` or `MG_TEST_DB_*` variables. This does **not** prove the old local password is inactive.
- **Integration test:** historic `docs/quality/MG014_AUTH_QA.md` recorded a localhost test DB password and a manual QA account password. The current document is redacted, but older Git history may still contain them. The manual QA account line was additionally redacted in RECOVERY-002. Current account/DB credential validity is unverified.
- **Production/remote:** `application-prod.yml` requires environment credentials; no deployment manifests were found. This workspace cannot prove whether an external environment uses either legacy password. Product Owner must identify remote use and provide evidence of invalidation/rotation for active or reused credentials before push.
- **Local rotation impact:** Changing the persisted PostgreSQL role password can interrupt clients that still use it. Inspect the live role/service dependencies and obtain approval before rotating. RECOVERY-002 did not rotate a password or touch the development DB.

Proposed local rotation after Product Owner approval: confirm the development container remains stopped and identify clients; make a restorable backup without deleting data; generate a new unique secret outside Git; start the existing local service using its persisted volume; change only the intended local PostgreSQL role password; update the ignored local environment/secret store; verify application connection and invalidate the old credential. This changes authentication for existing clients, so it was **not** attempted without approval. Any remote or reused credential must be handled by its environment owner, with confirmation back to the project.

No credential value is reproduced in this report.

## Security and production migration

- Base `backend/src/main/resources/application.yml` previously activated the `local` profile globally. RECOVERY-002 removed that default; local profile selection is explicit. This config change does not modify migration SQL.
- The globally scanned `schema/V3__catalog_demo_data.sql` and opt-in `demo/V3__catalog_demo_data.sql` are byte-identical. V3 contains demo rows and production currently scans it, so fresh production migration would seed demo data. V4 cart schema requires the user/SKU structures, not demo rows. No Flyway SQL or locations were changed. See `docs/architecture/RECOVERY-002_DEMO_MIGRATION_PROPOSAL.md` for a staged remediation and existing-database compatibility checks.
- No production-profile migration was run. Existing Flyway histories must be inspected before separating V3; do not mask validation/checksum errors.

## Database integration verification

The RECOVERY-001 baseline was 68 tests, 43 executed and 25 DB integration tests skipped due absent `MG_TEST_DB_URL`. RECOVERY-002 launched a fresh, separate `postgres:17-alpine` container named `mocgia-rec002-pg-20261130` on `127.0.0.1:55433`, database `mocgia_recovery002`, with a fresh generated credential passed only to the test process. The existing development container remained stopped and untouched. No production or development database was targeted.

`backend/.\mvnw.cmd -q test` exited 0. Surefire reported **68 tests, 0 failures, 0 errors, 0 skipped**. Previously skipped groups: `AuthFlowIntegrationTest` **2/2 PASS**, `CatalogIntegrationTest` **11/11 PASS**, `CartIntegrationTest` **12/12 PASS**. Flyway history in the fresh test database recorded V1 auth, V2 catalog, V3 catalog demo data and V4 cart with `success=true` for each. This also confirms the current schema location applies V3 demo data; it is not a production safety pass. The isolated database/container was not deleted.

After verification, the isolated container was stopped with exit 0 and preserved; the development container remained stopped and untouched. Docker 29.6.2 / Compose v5.3.1 and PostgreSQL 17.12 were observed during this run.

## GitHub synchronization

Six reviewed files were committed locally on `recovery/project-sync` as `af46d5c` (`RECOVERY-002 Verify isolated database and document security gate`). Staged `git diff --check` passed and a high-confidence staged token/private-key signature scan returned no matches. `.codex/config.toml` remains outside the commit. GitHub push and PR remain pending Product Owner confirmation/rotation of any active legacy local/test/QA/remote credentials. The branch stays local until the user's credential condition is met. Integration tests are complete; production migration risk must still be disclosed in a future unmerged PR.

## Blockers and next actions

1. Product Owner confirms all local, test, QA account and any production/remote use of legacy credentials, with evidence of rotation/invalidation if active. Without this, push/PR is blocked.
2. Preserve the isolated database test evidence; current Auth/Catalog/Cart integration groups passed, but production-profile migration remains untested.
3. Review and implement V3 isolation in a separate approved migration task, after existing Flyway history inventory; test fresh and existing production scenarios.
4. Antigravity performs independent architecture/security/QA review after handoff and PR availability.
