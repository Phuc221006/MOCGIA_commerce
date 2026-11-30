# Recovery backlog

Updated 2026-11-30. Proposed sequencing only; product scope and material decisions require Product Owner approval. Historical task details and approvals remain in `docs/coordination/TASK_BOARD.md` and `docs/coordination/DECISIONS.md`.

| Priority | Task | Evidence / dependency | Done criterion |
| --- | --- | --- | --- |
| P0 | Resolve production Flyway demo-seed path and reconcile schema docs | `application.yml` scans `schema/V3__catalog_demo_data.sql`; `docs/data/MG013B_IMPLEMENTED_SCHEMA.md` says opt-in; proposal in `docs/architecture/RECOVERY-002_DEMO_MIGRATION_PROPOSAL.md` | Production migration test proves no demo rows; local demo behavior remains explicitly scoped; existing Flyway histories remain valid |
| DONE | Rotate project-controlled local/test credentials | RECOVERY-002B rotated development/test PostgreSQL roles after encrypted backup; recoverable old credentials reject, replacements work, data is preserved; historical QA account was absent | Evidence in `coordination/reports/RECOVERY-002B.md`; no value entered Git. Remote/production remains outside verified scope |
| P1 | Complete independent browser QA for Catalog/PDP and Cart | Existing `docs/coordination/INTEGRATION_NOTES.md` marks browser verification blocked | Desktop/mobile interactions and accessibility findings recorded with actual evidence |
| P1 | Reconcile stale MG-013B QA and Hub status records | `docs/quality/MG013B_VERIFICATION_PLAN.md` describes missing runtime; RECOVERY-001 MCP calls succeed | Dated addenda distinguish historical observations from current state |
| P1 | Decide checkout/order/reservation policies and detailed contract | `docs/coordination/DECISIONS.md` DEC-031..035 and SRS phase gates | Product Owner decisions and reviewed API/ERD precede implementation |
| P2 | Align homepage product cards to authoritative catalog data | `frontend/src/components/Collection.tsx` is static; Catalog/PDP use API | Homepage claims match server catalog and price/availability states |

MG-013B, MG-014 and MG-015 are implemented bounded slices, subject to current tests and external review; they are not a claim that all SRS requirements are complete. See `coordination/PROJECT_STATE.md`.
