# Catalog and Product API contract - MG-013 review baseline v0.3.0

Owner: BA/Architect. Task: MG-013 Backend Architecture and Catalog API Foundation. Date: 2026-11-13.
Status: REVIEW BASELINE for Backend/Frontend/Database/QA and coordinator approval before integration. The user approved the MG-013 Java 21 / Spring Boot 3 / PostgreSQL direction and real API work. SRS v1.0 remains pending approval. Runtime implementation, migration and test results are recorded separately and are not implied by this contract.

Source: `../SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx` (actual repository filename; SRS v1.0 remains pending approval), sections 3.5–3.6, 4.1, 6.2–6.4, 7 UC-02/03, 8–10; FR-CAT-01..06/08/10/11, FR-SRH-01..07, FR-PDP-01..10, BR-CAT-01..04, BR-PRC-01, BR-INV-01, DR-01/02. This refines `API_OUTLINE.md` for two public read endpoints only. Acceptance mapping: `../discovery/STOREFRONT_ACCEPTANCE_CRITERIA.md`.

## Visible changes from MG-012 v0.2

- Canonical HTTP base path changes from proposed `/v1/products` to the user-requested `/api/v1/products`. Web routes remain `/catalog` and `/products/{slug}`.
- Runtime data comes from PostgreSQL through the API. `meta.dataSource` becomes `demo | live`: `demo` means database seed business content, not a frontend fixture transport. Frontend fixtures are permitted only in automated tests; API failure never falls back silently to them. Homepage Collection cards, prices and collection search are included in this source change while editorial Homepage content/design remains static.
- Cards now explicitly return subtitle and representative material/color fields so Next.js does not reconstruct price, availability or catalog facts from fixture data. Existing room/style/dimension/rating/availability facets and all six sort modes remain in scope.
- Missing current price remains a successful Product/SKU state (`price=null`, `priceStatus=unavailable`). A syntactically valid unavailable SKU link remains successful Product data with `selectedSkuId=null` and `selectionNotice=SKU_UNAVAILABLE`, preserving FR-PDP-01/-10. Malformed/empty/duplicate SKU input is a structured 400. This interprets the MG-013 request to handle these cases consistently without converting expected browse states into fabricated prices or silent substitutions.
- The backend validates inputs and computes effective prices, card ranges, representative SKU and qualitative availability. The frontend formats and renders server values only.
- Category filtering now explicitly includes the selected Category and descendants. This resolves the old proposal's undefined hierarchy semantics.
- The v0.2 mutation-stable `snapshot` query/token is explicitly deferred by coordinator disposition. v0.3 uses deterministic ordering and offset page numbers; it has no snapshot parameter/token and does not promise stable membership across concurrent database changes. This limitation must be reported and revisited before mutation-heavy/large-catalog rollout.
- `fulfillmentType` preserves the SRS `transfer` value. Until transfer availability policy exists its public availability is `unavailable`; MG-013 demo seeds do not use transfer. No supply promise is inferred.
- Policy/content fields without an approved database source are nullable and rendered explicitly unavailable: quantity/return policy, warranty/care, package dimensions/weight and lead time must never be synthesized by Frontend. Demo seed values must remain visibly demo business content.

Coordinator must record decisions/disagreements in `../coordination/DECISIONS.md`; this changelog is not a claim of human SRS/schema sign-off.

## Boundaries and data ownership

- Product groups the merchandising description; SKU is the saleable unit. One option tuple maps to at most one SKU. Public reads return published products and active public SKUs only; archive/draft/internal fields never leak.
- Catalog owns product/option/media definitions. Pricing owns effective prices. Inventory owns qualitative availability. An indexed hit must be rechecked for public visibility before returning it.
- Money is an exact decimal string and ISO currency. The bounded `storefront` channel uses whole-dong VND strings such as `"28600000"`, exact database numeric storage and Java `BigDecimal`; no binary floating point. Demo values are database seed data. This does not decide tax/promotion/rounding policy or authorize a future order amount from a browser value.
- UTC timestamps use ISO 8601. IDs are stable opaque strings. The mock can use readable IDs; production identifiers must not embed private business data. Slugs are unique, stable public routing identifiers with canonical URLs.
- Public responses omit on_hand/reserved/blocked, costs, private uploads, draft content, supplier notes and unpublished reviews. `ATP = on_hand - reserved - blocked >= 0` remains an internal invariant (BR-INV-01).
- Availability is a time-stamped database read, not a reservation or promise. Future cart/order mutations must revalidate SKU, price, quantity and ATP. Browsing and selecting variants do not reserve stock.
- This phase has no cart, checkout, quote, order, authentication, admin or payment API implementation. Purchase controls remain visibly unavailable until a later approved milestone.

