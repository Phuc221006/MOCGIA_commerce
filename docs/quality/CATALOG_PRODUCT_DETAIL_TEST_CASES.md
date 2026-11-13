# Catalog and Product Detail QA plan

Date: 2026-11-13. Owner: QA agent (`/root/qa_slice`). Scope: the Catalog and Product Detail vertical slice; typed mock data until a real API is ready. SRS v1.0 approval is not asserted by this report.

## TASK and SRS REFS

Derive independent test cases from the actual source `docs/SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx`, sections 3.1, 4.1, 6.2-6.4, UC-02/UC-03, 10.1, 10.5-10.6 and FE-02/FE-03. Requirements: FR-SRH-01/-04..07, FR-CAT-01..05/-11, FR-PDP-01..07; supporting Should requirements FR-SRH-02/-03/-08/-10, FR-PDP-08..10; BR-CAT-01..04, BR-PRC-01, BR-INV-01; NFR-A11Y-01..05, NFR-UX-02/-03, NFR-COM-01/-02 and NFR-PERF-01/-08.

Shared visual authority: approved Homepage prototype, PREMIUM_DESIGN_SYSTEM.md, COMPONENT_GUIDELINES.md and ANIMATION_SPECIFICATION.md. Latest Vercel Web Interface Guidelines were fetched for this review from https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md on the date above. These supplement the approved project requirements.

## Evidence rules and execution scope

`MEASURED` means a command/browser action actually ran on the stated build/URL. `INSPECTED` means source/document inspection only. `NOT RUN` means no result is claimed. Mock fixture success demonstrates UI behavior only; it does not prove database constraints, authoritative server price/ATP, shipping quotes, cart persistence or backend validation.

Before execution, record the actual commit/worktree state, URL, browser/version, viewport and whether the server is development or production. Use one independent browser session, preserve the coordinator's server, and re-snapshot after route/state changes. The coordinator owns build/lint execution to prevent simultaneous build/server mutations. Re-run impacted cases after fixes; do not turn a source fix into a browser PASS without a retest.

## Required mock fixture coverage

- More products than one result page; two equal prices and equal sort ranks for deterministic tie-break tests.
- Multiple categories, rooms, styles, materials, colors, dimensions, prices, ratings and availability states. Each selected facet has known expected IDs/counts under the contract's approved AND/OR semantics.
- One published product with multiple SKUs, distinct SKU media/price/availability, and an unavailable attribute combination; one discontinued SKU and one out-of-stock SKU; one made-to-order SKU with lead time and policy warning.
- A long Vietnamese title, explicit dimensions/units, material, warranty, care and access-measurement text; image failure and empty-result examples. Do not invent a real warranty/delivery promise; keep fixture copy identified as illustrative.
- Draft/unpublished fixtures must never appear in public results, product detail or related products. Raw stock, internal price/cost and private upload URLs must not be exposed by the public contract.

## Catalog test cases

Cases below define the full test plan. The execution summary distinguishes the subset actually tested from remaining integration and matrix checks.

