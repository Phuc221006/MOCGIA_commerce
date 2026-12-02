# MG-015 Cart schema

Task: MG-015-DB. Owner: Codex Database. Reviewer: Codex Integration Lead / Backend. Date: 2026-11-17.

SRS references: sections 3.2 and 6.5; FR-CAR-01..04, BR-CAR-01 and BR-CHK-01. SRS v1.0 remains pending approval. Guest Checkout is approved by the Product Owner (DEC-039).

## Repository prerequisite

The inspected migration directory contains only `V1__auth_foundation.sql`. It defines `app_user` but no Product, SKU, price or inventory tables. The MG-013 schema document is a proposal, not applied DDL. A cart cannot have a valid SKU foreign key or read authoritative PostgreSQL prices/inventory until that prerequisite exists. V2 must not silently introduce a mock catalog as production truth.

The cart schema below is ready for review. Its SKU foreign key depends on the reviewed Catalog foundation. No V1 modification or destructive database operation is required.

## Tables and invariants

`cart`: UUID primary key; nullable `customer_id` referencing `app_user(id)`; nullable SHA-256 `guest_token_hash`; status (`ACTIVE`, `MERGED`, `EXPIRED`); timestamps; optional expiry; nonnegative version.

- Exactly one of customer identity or guest-token hash owns a cart.
- A customer has at most one ACTIVE cart (partial unique index).
- A guest-token hash is globally unique and has 64 lowercase hexadecimal characters. Raw tokens are never stored.
- Consumed guest rows remain `MERGED` so a repeated merge cannot apply quantities again. The service must transition status and mutate item rows in one transaction.
- IDs identify records; ownership must always be derived from the authenticated principal or a matching opaque guest-token hash.

`cart_item`: UUID primary key; `cart_id` foreign key; `sku_id` stable UUID; positive integer quantity; timestamps; nullable informational `last_seen_unit_price numeric(19,0)`.

- Unique `(cart_id, sku_id)` prevents duplicate lines.
- The reviewed Catalog prerequisite must supply `sku(id)` and use logical deletion so unavailable/discontinued lines retain identity.
- A future hard deletion must be restricted by the FK; a SKU missing from an imported source is an unavailable display state, never a reason to silently delete intent.
- Quantity has a database lower bound. Configured SKU/max-order and current ATP limits are authoritative service validation; the database cannot encode those changing cross-module rules in a constant CHECK.
- `last_seen_unit_price` is server-written display history for change detection. It is nullable and nonnegative; it never supplies the current unit price or cart totals.
- No total, promotion, shipping/install fee, reservation or stock adjustment is stored in cart rows.

## Indexes and transactions

Primary keys index both UUID identities. Unique guest hash supports guest lookup; the partial active-customer index supports account lookup. Unique `(cart_id, sku_id)` supports cart lines and serialized upserts. Add `sku_id` index for FK maintenance and SKU impact queries.

Cart mutations and merge lock their cart rows. A merge locks customer and guest carts in a deterministic order, checks guest status, combines lines with overflow-safe arithmetic, validates current quantity/availability, then marks the guest `MERGED` in the same transaction. Repeated restoration must read the committed consumed state. The unique active-customer index is the final guard for concurrent first-cart creation.

Revalidation should use one database observation instant/read snapshot for price and availability. No cart operation updates InventoryBalance or creates reservations. Price-history rows remain owned by Pricing.

## Verification plan

Run the next Flyway migration over existing V1 and from empty PostgreSQL. Verify ownership XOR, user FK, unique active account cart, unique token hash, unique SKU line, positive quantity, nonnegative snapshot/version and the Catalog SKU FK. Exercise concurrent cart creation and repeated merge in backend PostgreSQL integration tests. H2 is not an accepted substitute.

Status: APPROVED FOR IMPLEMENTATION; Catalog prerequisite (V2__catalog_foundation.sql) is now in place and verified. The next migration will be V4__cart_foundation.sql (or V3 if demo migrations are isolated). Ready for Codex database migration and entity mapping.