## Common response/error conventions

Success: HTTP 200 JSON `{ "data": ..., "meta": ... }`. `meta` includes `contractVersion: "0.3.0"`, `dataSource: "demo" | "live"`, `asOf` and `availabilityExpiresAt: string | null`. Both source values mean API/database-backed data; `demo` is an explicit environment/business-content flag. One response uses one database observation/price instant. MG-013 sends `Cache-Control: no-store`; Next.js also uses no-store reads. `availabilityExpiresAt=null` means an observation with no promised cache lifetime, not an indefinitely valid stock claim. Production cache TTL requires a later recorded operational decision.

Public errors use the SRS/API outline wire keys: `{ "error": { "code": "INVALID_QUERY", "message": "...safe customer message...", "field_errors": [{ "field": "page", "code": "OUT_OF_RANGE" }], "correlation_id": "..." } }`. Never include stack traces or internal queries. `field_errors` is optional; correlation IDs must contain no PII. Frontend TypeScript may use camelCase internally only through explicit decoding.

- 400 `INVALID_QUERY`: malformed query type/range, unsupported sort, unknown filter key, duplicate singleton query parameter (including `sku`), too many filter values or unsupported taxonomy value. Invalid `page` syntax or values below 1 are 400. A syntactically valid page beyond `totalPages` returns 200 with an empty `items` list and the actual pagination totals, allowing navigation back without silently clamping the requested page.
- 404 `PRODUCT_NOT_FOUND`: absent, draft, archived or unpublished product; identical public treatment.
- 429 `RATE_LIMITED`: public rate limit, with `Retry-After`.
- 503 `CATALOG_UNAVAILABLE`: safe retry state; preserve current user inputs. No invented successful empty result and no stale unpublished content.
- 500 `INTERNAL_ERROR`: safe generic message and correlation ID; unexpected details remain server-side. Rate-limit deployment thresholds remain unapproved, so the error shape is reserved without claiming a limiter was implemented.

All query input is validated at the API boundary. UI validation improves usability; it does not replace server validation. Rate-limit values and availability/index TTL values require operational approval before live deployment; no numeric SLA is invented here.

## GET /api/v1/products

Public, read-only. Returns one card per product plus facets and pagination. Proposed web route `/catalog`; its query parameters mirror this endpoint, with normal URL encoding. A normal anchor to a product opens `/products/{slug}` and can include `sku={id}`.

Query grammar:

Only the documented query keys are allowed. Unknown keys, duplicate singleton parameters, invalid numeric syntax and unsupported list values return `400 INVALID_QUERY` with SRS wire-format error fields; the mock route shows an explicit recovery state for equivalent invalid URLs.

