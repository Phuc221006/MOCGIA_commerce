# Recovery decision index

Updated 2026-11-30. This file introduces **no new product or architecture approval**. The durable historical decision record is `docs/coordination/DECISIONS.md`; read it and the source SRS before interpreting status. SRS v1.0 is pending approval.

## RECOVERY-001 operational scope

- User authorized secure recovery, private-branch synchronization and a PR without merge in the RECOVERY-001 request. This authorizes a project snapshot, not additional business features, production deployment, Git history rewrite or approval of pending SRS/ADR decisions.
- The repository was observed as `private` through the connected GitHub repository lookup on 2026-11-30. Recheck before push. Evidence and command outcomes belong in `coordination/reports/RECOVERY-001.md`.
- Existing approved milestone decisions are recorded only in `docs/coordination/DECISIONS.md` (including scoped MG-013 stack authorization and DEC-039 guest checkout). Open policy decisions remain open.

No new decision is recorded here without the authorized decision maker's approval.
