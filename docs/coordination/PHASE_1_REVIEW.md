# Mộc Gia Commerce Phase 1 review package
Owner Lead AI Engineer / Project Manager. Date 2026-11-12. Status REVIEW: discovery proposals ready for user review. SRS v1.0 still pending approval; no implementation started.

## Recommendation for review
Retain all 98 Must functional requirements in proposed MVP. Sequence delivery by risk/dependency, with privacy/security/audit/accessibility built into each increment. The SRS also contains 34 Should and 3 Could; contradictions require PO disposition, not automatic priority changes.
Recommend responsive storefront/admin with a modular monolith, shared transactional database and async workers/adapters. Proposed stack: Next.js + NestJS + PostgreSQL, subject to team/operations review and user approval. Cache/broker/search/ORM/hosting/providers and exact versions remain undecided.

## Read the proposals
- [Business gaps and scope](../discovery/BA_REVIEW.md)
- [Prioritized backlog, owners and acceptance](../discovery/MVP_BACKLOG.md)
- [Complete functional requirement mapping](../discovery/REQUIREMENTS_TRACEABILITY.md)
- [Repository assessment](../discovery/REPOSITORY_ASSESSMENT.md)
- [Architecture and stack ADR proposals](../architecture/ADR_PROPOSALS.md)
- [Conceptual data model and consistency](../data/DATA_MODEL_PROPOSAL.md)
- [API discovery outline](../api/API_OUTLINE.md)
- [Journeys/screens/responsive/design-system requirements](../design/UX_DISCOVERY.md)
- [Security/testing strategy](../quality/SECURITY_TEST_STRATEGY.md)
- [Task board](TASK_BOARD.md) and [open decisions](DECISIONS.md)

## Proposed first vertical slice
After required reviews/approvals: authenticated customer opens one active stock SKU, selects a valid variant, edits cart, obtains versioned delivery/install quote, reviews authoritative totals/terms, creates one order with snapshot+reservation+outbox atomically, completes signed payment-simulator callback and views server timeline; authorized staff inspect the same order/stock effects.
One synthetic warehouse/zone bounds the demonstration only. It does not decide production warehouse count, guest checkout, MTO/backorder or provider/method scope. Provider sandbox integration follows actual contract selection; simulator is not payment readiness evidence.
Include invalid SKU, last-unit concurrency, stale quote/price confirmation, idempotency replay after commit, rollback/no orphan, webhook signature/mismatch/100 duplicates/reordering, expiry race, late payment review, second-success overpayment, cross-owner/scoped access, keyboard/mobile and post-outbox crash recovery. Minimum acceptance maps TS-PDP-01, TS-CHK-01..03, TS-PAY-01..04, TS-ORD-01, TS-SEC-01/02, TS-A11Y-01 plus explicit added race/fault scenarios.

## Gate status
1. SRS gap/scope review: analysis prepared; PO/business decisions and baseline approval pending.
2. Stack/architecture ADR: proposed; user approval pending.
3. Data: conceptual ERD/invariants peer-reviewed by BA and UI; physical schema/data dictionary and backend/QA review pending.
4. API: discovery outline reviewed by database; complete OpenAPI and frontend/QA review pending. No contract approval.
5. UX: 19 screen groups/journeys/states specified; interactive prototype/usability/PO/QA review pending.
6. Security/testing: strategy proposed; threat model/ASVS mapping and QA/security review pending.
7. Scaffolding/vertical slice/full build: BLOCKED by design/approval gates. No production work performed.

The SRS 20-week roadmap is referential, not a committed estimate. Budget/team capacity/source data/partner readiness remain unknown. Discovery interviews and operations shadowing have not been performed.

## Peer review record
- BA <-> database: invariant alignment, canonical option identities, MTO/ATP gap, reservation/payment serialization, pending refund/return claims. Incorporated in data/BA proposals; mechanisms remain unapproved.
- UI <-> BA/database: policy priorities, quote invalidation/manual quote, late-payment customer wording, independent status truth. Incorporated in UX/gaps.
- database -> Lead API outline: money precision, stable guest/provider idempotency scopes, quote fingerprints, durable inbox ACK/recovery, business-capture dedupe and allowed_actions. Incorporated in API outline.
- Lead integration review: read complete text and 13 embedded PNGs, maintained no-prechecked-consent and independent-state requirements over simplified drawings, checked source counts/IDs and peer consistency.
These reviews are discovery review evidence, not formal schema/API sign-off. Required future frontend/QA/backend reviews are held open.

## Required task report
TASK: MG-001 BA; MG-002 database; MG-003 UI; MG-005 integration — REVIEW. MG-004 detailed API — BLOCKED.
SRS REFS: exact per-task references in TASK_BOARD, backlog and generated RTM; source sections 1-15/Appendices A-E.
DELIVERABLES/FILES CHANGED: linked documents, shared board/decision log, source reading extract/figures. No application source, dependencies, migration or CI changed.
TESTS: source extraction/count/reference/link/status checks and peer review only. No application tests/build/performance/security/usability claims.
DEPENDENCIES: explicit PO/business/Finance/Ops/Legal decisions, stack approval and remaining design reviews.
RISKS/BLOCKERS: unresolved priority/policy/provider/data/hosting/capacity decisions; repository initially has no Git/app scaffold; write operations require filesystem approval.
STATUS: Phase 1 proposals ready for user review; implementation not authorized.

