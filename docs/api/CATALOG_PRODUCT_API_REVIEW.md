# Catalog and Product API backend review

Task: MG-012-BE. Owner: Backend agent. Date: 2026-11-13.
Status: CONDITIONAL MOCK HANDOFF; live API implementation remains gated by contract and architecture approval.

Reviewed: `CATALOG_PRODUCT_API_CONTRACT.md` v0.1.0, `API_OUTLINE.md`, `../discovery/STOREFRONT_ACCEPTANCE_CRITERIA.md`, and the source `../SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx`. SRS v1.0 remains pending approval. This review neither selects a backend framework nor records contract sign-off.

## Findings that need a recorded resolution for the mock handoff

1. **Error field names differ from the SRS.** SRS section 9.2 and API_OUTLINE specify `field_errors` and `correlation_id`; the draft uses `fieldErrors` and `correlationId`. Use the SRS names on the JSON wire. Internal TypeScript names can differ only through an explicit adapter. Keep `code`, safe `message`, and the same response envelope across both endpoints. This affects future API consumers and error-state fixtures.
2. **Page errors have two meanings.** The common 400 rule covers malformed/range input, while the list grammar says an invalid/out-of-range page returns an empty page. Proposed resolution: missing `page` defaults to 1; a noninteger, zero, negative or duplicated `page` is 400; a valid positive integer beyond `totalPages` returns 200 with zero items, unchanged totals and recovery to page one. With no results, `totalPages` is 0 and page 1 is a valid empty response. Filter/sort changes reset to page 1.
3. **Price sort and representative-SKU tie rules are underspecified.** The draft says prices come from matching SKUs but does not identify the product sort key. Proposed resolution: both ascending and descending price compare the minimum current price among matching active SKUs, matching the card's displayed starting price; use immutable product ID ascending for ties. All-unpriced products sort last in either direction. Choose the lowest-priced matching SKU as `representativeSkuId`, tie by SKU ID; if all matching SKUs are unpriced, choose by SKU ID and show unavailable price. Price-range filters exclude a SKU without a current price. `priceRange` spans only current prices among matching SKUs, or is null when none exists. This proposal must be agreed before fixtures/tests encode it.
4. **Normalized range state is missing from the response type.** `appliedQuery.filters: Record<string, string[]>` does not clearly represent price, dimension and rating ranges, and the text promises range bounds while only categorical `Facet` is typed. Smallest resolution: explicitly type every normalized input in `appliedQuery`, retain exact money strings, and use labeled numeric input controls without inventing response range bounds. If returned bounds are required, add an explicit range-facet shape with units and null/empty semantics. Keep categorical counts product-deduplicated and conjunctive as drafted.
5. **Detail query validation needs a complete grammar.** Specify the `sku` ID length/character grammar, reject empty/duplicated `sku` and unknown query keys, and define malformed-slug error mapping. Suggested fixture grammar is 1..128 ASCII letters/digits/underscore/hyphen, starting with a letter or digit. A syntactically valid but unavailable SKU remains a successful public product response with `selectedSkuId: null` and `SKU_UNAVAILABLE`; it must never silently substitute a different SKU. This preserves FR-PDP-02/-10 and BR-CAT-04.

These are contract clarifications, not reasons to invent a live backend. Once the coordinator records the chosen behavior, Frontend can build the labelled typed-fixture slice against it. The proposed resolutions are not binding until integrated into the shared contract/decision record.

## Rules confirmed aligned with the SRS

- Product is the merchandising group and SKU is the saleable unit. Existing active option tuples drive selection; the UI does not generate a Cartesian product. Unique SKU code and unique product/option tuple remain database constraints (FR-CAT-03, BR-CAT-01..04, DR-01).
- Material, color, dimensions, price and availability must match the same SKU. OR within list values and AND between groups/ranges is a precise interpretation for FR-SRH-04; conjunctive distinct-product counts satisfy the agreed same-result-set rule in FR-SRH-05. Search and count inputs must include only public data.
- Published-state recheck after search hydration prevents stale index results from exposing drafts/archived products (FR-CAT-01, UC-02). Do not expose exact balances, supplier cost/notes, private upload URLs or unpublished reviews.
- Exact amount strings and currency preserve the proposed money convention; effective server pricing remains authoritative (BR-PRC-01, SRS section 9.2). Fixture prices cannot authorize cart/order amounts.
- Qualitative, time-stamped availability is a read snapshot. Browsing does not reserve stock; mutation APIs must revalidate quantity, effective price and ATP. MTO display must not create an unapproved backorder promise (FR-PDP-03/-06/-07; BR-INV-01/-02).
- Product/SKU gallery override and ordered product fallback preserve FR-CAT-05. Media needs intrinsic sizes, meaningful alt text and safe public derivatives; image loading must not determine SKU validity.
- No silent live-to-mock fallback. API failures remain failures with retry/recovery; absent products and private products receive the same public 404. A live outage must not become a successful empty result (UC-02 A2).

