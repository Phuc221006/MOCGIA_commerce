# Admin Order Management and COD Contract

Status: implemented on `feature/mg-021-order-management`; SRS v1.0 remains pending approval.

Base URL: `/api/v1/admin/orders`. All endpoints require a valid staff JWT after MFA, and server-side RBAC.

## Read APIs

- `GET /api/v1/admin/orders?q=&status=&fulfillmentStatus=&page=0&pageSize=20`
  - Zero-based `page`; `pageSize` is bounded by the controller.
  - `q` searches order number; `status` filters `order_status`; `fulfillmentStatus` filters `fulfillment_status`.
  - Response: `{items:[{orderNumber,orderStatus,paymentStatus,paymentMethod,fulfillmentStatus,total,currency,createdAt}],page,size,total,totalPages}`.
- `GET /api/v1/admin/orders/{number}`
  - Response includes the authoritative order snapshot, item snapshots, shipping snapshot, totals, reservation expiry and `events` (`[{eventType,details,createdAt}]` from `order_event`).
  - Accessing detail records `ORDER_PII_ACCESSED`; list responses do not expose customer PII.

Read permission: `ADMIN`, `OPERATIONS`, `WAREHOUSE`, `CUSTOMER_SERVICE`.

## Fulfillment and cancellation

- `POST /api/v1/admin/orders/{number}/fulfillment`, body `{ "status": "PREPARING|SHIPPING|DELIVERED" }`.
- `POST /api/v1/admin/orders/{number}/cancel`.

Allowed fulfillment transitions are `UNFULFILLED -> PREPARING -> SHIPPING -> DELIVERED`; only confirmed orders can advance. Cancellation is idempotent, permitted only for `PENDING_PAYMENT` or `CONFIRMED` orders before shipping, and releases active reservations through the existing inventory service. A consumed reservation is restored to `on_hand` exactly once and becomes `RELEASED`; a repeated cancellation cannot restock it again. Paid-order cancellation returns `REFUND_REQUIRED`; automatic refund is out of scope.

Mutation permission: `ADMIN`, `OPERATIONS`.

## COD reconciliation

- `POST /api/v1/admin/orders/{number}/cod-reconciliation`
- Headers: `Idempotency-Key` (required), optional `X-Correlation-Id`.
- Body: `{ "receivedAmount": 150000, "note": "cash received" }`.

The order must be COD, `CONFIRMED`, `DELIVERED`, unpaid, and the received amount must equal the authoritative order total. A successful reconciliation sets only `payment_status=PAID`, records an immutable `cod_reconciliation` row, emits `COD_RECONCILED`, and writes an audit event. `DELIVERED` never implies `PAID`. Idempotency is scoped to the key plus order, amount, actor and request payload (`note`); an exact replay returns the existing result, while reuse with a different order, amount, actor or payload is rejected. A null, blank or overlong note is invalid.

COD reconciliation permission: `ADMIN`, `OPERATIONS`. It is not available to `WAREHOUSE`, `CUSTOMER_SERVICE`, customers or pre-auth staff tokens.

## State and dashboard rules

Captured COD revenue is filtered by the immutable `cod_reconciliation.created_at` timestamp in the selected range, not by order creation time. Simulator totals remain separate from real captured money.

`order_status`, `payment_status` and `fulfillment_status` remain independent. Dashboard captured real money includes only confirmed COD orders with `payment_status=PAID`; simulator totals remain separate and never count as real revenue. Migration `V10__order_management_cod.sql` adds supported cancelled/fulfillment states and the immutable reconciliation table; V1–V9 are unchanged.

