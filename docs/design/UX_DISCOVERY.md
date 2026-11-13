# UX discovery and screen specification
Task MG-003. Owner ui_designer; integrated by Lead. Status PROPOSED / REVIEW; SRS v1.0 pending approval.
SRS refs: sections 2.4-2.6, 3-4, 6-7, 9, 10.5-10.6, 11; NFR-A11Y-01..05, NFR-UX-01..04. Source behavior takes precedence over decorative wireframe examples.

## Journeys
Apartment shopper (mobile): home/search -> PLP -> PDP valid SKU -> dimensions/policy and delivery/install estimate -> cart -> checkout -> payment status -> order tracking -> eligible after-sales. High-value shopper needs material/warranty evidence, lead time and total costs; outside coverage or quote failure must offer support/manual quote without promising a cost/date.
CS/Ops uses dashboard -> authorized order search -> customer timeline plus restricted internal details -> permitted cancellation/hold/case with reasons/audit. Warehouse works within assigned scope through ledger/adjustment/approval, pick/scan, shipment and exceptions. Finance matches payments, investigates exceptions and requests approved refunds. Catalog/marketing drafts, validates/previews and publishes through permitted workflows.

## SRS screen groups
- FE-01 Home: prominent search, room/collection navigation, product cards, content/policy/contact. Sticky header must not obscure content/focus.
- FE-02 PLP/search: Vietnamese queries, filters/counts/sort, URL navigation and preserved back state; no-results recovery. AND/OR facet semantics need contract decision.
- FE-03 PDP: media, valid SKU options, server price, qualitative availability/lead time, dimensions/access guide, material/warranty/return policy, quote conditions/expiry, quantity and acknowledgements. Invalid option tuples cannot submit.
- FE-04 Cart: SKU/services/quantity, voucher and server totals; item errors and changed price/availability need clear confirmation; changed input invalidates old quote. Guest cart exists irrespective of guest checkout decision.
- FE-05 Checkout: proposed four steps (address/contact, delivery/install, payment, review/consent/place order). Show progress and total, retain valid input on back; subtotal/discount/delivery/install/tax/total before commitment. Manual quote takes no final charge with unknown total; entity/state remains open.
- FE-06 Payment: server-derived pending/confirmed/failed/expired and safe retry. Redirect cannot declare success. Late receipt after stock release shows verified facts and review status only; no fulfillment promise.
- FE-07 Orders: owner/verified guest access; snapshots, separate payment/fulfillment/install states, shipment groups, eligible cancellations/documents. Internal notes never public.
- FE-08 After-sales: eligible item/quantity/reason/resolution/evidence, case SLA and correspondence. Approval, inspection and refund progress distinct.
- FE-09 Account/privacy: verified identity, profile/address, separate versioned consent and withdrawal; privacy/session requests where applicable. Marketing unselected by default.
- AD-01 Dashboard: actionable exceptions with owner/severity/age, KPI drilldown.
- AD-02 Orders: scoped search, timeline, independent states, reasons/actions.
- AD-03 Catalog: draft/SKU/media/validation/preview/publish.
- AD-04 Inventory: warehouse scope, balances/ledger, adjustment preview/maker-checker.
- AD-05 Fulfillment: pick/scan, shipment, capacity/calendar, exceptions.
- AD-06 Payments/reconciliation: attempts, mismatches, refund approvals, masked data.
- AD-07 Promotion/CMS: rule/quota/preview/publish/schedule/version.
- AD-08 After-sales queue: evidence, pickup, inspect, resolution/refund.
- AD-09 Users/roles/config: scoped rights, MFA, versioning/audit/step-up.
- AD-10 Reports/audit: defined KPI/freshness, filters, export by permission, audit inspection.
Supporting views implied by requirements: registration/login/OTP/recovery, guest lookup if enabled, policies/contact, manual quote request and access/service failure. Placement remains design choice. Wishlist/reviews/warranty detail follow original FR priorities; no silent downgrade or promotion.

## Responsive and design system proposal
320-599px single column, filter drawer and collapsible summary while total remains visible; 600-1023px flexible grids and compact admin navigation; >=1024px multi-column PDP/checkout/admin. Breakpoints are hypotheses, not SRS policy. Test actual content at boundaries and 200% zoom. Tables may scroll in labeled regions with headers/context retained; do not hide decision-critical fields.
Tokens: 4px spacing base with 4/8/12/16/24/32/48, readable Vietnamese system sans, fluid widths and clear type hierarchy, semantic neutral/status colors with contrast checks and visible focus/noncolor cues. Palette/brand/font imagery await Q-01.
Components: search/navigation/breadcrumbs, cards/gallery, labeled swatches/SKU selectors, price/availability, quote expiry/service selector, cart line/voucher/summary, progress, labeled fields/error summary, consent, status timeline, alerts, data tables/filters, confirmation dialog, file upload/progress, audit diff and approval panel.
Keyboard/screen reader operation, labels, target sizes, contrast and reflow must meet SRS WCAG 2.2 AA scope. Hover/color cannot be the sole signal.

## Mandatory state inventory
Loading: stable layout/progress and duplicate-submit protection.
Empty: distinguish empty data from filtered no-results and provide useful next action.
Validation: preserve input, field-linked errors and focus summary/first error.
System error: actionable safe retry and correlation ID, no sensitive technical detail.
Partial: show trusted data and mark missing parts, never infer success.
Offline: preserve safe form input, explain unsent changes, explicit safe retry.
Expired quote/cart/payment: explain consequence and recalculate/retry without duplicate effects; changed totals require review.
Conflict: reload or controlled merge, no silent overwrite.
Permission denied: no protected data disclosed.
Payment pending/manual quote: authoritative server facts; no charge with unknown final total.
Submitted financial action: confirmation, processing indicator, duplicate prevention and server result.

## Review and acceptance
Prototype critical FE-02..07 and scoped admin catalog/inventory with synthetic stock/MTO; invalid SKU/out-of-stock/quote expiry/changed fee/order replay/payment pending/manual quote must have designs. TS-PDP-01, TS-CHK-01..03 and TS-PAY-01..04 align to these.
Verify >=320px, tablet/desktop, 200% zoom, N-1 Chrome/Edge/Firefox/Safari; keyboard checkout <=4 steps, progress/total visible; screen-reader errors/focus/contrast/targets (TS-A11Y-01). Negative owner/warehouse scope and finance masking TS-SEC-01/02; marketing consent gating TS-PRV-01. Simulate network loss, duplicates, late webhook and conflicts.
BA/data peer review incorporated: quote invalidation, server-only financial truth, late payment and manual quote entity gap. Future full frontend/QA API review required.
Dependencies: Q-01..17 as applicable, Q-21/22/26/27/28; brand, guest, address/fees/slot policies, partners, MTO, VAT/price changes, after-sales, moderation, privacy/MFA/customer copy.
Gaps: overview Must versus detailed Should for autocomplete/warranty; review creation Should versus moderation/verified/aggregate Must; structured data Should versus SEO NFR; split fulfillment Must versus policy open; manual quote case/order inconsistency. Wireframe checked terms does not override FR-CHK-09 unselected consent requirement.
FILES CHANGED: this specification persisted by coordinator. TESTS: requirement and peer review only; no prototype/usability/browser/screen-reader test yet. DEPENDENCIES: BA/data/API/policy and PO/QA review. RISKS: missing policy/provider/brand decisions and usability evidence. STATUS: REVIEW; final UI specification remains a design gate.