## Server validation plan for the later API implementation

- Parse decoded input once using a strict allowlist; enforce bounded query/ID/token lengths, repeated-value counts, page sizes and numeric magnitudes before expensive search/database work. Reject unsupported keys/enums, duplicate singleton parameters and malformed values instead of coercing them.
- Parse whole-dong money with an exact integer/decimal representation, excluding signs, exponent notation, separators and fractional values for this fixture convention. Parse dimension/page/rating values as strict integers, validate ordered ranges and use parameterized database/search queries (NFR-SEC-07). Production amount maxima/scale require Finance approval.
- Normalize Vietnamese consistently for queries and indexed fields, including case, accents and `d`/`đ`, and verify against the agreed keyword corpus. Do not interpolate user text into SQL, search syntax or a regular expression.
- Validate product/SKU fixture and persistence data: required options, unique codes/tuples, option membership, positive dimensions/weight, ordered lead-time bounds, positive public quantity policy, currency/price presence, media order and public visibility. Invalid data is not repaired by returning a fabricated variant.
- Price hydration, availability hydration and search pagination must use a documented snapshot/version policy. Rechecking visibility can remove stale hits; totals, facet counts and pagination must be computed consistently after that removal. A stable ID tie-breaker alone cannot prevent omissions/duplicates when underlying live ordering changes.
- Expose a safe error envelope and correlation ID; never include SQL, stack traces, secrets or raw private fields. Public GET endpoints are read-only and require abuse controls. Apply HTTPS, approved CORS and any cache policy at deployment (NFR-SEC-02/-07/-08/-13).

## Live integration blockers and deferred SRS coverage

- Backend/database framework, physical schema and migrations remain unapproved. There is no backend scaffold or deployed endpoint in this review. Executable OpenAPI/schema, validation code and provider/consumer contract tests are still required before real integration.
- Live snapshot/cursor strategy, TTLs, cache headers/invalidation and public index refresh commitments need operational decisions. A cache must not outlive price/availability validity or public-visibility guarantees. Operational limits must be configured and tested; this review invents no rate/TTL values.
- Real taxonomy, rights-cleared imagery, effective pricing/tax/rounding, max-order policy, stock allocation/MTO supply, shipping/service zones and quote rules remain business dependencies.
- FR-PDP-04 delivery quotes are explicitly deferred by this slice. FR-PDP-06 server quantity/ATP rejection is not verified by a local selector. FR-PDP-08 eligible approved reviews, FR-PDP-09 structured-data validation, FR-CAT-08 versioned product/SKU documents, and FR-SRH-02/-03 autocomplete/synonym/typo features must retain their own incomplete status where not implemented.
- Canonical slug redirect behavior needs an executable policy and tests before FR-CAT-11 is claimed complete. Review/API error casing and version policy must be shared across later endpoints instead of changing per resource.

## Verification and required task report

TASK: MG-012-BE contract/server-authority review.

SRS REFS: section 9.2/9.3; FR-CAT-01..06/-08/-10/-11; FR-SRH-01..07; FR-PDP-01..10; UC-02/03; BR-CAT-01..04; BR-PRC-01; BR-INV-01/-02; DR-01/02; NFR-SEC-02/-07/-08/-13.

FILES CHANGED: `docs/api/CATALOG_PRODUCT_API_REVIEW.md` only.

TESTS: direct source DOCX textual cross-check and comparison with current contract/API outline/acceptance criteria. No endpoint, database, build, browser, rate-limit, security scan or concurrency test was executed by Backend in this review. Required future cases include invalid query grammar, same-SKU conjunction, zero/missing price, deterministic price ties, invalid/unavailable SKU, public-visibility refresh, snapshot expiry, safe API errors and private-field omission.

DEPENDENCIES: coordinator resolution of the five mock-handoff findings; Frontend/BA/Database/QA agreement; architecture and business policies before live APIs.

RISKS: client fixtures cannot establish server validation, authoritative pricing/ATP, consistency under concurrent updates or production readiness.

STATUS: REVIEW DELIVERED; conditional mock handoff only. Backend code and migrations not started.
