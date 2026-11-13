# Data model and transaction proposal
Task MG-002. Owner database; integrated by Lead. Date 2026-11-12. Status PROPOSED / REVIEW. No database technology or schema approval implied.
SRS refs: sections 3.2-3.7, 4, 5.4, 6.2/6.6-6.10, 8-10, 13; UC-04..10/12; BR-CAT-01..04, BR-PRC-01..02, BR-INV-01..04, BR-REF-01..02, DR-01..10.

## Conceptual ERD
```mermaid
erDiagram
 USER ||--o{ IDENTITY : verifies
 USER ||--o{ CONSENT : records
 USER ||--o{ ADDRESS : owns
 USER o|--o{ CUSTOMER_ORDER : places
 CATEGORY ||--o{ PRODUCT : classifies
 PRODUCT ||--o{ SKU : groups
 SKU ||--o{ SKU_OPTION : defines
 ATTRIBUTE_VALUE ||--o{ SKU_OPTION : selects
 SKU ||--o{ PRICE_VERSION : prices
 PRODUCT ||--o{ MEDIA_MAPPING : illustrates
 SKU o|--o{ MEDIA_MAPPING : overrides
 CART ||--o{ CART_ITEM : contains
 SKU ||--o{ CART_ITEM : identifies
 CART ||--o{ SHIPPING_QUOTE : estimates
 CART o|--o| CUSTOMER_ORDER : converts
 CUSTOMER_ORDER ||--|{ ORDER_ITEM : snapshots
 CUSTOMER_ORDER ||--o{ STATE_EVENT : records
 WAREHOUSE ||--o{ INVENTORY_BALANCE : holds
 SKU ||--o{ INVENTORY_BALANCE : quantifies
 INVENTORY_BALANCE ||--o{ INVENTORY_LEDGER : reconstructs
 ORDER_ITEM ||--o{ RESERVATION : commits
 INVENTORY_BALANCE ||--o{ RESERVATION : protects
 PROMOTION ||--o{ VOUCHER : issues
 VOUCHER ||--o{ REDEMPTION_CLAIM : limits
 CUSTOMER_ORDER ||--o{ REDEMPTION_CLAIM : consumes
 CUSTOMER_ORDER ||--o{ PAYMENT_ATTEMPT : pays
 PAYMENT_ATTEMPT ||--o{ PAYMENT_EVENT : records
 PAYMENT_ATTEMPT ||--o{ REFUND : reverses
 CUSTOMER_ORDER ||--o{ FULFILLMENT_ORDER : groups
 FULFILLMENT_ORDER ||--o{ FULFILLMENT_ITEM : allocates
 ORDER_ITEM ||--o{ FULFILLMENT_ITEM : supplies
 FULFILLMENT_ORDER ||--o{ SHIPMENT : ships
 SHIPMENT ||--o{ SHIPMENT_ITEM : contains
 ORDER_ITEM ||--o{ SHIPMENT_ITEM : tracks
 SHIPMENT ||--o{ INSTALLATION_APPOINTMENT : schedules
 CUSTOMER_ORDER ||--o{ RETURN_CASE : supports
 RETURN_CASE ||--|{ RETURN_ITEM : claims
 ORDER_ITEM ||--o{ RETURN_ITEM : limits
 RETURN_CASE ||--o{ REFUND : authorizes
 ORDER_ITEM ||--o{ WARRANTY_CASE : entitles
 ORDER_ITEM ||--o{ REVIEW : verifies
```
Supporting entities: configuration versions, approvals, private media, capacity slots, reconciliation batches/items/exceptions, notification deliveries, idempotency records, webhook inbox, outbox, consumer receipts, audit and projection checkpoints. Physical cardinalities and lifecycle details remain design work.

## Catalog and financial constraints
Product UUID immutable, slug unique, category/schema version explicit. SKU UUID immutable; code globally unique and never reused after archive. Canonical option tuple uses sorted stable attribute/value IDs, not labels. Enforce unique (product, canonical tuple), one value per attribute, category-required options and value membership. Digest use must retain canonical tuple and handle collisions. Publishing requires at least one valid SKU, required fields and safe media. Dimensions/package dimensions/weight positive exact units; nonnegative ordered lead-time bounds.
Price history has SKU/channel/currency and nonoverlapping effective intervals; enforce cross-row overlap via database constraint or serialized writes after stack review. Purchased SKU/name/options/media, price/tax/discount allocation, address and policy versions are snapshots independent of later edits.
Order quantities: ordered positive; cancelled/delivered/returned nonnegative; proposed cancelled+delivered <=ordered and returned<=delivered. Cross-child shipment/return sums need serialized aggregate operations, not row CHECKs alone.
Payment attempts retain immutable references/idempotency/expiry. Separate event rows dedupe provider+merchant+event ID and provider business transaction/capture identity. Verified financial receipt remains visible after order or reservation expiry.
Refund budget proposal: captured after adjustments - succeeded refunds - pending/unknown refund holds. Atomically reserve this budget before external call; release only on definite failure/cancellation. A timeout is unknown, not failure. Refund calculation, reason, items/case and maker-checker approval remain linked.
Money never floating point; scale/rounding/maxima require Finance/data-dictionary decision. Order/payment/refund/audit cannot be hard-deleted through application.