- `q`: optional trimmed Unicode string, at most 120 code points. Normalize Unicode consistently; case-insensitive Vietnamese search treats `đ`/`d` and accented/unaccented text appropriately. Search name, public description, SKU code, category and public option labels. Matching is deterministic normalized substring/token matching in this foundation; autocomplete/synonyms/controlled typo tolerance are separately scoped FR-SRH-02/03 and not implied by this implementation.
- Repeated list parameters `category`, `room`, `style`, `material`, `color`: taxonomy IDs, max 20 values per key, deduplicated. Empty values are invalid; omitted key means no filter. Values are opaque IDs, not translated display labels.
- `minPrice`, `maxPrice`: optional nonnegative whole-dong decimal strings for the bounded VND channel; min <= max, at most 19 decimal digits, no signs/exponents/separators/fractions. Database/API comparison uses an exact representation. Production tax/rounding/multi-currency policy remains open.
- `minWidthMm`, `maxWidthMm`, `minDepthMm`, `maxDepthMm`, `minHeightMm`, `maxHeightMm`: optional positive integers; min <= max for each dimension. These are assembled/use dimensions, not package dimensions. Missing product dimensions cannot satisfy a dimension constraint.
- `minRating`: optional integer 1..5; absent means no rating filter. Unrated is represented by null, never a fabricated rating.
- Repeated `availability`: `in_stock`, `low_stock`, `made_to_order`, `out_of_stock`, `unavailable`; max 5 distinct values. Discontinued SKUs are not returned as saleable variants. `low_stock` is qualitative only; `made_to_order` is informational, not authorization to oversell or create future-supply promises. `transfer` fulfillment is `unavailable` until its policy is approved; do not seed it as currently available.
- `sort`: `relevance` (default), `bestselling`, `newest`, `price_asc`, `price_desc`, `rating`. `relevance` with no query uses configured merchandising order. Price sorts use each product's lowest non-null current price among its SKUs matching the active filters; products without a current price sort last in both directions. Unrated sorts last for rating. Every sort appends immutable product ID ascending as tie-breaker. Genuine fixture sales ranks may be synthetic and must be labelled as sample data.
- `page`: positive integer, default 1. `pageSize`: integer 1..48, default 24. Invalid syntax or values below 1 return 400; a valid page beyond the last page returns an explicit empty page with total and navigation back to page one. Changing filters/sort resets page to one. No silent parameter coercion.
- No `snapshot` key is accepted in v0.3. Deterministic sort and a consistent transaction protect one response; concurrent catalog/price/inventory changes can still move products between offset pages. v0.2's stronger snapshot proposal is explicitly deferred rather than claimed implemented.

`category` matches the selected node or descendants, rejecting hierarchy cycles at the data boundary. OR still applies between selected category subtrees. Material/color are the named attribute filters in this version; returned generic ProductAttribute/value tuples preserve other valid variant relationships without inventing arbitrary new query syntax. Numeric and list values submitted empty are invalid at the API boundary. The Next.js form adapter may omit empty optional controls before building the API URL; this is input encoding, not authority to change server values.

Filter matrix (proposed implementation semantics for review): OR within values of one list; AND between different keys and all ranges. Material/color/dimensions/price/availability constraints must be met by the SAME active SKU, avoiding a red SKU's color matching a different cheap blue SKU's price. Material and color filter keys use stable taxonomy IDs; each SKU exposes those IDs with customer-facing labels. Null-priced SKUs never satisfy a price range. Product-level category/room/style and approved rating constraints apply to the containing product. No filter may reintroduce a hidden/unpublished SKU.

Facet counts are product counts, deduplicated by product ID, computed from the same fully filtered result set before pagination (including every active filter). Zero-count unselected values are omitted; selected values remain removable via selected-filter chips even if their count is zero. This slice deliberately uses conjunctive counts; it must not silently mix disjunctive counts. Price bounds and dimension choices describe the current filtered set, not unrelated catalog items. FR-SRH-05 and UC-02 require QA examples for this exact matrix.

Price sorting and card `priceRange` use non-null current prices from matching active SKUs within the current filter result; if no matching SKU has a current price, `priceRange` is null and `priceStatus` is `unavailable`. A card's representative SKU is the lowest-priced matching SKU with SKU ID ascending as tie-breaker; if all prices are unavailable, choose the lowest SKU ID. Its PDP opens that exact SKU. The UI shows a starting-price label when min != max and never crosses out an unsupported fabricated reference price. No order action is enabled for unavailable price.

Response shape (TypeScript notation documents JSON; shared executable types are Frontend/Backend ownership):

