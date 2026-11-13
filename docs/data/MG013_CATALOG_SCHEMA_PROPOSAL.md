# MG-013 Catalog schema proposal

Owner: Database agent (`/root/mg013_schema`). Date: 2026-11-13. Status: **PROPOSED FOR COORDINATOR AND BACKEND REVIEW**. The user approved PostgreSQL and the Java/Spring direction for MG-013. This document does not record SRS v1.0 sign-off, schema approval, executed DDL or completed database tests.

Source: `../SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx` (the actual source filename), sections 4.1, 6.2-6.4, 8.1-8.3 and 9; BR-CAT-01..04, BR-PRC-01..02, BR-INV-01..04, FR-CAT-01..06/08/11, FR-SRH-01/04..07, FR-PDP-01..03/05/07/10, DR-01..03. Reviewed with `DATA_MODEL_PROPOSAL.md`, `CATALOG_PRODUCT_SCHEMA_REVIEW.md` and the MG-012 API contract v0.2.0. The BA's MG-013 contract revision remains the wire-contract authority after coordinated review.

## Scope and ownership

The schema supports public Catalog/PDP reads, exact effective base prices, qualitative availability and development/demo data. Catalog owns product, taxonomy, option and media records; pricing owns price versions and channels; inventory owns warehouse balances. No cart, checkout, order, payment, authentication, admin mutation or reservation logic is included.

Database owns this design only. One Backend migration owner must implement the reviewed design in `backend/` after the coordinator records the review outcome. Flyway is the schema authority; Hibernate must validate rather than create/update the schema. Backend and Database must not edit migrations independently.

## ERD

```mermaid
erDiagram
    CATEGORY o|--o{ CATEGORY : parent
    CATEGORY ||--o{ PRODUCT : classifies
    CATEGORY ||--o{ CATEGORY_ATTRIBUTE_REQUIREMENT : requires
    PRODUCT_ATTRIBUTE ||--o{ CATEGORY_ATTRIBUTE_REQUIREMENT : defines
    PRODUCT ||--o{ PRODUCT_ATTRIBUTE_ASSIGNMENT : supports
    PRODUCT_ATTRIBUTE ||--o{ PRODUCT_ATTRIBUTE_ASSIGNMENT : defines
    PRODUCT_ATTRIBUTE ||--o{ PRODUCT_ATTRIBUTE_VALUE : has
    PRODUCT ||--o{ SKU : groups
    SKU ||--o{ SKU_ATTRIBUTE_VALUE : selects
    PRODUCT_ATTRIBUTE_VALUE ||--o{ SKU_ATTRIBUTE_VALUE : resolves
    PRODUCT ||--o{ PRODUCT_MEDIA : owns
    SKU o|--o{ PRODUCT_MEDIA : overrides
    MEDIA_ASSET ||--o{ PRODUCT_MEDIA : references
    SKU ||--o{ SKU_PRICE : priced
    SALES_CHANNEL ||--o{ SKU_PRICE : scopes
    SKU ||--o{ INVENTORY_BALANCE : balanced
    WAREHOUSE ||--o{ INVENTORY_BALANCE : holds
    BRAND ||--o{ PRODUCT : brands
    PRODUCT ||--o{ PRODUCT_COLLECTION : joins
    COLLECTION ||--o{ PRODUCT_COLLECTION : contains
    PRODUCT ||--o{ PRODUCT_ROOM : joins
    ROOM ||--o{ PRODUCT_ROOM : contains
    PRODUCT ||--o{ PRODUCT_STYLE : joins
    STYLE ||--o{ PRODUCT_STYLE : contains
```

`PRODUCT_ATTRIBUTE` and `PRODUCT_ATTRIBUTE_VALUE` are shared definitions and stable values, despite the domain names. This gives material/color facets the same IDs across products. `PRODUCT_ATTRIBUTE_ASSIGNMENT` identifies the subset a product supports. Labels are editable presentation data and never form identity or uniqueness keys.

## Common conventions