1. **CAT-01 Navigation and public visibility** — FR-CAT-01/-11, UC-02, FE-02. Open Catalog from the header, follow a product link and open it in a new tab. Expect a canonical PDP route, working breadcrumb/back navigation and only published products. Unknown/unpublished slugs have a clear not-found state; no private object leak.
2. **CAT-02 Vietnamese search** — FR-SRH-01. Submit mixed-case, accented and unaccented queries, including `ghế`/`GHE`, `đèn`/`den`, leading/trailing whitespace and composed/decomposed accents. Compare known fixture IDs; clear search to restore all eligible results. No query is interpreted as markup/code.
3. **CAT-03 Facet semantics** — FR-SRH-04, UC-02. Select two values in one facet and values across two facets; compare IDs against the agreed OR-within/AND-across matrix. Check every required facet, numeric bounds and selected chips. Removing one filter preserves the others.
4. **CAT-04 Facet counts** — FR-SRH-05. After each search/filter change, verify visible result count, per-value counts and eligible values use the same approved result set. Values with no choices are hidden as specified; selected values remain removable even when no result remains. Reset restores the initial set.
5. **CAT-05 Sort and pagination** — FR-SRH-06/-07. Exercise relevance, bestseller, newest, price ascending/descending and rating; verify deterministic ID tie-breaks for ties. Traverse all pages and compare union/count with expected IDs: no missing/duplicate result. Changing filter/sort resets an invalid page according to contract.
6. **CAT-06 Share, reload and history** — FR-SRH-04/-07, UC-02. Copy a URL with query/filter/sort/page, reload, open in a new tab, enter PDP, then browser Back/Forward. Expect selections, results, counts and page to restore. Verify scroll restoration separately; changing state must not manufacture history loops.
7. **CAT-07 Invalid query parameters** — UC-02. Open URLs with unknown facets/sort, repeated values, nonnumeric/negative/out-of-range page or price, inverted range, oversized query and encoded special characters. Expect the documented validation/normalization result, no crash and no silently invented data. Server enforcement remains unverified under mock-only execution.
8. **CAT-08 Empty/error/retry** — UC-02 A1/A2, NFR-UX-02. Use no-match search and contradictory filters, then clear filters. Expect useful recovery and accurate count. With real adapter failure/slow responses, preserve selections, show explicit pending/error/retry and ignore obsolete responses; a mock-only adapter cannot prove network handling.
9. **CAT-09 Mobile filter control** — FE-02, NFR-A11Y-02/-04, animation spec. Open and close mobile filtering with keyboard and pointer. A modal must receive/trap focus, close on Escape and restore trigger focus; a native disclosure must maintain correct expanded state and logical focus without a modal trap. Reflow/resize must not leave hidden focused controls.
10. **CAT-10 Supporting discovery** — FR-SRH-02/-03/-08/-10 (Should). If autocomplete, typo/no-result suggestions, analytics or wishlist are supplied, test meaningful keyboard interaction, no unpublished items, no unnecessary PII and consent gating. Otherwise record explicitly deferred; do not label them implemented.

## Product Detail test cases

1. **PDP-01 Essential content** — FR-PDP-01/-05, FE-03. Verify name, media, price and price status, description, dimensions with units, materials, warranty, care, SKU and textual doorway/lift measurement guidance. Open each disclosure using keyboard; content remains legible and does not depend on animation/hover.
2. **PDP-02 SKU resolution** — FR-PDP-02, FR-CAT-03/-04, BR-CAT-02/-03, UC-03. Select each valid attribute combination. Exactly one existing SKU resolves; URL, selected state, price, image and qualitative availability update consistently. Incomplete/invalid combinations cannot produce a fabricated SKU or purchase-ready action.
3. **PDP-03 Unavailable options** — BR-CAT-04, UC-03 A1. Try a missing combination, sold-out and discontinued SKU. Options leading to no valid SKU are disabled or clearly unavailable; a discontinued SKU cannot be newly added. Never silently substitute another SKU for the customer's selection.
4. **PDP-04 Deep link/history** — FR-PDP-02/-10. Open a shared valid SKU URL and reload/back/forward through selections. Expect the same variant. Unknown/discontinued/wrong-product SKU IDs show explicit recovery, with no misleading offer from a different product. Product canonical stays stable under the agreed SEO contract.
5. **PDP-05 Gallery** — FR-CAT-05, NFR-A11Y-02/-03. Activate every thumbnail by pointer/keyboard. Expect immediate selected state, descriptive main-image alt, correct SKU override or product-media fallback, reserved geometry and stable focus. Gallery needs tap/button alternatives to any swipe/zoom gesture; no accidental broken-image layout.
6. **PDP-06 Availability and price** — FR-PDP-03, BR-PRC-01, BR-INV-01. Compare fixture price/price status, availability and lead time against selected SKU. Do not expose exact inventory if the contract restricts it. Mock data must remain visibly illustrative; freshness/TTL and authoritative server values require a real service test.
7. **PDP-07 Quantity boundaries** — FR-PDP-06. Try 0, negative, fractional, blank, nonnumeric, very large and over-policy quantities; verify helpful constraints and retained focus/value. Client checks do not prove server rejection or concurrent ATP safety. If quantity/cart controls are deferred, record this requirement as deferred rather than passed.
8. **PDP-08 Made-to-order/policies** — FR-PDP-07, UC-03. Select made-to-order SKU and inspect warning/return terms before any simulated commitment. No unsupported delivery guarantee; no real acknowledgement/order snapshot is claimed from fixture interaction.
9. **PDP-09 Shipping estimate boundary** — FR-PDP-04, UC-03 A2/A3. Confirm the screen accurately identifies estimates as unavailable until the service is ready. When implemented, test region/address changes, out-of-service area, timeout, expired quote and retry. Never display a fake fee/ETA as authoritative. This slice must not begin checkout/payment integration.
10. **PDP-10 Supporting content** — FR-CAT-08/-10, FR-PDP-08/-09 (Should). If related products, downloadable care documents, reviews or structured data are supplied, verify product/SKU version, public eligibility and consistency. Mock offers/reviews must not be published as real JSON-LD facts. Otherwise record deferred scope.

