# Demo checkout order payment implemented schema

TASK: DEMO-1201-DB. Owner: Database subagent under Codex Integration Lead. SRS references: FR-CHK-01/05/07/08, FR-PAY-02..06, FR-ORD-01/04, BR-PRC-02, BR-CHK-01/02, BR-INV-01..03, BR-PAY-01/02, BR-ORD-01/02, UC-04/05. SRS v1.0 approval remains pending.

## Migration and data dictionary

`V5__demo_checkout_orders_payments.sql` is a forward structural migration after V4. It changes no earlier migration bytes and inserts no business records or credentials. The approved guest path is retained; fee, TTL, COD behavior and simulated stock consumption are provisional classroom-demo assumptions in the bounded contract.

- `commerce_order`: UUID identity, random friendly unique order number, exactly one owner (`customer_id` or SHA-256 `guest_token_hash`), hashed `idempotency_scope` and key unique together, request fingerprint, immutable shipping snapshot, exact whole-dong VND subtotal/shipping/total, original reservation deadline and timestamps. Optional `cart_id ON DELETE SET NULL` allows the existing expired-cart cleanup without losing the order. Authentication identity and guest order access remain service checks.
- `order_item`: retained SKU FK plus SKU code, product name, variant and image snapshots; quantity 1..10; exact unit price and line subtotal equality. Discount and tax are explicit zero-valued demo amounts. One row per order/SKU. Updates and deletes are prohibited.
- `payment_attempt`: order FK, per-order idempotency key, globally unique synthetic provider reference, exact VND amount, expiry and status. Identity/amount/expiry are immutable. Only a pending attempt can transition to terminal; one succeeded attempt is allowed per order. Retry inserts another row.
- `payment_event`: globally unique provider event ID, attempt FK, SHA-256 payload fingerprint, event status and time. Append-only. Signature verification and order/amount/currency matching are backend responsibilities before insert or transition.
- `inventory_reservation`: order/SKU/warehouse composite key, order-item and inventory-balance FKs, quantity, original expiry, status and timestamps. It retains released, expired and consumed allocations. Existing V2 checks continue to enforce nonnegative reserved/on-hand/blocked and generated ATP.
- `order_event`: append-only timestamped event type and JSON object details per order, for creation/payment/expiry audit.

Orders preserve independent order, payment, fulfillment, installation, return and refund columns. The latter four are bounded to `UNFULFILLED`, `NOT_REQUIRED`, `NONE`, `NONE` in this slice. Snapshot changes and hard order/payment/event deletion are rejected; status transitions stay in the backend state machine. Lookup indexes cover customer history, unpaid expiry work, order/payment timelines and inventory balances.

## Inventory transaction contract

`InventoryService.reserve(UUID orderId, List<ReservationLine> lines, Instant expiresAt)`, `release(UUID orderId)` and `consume(UUID orderId)` are transactional. `ReservationLine` contains `UUID skuId` and integer `quantity`.

Every mutation locks the order first. Reserve locks balance rows in deterministic SKU/warehouse order, checks active published stock SKUs, compares requested quantities with the immutable order items, and allocates only existing public sellable ATP. The order deadline caps the requested expiry. Same-line replay never increments reserved twice. A released allocation may be reacquired only while unexpired and only at the original warehouses with sufficient ATP; changed lines or expired allocations return conflict. No stock is fabricated for made-to-order or transfer SKUs.

Release decrements reserved once and marks `RELEASED` or `EXPIRED` according to the deadline. Consume decrements both reserved and on-hand once, marks `CONSUMED`, and rejects released/expired stock. This is demo stock consumption at simulated payment success, not a physical fulfillment workflow. Release after consume does nothing. Concurrent expiry/payment is serialized by the same order lock; backend must use that lock for its order/payment transition and call the service in the same transaction.

## Verification

Executed with JDK 21.0.10 and PostgreSQL 17.12 at the existing isolated QA database `mocgia_qa_004b` on port 55433: `mvnw.cmd -q -Dtest=InventoryReservationIntegrationTest test` exited 0. Surefire reports **5 tests, 0 failures, 0 errors, 0 skipped**. Flyway validated V1–V5 and applied V5 successfully. Test fixture mutations were rolled back.

Checks cover reserve replay, release replay, retry reacquisition, consume replay, release after consume, changed reservation lines, stock shortage with nonnegative ATP, expired consume/reacquisition rejection, and immutable order snapshot. Preliminary attempts were blocked by a corrected local secret-file relative path and an in-progress backend compilation dependency; neither was reported as a pass. A concurrent end-to-end checkout/payment/expiry race remains with integration QA.

No development database, table history, volume or database was reset or deleted.

## Limits

The backend owns payment verification, checkout quote fingerprinting, legal transition/audit events and ownership. This migration does not implement shipping rules, fulfillment allocation, refunds, real providers or production reconciliation. Retry keeps its original warehouse allocation; a future fulfillment allocator can support warehouse reassignment while preserving an explicit allocation history.
