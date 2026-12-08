# WORKTREE_CLEANUP_PLAN

## Policy

`SINGLE_WORKSPACE_POLICY = ENABLED` effective 2026-12-07. Audit refreshed 2026-12-08. Canonical workspace: `C:\Users\pkppx\OneDrive\Documents\mocgia-commerce`. This document is an audit and proposal only. No directory, worktree, database, Docker volume, credential or uploaded media was deleted.

## Audit snapshot

| Path | Branch / HEAD | Dirty or untracked | Ahead / behind upstream | Unique vs origin/main | Runtime/artifact risk |
|---|---|---:|---:|---:|---|
| `mocgia-commerce` | `design/admin-portal` / `93ecf6b` | 5 tracked changes, 2 untracked | 0 / 0 | 1 | Canonical workspace; preserve Cart/Checkout changes, `.codex/config.toml`, `.env`, audit file |
| `mocgia-admin-preview` | detached / `93ecf6b` | clean | no upstream | 1 | Preview copy; no runtime process identified |
| `mocgia-commerce-catalog-30` | `feature/catalog-30-products` / `eea45fa` | clean | 0 / 0 | 0 | Historical branch; no runtime identified |
| `mocgia-commerce-mg-016a` | `stabilization/mg-016a` / `b50a51e` | 9 untracked runtime error logs | 0 / 7 | 0 | Preserve logs until owner confirms archival/removal |
| `mocgia-commerce-mg-017b` | `feature/mg-017b-admin-frontend` / `1fe638a` | clean | 0 / 0 | 3 | Historical frontend branch |
| `mocgia-commerce-mg-017b-backend` | `feature/mg-017b-admin-foundation` / `e422716` | clean | 0 / 9 | 0 | Historical backend branch; `.coordination` artifact |
| `mocgia-commerce-mg-018` | `feature/mg-018-product-management` / `7b0c837` | clean | 0 / 0 | 0 | Historical backend branch |
| `mocgia-commerce-mg-018-fe` | `feature/mg-018-product-frontend` / `b081e31` | clean | 0 / 0 | 12 | PR #14 source/evidence branch; do not remove before PR #14 disposition |
| `mocgia-commerce-mg-018b` | `feature/mg-018b-backend-recovery` / `0991192` | clean | 0 / 0 | 6 | MG-018F source branch; preserve until PR #15 acceptance |
| `mocgia-commerce-mg-018g` | `integration/mg-018g` / `72e183a` | 1 tracked screenshot change | 0 / 0 | 0 | Active accepted runtime; preserve until PO approves consolidation |

## Runtime and local artifact findings

- PostgreSQL container `mocgia-dev-postgres-1` and port 5432 were not stopped.
- MG-018G backend process PID 42720 runs from `mocgia-commerce-mg-018g\backend\target`; frontend process PID 20800 serves port 3006 from `mocgia-commerce-mg-018g\frontend`.
- Canonical workspace contains `backend\.env`; only metadata was inspected. Values were not printed or copied.
- Existing temp media storage `%TEMP%\mocgia-media` contains uploaded assets. Preserve it until database/media ownership is reconciled.
- No additional project clone or worktree was created for this policy task.

## Proposed cleanup eligibility

No worktree is currently approved for removal. PR #15 is accepted but merge/consolidation approval is still pending.

Candidate review order after Product Owner approval:

1. `mocgia-admin-preview`: detached, clean, no runtime; remove only after preview evidence is archived.
2. `mocgia-commerce-mg-018b`: clean and superseded by integrated MG-018G; remove only after PR #15 acceptance and source/evidence retention approval.
3. Historical MG-016A/MG-017B/MG-018 worktrees: inspect untracked logs and confirm no process, credential or evidence dependency before removal.
4. `mocgia-commerce-mg-018-fe`: retain until PR #14 is closed or reconciled and all documentation/evidence is preserved.

Every removal requires a separate Product Owner approval and a fresh read-only check of status, process ownership, local artifacts and unpushed commits. Use plain `git worktree remove <path>` only; never use `--force`, `git reset --hard` or `git clean -fd`.
