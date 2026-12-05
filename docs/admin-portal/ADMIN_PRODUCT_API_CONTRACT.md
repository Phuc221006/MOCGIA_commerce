# MG-018 Admin Product API Contract

Status: backend implementation contract. All endpoints require a fully authenticated staff JWT (`admin_mfa=true`) and use server-side permissions. No V8 migration is required; the API reuses the V2 catalog tables and V7 admin security.

## Permissions

- `admin:catalog:read`: ADMIN and OPERATIONS; read-only catalog views for WAREHOUSE and CUSTOMER_SERVICE are deferred.
- `admin:catalog:write`: ADMIN and OPERATIONS.
- `admin:pricing:write`: ADMIN and OPERATIONS.

## Categories

`GET /api/v1/admin/categories?search=&includeArchived=false`, `GET /api/v1/admin/categories/{id}`,
`POST /api/v1/admin/categories`, `PUT /api/v1/admin/categories/{id}`, `POST /api/v1/admin/categories/{id}/reorder`, and `POST /api/v1/admin/categories/{id}/archive`.

Category requests use `{code, slug, name, parentId, displayOrder}`. Code and slug are unique; parent cycles and archiving a category referenced by a published product are rejected.

## Products and SKUs

`GET /api/v1/admin/products?page=0&pageSize=20&search=&status=` and `GET /api/v1/admin/products/{id}` provide management views. `POST /api/v1/admin/products` creates DRAFT; `PUT /api/v1/admin/products/{id}` requires `version`; `POST /{id}/publish` and `POST /{id}/archive` transition lifecycle state. Generic PATCH is not exposed.

SKU endpoints are `GET /products/{id}/skus`, `POST /products/{id}/skus`, `PUT /skus/{id}` (identity fields immutable), `POST /skus/{id}/activate`, and `POST /skus/{id}/discontinue`. The database validates SKU code, variant uniqueness, dimensions and immutable identity.

## Media and pricing

Media endpoints are `GET /products/{id}/media`, `POST /products/{id}/media`, `POST /media/{id}/cover`, `POST /media/{id}/reorder`, and `DELETE /media/{id}`. The MVP accepts an already-managed HTTPS asset URL plus dimensions and alt text; it does not fetch arbitrary URLs or accept file/SVG/HTML uploads.

Pricing endpoints are `GET /skus/{id}/prices`, `POST /skus/{id}/prices`. A new interval never overwrites history; PostgreSQL exclusion and history triggers reject overlap or mutation.

Stable errors include `MFA_REQUIRED`, `INSUFFICIENT_PERMISSION`, `VERSION_CONFLICT`, `PUBLISH_NOT_READY`, `CATEGORY_CYCLE`, `CATEGORY_IN_USE`, `SKU_IDENTITY_IMMUTABLE`, `INVALID_MEDIA_URL`, and `PRICE_OVERLAP`.

Every mutation writes an append-only audit event with actor, action, resource, correlation ID and filtered metadata.