```ts
type Money = { amount: string; currency: "VND" };
type Media = { id: string; url: string; alt: string; width: number; height: number; order: number };
type Availability = {
  status: "in_stock" | "low_stock" | "made_to_order" | "out_of_stock" | "unavailable";
  label: string;
  asOf: string;
  expiresAt: string | null;
  leadTimeDays: { min: number; max: number } | null;
};
type ProductCard = {
  id: string; slug: string; name: string; categoryId: string; categoryLabel: string;
  roomIds: string[]; styleIds: string[];
  subtitle: string;
  materialId: string; materialLabel: string;
  colorId: string; colorLabel: string;
  image: Media; representativeSkuId: string;
  priceRange: { min: Money; max: Money } | null;
  priceStatus: "current" | "unavailable";
  availability: Availability;
  rating: { average: number; count: number } | null;
};
type Facet = {
  id: string; label: string;
  values?: { id: string; label: string; count: number }[];
  range?:
    | { min: string | null; max: string | null; unit: "VND" }
    | { min: number | null; max: number | null; unit: "mm" | "rating" };
};
type ProductListData = {
  items: ProductCard[]; facets: Facet[];
  pagination: { page: number; pageSize: number; totalItems: number; totalPages: number };
  appliedQuery: {
    q: string; sort: string;
    values: Record<string, string[]>;
    ranges: Record<string, { min?: string; max?: string }>;
  };
};
```

Example: `/api/v1/products?q=ghe&material=oak&color=natural&minPrice=1000000&maxPrice=9000000&sort=price_asc&page=1&pageSize=12`. Database/API acceptance must show that an oak/natural SKU simultaneously satisfies price range, while a differently colored cheaper SKU does not accidentally match.

## GET /api/v1/products/{slug}

Public, read-only. Slug must be a valid URL segment of 1..160 ASCII lowercase letters/digits/hyphens. Parameter validation rejects malformed paths before lookup. Canonical slug redirects belong to web/API routing and must not create redirect loops (FR-CAT-11).

Only `sku` is accepted on this detail route. It must be one non-empty ID of 1..128 ASCII letters, digits, underscores or hyphens, beginning with a letter or digit; a duplicate, empty, malformed value or unknown query key returns `400 INVALID_QUERY`. A malformed slug returns 400 before lookup; a syntactically valid but absent, archived or unpublished slug returns the public 404. Product data always includes existing active option tuples; frontend resolution never generates a Cartesian product. Unknown or discontinued requested SKU returns the public product with `selectedSkuId: null`, `selectionNotice: "SKU_UNAVAILABLE"`; the UI explains the unavailable link and requires a fresh explicit selection. It must not silently add another SKU. A valid query restores that exact SKU. With no query, a configured valid `defaultSkuId` may be selected visibly; if none exists, selection starts incomplete.

```ts
type OptionDefinition = { id: string; label: string; values: { id: string; label: string; swatch?: string }[] };
type ProductSku = {
  id: string; code: string;
  optionValueIds: Record<string, string>; // stable option ID -> stable value ID
  price: Money | null; priceStatus: "current" | "unavailable";
  media: Media[]; // resolved SKU override, otherwise ordered product media
  dimensionsMm: { width: number; depth: number; height: number };
  packageDimensionsMm: { width: number; depth: number; height: number };
  weightGrams: number;
  materialId: string; materialLabel: string;
  colorId: string; colorLabel: string;
  fulfillmentType: "stock" | "transfer" | "made_to_order";
  availability: Availability;
  quantityPolicy: { minimum: 1; maxPerOrder: number } | null;
  returnPolicy: { id: string; version: string; summary: string } | null;
  madeToOrderAcknowledgementRequired: boolean;
};
type ProductDetailData = {
  id: string; slug: string; name: string; description: string;
  category: { id: string; label: string; slug: string };
  roomIds: string[]; styleIds: string[];
  seo: { title: string; description: string; canonicalPath: string };
  media: Media[]; options: OptionDefinition[]; skus: ProductSku[];
  defaultSkuId: string | null; selectedSkuId: string | null;
  selectionNotice: "SKU_UNAVAILABLE" | null;
  warranty: string | null; careInstructions: string[] | null;
  measurementGuide: { title: string; steps: string[] } | null;
  rating: { average: number; count: number; distribution: Record<string, number> } | null;
  relatedProductSlugs: string[];
};
```

