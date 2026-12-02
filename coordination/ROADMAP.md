# Recovery and delivery roadmap

Updated 2026-11-30. This sequence records gates, not dates or sign-offs. SRS v1.0 remains pending approval (`docs/SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx`).

1. **RECOVERY-001:** preserve current 18 modified and 39 untracked files, audit secrets/history, remove unsafe configuration defaults, run build/tests, document observed state, and open a recovery PR against `main` only while GitHub is private. Evidence: `coordination/reports/RECOVERY-001.md`.
2. **Review recovery PR:** Antigravity reviews architecture/security/QA, and the Product Owner resolves any material business or UI decisions. No automatic merge. Evidence: Coordination Hub task and PR review.
3. **Close safety and verification gaps:** resolve production demo seeding, rotate any real exposed credential, run production-profile migration tests and current browser QA. Evidence: `coordination/BACKLOG.md` P0/P1 and linked test results.
4. **Re-baseline SRS and contracts:** close the SRS gap review, approve applicable ADR/API/ERD decisions, then select the next vertical slice. Evidence: `docs/coordination/DECISIONS.md`, `docs/api`, `docs/data`.
5. **Next business slice after approval:** checkout, immutable order snapshot, expiring reservation and verified payment webhook, followed by fulfillment and after-sales with independent statuses. Source: SRS FR-CHK/ORD/PAY/FUL/AFT and invariants in `AGENTS.md`.

This follows the repository phase gates: SRS gap review → ADR/API/ERD → design/scaffolding → vertical slice → QA → release (`AGENTS.md`). No production deployment is authorized here.
