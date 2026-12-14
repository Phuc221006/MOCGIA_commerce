# MG-018B Admin Product API Contract

Status: implementation contract, amended by MG-ADMIN (2026-12-14). Endpoints require a fully authenticated staff JWT; staff password-only sessions follow the approved authentication policy. Authorization is enforced server-side.

## Permissions

- `admin:catalog:read`: ADMIN, OPERATIONS and WAREHOUSE.
- `admin:catalog:write`: ADMIN and OPERATIONS.
- `admin:catalog:delete`: ADMIN only; limited to eligible DRAFT products.
- `admin:pricing:read`: ADMIN, OPERATIONS and CUSTOMER_SERVICE.
- `admin:pricing:write`: ADMIN and OPERATIONS.

ADMIN and OPERATIONS can manage catalog data and product pricing. WAREHOUSE remains read-only for catalog. Customer and pre-auth tokens cannot call Admin APIs.

## Response and pagination

Successful responses use the existing `Envelope` wrapper. DTO fields are camelCase. Product list pagination is zero-based: `page >= 0`, `1 <= pageSize <= 100`; the response contains `items`, `page`, `pageSize`, `total`, `totalItems`, `totalPages`, and `counts`. Search accepts `q` or compatibility alias `search`; status accepts `DRAFT`, `PUBLISHED`, or `ARCHIVED`.

## Categories

`GET /api/v1/admin/categories?q=&search=&includeArchived=false`, `GET /api/v1/admin/categories/{id}`, `POST /api/v1/admin/categories`, `PUT /api/v1/admin/categories/{id}`, `POST /api/v1/admin/categories/{id}/reorder`, `POST /api/v1/admin/categories/{id}/archive`, and `DELETE /api/v1/admin/categories/{id}`.

Permanent category deletion is ADMIN-only (`admin:catalog:delete`). It is allowed only when the category has no products in any lifecycle state and no child categories. The service locks the category row, checks those references, and relies on database foreign keys as a final guard against other references and concurrent inserts. It never cascades product or business data. In-use or otherwise referenced categories return HTTP 409 (`CATEGORY_DELETE_IN_USE` or `CATEGORY_DELETE_RESTRICTED`); a successful delete returns `{ "status": "DELETED" }` and writes a `CATEGORY_DELETED` audit event with actor, category ID, timestamp, and request correlation ID.

Requests use `{code, slug, name, parentId, displayOrder}`. Code and slug are unique; parent cycles and archiving a category referenced by a published product are rejected.

## Products and SKUs

`GET /api/v1/admin/products?page=0&pageSize=20&q=&status=&categoryId=` and `GET /api/v1/admin/products/{id}` provide management views. `page` is zero-based and `categoryId` filters server-side by the product category. `POST /api/v1/admin/products` creates DRAFT; `PUT /api/v1/admin/products/{id}` requires `version` and accepts `roomIds`, `styleIds`, `warranty`, `careInstructions`, and `requiredAttributeIds`; `POST /api/v1/admin/products/{id}/publish` publishes, `POST /api/v1/admin/products/{id}/archive` stops selling (status `ARCHIVED`), and `DELETE /api/v1/admin/products/{id}` permanently deletes only an eligible DRAFT product. Generic PATCH is not exposed.

Permanent product deletion is ADMIN-only and allowed only while the product is DRAFT and has no SKU, order/cart references, reservation, inventory balance/ledger/adjustment, or price history. The current schema protects SKU identity and price history from deletion, so products with any SKU are rejected with HTTP 409 and a recommendation to stop selling. The operation explicitly removes only this product's media associations and attribute assignments, then the product row, in one transaction. Physical media files are retained because managed URLs may be shared by multiple products. No business rows are cascaded or deleted. Unexpected foreign-key restrictions return HTTP 409. A `PRODUCT_DELETED` audit event is retained with the actor, product ID, timestamp and correlation ID.

SKU endpoints are `GET /api/v1/admin/products/{id}/skus`, `POST /api/v1/admin/products/{id}/skus`, `PUT /api/v1/admin/skus/{id}`, `POST /api/v1/admin/skus/{id}/activate`, and `POST /api/v1/admin/skus/{id}/discontinue`. SKU identity is immutable; database constraints validate uniqueness and dimensions.

`GET /api/v1/admin/attributes` returns attribute definitions with nested `{id, code, label, required, values[]}`. Product detail includes `requiredAttributeIds`.

## Media

`GET /api/v1/admin/products/{id}/media`, multipart `POST /api/v1/admin/products/{id}/media` (`file`, `alt`, optional `skuId`), `PUT /api/v1/admin/products/{id}/media/reorder` (`{orderedIds}`), `PUT /api/v1/admin/media/{id}`, `POST /api/v1/admin/media/{id}/cover`, `POST /api/v1/admin/media/{id}/reorder`, and `DELETE /api/v1/admin/media/{id}`.

Upload accepts JPG/JPEG, PNG and WebP only. The backend validates declared MIME, magic bytes, dimensions and a 10 MiB limit, generates a UUID filename, stores outside Git, and serves `/api/v1/admin/media/assets/{filename}`. SVG/HTML, path traversal and arbitrary remote URL fetching are rejected. Existing HTTPS-managed media remains supported.

## Pricing

Canonical endpoints are `GET /api/v1/admin/skus/{id}/prices` and `POST /api/v1/admin/skus/{id}/prices`. A new interval never overwrites history; currency is VND and PostgreSQL constraints reject overlap or mutation. The frontend must not use the legacy `/pricing` path.

## Errors and audit

Stable errors include `MFA_REQUIRED`, `INSUFFICIENT_PERMISSION`, `VERSION_CONFLICT`, `PUBLISH_NOT_READY`, `PRODUCT_DELETE_NOT_ELIGIBLE`, `PRODUCT_DELETE_HAS_HISTORY`, `PRODUCT_DELETE_HAS_SKUS`, `PRODUCT_DELETE_RESTRICTED`, `CATEGORY_CYCLE`, `CATEGORY_IN_USE`, `CATEGORY_DUPLICATE`, `INVALID_CATEGORY`, `SKU_INVALID_OR_DUPLICATE`, `SKU_IDENTITY_IMMUTABLE`, `MEDIA_TYPE_INVALID`, `MEDIA_SIZE_INVALID`, `MEDIA_CONTENT_INVALID`, `MEDIA_PATH_INVALID`, `MEDIA_STORAGE_ERROR`, `PRICE_OVERLAP`, and `INVALID_REQUEST`.

Every mutation writes an append-only audit event with actor, action, resource, timestamp, correlation ID and filtered metadata. Secrets, tokens and raw sensitive PII are not written.

## Frontend handoff

Antigravity must align `admin-product-api.ts` to PUT for update/reorder operations, use `q` or supported `search`, use `/skus/{id}/prices`, consume camelCase envelopes, and use the multipart media contract above. Backend source and contract are handed off with the MG-018B commit SHA.