- Use immutable UUID primary keys. API IDs are opaque strings derived from these IDs, not public sequential numbers. Use separate stable `code` values for taxonomy and SKU business codes. SKU codes are immutable after creation; application roles use lifecycle changes rather than deleting SKU identity rows, so an old code is never freed for reuse.
- Store UTC `timestamptz` values. Mutable rows have `created_at`, `updated_at` and optimistic `version bigint`; association rows have at least `created_at`. All FK deletion actions default to `RESTRICT`; lifecycle changes preserve referenced identity/history.
- Enumerated lifecycle values are constrained in the database. Public reads always recheck `product.status = published` and eligible SKU state; an indexed/search result alone cannot publish a draft.
- Dimensions use exact positive integer millimetres and weight uses positive integer grams for this bounded contract. Never round imported fractional units silently. SRS 8.2.1 permits decimal dimensions and kg; a source requiring finer precision must trigger an explicit schema/API decision before import. No freight calculation is introduced.
- Proposed base-price convention is whole-dong VND in `numeric(19,0)`, returned as an exact decimal string and handled as `BigDecimal` in Java. This is a Catalog read convention; tax, discount allocation and future transaction rounding remain separate business decisions. Frontend formatting must not first convert a large exact amount to a floating-point number.

## Required entities and supporting keys

### Category and product

`category`: UUID `id`, unique lowercase `slug`, stable unique `code`, Vietnamese `name`, nullable `parent_id` FK to Category, `status` (active/archived), display order and common audit/version fields. Reject self-parenting. Parent links organize navigation; category-required attributes are explicit for each category and are not silently inherited from ancestors. Any future inheritance rule must be versioned and reviewed.

`product`: UUID `id`; unique lowercase canonical `slug`; `name` 1..200 characters; plain/sanitized description; SEO title/description; non-null active `category_id` and `brand_id`; status `draft`, `review`, `scheduled`, `published`, `archived`; publication timestamp; merchandising rank; current demonstration flag; common audit/version fields. A nullable `default_sku_id` is protected by a composite FK `(default_sku_id, id)` to SKU `(id, product_id)` and a lifecycle validation trigger. The FK may be deferred to permit product/SKU creation in one transaction.

`brand`, `collection`, `room`, `style` are small reference entities with stable UUID/code, label and active status. Product has one Brand and uses `product_collection`, `product_room`, `product_style` joins with unique owner/term pairs and reverse lookup indexes. These associations preserve FR-CAT-02 and the existing room/style API rather than embedding free-text arrays without foreign keys. Admin management is outside MG-013.

Canonical slug uniqueness is case-normalized at write time with a database format check. No slug-renaming endpoint is implemented in this phase. A later rename must add one atomic alias/redirect mechanism with a shared namespace and cycle protection before it is exposed (FR-CAT-11); do not claim that a unique slug alone completes rename behavior.

### Attribute definitions and allowed product options

`product_attribute`: UUID `id`; globally unique stable `code` (for example `material`, `color`, `size`); Vietnamese label; option type for this phase; filterable flag; lifecycle and common fields. Requiredness belongs to the category/product assignment, not a mutable global label.

`product_attribute_value`: UUID `id`; `attribute_id` FK; stable code and label; optional validated swatch value; lifecycle/common fields. Unique `(attribute_id, code)` and unique `(id, attribute_id)` support a composite FK proving value membership. Material and color IDs in the API are these stable value IDs/codes as defined by the reviewed contract.

`category_attribute_requirement`: unique `(category_id, attribute_id)` with required/variant flags and schema version. It states the active category schema required at publication.

`product_attribute_assignment`: unique `(product_id, attribute_id)` with required-for-SKU flag, display order and schema version. It declares a product's supported variant axes and must satisfy its category requirements before publish. The initial phase uses discrete enumerated option values; range filters for dimensions/price remain typed SKU/price columns.

### SKU and its combination

`sku`: UUID `id`; non-null `product_id`; globally unique canonical uppercase ASCII `code`; status `draft`, `active`, `discontinued`; fulfillment type `stock`, `transfer`, `made_to_order`; positive assembled width/depth/height in mm; nullable package width/depth/height in mm and weight grams for draft records; nullable lead-time bounds and public maximum-per-order policy where no source policy exists; nullable database-maintained `variant_key jsonb`; common fields. Before publishing, package dimensions and weight must be present, because SRS 8.2.1 / FR-CAT-04 requires them. `madeToOrderAcknowledgementRequired` is a derived public display marker (true iff fulfillment is made-to-order), not a stored acknowledgement policy or mutation endpoint. Add unique `(id, product_id)` for ownership FKs. SKU code and identity survive discontinuation and cannot be reused. Product ownership and a complete combination are immutable once a SKU has published history; a different combination gets a new SKU identity.

`sku_attribute_value`: `(sku_id, attribute_id)` primary/unique key, with `product_id` and `value_id`. Composite FKs prove `(sku_id, product_id)` belongs to one SKU, `(product_id, attribute_id)` is an allowed product assignment and `(value_id, attribute_id)` is a value of that attribute. This enforces one value per axis, allowed axis membership and value membership without relying on UI validation.

