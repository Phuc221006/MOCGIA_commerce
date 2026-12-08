# Mộc Gia Commerce — shared instructions for Codex

- Source of truth: docs/SRS/MocGia_SRS_v1.0.docx; SRS v1.0 is pending approval. Never invent a sign-off.
- Scope: B2C single seller, responsive storefront + admin portal, modular monolith. Do not build marketplace, native app or AR/3D for MVP.
- Keep business invariants: SKU is saleable unit; ATP = on_hand - reserved - blocked >= 0; order snapshot and server pricing; expiring inventory reservations; verified/idempotent payment webhook; independent order/payment/fulfillment/installation/return/refund statuses; RBAC and audit logs; refund <= captured money.
- No stack is officially selected by SRS. Document proposed stack in ADR and obtain user approval before implementation.
- Main agent acts as coordinator and integration owner. Assign bounded tasks with disjoint write paths. Maximum 4 parallel subagents. Avoid concurrent edits to lockfiles, migrations, shared types and API contracts.
- Phase gates: SRS gap review -> ADR + API contract + ERD -> design and scaffolding -> vertical slice -> QA -> release.
- Each task has an owner, SRS IDs, files owned, dependencies, acceptance tests and done criteria.
- Use docs/coordination/TASK_BOARD.md and DECISIONS.md as durable team record; agent-to-agent messages are notifications, not source of truth.
- Never expose credentials or run destructive database commands or deploy production without explicit human approval.
- Required report: TASK, SRS REFS, FILES CHANGED, TESTS, DEPENDENCIES, RISKS, STATUS.

## SINGLE_WORKSPACE_POLICY

- `SINGLE_WORKSPACE_POLICY = ENABLED`.
- Canonical workspace: `C:\Users\pkppx\OneDrive\Documents\mocgia-commerce`.
- Continue milestone work in the existing `mocgia-commerce-mg-018g` worktree until Product Owner approves consolidation; do not create additional Git worktrees, clones, or project-copy directories.
- Manage milestones with Git branches, commits and PRs inside the approved workspace set. Do not create `mocgia-commerce-mg-019`, `mg-020` or similar directories.
- Codex and Antigravity work sequentially on the shared baseline. Lock the smallest file scope through Coordination Hub before edits and never edit a path locked by the other lead.
- Preserve uncommitted changes, local `.env` files, credentials, runtime logs and uploaded media. Do not use `git reset --hard`, `git clean -fd`, force push, or `git worktree remove --force`.
- MG-018H release checkpoint: PR #15 HEAD `72e183ae3865439b32eddb8cd12c0103b69af2c8` is independently accepted (backend 99/99, Admin 25/25, Storefront 14/14); merge to `main` still requires Product Owner approval.

<!-- DUAL_AI_COORDINATION_START -->
## Dual-AI operating model

The Product Owner approves sprint scope and material business or UI decisions.

Codex is the Integration Lead. Codex owns implementation, frontend, backend, database, DevOps, integration, and merge.

Antigravity is the Review Lead. Antigravity owns BA/Architecture, UI/UX, QA/Security, and browser testing.

Both leads must use the `mocgia_coordination` or `mocgia-coordination` MCP server for cross-team work:

- Read inbox and team status at session start, before assigning work, and after completing a task.
- Create or claim a task before changing project files.
- Lock the smallest relevant repository-relative file scope before editing.
- Never edit a path locked by the other lead.
- Release locks after verification, even when a task becomes blocked.
- Send handoffs with task ID, acceptance criteria, changed files, verification results, and commit SHA when available.
- Acknowledge messages after processing them.
- Record decisions only after the authorized decision maker has approved them.

Codex delegates implementation to its configured frontend, backend, database, and DevOps subagents. Antigravity delegates analysis and review to `ba-architect`, `ui-ux-designer`, `qa-security`, and its built-in browser agent.

The Coordination Hub is the operational message bus. SRS, Git history, API contracts, and approved decision records remain the sources of truth for product and code behavior.
<!-- DUAL_AI_COORDINATION_END -->
