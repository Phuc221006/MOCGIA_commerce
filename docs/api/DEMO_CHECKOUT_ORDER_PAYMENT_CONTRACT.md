# Demo checkout order and payment contract

Status: bounded classroom-demo contract for Issue #2. SRS v1.0 is pending approval; this is not an approval of an ADR.

## Scope and assumptions

SRS refs: FR-CHK-01..05, 07..10; FR-PAY-01..06; FR-ORD-01; BR-INV-01..03, BR-CHK-01..02, BR-PAY-01..03, BR-ORD-01..02; UC-04 and UC-05.

Guest checkout is approved in the current Q-02 record. The following are **provisional demo assumptions**, not SRS approval: one synthetic in-stock SKU; VND; a fixed, clearly labelled demo delivery fee of 50,000 VND; a 15-minute reservation; COD and a QA/demo-only simulator. No real PSP, card data, provider credential, refund, fulfillment, or admin flow is in this slice.

`amount` fields are integer VND. The server ignores/rejects client prices, totals, stock and payment-success claims. Existing cart rules remain unchanged: cart has no reservation and uses the opaque `MG_CART` cookie. Its path must cover `/api/v1` for checkout. Mutations retain existing CSRF/origin controls. `Idempotency-Key` is a required opaque request header for order and payment-attempt creation; a materially different reuse returns `409`.

## Endpoints

### `POST /api/v1/checkout/quote`

Uses the active guest or authenticated cart. Request contains contact and shipping fields only: `fullName`, `phone`, `email`, and `address` (`line1`, `ward`, `province`); an authenticated caller may instead send `addressId`. The response is a short-lived server quote with `quoteId`, `cartFingerprint`, item snapshots, `subtotal`, `shippingFee`, `total`, `currency`, `expiresAt`, and `shippingLabel: "Phí giao hàng demo"`. It never returns raw inventory quantities. Field errors use the shared envelope; unavailable/changed lines are `409`.

### `POST /api/v1/orders`

Creates order, item snapshots and inventory reservation atomically from the active cart. Body contains `quoteId`, `paymentMethod` (`COD` or `SIMULATOR`), `termsAccepted: true`, and no amount/price fields. A request includes `Idempotency-Key`. Response is `201` (or original `200` replay): `{orderNumber, orderStatus, paymentStatus, total, currency, reservationExpiresAt, guestAccessToken?}`. The guest token is stored hashed. The server may return the same capability on a same-key replay only after proving the same active guest-cart owner, so a timeout after commit remains recoverable. Failure rolls back order/reservation. COD creates `CONFIRMED`/`UNPAID`; simulator creates `PENDING_PAYMENT`/`PENDING`.

### Read and payment endpoints

- `GET /api/v1/orders/{orderNumber}`: owner access, or a guest `X-Guest-Order-Token`; invalid/non-owner is an indistinguishable `404`. Returns server snapshot/status.
- `GET /api/v1/orders`: authenticated caller's paginated history only; guests get `401`.
- `POST /api/v1/orders/{orderNumber}/payments`: owner/valid guest token creates an eligible simulator retry. Requires `Idempotency-Key`; every retry is a separate attempt with unique provider reference. COD has no online attempt.
- `POST /api/v1/demo/payments/{attemptId}/events`: only with explicit QA/demo profile. Takes `SUCCEEDED`, `FAILED`, or `CANCELLED`; server verifies demo signature/token before applying. Provider event ID is unique; replay is no-op success. Browser redirects/query strings cannot set success. `SUCCEEDED` must match order/VND/amount, then confirms reservation/order once.

Expired reservations release exactly once. Expiry and payment serialize on the reservation/order; late payment must not recreate or consume released stock.

## State boundaries

| Concern | Demo states |
| --- | --- |
| Order | `PENDING_PAYMENT`, `CONFIRMED`, `EXPIRED` |
| Payment | `UNPAID`, `PENDING`, `PAID`, `FAILED`, `CANCELLED` |
| Payment attempt | `PENDING`, `SUCCEEDED`, `FAILED`, `CANCELLED`, `EXPIRED` |
| Reservation | `ACTIVE`, `CONSUMED`, `RELEASED`, `EXPIRED` |

Order, payment, fulfillment (`UNFULFILLED`), installation (`NOT_REQUIRED`), return (`NONE`) and refund (`NONE`) stay independent. An order snapshot is never rebuilt from later cart/catalog/address data.

## Acceptance checks

- Same order key creates one order/reservation; changed reuse is conflict.
- Concurrent checkout cannot reserve over ATP; `on_hand - reserved - blocked >= 0`.
- A replayed event cannot repeat a transition; failed verification/amount/currency cannot pay.
- A guest token cannot disclose a different order; a customer can only list/read their own orders.
