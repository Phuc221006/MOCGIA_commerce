# RECOVERY-004A — Production migration safety

Date: 2026-12-01. Owner: Codex Integration Lead. SRS v1.0 remains pending approval. Scope: MG-013B catalog/inventory and MG-015 cart migration safety; BR-CAT/PRC/INV and FR-CAR. No Checkout or new business feature.

## Root cause and compatibility

`application.yml` scans `classpath:db/migration/schema` by default. A duplicate of the demo V3 SQL had been placed in that directory, so a fresh production database would apply demo product, SKU, price and inventory rows. The duplicate and `demo/V3__catalog_demo_data.sql` had identical Git blob hashes. The development database already records V3 as successful with checksum `-384139256`; V1, V2 and V4 are also successful. Before the change it had 8 demo products, 12 SKUs, 12 prices and 12 inventory balances. Evidence: read-only `flyway_schema_history` and row-count query in `mocgia`.

The duplicate in `schema` was removed; the original `demo/V3` SQL bytes were not modified. Default and production locations remain schema-only. Catalog and Cart integration tests deliberately include `schema,demo`. Fresh demo runs opt in by selecting both locations. An existing database with applied V3 must select both locations using `SPRING_FLYWAY_LOCATIONS=classpath:db/migration/schema,classpath:db/migration/demo`; this exposes the unchanged V3 to Flyway validation without reapplying it. A fresh production database must use the default schema-only location. No blanket ignore or Flyway repair is used.

## Verification

Direct Flyway/JDBC verification against current filesystem migrations exited 0:

- Fresh production database `rec004a_prod_20261201`, schema-only: V1, V2 and V4 applied; Flyway validate passed; product, SKU, price and inventory balance row counts were all **0**.
- Fresh opt-in demo database `rec004a_demo_20261201`, schema+demo: V1–V4 applied; validate passed; counts were **8 products, 12 SKUs, 12 prices, 12 balances**.
- Existing development database `mocgia`, schema+demo: all four applied migrations validated without re-execution; V3 checksum remained **-384139256**; counts stayed **8/12/12/12**. V1, V2 and V4 checksums remained 1549018854, 492342015 and 595049859. No existing data was modified.
- Full backend regression with protected isolated-test credentials: Maven exit 0; Surefire **68 tests, 0 failures, 0 errors, 0 skipped**, including AuthFlow 2/2, Catalog 11/11 and Cart 12/12. Catalog/PDP and Cart API behavior is exercised by these integration tests. The two new verification databases were preserved.

The ignored validation harness is `.coordination/Recovery004Validation.java`; the backend test result is `.coordination/recovery-002b/bounded-test-results.json`. No production or remote database was accessed.

## Risks

Existing deployments must have their Flyway history inspected before changing configuration. A V3-applied database started with schema-only locations will fail validation by design; configure both locations for that database. No remote/production database was accessed in this task.
