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
