# RECOVERY-002 — Demo migration isolation proposal

Date: 2026-11-30. Status: **proposal only**. No migration SQL, applied database or Flyway history was changed in RECOVERY-002. SRS v1.0 remains pending approval. Scope: MG-013B Catalog/Inventory and MG-015 Cart; BR-CAT/PRC/INV and FR-CAR dependencies.

## Observed state

- `backend/src/main/resources/application.yml` scans `classpath:db/migration/schema` globally. `application-prod.yml` has no Flyway location override. `schema/V3__catalog_demo_data.sql` contains demo product, SKU, price and inventory inserts. Therefore a fresh production database would receive demo rows when Flyway applies V3.
- `schema/V3__catalog_demo_data.sql` and `demo/V3__catalog_demo_data.sql` are byte-identical in the reviewed tree. The demo copy describes opt-in behavior, while the schema copy makes it automatic. `docs/data/MG013B_IMPLEMENTED_SCHEMA.md` still describes V3 as opt-in.
- V4 cart schema depends on user/SKU tables, not on demo rows. Catalog and Cart integration tests explicitly scan the schema location, so their current fixture assumptions require review if V3 moves.
- The base `application.yml` previously activated `local` globally. RECOVERY-002 removed that default so local token behavior requires explicit profile activation; this config change does not alter migration SQL.

Evidence: `backend/src/main/resources/db/migration/{schema,demo}/V3__catalog_demo_data.sql`, `backend/src/main/resources/db/migration/schema/V4__cart_foundation.sql`, `backend/src/main/resources/application*.yml`, `backend/src/test/java/com/mocgia/commerce/{catalog/CatalogIntegrationTest,cart/CartIntegrationTest}.java`, `docs/coordination/INTEGRATION_NOTES.md` (local demo authorization).

## Proposed remediation in a separate approved task

1. Inventory `flyway_schema_history` and demo rows in **each existing database** before changing migration locations. Determine whether V3 was applied and whether any production environment exists. Read-only inspection first; preserve all data.
2. Keep the current V3 SQL bytes unchanged under `db/migration/demo`. Remove the duplicate V3 from the schema scan only after reviewing existing Flyway histories. Configure local/demo test runs to scan schema plus demo; production scans only schema. Update Catalog/Cart integration-test Flyway locations and stale schema documentation together.
3. Test a fresh production-profile database: V1, V2 and V4 structural migrations apply, with zero demo products. Test a fresh local/demo database: V1–V4 apply and demo rows appear. Test existing databases that already applied V3 for validation and safe transition before any release.
4. If an existing environment has applied V3, do not simply hide it: Flyway validation can report the applied migration missing. Prepare a specific compatibility/data plan for that environment and obtain approval before executing it. Do not blanket-ignore validation failures, run `repair` casually, or rewrite V3 SQL checksums.

This proposal does not authorize production deployment or a database migration change. The current production demo-seeding risk remains open until the later migration task is implemented and verified.
