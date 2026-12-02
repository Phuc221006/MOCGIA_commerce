# Demo checkout order payment ERD

Status: bounded implementation model for Issue #2; not an approved production ERD.

```mermaid
erDiagram
  customer ||--o{ commerce_order : owns
  commerce_order ||--|{ order_item : snapshots
  commerce_order ||--o{ payment_attempt : has
  payment_attempt ||--o{ payment_event : receives
  commerce_order ||--|{ inventory_reservation : holds
  sku ||--o{ order_item : ordered_as
  sku ||--o{ inventory_reservation : reserved_from
  inventory_balance ||--o{ inventory_reservation : protects
```

`commerce_order` stores its unique public number, optional customer, hashed guest token, idempotency/request hash, contact/shipping JSON snapshot, VND totals, independent statuses and expiry. `order_item` freezes SKU code/name/price/quantity. `payment_attempt` has unique `(order, idempotency key)` and provider reference; `payment_event` has unique provider event ID. `inventory_reservation` is per order/SKU with positive quantity/status/expiry. Money is nonnegative; no hard deletion cascade applies to order/payment facts.
