-- MG-015 cart stores customer intent only; current price and ATP remain Pricing/Inventory authority.
CREATE TABLE cart (
    id uuid PRIMARY KEY,
    customer_id uuid REFERENCES app_user(id),
    guest_token_hash char(64) UNIQUE CHECK (guest_token_hash IS NULL OR guest_token_hash ~ '^[0-9a-f]{64}$'),
    status varchar(16) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','MERGED','EXPIRED')),
    merged_into_cart_id uuid REFERENCES cart(id),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    version bigint NOT NULL DEFAULT 0 CHECK (version >= 0),
    CONSTRAINT ck_cart_owner CHECK ((customer_id IS NOT NULL) <> (guest_token_hash IS NOT NULL)),
    CONSTRAINT ck_cart_expiry CHECK (expires_at > created_at),
    CONSTRAINT ck_cart_merge CHECK (
        (status = 'MERGED' AND customer_id IS NULL AND merged_into_cart_id IS NOT NULL AND merged_into_cart_id <> id)
        OR (status <> 'MERGED' AND merged_into_cart_id IS NULL)
    )
);
CREATE UNIQUE INDEX uq_cart_active_customer ON cart(customer_id) WHERE status='ACTIVE';
CREATE INDEX ix_cart_expiry ON cart(status,expires_at);
CREATE INDEX ix_cart_merge_target ON cart(merged_into_cart_id) WHERE merged_into_cart_id IS NOT NULL;

CREATE TABLE cart_item (
    id uuid PRIMARY KEY,
    cart_id uuid NOT NULL REFERENCES cart(id) ON DELETE CASCADE,
    sku_id uuid NOT NULL REFERENCES sku(id),
    quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 10),
    -- Informational server-observed display history, never the source for current prices or totals.
    last_seen_unit_price numeric(19,0) CHECK (last_seen_unit_price IS NULL OR last_seen_unit_price >= 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT uq_cart_item_sku UNIQUE(cart_id,sku_id)
);
CREATE INDEX ix_cart_item_sku ON cart_item(sku_id);
