# Phase 1 business analysis
Task MG-001. Owner ba_architect; integrated by Lead. Date 2026-11-12. Status REVIEW / PROPOSED; no approval recorded.
Source: ../SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx (actual filename), v1.0 pending approval. References: sections 1-15, Appendices A-E.

## Scope and coverage
B2C single seller, Vietnam/Vietnamese/VND baseline, responsive storefront/admin and modular monolith. Excludes marketplace, native apps, AR/3D, full MRP, international commerce and advanced loyalty. Standard-SKU made-to-order remains in baseline; bespoke does not.
Source inventory independently reviewed: 135 FR = 98 Must, 34 Should, 3 Could; 32 BR; 10 DR; 65 NFR; UC-01..12. All source Must remain proposed MVP obligations. First slice and delivery sequencing do not remove later Must requirements. See MVP_BACKLOG.md and REQUIREMENTS_TRACEABILITY.md for individual FR mapping.

## Gaps requiring explicit disposition
- GAP-01: AGENTS/README reference absent source filename. Introductory examples assign nonnegative ATP to BR-INV-04, actual rule is BR-INV-01 (04 is adjustment audit); actual checkout is UC-04 and payment UC-05. Use detailed definitions, log correction; BA/integration owner before baseline.
- GAP-02: section 2.6 calls autocomplete/warranty MVP Must; FR-SRH-02/FR-AFT-09 are Should. Preserve both; PO/BA must clarify before scope baseline.
- GAP-03: review creation/content FR-REV-01/02 Should, but verified/moderation/aggregate FR-REV-03/04/06 Must and rating filter/sort Must. PO/Marketing must choose enabling creation scope or authorized data source before discovery/rating design.
- GAP-04: FR-PDP-09 structured data Should versus NFR-SEO-01 required structured data. PO/UX/architect clarify minimum SEO scope and additional FR scope before SEO design.
- GAP-05: FR-IDN-10 personal-data download/close account Should versus NFR-PRV-03 required rights workflow. PO/Legal/Security clarify self-service enhancement versus underlying required workflow at privacy/design gate.
- GAP-06: FR-ORD-03 split fulfillment groups Must, FR-FUL-10 partial/backorder Should, Q-08 open. Model grouping without automatically authorizing partial delivery/backorder; PO/Ops before OMS.
- GAP-07: BR-SHP-02 describes waiting-confirmation order; FR-CHK-12 describes quote-request/case with SLA, no final charge while unknown. Choose pre-order quote, uncommitted order or linked records; BA/PO/Ops/Finance before API/UX baseline.
- GAP-08: reservation TTL, exact expiry boundary, COD holding duration, retry/new-order rules and late verified-success resolution absent. Version policy; record received money, prevent unavailable fulfillment. PO/Ops/Finance/architect before payment/reservation implementation.
- GAP-09: FR-FUL-04 stock/transfer/MTO versus FR-PDP-06/FR-CHK-08 ATP limits. Future supply/capacity and MTO promise not defined; never fabricate on-hand or negative ATP. PO/Ops/data before inventory/OMS baseline.
- GAP-10: concrete rounding/discount allocation, tax/fees, voucher restoration, cancellation/return cutoffs, maker-checker thresholds, slot capacity, retention, visibility TTL and transition matrices need versioned policies and examples. Business owners before affected DoR; fixtures never become policy by accident.
- GAP-11: document control says change control chapter 13; actual section 12.9 governs changes, chapter 13 testing. BA correction proposed. 20-week roadmap is reference only; PM estimates after scope/provider/capacity confirmation.
- GAP-12 (coordinator visual review): checkout reference wireframe draws checked terms; FR-CHK-09 and section 11.1 forbid prechecked consent. High-level order-state picture mixes refund/return; section 3.7 explicitly requires separate dimensions. Architecture figure names PostgreSQL/Redis only as reference. Follow explicit requirements and seek source clarification; no stack or policy approval inferred.

## Decision work
All six baseline assumptions A-01..06 and all Q-01..30 remain unapproved/open, cataloged in ../coordination/DECISIONS.md with source owners and milestone deadlines. Missing calendar dates, budget, stakeholder interviews, warehouse observations, source SKU samples, KPI baseline and provider contracts remain discovery dependencies.
Critical decisions before first-slice build: guest setting; warehouse/service zone; quote/rates; PSP semantics; VAT/rounding/pricing/promo; MFA/RBAC/maker-checker; reservation TTL/late-payment; API/data/UX/security reviews.
Capability responsibilities follow SRS section 5.3; Checkout orchestrates module interfaces, Inventory owns ATP/ledger/reservations, Payment owns financial facts, Order owns snapshots/transitions, projections and notifications cannot rewrite source truth.

## Peer review
BA and database exchanged review: nonreusable SKU codes, canonical stable-ID tuples, atomic ledger/balance, serialized expiry/payment/cancel, pending refund budget and pending return entitlement align with invariants. Mechanisms remain proposals. MTO future supply needs policy. Physical schema still needs backend/QA review.
UI review agrees manual quote cannot charge unknown total; guest default unresolved; server truth and independent status dimensions are preserved.
Additional slice tests: expiry/callback barrier, two successful attempts, adjustment while reserved, crash after outbox commit and idempotency fingerprint conflict.

FILES CHANGED: BA_REVIEW.md, MVP_BACKLOG.md and generated traceability persisted by coordinator. TESTS: source parsing/ID/priority checks and peer review; no software tests. DEPENDENCIES: business/PO/data/UX/API/security decisions. RISKS: inconsistencies, policy gaps, unknown data/operational capacity. STATUS: REVIEW. Discovery baseline/human design and implementation gates remain open.

