# Storefront acceptance criteria and flows — Catalog/Product Detail slice

Owner: BA/Architect. Task MG-012. Date 2026-11-13. Status: proposed acceptance interpretation for integration review; no SRS sign-off inferred. The latest user direction authorizes Catalog/Product Detail implementation with typed mock data and preparation of Cart/Checkout UI. Stop for review after the Catalog/Product Detail slice. Full checkout and payment integration are excluded from this milestone.

Source checked directly: `../SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx`, SRS 1.0 pending approval. The source path in AGENTS.md is an alias that is not present; this is the actual DOCX. Supporting traceability: `REQUIREMENTS_TRACEABILITY.md`, `BA_REVIEW.md`; design authority: `../design/PREMIUM_DESIGN_SYSTEM.md`, `COMPONENT_GUIDELINES.md`, `ANIMATION_SPECIFICATION.md`. Proposed API: `../api/CATALOG_PRODUCT_API_CONTRACT.md`.

## Catalog flow — FE-02 / UC-02

Guest/customer follows Homepage navigation or enters `/catalog`, submits a Vietnamese query, combines filters, selects a stable sort and navigates pages. URL carries the query/filter/sort/page state; back/forward restores it. Product links open a canonical PDP with the card's represented SKU. No consent-dependent analytics is sent without the actual consent implementation.

Acceptance cases:

- AC-CAT-01 — FR-SRH-01: case and Vietnamese accent normalization; `ghe` and `ghế` find equivalent intentional sample results, including `đ`/`d` normalization where appropriate. Search does not expose draft/archive fixtures. Test the agreed fixture corpus, not a claim of production search relevance.
- AC-CAT-02 — FR-SRH-04/05, UC-02: category, room, style, material, color, assembled dimensions, price, minimum rating and qualitative availability controls exist. OR within a multi-value list; AND across groups/ranges. SKU attributes/price/availability must all match the same existing SKU. Counts count distinct products in that exact filtered set before pagination. Zero-count unselected values are hidden; selected filters remain removable. Reset filters restores the intended product set and URL.
- AC-CAT-03 — FR-SRH-06: relevance, bestselling, newest, ascending/descending price and rating produce stable deterministic order with ID tie-breaker. Synthetic sales/rating data remains labelled sample data. Changing sort/filter resets pagination and does not duplicate or lose items in the fixture snapshot.
- AC-CAT-04 — FR-SRH-07, FE-02: pagination has actual links/URL; browser back restores filters and page. Native scroll restoration is retained. Directly opening a query URL reproduces selected controls/results. Empty or out-of-range page offers recovery to page one.
- AC-CAT-05 — FR-SRH-03 (no-result subset), UC-02 A1/A2/A3: empty result is a genuine empty state with clear reset/edit-query actions. Data failure uses a retry/error state, not a successful zero-count result. Expired live snapshots require refresh from page one. Error/loading states preserve accessible controls and safe text.
- AC-CAT-06 — FR-CAT-05/11, FR-PDP-02: cards display accurate sample media, meaningful alt text, name, qualitative availability and effective matching-SKU price/range; product link preserves representative SKU. Canonical PDP route does not depend on a client-only click handler.

FR-SRH-02 autocomplete, FR-SRH-03 controlled typo/synonym administration, FR-SRH-08 consent analytics, FR-SRH-09 merchandising rule admin and FR-SRH-10 authenticated wishlist remain separately scoped. A basic mock filter must not be reported as completing those requirements.

## Product Detail flow — FE-03 / UC-03

Guest/customer opens a published product, reviews gallery and product information, then chooses options that resolve one existing SKU. Valid URL selection restores that SKU. Information updates together; quantity and warnings are shown. The shopper can inspect measurements/returns/care through keyboard-accessible controls. Any add action is clearly described as a local sample cart preview until real APIs exist. An actual delivery estimate or purchase requires later approved services.

- AC-PDP-01 — FR-PDP-01, FR-CAT-04/08: name, description, media, clearly labelled sample VND price/price status, SKU dimensions with units, material, warranty and care are readable on desktop and >=320px mobile. Unknown values appear as unavailable, not fabricated business facts.
- AC-PDP-02 — FR-PDP-02/10, FR-CAT-03/05, BR-CAT-03, UC-03: options resolve only returned tuples. Impossible choices are disabled/explained; incomplete selection cannot add. Selecting SKU updates URL, media, price, dimensions, availability/lead time and policy consistently. Direct SKU link and back/forward restore valid selection. Invalid/discontinued SKU link displays a recovery notice and requires explicit selection rather than silently buying another SKU.
- AC-PDP-03 — FR-CAT-05, NFR-A11Y-01..05: gallery thumbnails have text alternatives, accessible selected state and keyboard activation; gallery does not auto-advance. On variant change the gallery resets to the variant's first image, falling back to ordered product images. Focus remains predictable and no essential content depends on animation completion.
- AC-PDP-04 — FR-PDP-03/06, BR-INV-01/02, BR-CAT-04: show qualitative sample availability and any lead time, not internal balance quantities. UI accepts only positive whole quantities within public SKU per-order policy. Out-of-stock/unresolved/unpriced/discontinued choices cannot add. Real server ATP/max-order validation is deferred and cannot be marked passed from this UI. A local mock cart never reserves inventory.
- AC-PDP-05 — FR-PDP-05/07, UC-03: text measurement guide covers doors, entrance, lift and relevant assembled/package dimensions; return-policy summary and MTO warning precede any commitment. Required acknowledgement starts unchecked. MTO cannot become an implied permitted backorder; actual sale waits for approved supply/capacity policy (BA GAP-09).
- AC-PDP-06 — FR-PDP-04, UC-03 A2/A3: until quote integration, delivery area/estimate controls communicate consultation/quote required. They never promise a fabricated fee, guaranteed ETA or eligible slot. Outside-service/timeout alternatives need safe recovery in the future quote integration.
- AC-PDP-07 — FR-CAT-11, FR-PDP-09 (Should): canonical/title/description reflect the product. Structured data is separately validated before claiming compliance; no fabricated rating or live Offer is emitted from synthetic fixtures for search engines. A missing product renders a useful 404 path.
- AC-PDP-08 — FR-PDP-08 (Should): if sample rating is shown, label its synthetic nature. Live rating aggregate/distribution and approved eligible reviews require the review service; do not claim integrated review functionality from mock data.