## Cross-page acceptance

1. **UX-01 Approved visual consistency** — NFR-UX-03; shared premium skill. Compare Homepage to approved prototype and Catalog/PDP to the agreed new-page design. Review ivory/oak/walnut/charcoal palette, display/body typography, Vietnamese glyphs, layout rhythm, photo crop and product-information hierarchy at 1440, 768, 390 and 320 CSS px. A known Homepage typography issue is not permission for redesign.
2. **A11Y-01 Keyboard and forms** — NFR-A11Y-01/-02/-04. Traverse skip link, navigation, search, facets, sorting, pagination, cards, gallery and variants; activate with expected keyboard input. Check labels, meaningful accessible names, visible/unobscured focus, semantic headings, one main region and no focus inside hidden content. Invalid fields expose actionable text tied to the control.
3. **A11Y-02 Reflow and contrast** — NFR-A11Y-05. At 320 CSS px and 200% browser zoom, check no clipped/missing content, horizontal page overflow, overlapping price/SKU text or unreachable controls. Measure contrast and touch targets; do not treat axe-incomplete image contrast as passed. Emulation is not physical mobile verification.
4. **A11Y-03 Announcements and selected states** — NFR-A11Y-01/-03/-04. Results/count, selection errors and mock-action outcomes announce one useful polite message; variant/gallery selected states are exposed beyond color. Test actual assistive technology separately; source ARIA inspection alone is not a screen-reader PASS.
5. **MOTION-01 Reduced motion and interruption** — approved animation spec. Load with reduced motion before navigation and toggle it during an active effect. Essential content is immediately visible; transforms, decorative scale, smooth scroll/stagger stop; state updates remain immediate and focus persists. Rapid filter/variant changes cannot be queued behind animation or overwritten by stale results. No engine animates the same node/property concurrently.
6. **MOTION-02 Cleanup and layout** — animation spec, NFR-PERF-08. Navigate repeatedly between Homepage/Catalog/PDP and resize desktop/mobile. No orphaned ScrollTriggers, body scroll lock, duplicate handlers, warnings or layout shifts caused by motion. Below-fold images lazy-load; main/LCP image is not delayed and all image boxes reserve geometry.
7. **BUILD-01 Toolchain and runtime** — run `npm run lint` and `npm run build` from frontend only, then verify HTTP 200 for supported routes and correct 404 behavior. Record exact output/exit status, runtime console errors and failed network requests. Development HMR warnings are distinct from production errors.
8. **COMPAT-01 Browser matrix** — NFR-COM-01/-02. Record exact versions for Chrome/Edge/Firefox/Safari N/N-1 and corresponding mobile browsers. Check Intl currency/dimension formatting, native inputs and media. Mark unsupported environments NOT RUN.
9. **PERF-01 Budget evidence** — NFR-PERF-01/-08, animation spec. Capture compressed JS/image transfer, LCP/CLS, long tasks and motion traces only with the agreed build, cold-cache/network/device profile and repeat count. No single dev-server sample certifies real-user p75 LCP, field INP or production performance.

