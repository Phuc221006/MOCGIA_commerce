# MG-018G Baseline Checkpoint

## Scope

Task: MG-018G-A. SRS v1.0 remains pending approval. No main merge, migration edit or Product Owner credential was used.

## Git evidence

- Baseline: `origin/main` `03c0787`.
- Integration branch: `integration/mg-018g`.
- Consolidation/audit checkpoint commit: `1a268e27a61cbe978c18f4087a99130a0558acca`.
- PR #14: open, base `main`, head `feature/mg-018-product-frontend`, `CONFLICTING`/`DIRTY`; it is not the MG-018F backend branch.
- Integrated verified MG-018F commits: `008ebc5`, `565666a`, `0365145`, `986ad6a`, `f555650`, `0991192`.
- Frontend source under `frontend/` has no diff from `origin/main` in the PR #14 comparison; PR #14 adds frontend QA/design documentation and binary evidence, so no duplicate frontend code was cherry-picked.
- Main worktree was left untouched; its pre-existing local changes remain outside this integration worktree.

## Runtime/database evidence

- PostgreSQL container: `mocgia-dev-postgres-1`, PostgreSQL 17.12, port 5432.
- Independent regression database: `mg018g_qa4`.
- Flyway: V1–V8 validated; no migration file changed.
- Catalog: 30 published products. Existing `mg018b_qa4` was not reset or changed by this task.
- Startup helper executed successfully: backend `http://127.0.0.1:8083`, Admin frontend `http://127.0.0.1:3006/admin/login`, catalog HTTP 200, Admin login page HTTP 200.

## Checks

- Backend package with JDK 21: pass.
- Backend full regression: 98/98 pass, 0 failures, 0 errors, 0 skipped.
- Frontend `npm run lint`: pass.
- Frontend `npm run build`: pass.

## Known history issue

PR #14 still needs a separate history reconciliation/review. The current integration branch contains the backend baseline and verified MG-018F operational changes without merging PR #14 or main.