`media` URLs refer to public safe derivatives and carry positive intrinsic sizes; alt text is meaningful Vietnamese copy, order is deterministic. A SKU gallery falls back to product media as an entire ordered gallery when no override exists. Selecting a new SKU resets gallery to first image and updates accessible price, SKU code, dimensions, availability, lead time and policy together. Image failure retains readable alt text/layout and an accessible fallback; images never gate variant selection.

Published SKU package dimensions and weight are required by SRS 8.2.1 / FR-CAT-04 and therefore non-null in this public DTO; publication validation rejects missing values. Draft records may omit them. Demo seed measurements are illustrative database content and remain marked `meta.dataSource=demo`. Quantity and return policy, warranty and care stay nullable when no sourced record exists. `madeToOrderAcknowledgementRequired` is a server-derived display marker (`true` only for `made_to_order`), not evidence of an acknowledgement or purchase endpoint.

Selection algorithm: selected option IDs constrain the returned SKU tuples; disable options that would leave no existing tuple compatible with other selected values. An incomplete selection has no actionable SKU or price claim for a selected variant. Resolve only when all required options map to exactly one returned SKU; duplicates are a data validation error. Change valid SKU query without creating excessive history entries; normal product navigation/back must remain usable. All selected state is in URL or restored from it; SKU query contains IDs, not price/stock data.

Quantity policy is read-only metadata in MG-013; there is no cart mutation or reservation. Future mutations must validate integer quantity >=1 and <=public `maxPerOrder` and ATP on the server. This policy must not expose exact balances or manufacture backorder eligibility. Made-to-order display includes database-backed lead-time/policy state; purchase remains blocked until MTO supply/commitment and later commerce flow are approved.

Delivery estimator is a future separate capability (FR-PDP-04/UC-03). Until approved service zones, rate rules, quote TTL and provider contracts exist, show a clear consultation/quote-required state; do not invent an eligible fee, deadline or delivery slot. Cart/checkout cannot reuse an expired quote or a quote for changed SKU/quantity/address/services.

## Provider/consumer agreement and test boundaries

Before integration, Frontend and Backend review this version together and coordinator records the chosen behavior in shared decisions. Backend validates all query/path values, public visibility, effective prices and SKU tuple uniqueness; Database enforces unique SKU codes, unique product option tuples, price intervals and nonnegative ATP under the reviewed physical design. A production adapter cannot rely only on TypeScript assertions or previous fixture shape validation.

Required contract cases: normalized Vietnamese query; unknown parameter/enum; reversed range; same-SKU color+price conjunction; category subtree; product-deduplicated facets; stable sort ties across unchanged pages; unpublished product removed; malformed versus valid unavailable SKU link; missing media; absent price; price period boundary; out-of-stock/MTO/unavailable fulfillment; API error; safe no-cache frontend. Tests use PostgreSQL/Testcontainers and actual API/browser evidence. Rate limits, production TTL/search latency and cross-request pagination under mutation remain separate unproven production concerns.

Open production decisions: SRS baseline; Vietnamese keyword corpus/synonym policy; business taxonomy/content and asset rights; cache/availability TTL; tax/rounding/multi-currency; future snapshot strategy; warehouse scope/transfer/service zones/quote/MTO policies. Java/Spring/PostgreSQL direction is user-approved for MG-013. Reviewers: Frontend, Backend, Database, QA and coordinator; business-policy approvers retain their authority.

TASK: MG-013 API contract review. SRS REFS: above. FILES CHANGED: this file, `../architecture/MG013_BACKEND_ARCHITECTURE.md` and `../discovery/STOREFRONT_ACCEPTANCE_CRITERIA.md`. TESTS: source DOCX/traceability and MG-012 contract/implementation cross-check; no live endpoint tested by BA. DEPENDENCIES: coordinator/consumer/provider review, reviewed physical schema and implementation evidence. RISKS: demo content, deferred mutation-stable pagination and unresolved production policies. STATUS: REVIEW BASELINE v0.3; coordinator dispositions are visible in the changelog and shared decision record.