## Backend and database acceptance dependencies

API-CONTRACT: validate malformed/oversized queries, public-only visibility, not-found behavior, enum/range rules, unique-SKU resolution and error schema against the agreed contract. Inspect responses for internal fields and untrusted rendered content. Mock success is insufficient.

DB-CONSTRAINTS: unique SKU code and unique product/normalized-attribute combination; valid product before publish; current effective price uniqueness; nonnegative inventory values and ATP. Migration execution waits for architecture approval. No database tests ran in this planning stage.

FUTURE-COMMERCE: authoritative price, inventory revalidation, expiring reservations, concurrent last-unit purchase, idempotent payment webhooks, independent lifecycle statuses, audit and refund <= captured money remain later integration tests. Catalog/PDP UI cannot certify these invariants. No Checkout/payment test or implementation is authorized by this slice.

## Current inspection and execution log

- INSPECTED: initial frontend source contains only App Router Homepage, Header, Collection and EditorialMotion; no Catalog/PDP route, typed commerce fixture model, cart API or backend/database implementation was found in this scope.
- INSPECTED: existing Homepage Collection search only lowercases/substrings its three illustrative entries; it is not FR-SRH-01 accent normalization or full Catalog search. Existing product links target the mock information section rather than a PDP. These are migration boundaries, not evidence that the new slice is complete.
- INHERITED: HOMEPAGE_NEXTJS_QA.md records earlier build/lint/Chrome desktop/mobile and reduced-motion checks. Those are prior results, not new executions by this agent.
- MEASURED: initial HTTP HEAD http://127.0.0.1:3000 returned 200 on 2026-11-13; local development preview provided by coordinator.
- MEASURED Homepage baseline: installed agent-browser 0.42.0 / HeadlessChrome 157.0.0.0, owned session `mg-catalog-qa-d966548984bd`; compared live `http://localhost:3000/` against the approved local HTML prototype. At 1440x900, first-fold imagery, crop, typography, content positions and CTA visually match; the Next.js development badge is development-only. At 390x844, both document widths are 390 and the six main-section y/heights match exactly: 99/640, 739/426, 1165/639, 1876/1127, 3004/763 and 3767/379 px. Hero/mobile content visually match. Temporary browser captures were inspected in agent-browser's temp folder; no screenshot deliverable or full pixel-diff measurement is claimed.
- MEASURED minor Homepage difference: mobile prototype Menu toggle is 66.22px wide at x303.78; React toggle is 54.22px wide at x315.78, both ending x370. The menu/search group shifts 12px right from inline whitespace differences, without overflow. Existing detached serif Vietnamese accent is visible in both versions; no redesign requested. This is a small inherited migration discrepancy, not a blocked Catalog/PDP test.
- MEASURED mobile Homepage interaction: click Menu changes aria-expanded false to true and exposes navigation; Escape closes it and returns focus to `.menu-toggle`. Browser error query was empty during this check. These results cover only the tested Homepage state.
- The initial NOT RUN state above has been superseded for the browser cases detailed below. Build/lint ownership remains with the coordinator; QA did not run a concurrent build.

## Production preview execution — first pass

