# MG-013B implemented Catalog schema

Task: MG013B-DB. Owner: Codex Database. Reviewer: Integration Lead / Backend. Date: 2026-11-17.

SRS: FR-CAT-01..05, FR-PDP-01..03/10, BR-CAT-01..04, BR-PRC-01, BR-INV-01. SRS v1.0 remains pending approval.

## Migrations and ownership

`V1__auth_foundation.sql` is unchanged. `db/migration/schema/V2__catalog_foundation.sql` owns structural Catalog/Pricing/Inventory DDL. `db/migration/demo/V3__catalog_demo_data.sql` supplies explicitly labeled demo business content through an opt-in Flyway location; default/prod schema-only configuration does not load it. The Integration Lead owns local/test Flyway location configuration. No real customer, credential, order, cart or reservation is seeded.

RECOVERY-004A removed the byte-identical duplicate V3 from `schema`. Fresh production uses only `classpath:db/migration/schema`, applying structural V1, V2 and V4. Demo and integration tests explicitly add `classpath:db/migration/demo`. An existing database whose `flyway_schema_history` contains V3 must also include the unchanged demo location for validation; set `SPRING_FLYWAY_LOCATIONS=classpath:db/migration/schema,classpath:db/migration/demo` for that database. Do not use this compatibility setting for a fresh production database. V3 SQL bytes and checksum were not changed.

## Tables and key constraints

- Category: stable UUID, unique code/slug, parent FK, active/archive status, advisory-lock hierarchy cycle guard.
- Product: merchandising metadata, category FK, room/style IDs, status, display rank, publication instant, default SKU ownership FK, nullable review/warranty/care metadata, explicit demo marker.
- ProductAttribute / ProductAttributeValue / ProductAttributeAssignment: shared axes/values and a required-axis assignment per Product. Stable UUIDs determine identity; labels/codes provide API presentation/filter keys.
- SKU: immutable identity/Product/code; globally unique uppercase SKU code retained after discontinuation; fulfillment type; positive physical/package dimensions and weight; nullable lead-time and max-order metadata.
- SKUOptionValue: one value per SKU/axis; composite FKs enforce Product ownership, assigned axis membership and value-to-axis membership.
- ProductMedia: product-level or SKU override; composite FK prevents cross-Product media; deterministic unique display order within each scope; safe public HTTPS derivative reference and intrinsic dimensions.
- SKUPrice: exact `numeric(19,0)` whole-dong VND, storefront channel, half-open `[effective_from,effective_to)` interval; GiST exclusion via `btree_gist` prohibits overlaps per SKU/channel. History cannot be deleted or overwritten. An open interval can be closed once; replacement requires a new row.
- Warehouse / InventoryBalance: warehouse scope, nonnegative bigint components, generated stored ATP `on_hand - reserved - blocked`; `on_hand - reserved >= blocked` prevents negative ATP without addition overflow.

Read indexes support published category queries, Product SKU lookup, facet values, ordered media, effective prices and warehouse/SKU balance identity. FKs restrict deletion; SKU identity deletion is additionally prohibited to preserve code history.

## Variant and publication transactions

Deferred constraint triggers lock the Product and derive each SKU's `variant_key` from final relational option rows as a JSONB object of axis UUID to value UUID. JSONB object equality is independent of insertion order. Complete tuples are protected by deferred unique `(product_id, variant_key)` across lifecycle states. Incomplete drafts retain null keys; ACTIVE SKUs must satisfy required axes and physical/package fields. This also supports multi-axis size/color/material combinations without a generated Cartesian product.

Transition to PUBLISHED requires at least one ACTIVE SKU with package/weight data, an effective storefront price and a balance at a public active warehouse. Deferred validation checks final required option data, an active category, a valid ACTIVE default SKU and that the Product retains an active SKU. Subsequent price expiry/no-price remains a public unavailable-price state rather than silently hiding a Product; no browse query changes inventory.

## Demo corpus

V3 provides six categories, three axes, nine values, eight Products (seven published, one draft), twelve SKUs, twelve price-history rows, one warehouse and twelve balances. Nắng has Beige 18.9m/ATP5 and Gray 19.9m/ATP0; Mây has natural 6.5m made-to-order and brown 7.2m/ATP2 for same-SKU filter checks; Mộc includes a null-price brown SKU; Yên has size160/180 tuples; Nếp has adjacent historical/current prices. Đôn Mơ stays draft with a discontinued SKU. Media is illustrative Unsplash content and includes a SKU override.

## Executed verification

PostgreSQL 17.12, Docker container `mocgia-dev-postgres-1`, isolated database `mocgia_mg013b_dbcheck2`:

1. Applied V1, V2, V3 using `psql -v ON_ERROR_STOP=1 -1`: PASS. V1 unchanged.
2. Asserted globally duplicate SKU code rejects: PASS.
3. Inserted duplicate option tuple in reverse axis order, forced deferred constraints: PASS (unique violation and no orphan rows).
4. Asserted overlapping price interval rejects while adjacent seeded history remains: PASS.
5. Asserted historical price amount update rejects: PASS.
6. Asserted publication without valid SKU rejects: PASS.
7. Asserted ATP 10-3-2=5 and reserved11 rejects: PASS.
8. Verified resulting counts: seven published Products, twelve SKUs, twelve price rows, twelve balances.

These are direct PostgreSQL SQL checks, not Flyway/JUnit evidence; the Integration Lead owns the complete application/Flyway test run. Two isolated databases were left for inspection (`mocgia_mg013b_dbcheck`, initial trigger experiment; `mocgia_mg013b_dbcheck2`, passing corrected schema); neither existing app database nor migration history was reset.

## Remaining limits

No inventory mutations/reservations, admin catalog editor, category inheritance rules, production fulfillment allocation or price/promotion policy is implemented here. Room/style IDs are bounded metadata arrays for this foundation; a future managed taxonomy can normalize them without changing SKU authority. Concurrent duplicate tuple enforcement is protected by the database unique constraint; a concurrent execution test remains with integration QA.
