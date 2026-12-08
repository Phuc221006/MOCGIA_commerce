# WORKTREE_CLEANUP_PLAN

## Policy

`SINGLE_WORKSPACE_POLICY = ENABLED` effective 2026-12-07. Audit refreshed 2026-12-08. Canonical workspace: `C:\Users\pkppx\OneDrive\Documents\mocgia-commerce`. This document is an audit and proposal only. No directory, worktree, database, Docker volume, credential or uploaded media was deleted.

## Audit snapshot

Refreshed 2026-12-08 after `git fetch origin --prune`. Canonical `main` is `e94d16c`; all nine secondary worktrees were inspected read-only. No secondary worktree currently owns an active application runtime.

| Path | Branch / HEAD | Dirty or untracked | Ahead / behind upstream | Unique vs origin/main | Runtime/artifact risk |
|---|---|---:|---:|---:|---|
| `mocgia-commerce` | `main` / `627308d` | clean tracked; pre-merge changes in local backup/stash | 0 / 0 | 0 | Canonical runtime; ignored local config remains; do not delete |
| `mocgia-admin-preview` | detached / `93ecf6b` | clean | no upstream | 1 ahead / 47 behind main | Candidate after preview evidence check; commit is referenced by `design/admin-portal`; no runtime |
| `mocgia-commerce-catalog-30` | `feature/catalog-30-products` / `eea45fa` | clean | 0 unpushed / 54 behind main | 0 ahead main | Candidate; remote branch retains catalog evidence; no runtime |
| `mocgia-commerce-mg-016a` | `stabilization/mg-016a` / `b50a51e` | 9 untracked logs | 0 unpushed / 47 behind main | 0 ahead main | BLOCKED; preserve/inspect runtime logs before removal |
| `mocgia-commerce-mg-017b` | `feature/mg-017b-admin-frontend` / `1fe638a` | clean | 0 unpushed / 47 behind main | 3 ahead main | Candidate; remote branch retains unique commits; no runtime |
| `mocgia-commerce-mg-017b-backend` | `feature/mg-017b-admin-foundation` / `e422716` | clean | 0 unpushed / 44 behind main | 0 ahead main | Candidate after artifact check; remote branch and commits retained |
| `mocgia-commerce-mg-018` | `feature/mg-018-product-management` / `7b0c837` | clean | 0 unpushed / 42 behind main | 0 ahead main | Candidate; remote branch retains source history; no runtime |
| `mocgia-commerce-mg-018-fe` | `feature/mg-018-product-frontend` / `b081e31` | clean | 0 unpushed / 29 behind main | 12 ahead main | BLOCKED; PR #14 is OPEN/CONFLICTING with 17 commits and 100 files of unique evidence |
| `mocgia-commerce-mg-018b` | `feature/mg-018b-backend-recovery` / `0991192` | clean | 0 unpushed / 36 behind main | 6 ahead main | Candidate after evidence retention check; remote branch retains unique commits |
| `mocgia-commerce-mg-018g` | `integration/mg-018g` / `17c84cf` | 1 modified screenshot | 0 unpushed / 3 behind main | 0 ahead main | BLOCKED; preserve `admin-product-published.png` before removal |

## Runtime and local artifact findings

- PostgreSQL container `mocgia-dev-postgres-1` and port 5432 were not stopped.
- Canonical backend PID 32132 runs from `mocgia-commerce\backend\target` on 8083; canonical frontend PID 22168 serves port 3006 from `mocgia-commerce\frontend`.
- Canonical workspace contains `backend\.env`; only metadata was inspected. Values were not printed or copied.
- Existing temp media storage `%TEMP%\mocgia-media` contains uploaded assets. Preserve it until database/media ownership is reconciled.
- Local uploaded media remains under `%TEMP%\mocgia-media` (149 files observed); no worktree owns it and it was not modified.
- No additional project clone or worktree was created for this cleanup task.

## Proposed cleanup eligibility

No worktree was removed. Product Owner approval is required before each removal. The following are cleanup candidates only: `mocgia-admin-preview`, `mocgia-commerce-catalog-30`, `mocgia-commerce-mg-017b`, `mocgia-commerce-mg-017b-backend`, `mocgia-commerce-mg-018`, and `mocgia-commerce-mg-018b`.

Candidate review order after Product Owner approval:

1. Remove clean historical candidates only after confirming branch/tag references and no local artifact dependency.
2. Archive or explicitly disposition MG-016A logs before considering that worktree.
3. Retain `mocgia-commerce-mg-018-fe` until PR #14 is closed/superseded and all documentation/evidence is preserved.
4. Archive `mocgia-commerce-mg-018g` screenshot change before considering that worktree.

Every removal requires a separate Product Owner approval and a fresh read-only check of status, process ownership, local artifacts and unpushed commits. Use plain `git worktree remove <path>` only; never use `--force`, `git reset --hard` or `git clean -fd`.
