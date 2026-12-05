# Product lifecycle — MG-018

Products are created as `DRAFT`, become `PUBLISHED` only after an active category, active SKU, current VND storefront price, cover/media and inventory balance exist, and may only leave publication through `ARCHIVED`. Archive is reversible only through a future approved workflow; hard delete is not exposed.

Updates require the current `version` and increment it atomically. `sku_code`, SKU identity and price history are immutable. SKU state transitions are `DRAFT -> ACTIVE -> DISCONTINUED`; database guards preserve order history.

Media is an association to a managed HTTPS asset in this slice. Local upload/object-storage adapters and inventory adjustment/Maker-Checker are deferred to the approved later slices.
