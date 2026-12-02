# RECOVERY-001 — Secure Project Recovery & GitHub Synchronization

Date: 2026-11-30. Owner: Codex Integration Lead. SRS v1.0 remains pending approval. Source: `docs/SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx`. SRS refs: FR-CAT, FR-SRH, FR-PDP, FR-IDN, FR-CAR, BR-CAT/PRC/INV/CAR; future FR-CHK/ORD/PAY/FUL/AFT. No new business feature is implemented by this recovery task.

## Safety and inventory

- The connected GitHub lookup returned `Phuc221006/MOCGIA_commerce` visibility `private` on 2026-11-30. The local repository was on `main`, with initial `HEAD` equal to `origin/main` at `b06775afc73b200408d7cfa1ec4237c96487fab0` (read-only Git checks in this session).
- Initial `git status --porcelain=v1 -uall`: **18 modified, 39 untracked, 0 staged**. The 18 modified files comprised 7 backend config/tooling/security files, 5 docs/API/coordination files and 6 frontend files. The 39 untracked files comprised 12 backend implementation files, 4 migrations, 3 backend tests, 11 documents and 9 frontend files. No generated file appeared in this initial 57-file inventory. All were preserved for review; no reset or clean was used.
- A later independent change to tracked `.codex/config.toml` appeared during the task. It contains local approval settings, no detected secret, and is deliberately **excluded from the recovery snapshot** to avoid changing agent policy. The file remains in the working tree. Subsequent recovery edits added `.gitignore` and the `coordination/` memory files.
- `git diff --check` passed before staging; Git reported only LF/CRLF conversion warnings on Windows.

## Security findings and changes

- The uncommitted working tree had a real-looking `DB_PASSWORD` literal in `backend/.env.example`, and the same value as a default in backend application configuration. Another default was present in `backend/compose.yaml`. These were replaced with an example placeholder and required environment-variable references in `.env.example`, `compose.yaml`, `application.yml`, `application-local.yml`, and `application-prod.yml`. The production profile no longer has a DB password default. Root `.gitignore` now covers common private-key files, credentials, local overrides and build artifacts. Evidence: current files and security subtask diff/ignore assertions.
- **Rotation:** if the former uncommitted DB password was used against any real database, rotate it outside Git. The audit could not establish operational use. Do not put the replacement value in a commit or report.
- The security subtask scanned working-tree text for credential assignments, AWS/GitHub/OpenAI token signatures, PEM private-key markers and inline database URL credentials; it also scanned all 11 reachable commits for high-confidence signatures. No such token/key signatures were found. The committed `backend/.env.example` password field was empty; the real-looking value was only uncommitted. Tools used: `rg --json`, `git grep` over reachable commits. Gitleaks and TruffleHog were unavailable. This is a bounded scan, not proof of absence of every secret type.
- A follow-up documentation scan found the uncommitted DB value repeated in `docs/coordination/INTEGRATION_NOTES.md` and a localhost test DB password in tracked `docs/quality/MG014_AUTH_QA.md`. The current documentation was redacted without erasing historical outcomes. The test password may still be available in old Git commits; rotate it if operationally valid or reused. The security scan cannot establish that fact.
- **Open production data risk:** global Flyway location in `backend/src/main/resources/application.yml` includes `schema/V3__catalog_demo_data.sql` with demo inserts. Production has no exclusion. The local-only demo authorization in `docs/coordination/INTEGRATION_NOTES.md` does not cover production seeding. No migration history was rewritten. Resolve and test before production migration.

## Project audit

- Complete source DOCX was parsed for the read-only audit (3,755 paragraphs; 278 distinct requirement references). Approval table remains pending. `backend/pom.xml` and `frontend/package.json` show Java 21/Spring Boot 3.5.16/PostgreSQL/Flyway and Next.js 16.4.6/React 19.3.0/TypeScript; the scoped stack authorization appears in `docs/coordination/DECISIONS.md` under MG-013.
- MG-013B: Catalog/Pricing/Inventory source, V2 schema and Catalog/PDP API consumer exist. MG-014: customer identity/account source, V1 schema and account routes exist. MG-015: cart source, V4 schema and `/cart` route exist. These are bounded implementations, not full SRS completion. Checkout, orders, payment, fulfillment, returns/refunds and admin are not implemented. Evidence and endpoint inventory: `coordination/PROJECT_STATE.md` and controller annotations under `backend/src/main/java/com/mocgia/commerce`.
- Documentation drift: `docs/data/MG013B_IMPLEMENTED_SCHEMA.md` describes demo migration as opt-in, while `schema/V3` now auto-seeds; `docs/quality/MG013B_VERIFICATION_PLAN.md` describes pre-implementation blockers; older `docs/coordination/BLOCKERS.md` reports Hub transport failure, whereas RECOVERY-001 inbox/status/task/lock calls succeeded. These historical records were preserved and current status is recorded in `coordination/PROJECT_STATE.md`.
- The Coordination Hub was used to create/claim RECOVERY-001, read inbox/status and lock the smallest recovery edit scope. No coordination architecture was changed. Antigravity owns independent architecture/QA review after PR handoff.

## Current build and test evidence

Current RECOVERY-001 verification after configuration cleanup:

| Command | Result |
| --- | --- |
| `npm.cmd run lint` in `frontend` | PASS, exit 0 |
| `npm.cmd run build` in `frontend` | PASS, exit 0; Next.js 16.4.6 compiled and generated 16 pages |
| `.\mvnw.cmd -q test` in `backend` | PASS, exit 0; Surefire: 68 tests, 43 executed, 25 skipped, 0 failures, 0 errors |
| `.\mvnw.cmd -q -DskipTests package` in `backend` | PASS, exit 0 |

The 25 skipped tests are `CartIntegrationTest` (12), `CatalogIntegrationTest` (11) and `AuthFlowIntegrationTest` (2); `MG_TEST_DB_URL` was absent. Therefore database integration is **not verified** in RECOVERY-001. The first sandboxed Maven attempt could not create the user-profile cache; the approved escalated run passed. Historical results in `docs/coordination/INTEGRATION_NOTES.md` are not counted as current PASS. No browser or live API test was run.

## Sync disposition

- `recovery/project-sync` was created from `main` without rewriting history. A selective 64-file stage excluded `.codex/config.toml`; staged stats were 3,249 insertions and 108 deletions. `git diff --cached --check` flagged only deliberate Markdown two-space line breaks in newly added review documents; checking staged code, configuration and recovery records separately passed.
- The final staged text scan found no token/private-key signature and no literal credential assignment except the intentionally obvious placeholder in `backend/.env.example`. The first local snapshot commit is `6367f4e0fb96bfd6ae59b7f96af0eac2efca1ec5` (`RECOVERY-001 Secure project snapshot and state report`). After that commit, `git status --short` showed only the excluded local `.codex/config.toml` modification.
- The connected GitHub lookup still returned `private` after the local commit. **Push and PR are pending confirmation that the formerly recorded local/test database passwords have been invalidated or rotated if active.** This is the user's stated credential-risk condition for push. No merge, force push, hard reset, clean or Git history rewrite occurred.

## Recommended next tasks

See `coordination/BACKLOG.md`: production demo migration isolation and test; credential rotation if operationally used; independent browser QA; dated correction of stale verification/Hub records; then policy/contract review before checkout/order work.
