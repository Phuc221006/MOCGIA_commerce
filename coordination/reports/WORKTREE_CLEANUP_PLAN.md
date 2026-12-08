# WORKTREE_CLEANUP_PLAN

## Policy

`SINGLE_WORKSPACE_POLICY = ENABLED` effective 2026-12-07. Audit refreshed 2026-12-08. Canonical workspace: `C:\Users\pkppx\OneDrive\Documents\mocgia-commerce`. This document is an audit and proposal only. No directory, worktree, database, Docker volume, credential or uploaded media was deleted.

## Audit snapshot

| Path | Branch / HEAD | Dirty or untracked | Ahead / behind upstream | Unique vs origin/main | Runtime/artifact risk |
|---|---|---:|---:|---:|---|
| `mocgia-commerce` | `main` / `627308d` | clean tracked; pre-merge changes in local backup/stash | 0 / 0 | 0 | Canonical runtime; ignored local config remains; do not delete |
| `mocgia-admin-preview` | detached / `93ecf6b` | clean | no upstream | 1 | Preview copy; no runtime process identified |
| `mocgia-commerce-catalog-30` | `feature/catalog-30-products` / `eea45fa` | clean | 0 / 0 | 0 | Historical branch; no runtime identified |
| `mocgia-commerce-mg-016a` | `stabilization/mg-016a` / `b50a51e` | 9 untracked runtime error logs | 0 / 7 | 0 | Preserve logs until owner confirms archival/removal |
| `mocgia-commerce-mg-017b` | `feature/mg-017b-admin-frontend` / `1fe638a` | clean | 0 / 0 | 3 | Historical frontend branch |
| `mocgia-commerce-mg-017b-backend` | `feature/mg-017b-admin-foundation` / `e422716` | clean | 0 / 9 | 0 | Historical backend branch; `.coordination` artifact |
| `mocgia-commerce-mg-018` | `feature/mg-018-product-management` / `7b0c837` | clean | 0 / 0 | 0 | Historical backend branch |
| `mocgia-commerce-mg-018-fe` | `feature/mg-018-product-frontend` / `b081e31` | clean | 0 / 0 | 12 | PR #14 source/evidence branch; do not remove before PR #14 disposition |
| `mocgia-commerce-mg-018b` | `feature/mg-018b-backend-recovery` / `0991192` | clean | 0 / 0 | 6 | MG-018F source branch; preserve until PR #15 acceptance |
| `mocgia-commerce-mg-018g` | `integration/mg-018g` / `17c84cf` | 1 tracked screenshot change | 0 / 0 | 0 | Previous accepted runtime; screenshot change must be retained; no active process after consolidation |

## Runtime and local artifact findings

- PostgreSQL container `mocgia-dev-postgres-1` and port 5432 were not stopped.
- Canonical backend PID 32132 runs from `mocgia-commerce\backend\target` on 8083; canonical frontend PID 22168 serves port 3006 from `mocgia-commerce\frontend`.
- Canonical workspace contains `backend\.env`; only metadata was inspected. Values were not printed or copied.
- Existing temp media storage `%TEMP%\mocgia-media` contains uploaded assets. Preserve it until database/media ownership is reconciled.
- No additional project clone or worktree was created for this policy task.

## Proposed cleanup eligibility

No worktree is currently approved for removal. PR #15 is merged and runtime is consolidated, but PO approval is still required for every removal and PR #14 remains conflicting.

Candidate review order after Product Owner approval:

1. `mocgia-admin-preview`: detached, clean, no runtime; remove only after preview evidence is archived.
2. `mocgia-commerce-mg-018b`: clean and superseded by integrated main; remove only after source/evidence retention approval.
3. Historical MG-016A/MG-017B/MG-018 worktrees: inspect untracked logs and confirm no process, credential or evidence dependency before removal.
4. `mocgia-commerce-mg-018-fe`: retain until PR #14 is closed or reconciled and all documentation/evidence is preserved.
5. `mocgia-commerce-mg-018g`: retain until the dirty screenshot is archived and PO approves removal.

Every removal requires a separate Product Owner approval and a fresh read-only check of status, process ownership, local artifacts and unpushed commits. Use plain `git worktree remove <path>` only; never use `--force`, `git reset --hard` or `git clean -fd`.