## Inventory ledger and reservation proposal
Balance unique (warehouse_id, sku_id), nonnegative on_hand/reserved/blocked, version; CHECK on_hand-reserved-blocked >=0.
Append-only ledger records operation ID, signed (delta_on_hand, delta_reserved, delta_blocked), before/after, reason/source, actor/approver, timestamp/correlation ID. Balance and ledger write atomically. Unique source-transition operation prevents repeats.
- Receipt (+q,0,0); reserve (0,+q,0); release/expire (0,-q,0).
- Block (0,0,+q); unblock (0,0,-q).
- Physical dispatch of reserved units (-q,-q,0).
- Damaged return to quarantine (+q,0,+q): sellable ATP unchanged.
All transitions validate the resulting invariant. Paid confirmation converts expiring reservation to committed allocation and keeps reserved quantity until issue, cancellation or controlled reallocation. Transfers have linked outbound/in-transit/receipt events; destination increases only on receipt. Short/harmed reserved stock requires an exception/reallocation process, never a negative balance.
MTO requires proposed future-supply/capacity commitments; do not fabricate on-hand. FR-FUL-04 versus ATP-oriented checkout requires explicit policy review.

## Transaction and lock boundaries
Order creation: claim scoped idempotency and cart version; validate server prices/promotions, quote cart/address/service fingerprint and expiry, address/terms/acknowledgements; lock balances in stable warehouse/SKU order; atomically claim quota/capacity as applicable; create snapshots/reservations/ledger; mark cart converted; audit/outbox and stored idempotent response; commit. Any failure rolls back all lines. External PSP calls occur after commit. Timeout after commit replays the same order.

Proposed common existing-order hierarchy: order -> payment/reservation records -> balances in sorted order. Checkout additionally takes cart/idempotency for the new order; callbacks must not lock cart after order. Full lock-order audit and deadlock retry policy needed before physical design approval.
Expiry worker and verified payment worker lock the same order/reservations and recheck authoritative DB time/state. Payment winner keeps committed reservation; expiry winner releases once. Late verified success remains financial truth but fulfillment is blocked pending approved re-reservation/manual review/refund policy. Never steal stock from another order or discard received money. Second successful attempt triggers overpayment review, not a second allocation.
Cancellation locks order/tasks/reservations then checks cutoff; stock release/refund request/outbox are idempotent. Cancellation status is independent of refund completion. Fulfillment validates scans and allocation atomically. Slot counters/locks prevent overbooking except authorized audited overrides.
Return creation locks order item and claims entitlement including pending cases. Completed-only counting permits overclaim. Rejected/withdrawn claims release per policy; inspection generates idempotent disposition ledger; damaged stock cannot become sellable.

## Async, security and operations
Outbox and business effect commit together; consumer receipt and effect commit together. Worker leases, bounded backoff and DLQ ownership support recovery. Webhook ACK follows verified durable inbox persistence under provider rules. Projections carry checkpoints and rebuild; availability projection never authorizes checkout.
Reconcile ledger/balance/reservations, paid/order, shipment quantities and settlement totals within SRS 15min baseline or approved schedule. Imports carry batch/source/checksum/schema/control totals and row reports.
Indexes proposed for balance keys, reservation expiry/status, ledger key/time, order customer/time/number, provider refs, due jobs, pending return claims and reconciliation exceptions; benchmark before approval.
UTC created_at, mutable versions, least-privilege DB identities, encrypted/masked/minimized PII, private media links and approved retention. Migration owner singular; expand/migrate/contract and restore/replay rehearsal required.

## Open decisions
PO/Finance/Ops: reservation TTL and boundary instant, late success, COD allocation lifetime, retry/new-order rules (BR-INV-02..03, Q-09/10).
Catalog/Ops/PO: warehouse allocation/transfer and MTO supply/backorder commitments (Q-04/07/08).
Finance/Business: VAT, price overlap, rounding and allocation (Q-11/12).
Marketing/Finance: quota hold/release (Q-13).
Business/Finance/Legal: return entitlement/refund gate/fees/maker-checker thresholds (Q-14..16).
Finance/Tech: provider uniqueness/replay/recovery (Q-09).
Legal/Security: retention/legal hold/regional hosting (Q-22/23).
Ops/Finance: quote/capacity guarantee and manual quote representation (Q-05/06, FR-CHK-12).
All due before the affected design/build; none approved.

## Verification plan and peer review
Planned: TS-CAT-01/TS-PDP-01 duplicate SKU/tuple and archive reuse; TS-CHK-01 synchronized last-unit race; TS-CHK-02 rollback/no orphans/timeout replay/fingerprint mismatch; TS-CHK-03 quote invalidation; TS-PAY-01..04 forged/duplicate/reordered/mismatched events; expiry-vs-payment barrier; TS-CAN-01 cancellation versus pick/payment; UC-10 reserved-stock adjustments and maker/checker separation; TS-PAY-05 concurrent/unknown refunds; TS-FUL-03 quantity bounds; TS-RET-01/02 pending entitlement/damaged stock; TS-PRM-01 quota race; TS-REC-01 settlement replay; crash recovery and TS-DR-01 restore/replay; TS-SEC-01/02 owner/warehouse scopes.
BA peer review endorsed invariant alignment and highlighted stable-ID canonicalization and MTO gap. UI peer review covered quote invalidation, availability freshness, late-payment language and server-only truth. Database reviewed Lead API outline; comments incorporated there.
FILES CHANGED: this proposal persisted by coordinator. TESTS: SRS/peer review only; none executed against a database. DEPENDENCIES: business policies, approved ADR, physical schema/OpenAPI plus backend/frontend/QA review. RISKS: unresolved policies listed above. STATUS: REVIEW, no implementation approval.