Environment: coordinator-owned production preview `http://127.0.0.1:3000`, 2026-11-13; agent-browser 0.42.0 / HeadlessChrome 157.0.0.0 on Windows. Viewports: desktop 1440x1000, mobile emulation 390x844 and 320x812. The same owned browser session was reopened after the coordinator explicitly confirmed a stable build. Source inspection confirmed the Frontend had added query validation, pageSize support, Next Link navigation and a latest-request guard in Gallery before this pass. The coordinator reports lint/build PASS and eight Node 22 fixture assertions; these are coordinator/Frontend results, not commands executed independently by QA.

### PASS — exercised browser behavior

- CAT-01/06: Catalog cards navigate to their representative SKU PDP; actual Next Link navigation to page two and PDP, followed by browser Back, restored `color=nau&sort=price_desc&pageSize=1&page=2`, selected filters, result count and the Mộc result. No scroll-position measurement or separate new-tab test is claimed.
- CAT-02: `q=ĐƯỜNG` and `q=duong` both returned only Bàn trà Mây; `q=GHE` returned the two Ghế products. These exercise Vietnamese case/accent normalization including `đ`. Decomposed Unicode and explicit whitespace cases remain unexecuted.
- CAT-03/04: repeated `color=be&color=nau` returned three products (OR within facet). `category=ban&color=nau&maxPrice=7500000` returned only Mây (AND across keys), with category/room/style/material/color/availability facets each showing the correct single matching product. Zero-count unselected facet values disappeared.
- CAT-03 same-SKU isolation: `color=nau&maxPrice=7000000` returned zero, despite the natural Mây SKU costing 6.5m. Increasing max to 7.5m returned only brown Mây at 7.2m, linking `sku=may-nau`. A cheaper SKU of another color did not satisfy the price constraint. The selected brown filter remained removable when its count was zero.
- CAT-05: `color=nau` with price ascending and descending kept priced Mây before null-priced Mộc in both directions. Rating sort placed rating 5 Mộc, rating 4 Nắng, then unrated Mây. `pageSize=1` exposed page links; page two displayed the expected second product, with no duplicate across the two brown-result pages. Equal-sort-rank fixtures and all other sort modes were not browser-tested.
- CAT-07: `page=0`, `page=1abc`, unknown sort, unknown key, inverted price range, duplicate singleton `q`, and unknown color each rendered the explicit invalid-filter recovery page without an application crash. Valid `page=99` showed an empty-page message with the actual total of three products and a reset link. These are web UI states; no HTTP 400 API contract result is claimed.
- CAT-08/09: contradictory color/price filters visibly produced zero results. The mobile filter form selected brown plus max 7.5m and navigated to the one Mây result. At 390 and 320 the document width equalled the viewport; no page overflow was observed.
- CAT-09/A11Y-01: native `showModal` focused the Close control; keyboard cycling remained in the dialog/native browser focus boundary and attempting to focus a background brand link was denied while modal. Escape closed it and returned focus to the filter trigger. A 320px dialog retained a valid focus target inside the dialog; numeric inputs computed to 16px.
- PDP-02/04/06: valid Nắng `nang-be` showed 18.9m, available label, Be selected, matching SKU code/dimensions and sofa image; `nang-xam` showed 19.9m, out-of-stock label, Xám selected and its room-image override. Clicking the variant and browser Back restored the previous URL and SKU facts together. Keyboard Enter on the Xám link also changed the SKU route.
- PDP-03/04: unknown `sku` showed an unavailable-selection notice, no selected variant, no resolved price/facts and a disabled purchase button; no silent SKU substitution occurred. Null-price `moc-nau` showed unavailable price and out-of-stock state. Unknown product rendered the framework 404 page. First-pass empty/duplicate SKU values showed that same unavailable notice; coordinator integration review identified this as a contract mismatch and corrected it. Final query-boundary results below supersede those two first-pass observations. Discontinued-SKU database enforcement was not tested.
- PDP-05: pointer selection of thumbnail two and Space on thumbnail one changed the main image and aria-pressed state. An explicitly instrumented image-loader test delayed the earlier thumbnail callback 180ms and the later callback 10ms; after both completed, the last selected first image remained active. This is fault injection of callback timing, not a real throttled network measurement.
- PDP-05 error fallback: an actual browser network route aborted the second room-image URL, then activating its thumbnail showed an accessible error and kept the previous sofa image/selected thumbnail. The route override was removed and the page reloaded after the test.
- PDP-01/A11Y-01: native measurement disclosure opened with keyboard Enter while SUMMARY retained focus. Purchase action remained disabled and visibly explained as unavailable in this mock build. Warranty/return/quote text is a placeholder, not completed business integration.
- UX-01: inspected desktop Catalog/PDP and 390/320 screenshots; layout, color palette and spacing follow the shared visual direction and content does not overflow. Product data/mock notices remain visible. Existing display-serif Vietnamese mark positioning is visible on the new headings as well as the approved Homepage; it remains an open visual risk.
- MOTION-01: desktop card hover computed scale 1.01047 during its 240ms transition; switching reduced motion on during that interaction immediately computed `transform:none` (global near-zero transition 0.00001s). PDP loaded with reduced motion enabled and retained immediate usable content/selection. No extra GSAP animation was added to these commerce views; gallery changes are static after decode.
- Runtime: normal-flow browser error and console queries returned no entries. Expected 404 navigation and the deliberately aborted image were recovery tests, not unexpected production failures. Network observations showed illustrative images returning 200 before fault injection; the blocked URL then produced the intended failure. No trace/HAR or full transfer budget was measured.

