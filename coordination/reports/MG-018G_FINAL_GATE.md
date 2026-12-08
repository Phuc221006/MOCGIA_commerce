# MG-018G Final Backend and Release Gate

Date: 2026-12-08  
Branch: `integration/mg-018g`  
Commit: `a2cbc1ad6a90c29db1f41b15800b6122fe88d378`  
Acceptance evidence commit: `72e183ae3865439b32eddb8cd12c0103b69af2c8`  
Backend tested source: `6b28788fc01974dd050db3381ea0336074a0d858`
Frontend tested source: `5750f16dd6f148c2f61f105a66e40784ef1ee5e1`
PR: https://github.com/Phuc221006/MOCGIA_commerce/pull/15 (open, ready for review, clean; not merged)

## MG-018G-BE-01

`GET /api/v1/admin/attributes` returned HTTP 500 because `AdminProductService.attributes` used `Map.of` with a nullable database `swatch`. The mapping now uses a null-safe `LinkedHashMap`; the response contract is unchanged and emits `"swatch": null` when appropriate.

Evidence:

- Focused `AdminProductIntegrationTest`: 5/5 PASS on PostgreSQL 17.12, JDK 21, isolated `mg018g_final_qa2`.
- Coverage includes null swatch, non-null swatch, empty attribute values, unauthenticated 401 and CUSTOMER 403.
- Required attribute assignment persistence and SKU validation remain covered by the same test class.
- Full backend regression: 99/99 PASS, 0 failures, 0 errors, 0 skipped on fresh isolated `mg018g_final_qa3` with Flyway V1–V8 and demo catalog.

## Release gates

| Gate | Result |
|---|---|
| P0 open | 0 |
| P1 open | 0 |
| P2 open | 0 known in-scope defects |
| Admin browser E2E | PASS, 25/25 with non-PO QA accounts, real MFA, Attributes UI and requiredAttributeIds persistence |
| Storefront E2E | PASS, 14/14 |
| Frontend lint/build | PASS |
| QA database safety | PASS; `mg018b_qa4` was read-only verified, not reset or used for destructive tests |
| PO accounts/MFA/media/orders | Preserved; `owner@mocgia.local` and `operations@mocgia.local` exist with MFA enabled |
| Migration history | PASS; V1–V8 validated, no migration changed |
| PR #14 | OPEN, DIRTY, separate frontend history; no merge performed |
| PR #15 | OPEN, READY FOR REVIEW, CLEAN; no merge performed |

## Scope and limitations

No main merge, worktree deletion, database reset, credential change, or MG-019 implementation was performed. Dashboard business APIs, inventory Maker-Checker execution, COD reconciliation and production payment gateway remain deferred as documented scope, not defects.

## Single-workspace consolidation plan

After Product Owner acceptance of PR #15, snapshot the dirty canonical workspace at `C:\Users\pkppx\OneDrive\Documents\mocgia-commerce`, integrate approved commits by branch/PR without reset or clean, and verify runtime/data/media again. Keep `mocgia-commerce-mg-018g` until acceptance. Remove any old worktree only after explicit Product Owner approval and only with `git worktree remove` without `--force` after its branch, unique commits, unpushed work, runtime ownership, local configuration and uploaded media are confirmed safe.

## Verdict

`FINAL PASS` for MG-018G/F release gates, subject to Product Owner merge approval. This is not SRS approval and does not authorize a main merge.
