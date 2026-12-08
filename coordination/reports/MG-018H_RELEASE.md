# MG-018H Release Consolidation Report

Date: 2026-12-08  
Canonical workspace: `C:\Users\pkppx\OneDrive\Documents\mocgia-commerce`  
Active workspace: `C:\Users\pkppx\OneDrive\Documents\mocgia-commerce-mg-018g`  
PR #15: https://github.com/Phuc221006/MOCGIA_commerce/pull/15

## Verified release baseline

- PR #15 current HEAD: `37fdbdaeab2d96485ce4f591b5029dbc4de86f5c`.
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

- PR #15 is the accepted integration candidate. It is ready for Product Owner merge decision, but no merge was performed.
- PR #14 remains OPEN/DIRTY/conflicting. Its unique QA/design reports and screenshots remain retained in its source branch/evidence; do not blindly merge conflicting history. Recommended disposition: close or supersede after PO confirms evidence is preserved, then keep the unique evidence referenced from the accepted release record.

## Runtime and database preservation

- PostgreSQL container: `mocgia-dev-postgres-1`; port 5432; volume `mocgia-dev_postgres-data`.
- QA database read-only verification: `mg018b_qa4`, role `mg018b_app`, Flyway V1–V8, 33 published products, 51 media rows, 21 orders.
- `owner@mocgia.local` and `operations@mocgia.local`: 2 accounts present; both MFA-enabled. No reset or credential change performed.
- Current runtime remains sourced from MG-018G: JDK 21 backend PID 42720 on 8083 and Next frontend PID 20800 on 3006. It has not yet been moved to canonical because merge/consolidation approval is pending.
- `START_ALL_DEMO.ps1` was previously verified for local,demo startup and correct API build URL; re-running from canonical is deliberately deferred until the accepted baseline is integrated there.

## Worktree audit and cleanup gate

All 10 existing worktrees were inspected read-only. The canonical workspace has pre-existing uncommitted Cart/Checkout/config changes and two untracked audit files; they are preserved. MG-018G has one uncommitted screenshot change; it is preserved. No worktree is currently safe for removal without PO approval because historical branches contain evidence, unpushed commits, logs or runtime/local artifact dependencies.

Removal procedure after explicit PO approval only: fresh read-only audit, archive required evidence, then plain `git worktree remove <path>`; never `--force`, `git reset --hard` or `git clean -fd`.

## Gate status

`READY_FOR_PRODUCT_OWNER_APPROVAL` — merge to main and worktree deletion remain explicit approval gates.
