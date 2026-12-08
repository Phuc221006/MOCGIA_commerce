# Recovery and delivery backlog

Updated 2026-12-08 after MG-018G-F and MG-018H. Proposed sequencing only; product scope and material decisions require Product Owner approval.

| Priority | Task | Evidence / dependency | Done criterion |
| --- | --- | --- | --- |
| DONE | Production Flyway demo isolation and existing V3 compatibility | RECOVERY-004A evidence | Fresh production zero demo rows and explicit demo migration verified |
| DONE | Integrate catalog-30 baseline | `stabilization/mg-016a`, V6, 30 local covers and `MG-CATALOG-30_FINAL.md` | Catalog data, media, FE and BE evidence agree |
| DONE | Align homepage cards to authoritative catalog data | `frontend/src/components/Collection.tsx` reads Catalog API | No static product fixture is used for homepage cards |
| DONE | Admin Foundation backend | V7 MFA/challenge/recovery schema, staff auth, RBAC gate, permissions, bootstrap and audit read API on `feature/mg-017b-admin-foundation` | Backend tests pass; frontend handoff sent; no Product CRUD |
| DONE | MG-018G consolidation and functional audit | `integration/mg-018g`, V8 product APIs, security regression fix and reports | 99/99 backend regression, focused nullable-swatch coverage, authenticated Admin E2E and frontend build pass |
| DONE | Product Management backend slice | Category/product/SKU/media/price lifecycle against V8 | Integration tests and audit matrix pass |
| NEXT | Reconcile PR #14 history | PR remains open/conflicting; unique QA/design evidence is retained and must be dispositioned separately | Product Owner-approved close/retain decision |
| READY | MG-018G release consolidation | PR #15 HEAD `72e183a`; backend 99/99, Admin 25/25, Storefront 14/14 | Product Owner approves merge to main |
| DEFERRED | Dashboard MG-019 business API | No business API exists; UI remains explicitly planned | Separate approved task and contract |
| BLOCKED | MG-019-C final release gate | Dashboard stale-response guard added; authenticated `/account/addresses` timeout and Storefront 14/14 rerun remain outstanding | Antigravity evidence, exact final frontend SHA, and PO review |
| OPEN | SRS and provider policies | SRS approval and production payment/provider decisions remain pending | Approved decision records before release work |