Combination integrity uses the relational rows as truth. A database trigger derives `variant_key` as a JSONB object of immutable attribute ID to immutable value ID, so order and label changes cannot alter its meaning. A deferred unique constraint on `(product_id, variant_key)` covers complete combinations in every lifecycle state, including discontinued SKUs. A caller cannot set a trusted arbitrary signature. A complete product with no variant axes uses `{}` and can have only one such SKU. Incomplete draft SKUs keep a null key until complete; null is not a valid combination and cannot become active or satisfy publication.

Use deferred constraint-trigger validation after SKU, SKUAttributeValue or assignment changes to recompute keys and validate complete active tuples at transaction end. Validation reads the final relational child rows and must not depend on deferred-trigger firing order or a stale cached key. Lock the owning Product during this database validation as well as in the application mutation path. Update the key only when changed and do not recursively schedule it on key-only updates. The unique constraint must be deferrable so a legitimate same-transaction reconfiguration can be validated against the final state. Concurrency tests must prove that two transactions cannot commit the same complete tuple. The migration owner must implement and test this mechanism; a service-generated key with an ordinary unique constraint is insufficient. The aggregate tuple cannot be a generated column because generated expressions cannot query child rows.

### Media ownership and overrides

`media_asset`: UUID `id`, public derivative URL/reference, content type, positive intrinsic width/height, descriptive Vietnamese alt text, approval/public status, demo/provenance metadata and common fields. Private upload locations, quarantine/scan details and credentials are never public response fields. MG-013 seeds references; it does not implement uploading or malware processing (FR-CAT-06 remains a later integration).

`product_media`: UUID `id`, non-null `product_id` FK, nullable `sku_id`, `asset_id` FK, deterministic nonnegative display order and role. A composite FK `(sku_id, product_id)` to SKU prevents an override belonging to another product; the Product FK always applies. Product gallery rows have null SKU. Partial unique constraints protect `(product_id, display_order)` for default gallery rows and `(sku_id, display_order)` for override rows, plus duplicate asset protection in each scope.

An existing SKU override replaces the entire ordered product gallery. With no override, use the ordered product gallery. Do not union unrelated variant images. A missing/failed asset yields an accessible API/UI fallback and cannot create or invalidate a SKU choice. A category can require public media before publication; that requirement must be part of its explicit schema rather than an invented universal sales rule.

### Effective-dated pricing

`sales_channel`: stable code primary key (initially `storefront`), currency fixed to `VND` for MG-013 and active status. `sku_price`: UUID `id`; SKU FK; channel FK; exact nonnegative amount; `valid_from timestamptz`; nullable `valid_to`; created timestamp and immutable revision provenance. Enforce `valid_to > valid_from` when present.

Price intervals are half-open `[valid_from, valid_to)`. A PostgreSQL GiST exclusion constraint with `btree_gist` must prevent overlapping intervals for the same `(sku_id, channel_code)` using `tstzrange`; an unbounded end means infinity. Currency is deliberately excluded from the conflict key because BR-PRC-01 allows one applicable base price per SKU/channel. Channel currency fixes the representation. Adjacent intervals may meet. The older broader data proposal's currency-inclusive interval key is superseded only after this choice is recorded in DECISIONS by the coordinator.

Never overwrite a historical amount. The database must reject changes to an existing price's SKU, channel, amount or start instant, and reject deletion through the application role. Closing an open interval once is the allowed update; an already closed history row is immutable. A price change closes the previous interval and inserts the replacement in one transaction under the SKU/channel lock; the exclusion constraint remains the final race guard. One read observation instant selects at most one applicable row. No row means `priceStatus: unavailable`, not zero. Missing prices fail a price-bound filter and sort last in either price direction; cards and representative SKU must use the same eligible SKU set.

The exclusion constraint's extension privilege is an environment prerequisite. If a deployment platform forbids `btree_gist`, resolve an equally tested database-enforced alternative before migration approval; do not silently drop overlap protection.

### Inventory balance and ATP

`warehouse`: UUID `id`, unique code, name, active and publicly-sellable-scope flags. MG-013 seeds one explicitly demo warehouse; this does not settle production warehouse allocation/transfer policies.

`inventory_balance`: composite primary/unique key `(warehouse_id, sku_id)`; nonnegative `bigint on_hand`, `reserved`, `blocked`; common timestamps/version; `available_to_promise` generated and explicitly `STORED` by PostgreSQL from `on_hand - reserved - blocked` and mapped read-only in JPA. Database checks require the three components and ATP to remain nonnegative. Arithmetic and range handling must reject overflow as well as negative results. Do not accept a client value for ATP.

