# DEMO 1201 Low Quota Handoff

## MG-018H canonical runtime handoff

- Canonical workspace: `C:\Users\pkppx\OneDrive\Documents\mocgia-commerce`, branch `main`, merge commit `627308d57c08f44e7a808d9982c8efbfc0850c19`.
- Verified runtime: backend `http://127.0.0.1:8083`, frontend `http://127.0.0.1:3006`, PostgreSQL `127.0.0.1:5432`, started with `scripts/START_ALL_DEMO.ps1` and JDK 21.
- QA database `mg018b_qa4` and Product Owner accounts/MFA were read-only verified; no credentials are recorded here.
- PR #14 remains open/conflicting; retain its evidence and close/supersede only after Product Owner decision. No worktree has been removed.

Updated: 2026-12-01. Branch: `demo/1201-checkout`; baseline: `75bda456`.

## Completed checkpoints

- `c997b49`: V5 forward schema plus atomic inventory reserve/release/consume. Focused PostgreSQL 17.12 test: 5/5 pass.
- `9ff9573`: checkout/order/payment simulator API and focused tests: 14/14 pass, including concurrent last-stock race and 100 event replays.
- `cb1705f`, `09d75d3`, `aff2ff1`: checkout/order UI, PDP-to-cart/Header entry, and Cart/account navigation. Frontend lint/build passed in the frontend handoff.
- `3069e4`, `72be7a7`: bounded contract/ERD. Read `docs/api/DEMO_CHECKOUT_ORDER_PAYMENT_CONTRACT.md` first.

## Current handoff

Antigravity owns frontend/browser QA. Endpoint/state/request details were sent via Hub message #15. Simulator is QA/demo-profile-only; no real payments. Guest confirmation capability is recoverable only with the same guest-cart ownership proof and idempotency replay.

## Next commands

1. Run backend regression: `Set-Location backend; .\mvnw.cmd -q test` with the isolated QA environment.
2. Build frontend: `Set-Location frontend; $env:NEXT_PUBLIC_API_BASE_URL='http://127.0.0.1:8082'; npm.cmd run lint; npm.cmd run build`.
3. Restart only the task-owned QA runtime via `scripts/demo-start.ps1`, then have Antigravity execute Cart → Checkout → Simulator → Confirmation and report evidence.
4. Push `demo/1201-checkout`, open/update Draft PR only; do not merge main/deploy.

## Known limits

- Stable `AUTH_JWT_SECRET` is required across backend restart while quotes/guest recovery capability remain live.
- COD expires after 15 minutes; simulator success consumes demo stock because fulfillment is intentionally not implemented.
- Independent browser QA and a clean full regression/build after final integration remain required before any demo-ready claim.

## MG-POLICY-001 — Single Workspace Policy

Updated: 2026-12-08. Status: ENABLED.

- Canonical workspace: `C:\Users\pkppx\OneDrive\Documents\mocgia-commerce`.
- Active milestone work continues in the existing `C:\Users\pkppx\OneDrive\Documents\mocgia-commerce-mg-018g` worktree; no new worktree, clone or project-copy directory may be created without Product Owner approval.
- Existing worktrees are inventory-only until an explicit cleanup approval. No worktree was removed by this audit.
- The main workspace has preserved uncommitted changes in `.codex/config.toml`, CartController, CartDtos, CartService, CheckoutService, `.audit-rg.txt` and `coordination/reports/RECOVERY-003A_AUDIT.md`.
- Runtime ownership currently includes the MG-018G backend JDK 21 process PID 42720 on port 8083 and frontend port 3006 process PID 20800, both launched from the existing MG-018G worktree. PostgreSQL container/port 5432 remains shared and was not stopped.
- Local `backend/.env`, the ignored QA password file and temp uploaded media were identified by metadata only; no secret values were read or committed.
- PR #15 is independently accepted at HEAD `72e183a`; PR #14 remains open/conflicting. Any future consolidation into the canonical workspace requires Product Owner approval after PR #14 disposition, runtime verification and explicit file-lock coordination.
