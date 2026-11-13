# Catalog and Product schema review — MG-012

Owner: Database agent. Date: 2026-11-13. Status: PROPOSED logical design and API peer review. SRS v1.0, backend/database stack, physical schema and migrations remain unapproved. No database or migration has been created.

Source: `../SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx` (actual repository filename), sections 4.1, 6.2–6.4 and 8; BR-CAT-01..04, BR-PRC-01..02, BR-INV-01..04, FR-CAT-01..06/08/10/11, FR-SRH-01/04..07, FR-PDP-01..07/10, DR-01/02. Reviewed with `DATA_MODEL_PROPOSAL.md` and API contract draft v0.1.0.

## Review result and contract clarifications

The proposed read contract is compatible with a Catalog/PDP mock slice after these points are resolved by the contract owner and consumers:

- Material and color filters use stable taxonomy IDs, but `ProductSku.material` and `ProductSku.color` are display strings. Expose corresponding IDs or structured `id`/`label` values. The fixture and future database query must apply material, color, dimensions, price and availability to the same SKU. Labels must never become identity keys.
- Define unavailable-price behavior explicitly: a SKU with no effective price cannot satisfy a price bound; price sorts place products without a matching price last, then use product ID. A card's image, price range and `representativeSkuId` must come from the matching SKU set.
- BR-PRC-01 allows one effective base price per SKU and channel. The older data proposal's SKU/channel/currency interval key could allow simultaneous prices in two currencies. For this VND slice, bind currency to the channel and protect overlap by SKU + channel. Any future multi-currency exception needs an explicit Finance/business rule.
- FR-CAT-02 requires collection and brand associations in addition to category, room and style. Preserve them in the logical schema even if this bounded read UI does not display them. The current detail response is not a full admin/catalog data contract.
- Define response freshness coherently before live integration: each availability timestamp refers to the same authorized stock scope and observation; response-level `availabilityExpiresAt` should not outlive any included availability claim. A cached projection cannot authorize stock allocation.

These clarifications do not require choosing an ORM or database for typed mock UI work. They are not approval of a live backend.

## Proposed logical entities and constraints

### Category, taxonomy and Product

- `Category`: immutable ID, unique public slug, parent ID, lifecycle, required attribute/schema version and audit timestamps/version. A hierarchy change must reject cycles in one controlled transaction; a foreign key alone cannot detect a cycle.
- `Brand`, `Collection`, `Room`, `Style`, `Material` and `Color`: stable IDs separate from editable localized labels. Product links to one primary category and brand; collection/room/style associations use unique `(product_id, taxonomy_id)` junction rows. Primary-category and brand cardinality remain proposals to confirm with Catalog ownership.
- `Product`: immutable ID, unique canonical slug, name/description/SEO fields, lifecycle, primary category/schema version, brand, configured merchandising order and publication timestamps. Mutable records use `updated_at` and optimistic `version`; timestamps are UTC (DR-02).
- Publication is a transaction-level validation: required category fields, valid public media and at least one valid active SKU must exist (BR-CAT-01). Product draft/archive visibility is enforced at read time as well as in search projections. Do not hard-delete referenced product/SKU history.
- Slug aliases reference a target product; reserve aliases against current canonical slugs and reject redirect cycles. Slug rename and redirect creation commit together (FR-CAT-11).

### SKU and option tuples

- `Sku`: immutable ID, product FK, globally unique code, lifecycle, canonical option key, fulfillment type, assembled/package dimensions in integer millimetres, integer grams, lead-time bounds and public quantity-policy reference. Nonempty valid identifiers; positive dimensions/weight; nonnegative ordered lead-time bounds. Requiredness follows the category schema and fulfillment policy.
- SKU-code uniqueness covers discontinued/archive rows; do not use a partial unique index that frees old codes (BR-CAT-02). An archived SKU remains available to order-history references but cannot be added to a new cart (BR-CAT-04).
- `OptionDefinition` and `OptionValue` have immutable IDs and category/product applicability. `SkuOptionValue` is unique by `(sku_id, option_id)`, with a composite FK proving that the value belongs to that option. The selected tuple must include all category-required options and no unsupported values.
- Canonicalize tuples from sorted stable option/value IDs, with an unambiguous serialization. Enforce unique `(product_id, canonical_option_key)` across every SKU lifecycle state (BR-CAT-03). Changing labels or option order cannot create a new semantic tuple. Hashes alone cannot establish uniqueness; retain and compare the canonical tuple if a digest is used.
- The physical design must make child option rows and the canonical key agree under concurrent writes, using a supported database mechanism and a single atomic mutation path. A client-supplied arbitrary key plus an ordinary unique constraint is insufficient. Concurrent duplicate-SKU/tuple creation must fail without partial option records.
- A configured default SKU must belong to its product and be valid/public. A stale public `sku` link resolves to an explicit unavailable-selection state; it must not silently choose a different saleable SKU.