The public API derives qualitative availability on the server from eligible warehouse balances and fulfillment type at one observation instant; exact balances are omitted. Missing balance does not imply available stock. Made-to-order/transfer do not manufacture on-hand quantity or authorize overselling. SRS supports `transfer`; if the MG-013 wire enum omits it, the contract must document a safe unavailable/consultation representation before such SKUs are published. Demo seeds exercise stock and MTO only.

There is no reservation creation, release, expiry worker or inventory adjustment endpoint. Static nonzero demo reserved/blocked balances exercise the formula only. Future inventory mutations require an append-only ledger with before/delta/after/reason/actor and the balance update in the same transaction (BR-INV-04), plus later reservation policies; no claim of those capabilities is made here.

## Publication and hierarchy transaction guards

A database publication validator, invoked through deferred constraint triggers, checks the final transaction state whenever a product status/category/default SKU, SKU lifecycle/tuple, category requirements or required assignment changes. A published product must have an active category, required fields/assignments and at least one structurally valid active SKU. A configured default SKU must be one of them. A valid SKU can be out of stock or lack a current price; those are explicit public read states and must not prevent the product from remaining visible. A product's last valid active SKU cannot be discontinued while it remains published (BR-CAT-01).

The category parent FK and self-parent check do not prevent a longer cycle. Hierarchy writes must take one documented transaction-level hierarchy lock, then perform a recursive ancestry check before setting a parent. A database trigger must enforce the same rule so concurrent moves cannot produce a cycle through write skew. MG-013 has no category mutation API, but seed/migration writes must obey the guard.

Product, SKU assignments, media and publication changes commit atomically. Lock the owning Product before changing its SKU/assignment set; price changes lock SKU/channel; balance changes later lock `(warehouse, SKU)` in stable ID order. Keep remote calls out of these transactions. No application cascade should delete price/inventory identity history.

## Indexes and read semantics

- Unique/indexed identities: category code/slug; product slug; SKU code and product/complete variant key; attribute code and attribute/value code; reference taxonomy codes; association pairs; warehouse/SKU balance; media order by scope; price interval exclusion.
- Read indexes: category `(parent_id, status, display_order, id)`; product `(status, category_id, published_at, id)`; SKU `(product_id, status, id)`; SKUAttributeValue `(attribute_id, value_id, sku_id)`; price `(sku_id, channel_code, valid_from DESC)` alongside exclusion; balance `(sku_id, warehouse_id)`; media `(product_id, sku_id, display_order, id)`; reverse classification joins `(term_id, product_id)`.
- Apply material/color/dimension/price/availability predicates to one eligible SKU subquery. Deduplicate Product IDs before total count, facet counts and pagination; join fan-out must not multiply cards. Choose the representative matching SKU using the contract's price/ID tie-breaker.
- Use one short read-only repeatable-read transaction and one database observation instant for related product, count, facet, effective-price and balance reads. Separate requests require the contract's explicit snapshot/pagination policy; deterministic ID ties alone do not guarantee stable offset pages while data changes.
- Parameterize keyword input. PostgreSQL `unaccent` can support the agreed Vietnamese accent/case normalization for this foundation, including explicit `đ`/`d` handling; verify the corpus. Do not assume `unaccent` is immutable for a generated/index expression. Add a normalized search projection or trigram index only with a defined update path and measured query plan. No search-engine or cache dependency is required for the demo dataset.

## Development/demo seed proposal

Use deterministic UUIDs and clearly marked `is_demo` rows. Default/prod Flyway locations contain schema only; an explicit development profile/location may include demo seed data. The BA integration direction retains `meta.dataSource: demo | live`; both modes read PostgreSQL, and `demo` labels seeded business content rather than a fixture fallback. No production seed password or secret belongs in SQL.

Seed reference data: `web`/VND channel; one demo HCM warehouse; Mộc Gia demo brand; living/dining/bedroom rooms; Japandi/contemporary styles; demo collection; category tree `Nội thất -> Ghế -> Sofa/Ghế thư giãn`, `Nội thất -> Bàn -> Bàn trà/Bàn ăn`, plus `Giường` and `Lưu trữ -> Kệ sách`. Material, color and size definitions use stable shared IDs/codes. Parent and leaf categories have explicit required-attribute assignments.

Minimum furniture records and test roles:

