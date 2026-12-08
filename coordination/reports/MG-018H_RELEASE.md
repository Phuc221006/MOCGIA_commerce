# MG-018H Release Consolidation Report

Date: 2026-12-08  
Canonical workspace: `C:\Users\pkppx\OneDrive\Documents\mocgia-commerce`
Active workspace: `C:\Users\pkppx\OneDrive\Documents\mocgia-commerce`
PR #15: https://github.com/Phuc221006/MOCGIA_commerce/pull/15

## Verified release baseline

- PR #15 merge commit: `627308d57c08f44e7a808d9982c8efbfc0850c19`; `main` is verified at this commit before documentation-only consolidation updates.

- PR #15 current HEAD before merge: `17c84cfc12c464e924117e4d7fee3a326dcd5a63`.
- Independent acceptance evidence was recorded at `72e183ae3865439b32eddb8cd12c0103b69af2c8`; commits after that point are documentation-only.
- Backend tested source: `6b28788fc01974dd050db3381ea0336074a0d858`; nullable-swatch fix at `c1d405d66960635125e078a295801e90f0c54d2e`.
- Frontend tested source: `5750f16dd6f148c2f61f105a66e40784ef1ee5e1`.
- Difference from tested source to PR HEAD is documentation/evidence only; no backend/frontend business source changed after the tested SHAs.
- Backend regression: 99/99 PASS.
- Admin E2E: 25/25 PASS.
- Storefront E2E: 14/14 PASS.
- P0/P1/P2 open: 0.
- SRS v1.0: pending approval; this report is not SRS sign-off.

## PR disposition

- PR #15 is the accepted integration and is merged by the Product Owner at `627308d57c08f44e7a808d9982c8efbfc0850c19`.
- PR #14 remains OPEN/DIRTY/conflicting. Its unique QA/design reports and screenshots remain retained in its source branch/evidence; do not blindly merge conflicting history. Recommended disposition: close or supersede after PO confirms evidence is preserved, then keep the unique evidence referenced from the accepted release record.

## Runtime and database preservation

- PostgreSQL container: `mocgia-dev-postgres-1`; port 5432; volume `mocgia-dev_postgres-data`.
- QA database read-only verification: `mg018b_qa4`, role `mg018b_app`, Flyway V1–V8, 33 published products, 51 media rows, 21 orders.
- `owner@mocgia.local` and `operations@mocgia.local`: 2 accounts present; both MFA-enabled. No reset or credential change performed.
- Current runtime is sourced from canonical `main`: JDK 21 backend PID 32132 on 8083 and Next frontend listener PID 22168 on 3006. Both endpoints returned HTTP 200 after startup from `scripts/START_ALL_DEMO.ps1`.
- Canonical pre-merge changes are preserved in local branch `backup/canonical-pre-mg018h-final` and stash `MG-018H canonical pre-merge local changes`; ignored `backend/.env` remains local and was not staged.
- `scripts/START_ALL_DEMO.ps1` was executed from canonical with the existing local QA credential; backend/frontend started and returned HTTP 200.

## Worktree audit and cleanup gate

All 10 existing worktrees were inspected read-only. The canonical workspace has pre-existing uncommitted Cart/Checkout/config changes and two untracked audit files; they are preserved. MG-018G has one uncommitted screenshot change; it is preserved. No worktree is currently safe for removal without PO approval because historical branches contain evidence, unpushed commits, logs or runtime/local artifact dependencies.

Removal procedure after explicit PO approval only: fresh read-only audit, archive required evidence, then plain `git worktree remove <path>`; never `--force`, `git reset --hard` or `git clean -fd`.

## Gate status

`CONSOLIDATED_RUNTIME_VERIFIED` — main merge is complete; PR #14 disposition and all worktree deletion remain explicit Product Owner approval gates.

## MG-018H-CLEANUP refresh

- `git worktree list --porcelain` reports 10 total worktrees: canonical plus 9 secondary. No secondary worktree has an active backend/frontend process; runtime remains canonical on 8083/3006 and PostgreSQL remains on 5432.
- Candidate removals after separate PO approval: `mocgia-admin-preview`, `mocgia-commerce-catalog-30`, `mocgia-commerce-mg-017b`, `mocgia-commerce-mg-017b-backend`, `mocgia-commerce-mg-018`, and `mocgia-commerce-mg-018b`.
- Blocked: `mg-016a` has 9 untracked runtime logs; `mg-018-fe` is PR #14's unique evidence source; `mg-018g` has the uncommitted `admin-product-published.png` screenshot.
- Uploaded media was observed read-only at `%TEMP%\mocgia-media` (149 files). No database, Docker volume, branch, backup branch or stash was deleted.

## Final cleanup execution

- Removed with plain `git worktree remove` (no `--force`): `mocgia-admin-preview`, `mocgia-commerce-catalog-30`, `mocgia-commerce-mg-017b`, `mocgia-commerce-mg-017b-backend`, `mocgia-commerce-mg-018`, and `mocgia-commerce-mg-018b`.
- Preserved MG-016A logs in `%TEMP%\mocgia-mg016a-runtime-logs-20261208.zip` (36 entries; secret-like scan found 0 files). Preserved MG-018G screenshot copy with SHA-256 `01FC492F6ACDB19A8759A5849F63890D20C6B81EE957E26565909FCBC0CF4A9C`.
- PR #14 was closed as `superseded by PR #15`; its remote branch and evidence remain retained. Remaining worktrees are MG-016A, MG-018-FE and MG-018G, pending separate approval.