### First-pass accessibility result and corrected defect

Embedded axe-core 4.12.1 tags `wcag2a,wcag2aa,wcag21aa,wcag22aa`:

- Catalog desktop: 0 violations, 26 passed rules, 37 inapplicable, 0 incomplete.
- Catalog mobile 320: 0 violations, 26 passes, 37 inapplicable, 1 incomplete contrast result for the decorative hamburger glyph. This is not full WCAG conformance.
- PDP desktop: 0 violations, 24 passes, 39 inapplicable, 2 incomplete rules. `aria-prohibited-attr` identified `.gallery-thumbs` and `.variant-list`: aria-label on generic div lacks a supported named role. `color-contrast` could not evaluate the decorative checkmark. The coordinator added `role="group"` to both containers; the final targeted retest below closes the named-group defect.

### Evidence

Actual browser captures were saved and visually inspected; no generated mockup is presented as browser evidence:

- [Catalog desktop](catalog-product-detail-evidence/catalog-desktop.png)
- [PDP desktop](catalog-product-detail-evidence/pdp-desktop.png)
- [Catalog mobile 390](catalog-product-detail-evidence/catalog-mobile-390.png)
- [Mobile filter dialog 390](catalog-product-detail-evidence/catalog-filter-dialog-390.png)
- [Catalog mobile 320](catalog-product-detail-evidence/catalog-mobile-320.png)
- [PDP mobile 390 full page](catalog-product-detail-evidence/pdp-mobile-390-full.png)
- [PDP mobile 320 full page](catalog-product-detail-evidence/pdp-mobile-320-full.png)

The browser was explicitly closed after the first pass; coordinator-owned server was left running. A provisional retest was interrupted for the additional query-boundary correction; no provisional audit result is claimed. Its two screenshots were overwritten by the final confirmed-build captures below.

## Final targeted production-build retest

The coordinator confirmed another successful lint/build after the named-group and malformed-SKU corrections, then explicitly authorized this targeted retest at the same production URL. No full functional suite was repeated because the changes were confined to named containers and query recovery.