## Cart and Checkout preparation — later integration acceptance

These criteria protect the next milestone; this document does not authorize full checkout/payment integration or claim they are implemented.

- FR-CAR-01/02/09: cart mutation identifies SKU, positive integer quantity and service options; backend recomputes totals and rejects invalid/discontinued SKUs. Guest/account isolation, idempotency, resource limits and merge conflicts (FR-CAR-03) are server requirements. A local sample cart demonstrates only UI behavior; label persistence boundaries honestly.
- FR-CAR-04, BR-CAR-01, BR-CHK-01: cart does not lock price. Re-price exposes changed price, availability and lead time, with acknowledgement before checkout. Client-supplied totals are never authority.
- FR-CAR-05/06/07: voucher validity, allocation, shipping quote expiry/address-item-service fingerprint and split/lead-time warning depend on real policy/API. Mock UI must not imply validated discounts, shipping fees or dates.
- FR-CHK-01..05: guest checkout is configurable; guest default remains undecided. Address fields and bulky-delivery details follow approved current address/service data. Final review includes all mandatory fees/tax/discounts and eligible quote/slot with expiry/version.
- FR-CHK-07/08/10, BR-INV-01..03: real order creation atomically revalidates prices/eligibility, snapshots order items/address, reserves inventory with expiry and uses actor-scoped idempotency. Last-unit races, timeout replay and expiry/payment races require real database concurrency tests. Browser/mock checks cannot establish these invariants.
- FR-CHK-09, FR-PDP-07: terms/return/MTO acknowledgements are explicit and initially unchecked; store required version/time on order. Marketing consent is independent.
- FR-CHK-12 versus BR-SHP-02: unknown final delivery price requires a clear quote/manual-confirmation path and no final charge. Whether this is a quote case or uncommitted order is still BA GAP-07; obtain business disposition before implementing that transition.
- FR-CHK-06/11 are Should invoice/staff-assisted-order capabilities and remain future scope. FR-CAR-08 wishlist transfer is Could; FR-CAR-10 remarketing requires consent. Payment/refund functionality is outside this slice.

## Shared acceptance and handoff

Preserve approved Quiet Luxury/Japandi/editorial typography, tokens and spacing; no unnecessary Homepage redesign. Respect NFR-A11Y-01..05 and ANIMATION_SPECIFICATION: native navigation/scroll, visible content before JS, keyboard focus/labels, reduced-motion static fallback, no value/price/stock animation and no focus delayed by animation. Test desktop, 390px and 320px mobile, keyboard and preference changes. Animation may decorate imagery or controls; it cannot hide commerce state or alter the selected SKU.

Frontend checks: lint, production build, exact executed interaction/browser cases with screenshots and environment. Mock logic deserves focused checks for same-SKU filtering, filter AND/OR/counts, stable sort and tuple resolution. QA reports pass/fail/not-run per SRS-linked case, including empty/invalid SKU/out-of-stock/API error and reduced motion. Browser checks cannot prove live API compatibility, physical inventory, live quote correctness, cross-browser behavior without executed evidence, field Core Web Vitals or full WCAG conformance.

Done for this milestone: Catalog/PDP typed mock slice implemented and browser-verified against these cases; API/DB status explicitly documented; relevant design specs and defects persisted; report distinguishes completed fixture UI from deferred server behavior; user review gate remains before the next commerce milestone.

Open dependencies: draft contract peer review; backend/database technology approval; physical constraints/migrations; Finance price scale/tax/rounding; business taxonomy/assets/TTL; MTO supply and quote/service-zone policies. These do not prevent clearly labelled local UI work, but they prevent claims of integrated commerce readiness.

TASK: MG-012 BA acceptance/flows. SRS REFS: explicit per case above. FILES CHANGED: this file and `../api/CATALOG_PRODUCT_API_CONTRACT.md`. TESTS: direct source DOCX row extraction and traceability comparison; no application tests executed by BA. DEPENDENCIES: Frontend/Backend/Database/UI/QA review and coordinator records. RISKS: fixture behavior is not production policy; SRS remains pending approval. STATUS: READY FOR PEER REVIEW.
