# WORKTREE_CLEANUP_PLAN

## Policy

`SINGLE_WORKSPACE_POLICY = ENABLED` effective 2026-12-07. Audit refreshed 2026-12-08. Canonical workspace: `C:\Users\pkppx\OneDrive\Documents\mocgia-commerce`. This document is an audit and proposal only. No directory, worktree, database, Docker volume, credential or uploaded media was deleted.

## Audit snapshot

Refreshed 2026-12-08 after `git fetch origin --prune`. Canonical `main` is `be494e8`; six Product Owner-approved worktrees were removed with plain `git worktree remove`. Three secondary worktrees remain and no secondary worktree owns an active application runtime.

| Path | Branch / HEAD | Dirty or untracked | Ahead / behind upstream | Unique vs origin/main | Runtime/artifact risk |
|---|---|---:|---:|---:|---|
| `mocgia-commerce` | `main` / `627308d` | clean tracked; pre-merge changes in local backup/stash | 0 / 0 | 0 | Canonical runtime; ignored local config remains; do not delete |
| `mocgia-commerce-mg-016a` | `stabilization/mg-016a` / `b50a51e` | 9 untracked logs | 0 unpushed / 47 behind main | 0 ahead main | BLOCKED; preserve/inspect runtime logs before removal |
| `mocgia-commerce-mg-018-fe` | `feature/mg-018-product-frontend` / `b081e31` | clean | 0 unpushed / 29 behind main | 12 ahead main | BLOCKED; PR #14 is OPEN/CONFLICTING with 17 commits and 100 files of unique evidence |
| `mocgia-commerce-mg-018g` | `integration/mg-018g` / `17c84cf` | 1 modified screenshot | 0 unpushed / 3 behind main | 0 ahead main | BLOCKED; preserve `admin-product-published.png` before removal |

## Runtime and local artifact findings

- PostgreSQL container `mocgia-dev-postgres-1` and port 5432 were not stopped.
- Canonical backend PID 32132 runs from `mocgia-commerce\backend\target` on 8083; canonical frontend PID 22168 serves port 3006 from `mocgia-commerce\frontend`.
- Canonical workspace contains `backend\.env`; only metadata was inspected. Values were not printed or copied.
- Existing temp media storage `%TEMP%\mocgia-media` contains uploaded assets. Preserve it until database/media ownership is reconciled.
- Local uploaded media remains under `%TEMP%\mocgia-media` (149 files observed); no worktree owns it and it was not modified.
- No additional project clone or worktree was created for this cleanup task.

## Proposed cleanup eligibility

The six approved worktrees were removed successfully. Remaining worktrees are intentionally retained pending separate approval: `mocgia-commerce-mg-016a`, `mocgia-commerce-mg-018-fe`, and `mocgia-commerce-mg-018g`.

Candidate review order after Product Owner approval:

1. MG-016A logs were archived to `%TEMP%\mocgia-mg016a-runtime-logs-20261208.zip` (36 entries; secret-like scan found 0 files). Keep the worktree until the archive is independently accepted.
2. PR #14 is now CLOSED as superseded by PR #15; retain `mocgia-commerce-mg-018-fe` until the Product Owner separately approves its removal and confirms the remote branch/evidence retention.
3. MG-018G screenshot was copied to `%TEMP%\mocgia-mg018g-admin-product-published-20261208.png` with SHA-256 `01FC492F6ACDB19A8759A5849F63890D20C6B81EE957E26565909FCBC0CF4A9C`; retain the worktree until its local artifact disposition is approved.

Every removal requires a separate Product Owner approval and a fresh read-only check of status, process ownership, local artifacts and unpushed commits. Use plain `git worktree remove <path>` only; never use `--force`, `git reset --hard` or `git clean -fd`.
