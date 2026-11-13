# API discovery outline
Owner: Lead / integration owner. Task MG-005. Status PROPOSED, not a full or approved API contract.
SRS refs: section 9, DR-01..10, BR-CHK-01..02, BR-PAY-01..03, BR-INV-01..04, FR-CHK-01..12, FR-PAY-01..12, NFR-SEC-06/08/12, NFR-REL-03.
Dependencies: MG-001/002/003, policy decisions and PSP contract.

## Shared conventions proposed for detailed OpenAPI
REST/JSON HTTPS /v1; ISO8601 UTC times; money exact decimal string + currency. Explicit scale, rounding, maxima, quantity bounds, paging limits and allowed sorts must be specified. Errors contain code, safe message, field_errors and correlation_id. ETag/version controls mutable-resource conflicts.
Cookie sessions require CSRF protection, secure/HttpOnly/SameSite policy, origin allowlist. Public cart is scoped to stable protected guest session; orders require authenticated owner or verified guest capability; staff require action/resource/warehouse scope and MFA.
Idempotency-Key is scoped to actor/guest session and operation. Persist request fingerprint and result atomically with operation: same key/same fingerprint replays the response; mismatch returns 409; in-flight duplicate returns documented retry response. Retention must cover legitimate retries and PSP replay windows. Exact error codes are proposals for contract review.

## First-slice resource sequence
1. POST /v1/admin/products then authorized publish: draft product/SKU validation and audit (FR-CAT-01..06); supporting price and inventory seed/adjust operations use scoped commands.
2. GET /v1/products/{slug}: public version, valid option tuples, exact server prices, qualitative ATP/lead time and policy (FR-PDP-01..07). Do not expose unpublished fields or exact internal stock accidentally.
3. POST /v1/cart/items and PATCH /v1/cart/items/{id}: sku_id, quantity, service options, version; return authoritative totals and changes (FR-CAR-01..06).
4. POST /v1/shipping-quotes: bind cart/item, normalized address and service fingerprints, policy version, eligible slot, fee, ETA and expires_at. Changing address/items/services invalidates quote. Unknown final cost returns manual-quote path with no final charge (FR-CHK-12); order-versus-case representation is unresolved.
5. POST /v1/checkout/validate: price/promo versions, shipping, eligibility and terms requirements. Return changed totals requiring explicit review; never accept client total as authority.
6. POST /v1/orders: cart/version, quote/version, address reference or validated snapshot input, selected payment method, terms_version and required made-to-order acknowledgement, confirmed pricing version. Atomically revalidate, snapshot, reserve stock and promotion quota, mark cart converted and write outbox. Return 201 order_number, totals/currency, expiry and independent statuses. Insufficient stock fails whole order; retry after commit returns same order. Quote/price changes demand renewed confirmation.
7. POST /v1/orders/{id}/payments: owner, Idempotency-Key; distinct attempt/expiry/provider reference, hosted PSP URL. Provider timeout leads query/recovery, not blind duplicate attempts.
8. POST /v1/webhooks/payments/{provider}: provider-specific raw-body signature, replay/timestamp checks, schema, merchant and business-reference checks. Persist durable verified inbox before ACK according to PSP protocol; worker retries recoverably. Dedupe both event ID and business transaction/capture identity; second different event ID must not create another capture. Lock order and relevant stock/reservation in consistent order; compare amount/currency/reference; emit one domain event.
9. GET /v1/orders/{number}: authorized snapshot, independent status dimensions, timeline and proposed allowed_actions. Redirect query parameters cannot mutate state. Polling is bounded with backoff.
10. Cancellation/refund endpoints follow section 9.3 and entitlement/maker-checker policy. Reserve in-flight/unknown refund budgets before calling PSP; recover by provider idempotency/query.

## Invariant and failure behavior
Verified money remains financial truth even after attempt/reservation expiry. Late success cannot automatically fulfill released stock; hold for policy-based re-reservation/manual review/refund. Extra successful attempts must be reconciled; never duplicate the order allocation.
Persist successful state/outbox atomically; consumers dedupe and retain enough audit evidence. Public UI sees safe customer language; internal notes/raw payloads remain restricted.
Full API scope also covers auth, search, vouchers, shipments, returns, reviews, roles, reports, config, CMS and audit per section 9.3 and functional requirements. This outline is deliberately incomplete: detailed request/response schemas, all errors, auth schemes, pagination examples, rate limits, webhook ACK semantics and provider mapping remain MG-004 deliverables.

## Peer review
2026-11-12 database_review: consistent as discovery outline; requested explicit money scale, guest/webhook idempotency scopes and retention, quote fingerprint binding, durable ACK/crash recovery, business-transaction dedupe, late capture truth and server allowed_actions. These points are incorporated above.
Frontend and QA review of full OpenAPI is mandatory and has not occurred. No contract sign-off recorded.

