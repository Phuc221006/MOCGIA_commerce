# Recovery and delivery backlog

Updated 2026-12-03 after MG-016A. Proposed sequencing only; product scope and material decisions require Product Owner approval.

| Priority | Task | Evidence / dependency | Done criterion |
| --- | --- | --- | --- |
| DONE | Production Flyway demo isolation and existing V3 compatibility | RECOVERY-004A evidence | Fresh production zero demo rows and explicit demo migration verified |
| DONE | Integrate catalog-30 baseline | `stabilization/mg-016a`, V6, 30 local covers and `MG-CATALOG-30_FINAL.md` | Catalog data, media, FE and BE evidence agree |
| DONE | Align homepage cards to authoritative catalog data | `frontend/src/components/Collection.tsx` reads Catalog API | No static product fixture is used for homepage cards |
| DONE | Admin Foundation backend | V7 MFA/challenge/recovery schema, staff auth, RBAC gate, permissions, bootstrap and audit read API on `feature/mg-017b-admin-foundation` | Backend tests pass; frontend handoff sent; no Product CRUD |
| NEXT | Admin Foundation frontend and independent QA | Antigravity implements `/admin/login`, MFA enrollment/challenge, shell and negative authorization/browser QA against the contract | Contract handoff plus browser/negative QA evidence |
| NEXT | Product Management planning | Define product/SKU/media/price lifecycle against existing schema; no implementation in MG-017B | Approved design package and bounded implementation task |
| OPEN | SRS and provider policies | SRS approval and production payment/provider decisions remain pending | Approved decision records before release work |
