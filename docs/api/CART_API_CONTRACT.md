# Cart API contract — MG-015

Status: IMPLEMENTED (2026-11-17). Cart stores customer intent only; price and availability are revalidated by the server on every read and mutation.

## Endpoints

- `GET /api/v1/cart` — active guest or authenticated cart.
- `POST /api/v1/cart/items` — `{ "skuId": "uuid", "quantity": 1 }`.
- `PATCH /api/v1/cart/items/{itemId}` — `{ "quantity": 1 }`.
- `DELETE /api/v1/cart/items/{itemId}` and `DELETE /api/v1/cart`.
- `POST /api/v1/cart/merge` — authenticated only; merges `MG_CART`.

Client price, discount, subtotal, total and inventory fields are rejected. Responses contain server-authoritative current prices, subtotals, qualitative availability and warnings. Raw inventory balances are never returned.

Guest carts use an opaque HttpOnly `MG_CART` cookie; only its SHA-256 hash is stored. Authenticated carts derive ownership from the JWT subject. Same-SKU lines are summed and capped at 10; distinct lines are preserved up to 50. Merge is transactional, deterministic, idempotent and leaves a guest merge tombstone.

Cart reads and mutations never reserve or decrement inventory. Shipping, installation and checkout totals are deferred.