- **PASS — accessible group names:** actual browser accessibility snapshots expose `group "Ảnh sản phẩm"` around the gallery thumbnails and `group "Chọn màu minh họa"` around the variant choices. Both underlying containers have `role="group"`; the previous `aria-prohibited-attr` incomplete finding is absent.
- **PASS within automated scope — PDP desktop 1440x1000:** axe-core 4.12.1 reports 0 violations, 24 passes, 39 inapplicable, 1 incomplete contrast rule covering the decorative selected checkmark. Raw result: [desktop final axe](catalog-product-detail-evidence/pdp-desktop-final-axe.json).
- **PASS within automated scope — PDP mobile 390x844:** same tags/engine report 0 violations, 24 passes, 39 inapplicable, 1 incomplete contrast rule covering two decorative glyph nodes (checkmark and hamburger). Raw result: [mobile final axe](catalog-product-detail-evidence/pdp-mobile-390-final-axe.json). The document and viewport both measured 390px. Neither audit establishes full WCAG conformance; manual contrast and assistive-technology checks remain separate.
- **PASS — malformed versus unavailable selection:** empty `sku=`, duplicate `sku=nang-be&sku=nang-xam`, whitespace `%20`, invalid punctuation `bad!`, and an unknown query key each render the explicit `Liên kết lựa chọn không hợp lệ` recovery page, with no SKU/gallery/price presentation. Syntactically valid `sku=unknown` preserves the product and shows the unavailable-variant notice, no resolved price and the two valid named groups. All tested mobile recovery pages measured 390px without overflow. Web recovery states do not certify a live HTTP 400 API response.
- **PASS — runtime smoke:** final error/console queries returned no entries. The owned QA browser was closed, and the coordinator-owned server was left running for coordinator cleanup.
- Final screenshots, overwriting the provisional captures: [desktop PDP retest](catalog-product-detail-evidence/pdp-desktop-retest.png), [mobile PDP 390 full-page retest](catalog-product-detail-evidence/pdp-mobile-390-retest-full.png). These captures are the final rebuilt version; the earlier seven screenshots document the broader first-pass matrix.

No remaining code-change blocker was found within the executed mock UI cases. Open visual, manual accessibility, live integration and performance limitations below remain explicit.

### PARTIAL, DEFERRED and NOT RUN

CAT-01 public draft/archive visibility and authoritative validation need a real API/data store. Full facet/dimension boundary permutations, Unicode decomposition, stable ties, all sort modes, exact browser-scroll restoration and oversized-query cases were not executed in this browser pass. Autocomplete, synonyms, analytics, wishlist and live search errors remain deferred.

PDP-01/06..10 are partial or deferred for real warranty/care/return policies, assembled/package dimensions, lead-time/TTL, delivery quote, quantity enforcement, made-to-order acknowledgement, reviews and structured data. Color is the only variable attribute in these fixtures; this does not prove arbitrary multi-attribute tuple resolution. Cart/Checkout/payment integration was not performed or tested.

Screen readers, actual browser zoom 200%, physical devices, other browsers/versions, offline/slow API responses, live API response-schema compatibility, database constraints/concurrency, RUM and agreed performance benchmarks remain NOT RUN. The Catalog session also fetched the Homepage hero image URL; possible route-prefetch transfer cost is technical debt for measurement, not a measured budget failure.

## FILES CHANGED, DEPENDENCIES, RISKS and STATUS

FILES CHANGED: this file, nine PNG browser captures and two raw final axe JSON reports in `docs/quality/catalog-product-detail-evidence/`. Source/backend/package/lock/schema/shared coordination files are outside QA write ownership.

DEPENDENCIES: BA API contract and acceptance criteria, UI design handoff, typed frontend fixtures, coordinator-owned running server/build results and available browser permissions.

RISKS: mock-only functionality cannot prove backend business rules; approved source still labels SRS v1.0 pending approval; remote illustrative photography/font rendering and image-overlay contrast require rendered review. Real devices, screen readers and field performance need separate evidence.

STATUS: PRODUCTION-PREVIEW BROWSER QA COMPLETE for the executed mock Catalog/PDP cases; named-group and malformed-query fixes independently retested. No remaining blocker was found in that measured scope. Full SRS/integrated commerce/accessibility/performance acceptance is not asserted. QA does not grant design, architecture, SRS, stack, production or release approval.
