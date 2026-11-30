# MG-015 implemented cart schema

Task: MG015-DB. Owner: Codex Database. Reviewer: Integration Lead / Backend. Date: 2026-11-17.

SRS references: FR-CAR-01..04/09, BR-CAR-01, BR-CHK-01, BR-INV-01. SRS v1.0 remains pending approval. DEC-039 approves optional accounts and Guest Checkout.

## Migration and dependencies

`backend/src/main/resources/db/migration/schema/V4__cart_foundation.sql` follows existing auth V1 and Catalog V2; opt-in demo V3 remains separate. V1, V2 and V3 are unchanged. SKU and user foreign keys use the real MG-013B/MG-014 identities.

## Tables and constraints

`cart` has a UUID primary key; exactly one owner (`customer_id` or SHA-256 `guest_token_hash`); ACTIVE/MERGED/EXPIRED status; expiry, creation/update timestamps; and nonnegative version. Raw guest tokens are never persisted. The token digest is globally unique; a partial unique index permits one ACTIVE cart per customer. Status/expiry and merge-target indexes support lookup and expiration work.

A MERGED cart retains its guest token hash and references its authenticated destination through `merged_into_cart_id`; this tombstone lets the service reject cross-account replay and avoid quantity duplication. Self-merge is rejected. Destination ownership and transactional merge authorization remain service responsibilities.

`cart_item` has a UUID key and restricted SKU foreign key, unique `(cart_id,sku_id)`, quantity 1..10 and creation/update timestamps. A cart deletion cascades its intent lines; deleting a referenced SKU is restricted, preserving unavailable/discontinued line identity. `last_seen_unit_price numeric(19,0)` is nullable nonnegative server-observed display history only. Current unit price and totals must always be recomputed through PricingService.

No authoritative total, promotion, shipping/install fee, reservation, or stock adjustment is stored. There are no Inventory mutations or triggers.

## Transaction contract

Cart mutation holds its parent row lock before changing lines. Merge locks both carts in deterministic order and changes the target quantities and guest MERGED state in one transaction. Backend enforces configured SKU limits, current ATP advisory validation, maximum 50 distinct lines and ownership. The database maximum quantity is the approved hard cap of 10; a lower SKU max remains authoritative service validation.

Customer expiry must transition an expired ACTIVE row before creating its replacement because the partial unique index deliberately does not depend on wall-clock time. Guest hashes remain unique across tombstones. TTL refresh uses 14 days for guests and 30 days for customers according to the MG-015 handoff.

## Verification

Executed against PostgreSQL 17.12 in isolated database `mocgia_mg015_dbcheck` using `psql -v ON_ERROR_STOP=1`:

- Applied V1, V2, V3 demo, then V4 successfully with each migration in a transaction. Existing migration files were not modified.
- Thirteen negative constraint assertions passed: missing owner, both owners, duplicate ACTIVE customer cart, duplicate guest hash, malformed hash, duplicate cart SKU, zero quantity, quantity above 10, missing SKU FK, negative display price, negative version, invalid expiry, and MERGED without a target.
- Valid merge tombstone retained its guest-token digest and referenced the customer cart successfully. Assertion data was rolled back.

Main integration still needs Flyway/JUnit verification and concurrency/ownership/merge service tests. No H2 substitute was used.