### Media and product documents

- `MediaAsset`: public derivative metadata, positive intrinsic dimensions, alt text, moderation/publication status and restricted upload provenance. Public reads expose derivatives only; the storage/upload URL stays private (FR-CAT-05/06).
- Product/SKU media mapping rows enforce ownership and deterministic ordering. A SKU override is a complete ordered gallery; absence uses the product gallery. Do not accidentally combine media from unrelated SKUs.
- Warranty/care/measurement/return documents retain immutable versions with product/SKU mapping. Current browsing may use the current approved document; future orders snapshot the applicable version and required acknowledgement (BR-PRC-02, FR-CAT-08, FR-PDP-05/07).

### Price

- `BasePriceVersion`: ID, SKU FK, channel, exact decimal amount, currency, effective-from and optional effective-to. Use exact decimal or an approved integer minor-unit representation; never floating point. Whole-dong fixture strings do not approve production scale, tax or rounding.
- Enforce nonnegative amount and half-open intervals `[from, to)` with `from < to` when an end exists. Adjacent intervals may meet; overlapping effective intervals for a SKU/channel may not coexist (BR-PRC-01). Implement cross-row exclusion/serialization using the selected database, including concurrent writes.
- Effective-price reads use a single defined observation instant. No effective row yields `priceStatus: unavailable`; do not invent zero price. Later cart/order mutations reprice on the server and save immutable financial/product snapshots.

### Inventory and availability

- `InventoryBalance`: unique `(warehouse_id, sku_id)`, nonnegative integer `on_hand`, `reserved`, `blocked`, plus version. Enforce `on_hand - reserved - blocked >= 0` in the database (BR-INV-01).
- Inventory balance mutation and append-only ledger entry commit atomically. Ledger stores before/delta/after, source operation ID, reason, actor/approver, UTC time and correlation data; unique source-transition identity prevents duplicate effects (BR-INV-04). Updates validate resulting components and ATP, using row locking or conditional atomic updates with retries appropriate to the approved platform.
- Public availability is qualitative and scoped; omit exact balance columns. It is not a reservation. Warehouse inclusion/allocation and TTL need explicit policy before live publication. MTO requires a future-supply/capacity policy and must never be represented by fabricated on-hand stock.
- Reservations are outside this read slice. Later mutation work must revalidate effective price and ATP, create expiring holds atomically, and serialize expiry/payment races (BR-INV-02/03).

## Proposed indexes and read semantics

- Unique indexes: SKU code; product canonical slug/alias namespace; product canonical option key; warehouse/SKU balance; association primary keys. Enforce active price interval conflicts through the platform's supported mechanism.
- Candidate read indexes: product lifecycle/publication time/ID; SKU product/lifecycle/ID; taxonomy junction taxonomy/product; option-value/SKU; effective price SKU/channel/start; inventory SKU/warehouse; ordered media owner/order. Add actual indexes from query plans and representative data after physical design approval.
- Query eligible product IDs using SKU-scoped predicates and deduplicate before counting/pagination. Join fan-out must not multiply product cards or facets. All filters contribute to the documented conjunctive result set. Sort matching SKU prices and append immutable product ID; pagination needs the agreed stable snapshot strategy under live writes.
- Vietnamese search requires a versioned normalization/corpus test, including accented/unaccented input and `đ`/`d`. Search projection visibility must be rechecked against published data. Search-engine, cache and database-specific indexing choices remain proposals pending benchmarks.

## Verification and migration gate

Planned database tests: concurrent duplicate SKU codes including archived-code reuse; reordered duplicate option tuples; invalid option membership; publish without a valid SKU/required fields; exact-unit bounds; overlapping/adjacent price intervals under concurrency; missing-price filter/sort behavior; balance/ledger rollback and negative ATP rejection; hidden-product reads; same-SKU color/price conjunction; deduplicated facets; stable pagination and unpublished-item removal. Trace these to TS-CAT-01, TS-PDP-01, FR-SRH-04..07, BR-CAT-01..04, BR-PRC-01, BR-INV-01/04 and DR-01/02.

Before migrations: approve backend/database stack and logical/physical design; resolve contract clarifications and price/warehouse/MTO/TTL policies; choose one migration owner; preflight duplicate codes/tuples/intervals; review expand/backfill/constraint ordering and rollback/restore checks. No migration file or executable DDL is prepared by this review.

TASK: MG-012 Database schema/contract review. FILES CHANGED: this file only. TESTS RUN: direct source DOCX requirement extraction and logical contract/invariant review; no database, concurrency, migration or API runtime test executed. DEPENDENCIES: contract owner/Frontend/Backend review, approved stack and physical model, business policy owners. RISKS: mock fixtures cannot establish authoritative price, inventory, freshness or live pagination correctness. STATUS: PROPOSED; mock consumer review may proceed after the identity/null-price clarifications, while live schema/migration approval remains open.
