# Product lifecycle — MG-018

Products are created as `DRAFT`, become `PUBLISHED` only after an active category, active SKU, current VND storefront price, cover/media and inventory balance exist, and stop selling through `ARCHIVED`, which is hidden from the Storefront. Under Product Owner approval MG-ADMIN (2026-12-14), ADMIN may permanently delete only a DRAFT product with no SKU or business references. Products with SKUs, orders/cart references, reservations, inventory records, or price history cannot be hard-deleted; the API recommends stopping sales to preserve history. No business data is cascade-deleted.

Updates require the current `version` and increment it atomically. `sku_code`, SKU identity and price history are immutable. SKU state transitions are `DRAFT -> ACTIVE -> DISCONTINUED`; database guards preserve order history.

Media is an association to a managed HTTPS asset in this slice. Local upload/object-storage adapters and inventory adjustment/Maker-Checker are deferred to the approved later slices.
