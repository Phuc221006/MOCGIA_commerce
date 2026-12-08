# Admin Dashboard API Contract — MG-019A

Status: implemented read-only backend contract, pending Product Owner confirmation of the proposed role matrix. No SRS v1.0 approval is implied.

## Common rules

- Base URL: `/api/v1/admin/dashboard`.
- Every endpoint requires a fully authenticated staff JWT (`admin_mfa=true`). Customer JWTs, pre-auth tokens and unauthenticated requests are rejected by server-side authorization.
- Date parameters are optional ISO calendar dates: `from=YYYY-MM-DD`, `to=YYYY-MM-DD`. The interval is inclusive by calendar day and evaluated as `[from 00:00, (to + 1 day) 00:00)` in `Asia/Ho_Chi_Minh`. Default is the last 30 calendar days including today. Maximum range is 367 calendar days.
- `limit` is an integer from 1 to 100. Defaults: top products 10, recent orders 20, inventory alerts 50.
- Money is VND and serialized as numeric values with no floating-point calculation. Responses use the existing `{ "data": ... }` envelope.
- No dashboard response contains customer email, phone, address or other PII.

## Metric definitions

- Ordered GMV: `sum(commerce_order.total)` for `order_status=CONFIRMED` in the selected period. COD is included even while `payment_status=UNPAID`; this is order value, not cash collected.
- Captured real money: explicitly unsupported (`supported=false`) because V1–V8 contain only `COD` and QA/demo `SIMULATOR`; there is no verified real-gateway capture or COD reconciliation table.
- Outstanding COD: confirmed COD orders with `payment_status=UNPAID`, summed by order total.
- Simulated paid: confirmed SIMULATOR orders with `payment_status=PAID`, kept separate from real money.
- Order count and average order value: confirmed orders and Ordered GMV divided by confirmed order count; zero orders return zero AOV. VND AOV is rounded to scale 0 using `RoundingMode.HALF_UP` (nearest đồng; `.5` rounds upward).
- Status distribution: all orders in the period grouped by `PENDING_PAYMENT`, `CONFIRMED`, `EXPIRED`.
- Top products: confirmed-order `order_item.quantity` and snapshot `order_item.subtotal`, grouped by current SKU product identity. Order snapshots remain authoritative for name, SKU code, quantity and price.
- Inventory alerts: active SKUs of published products in active/public warehouses where aggregated generated `available_to_promise` is `<= 3`. No inventory mutation is performed.

## Endpoints

### `GET /summary`

Returns `period`, `orderedGmv`, `capturedRealMoney`, `outstandingCod`, `simulatedPaid`, `orderCount`, `averageOrderValue` and `publishedProductCount`. Amount metrics contain `{amount,currency,supported,reason}`; unsupported real capture has `amount=null` and an explicit reason.

### `GET /sales-trend`

Returns daily points `{date,orderedGmv,simulatedPaid,orderCount}` for the selected period.

### `GET /order-status`

Returns the period and zero-filled status rows for the three persisted order statuses.

### `GET /top-products?limit=10`

Returns `{productId,productName,units,orderedGmv}` ranked by units, then value.

### `GET /recent-orders?limit=20`

Returns non-PII order summaries `{orderNumber,orderStatus,paymentStatus,paymentMethod,total,currency,createdAt}`. This endpoint is not date-filtered; it returns the latest orders.

### `GET /inventory-alerts?limit=50`

Returns `{skuId,productId,skuCode,productName,fulfillmentType,availableToPromise}`.

## Approved permission matrix (ADM-06, 2026-12-08)

| Role | Summary / sales / top products | Order status / recent orders | Inventory alerts |
|---|---:|---:|---:|
| ADMIN | Yes | Yes | Yes |
| OPERATIONS | Yes | Yes | Yes |
| WAREHOUSE | No | Yes | Yes |
| CUSTOMER_SERVICE | No | Yes | No |
| CUSTOMER / pre-auth / anonymous | No | No | No |

Product Owner Phùng Khắc Phúc approved this matrix under `ADM-06`. WAREHOUSE and CUSTOMER_SERVICE may see individual order totals through recent orders, but never aggregate financial KPI metrics.

## Performance and schema boundary

Queries use existing indexes on `commerce_order(created_at...)`, `order_item(sku_id)`, `inventory_balance` primary key and catalog status indexes. Aggregations are separated by query so order-item/payment joins cannot multiply totals. No migration, index, payment state machine, inventory reservation or order state machine was changed. At higher order volume, add a dedicated time/status index only through a separately approved migration and benchmark.