- **Ghế sofa Nắng** (published): Be linen SKU at 18,900,000 VND, stock balance `(5,1,1)` so ATP 3; Xám SKU at 19,900,000 with ATP 0 and media override. Tests availability/variant media and same-SKU price/color isolation.
- **Bàn trà Mây** (published): natural oak SKU at 6,500,000, MTO lead time 21..30 demo days; brown oak SKU at 7,200,000, stock ATP 2. Brown plus max 7,000,000 must return none even though a different color is cheaper.
- **Ghế thư giãn Mộc** (published): natural ash SKU at 8,200,000 and in stock; brown SKU without an effective price and ATP 0. Tests unavailable price and null-last price sorts.
- **Giường Yên** (published): 1600/1800 size SKUs at 16,500,000/18,500,000 with valid distinct tuples and assembled/package units.
- **Bàn ăn Nếp** (published): oak/natural SKU at 12,800,000; one closed historical price version at 12,200,000. Tests preserved history and the current interval boundary.
- **Kệ sách Trầm** (published): walnut/brown SKU at 9,600,000 and ATP 0.
- **Sofa An** (published): boucle/cream SKU at 22,400,000 and in stock, providing another result page and attribute variation.
- **Đôn Mơ** (draft): one complete draft SKU and demo media/price, never returned by public list/detail.

Include one discontinued SKU retained under an unpublished product for code/tuple reuse rejection tests. Never deliberately insert invalid duplicate tuples, overlapping prices or negative ATP in seed migration; rejection belongs in isolated tests. Public media references use illustrative images and meaningful alt text with provenance; they are not rights-cleared commercial product photography. Price/stock/lead-time labels must retain the demo disclosure.

## Review gate and verification acceptance

PostgreSQL mechanism references checked for this proposal: [constraints](https://www.postgresql.org/docs/current/ddl-constraints.html), [deferred constraint triggers](https://www.postgresql.org/docs/current/sql-createtrigger.html), [generated-column restrictions](https://www.postgresql.org/docs/current/ddl-generated-columns.html), [JSONB equality indexing](https://www.postgresql.org/docs/current/datatype-json.html#JSON-INDEXING) and [btree_gist](https://www.postgresql.org/docs/current/btree-gist.html). These support the proposed mechanisms; the selected PostgreSQL image and the actual migration still require execution tests.

Before migration implementation, the coordinator must record the chosen schema/API conventions and one migration owner after Backend/BA review. Required review items: integer unit convention; whole-dong VND base price; global attribute identities; deferred combination/publish guards; `btree_gist`/`unaccent` availability; category hierarchy guard; API transfer handling; availability scope/freshness; implemented snapshot policy. These are concrete MG-013 choices, not SRS approval.

Required PostgreSQL/Testcontainers checks after implementation:

1. Empty database migration succeeds; Hibernate validation agrees; repeat migration is clean and demo data is excluded from the default/prod profile.
2. Duplicate SKU code (including case variation and discontinued-code reuse), duplicate complete tuples in different row orders and concurrent duplicate tuple commits fail without partial rows.
3. Invalid attribute/value membership, duplicate axis values, wrong-product media/default SKU and active incomplete tuple fail. Publishing without a valid active SKU fails; draft assembly can commit; a published product cannot lose its last valid SKU.
4. Self and multi-level category cycles fail; concurrent parent swaps cannot both commit a cycle.
5. Overlapping prices for one SKU/channel fail, including concurrent inserts and currency-key bypass attempts. Adjacent intervals pass; historical/current/future reads select only the expected row; no price returns unavailable.
6. Negative components/ATP and arithmetic overflow are rejected; generated ATP is correct and cannot be written by the client. Public API does not expose raw balance fields. No reservation behavior is asserted.
7. Published-only visibility, same-SKU AND/OR filtering, product-deduplicated counts, price null-last and stable tie-breaks pass against known demo IDs. Media uses the correct override/fallback and does not cross product ownership.

**TASK:** MG-013 Phase 2 schema review. **SRS REFS:** as listed above. **FILES CHANGED:** this document only. **TESTS RUN:** read the DOCX source directly; cross-checked the existing data/API proposals and required invariant/field definitions; document/requirement-reference checks only. No PostgreSQL, migration, JPA, concurrency or API runtime test was executed by this design task. **DEPENDENCIES:** BA contract revision, coordinator/Backend design review, one migration owner, PostgreSQL extension privileges and local Docker/database availability. **RISKS:** demo content is not business-approved data; unit/currency/availability/snapshot conventions require recorded agreement; extension and trigger behavior must be verified in real PostgreSQL. **STATUS:** PROPOSED; ready for coordinator and Backend review; no migrations or executable DDL created.
