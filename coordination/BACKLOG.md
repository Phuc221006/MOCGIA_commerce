# Recovery backlog

Updated 2026-11-30. Proposed sequencing only; product scope and material decisions require Product Owner approval. Historical task details and approvals remain in `docs/coordination/TASK_BOARD.md` and `docs/coordination/DECISIONS.md`.

| Priority | Task | Evidence / dependency | Done criterion |
| --- | --- | --- | --- |
| P0 | Resolve production Flyway demo-seed path and reconcile schema docs | `application.yml` scans `schema/V3__catalog_demo_data.sql`; `docs/data/MG013B_IMPLEMENTED_SCHEMA.md` says opt-in | Production migration test proves no demo rows; local demo behavior remains explicitly scoped |
| P0 | Rotate DB credentials if any tracked literal was used as a real credential | Tracked `.env.example` and backend config contain DB password literals/defaults; RECOVERY-001 security report | Affected credentials invalidated outside Git; deployment configuration uses secret injection |
| P1 | Complete independent browser QA for Catalog/PDP and Cart | Existing `docs/coordination/INTEGRATION_NOTES.md` marks browser verification blocked | Desktop/mobile interactions and accessibility findings recorded with actual evidence |
| P1 | Reconcile stale MG-013B QA and Hub status records | `docs/quality/MG013B_VERIFICATION_PLAN.md` describes missing runtime; RECOVERY-001 MCP calls succeed | Dated addenda distinguish historical observations from current state |
| P1 | Decide checkout/order/reservation policies and detailed contract | `docs/coordination/DECISIONS.md` DEC-031..035 and SRS phase gates | Product Owner decisions and reviewed API/ERD precede implementation |
| P2 | Align homepage product cards to authoritative catalog data | `frontend/src/components/Collection.tsx` is static; Catalog/PDP use API | Homepage claims match server catalog and price/availability states |

MG-013B, MG-014 and MG-015 are implemented bounded slices, subject to current tests and external review; they are not a claim that all SRS requirements are complete. See `coordination/PROJECT_STATE.md`.
