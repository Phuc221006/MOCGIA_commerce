-- DEMO-1201: structural order/payment/reservation storage; no business or credential seeds.
CREATE TABLE commerce_order (
    id uuid PRIMARY KEY,
    order_number varchar(40) NOT NULL UNIQUE CHECK (length(btrim(order_number)) > 0),
    customer_id uuid REFERENCES app_user(id),
    cart_id uuid REFERENCES cart(id) ON DELETE SET NULL,
    guest_token_hash char(64) CHECK (guest_token_hash IS NULL OR guest_token_hash ~ '^[0-9a-f]{64}$'),
    idempotency_scope char(64) NOT NULL CHECK (idempotency_scope ~ '^[0-9a-f]{64}$'),
    idempotency_key varchar(128) NOT NULL CHECK (length(btrim(idempotency_key)) > 0),
    request_hash char(64) NOT NULL CHECK (request_hash ~ '^[0-9a-f]{64}$'),
    shipping_snapshot jsonb NOT NULL CHECK (jsonb_typeof(shipping_snapshot) = 'object'),
    subtotal numeric(19,0) NOT NULL CHECK (subtotal >= 0),
    shipping_fee numeric(19,0) NOT NULL CHECK (shipping_fee >= 0),
    total numeric(19,0) NOT NULL CHECK (total = subtotal + shipping_fee),
    currency char(3) NOT NULL DEFAULT 'VND' CHECK (currency = 'VND'),
    order_status varchar(24) NOT NULL CHECK (order_status IN ('PENDING_PAYMENT','CONFIRMED','EXPIRED')),
    payment_status varchar(16) NOT NULL CHECK (payment_status IN ('PENDING','PAID','FAILED','CANCELLED','UNPAID')),
    payment_method varchar(16) NOT NULL CHECK (payment_method IN ('COD','SIMULATOR')),
    fulfillment_status varchar(24) NOT NULL DEFAULT 'UNFULFILLED' CHECK (fulfillment_status = 'UNFULFILLED'),
    installation_status varchar(24) NOT NULL DEFAULT 'NOT_REQUIRED' CHECK (installation_status = 'NOT_REQUIRED'),
    return_status varchar(16) NOT NULL DEFAULT 'NONE' CHECK (return_status = 'NONE'),
    refund_status varchar(16) NOT NULL DEFAULT 'NONE' CHECK (refund_status = 'NONE'),
    reservation_expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT ck_order_owner CHECK ((customer_id IS NOT NULL) <> (guest_token_hash IS NOT NULL)),
    CONSTRAINT ck_order_expiry CHECK (reservation_expires_at > created_at),
    UNIQUE (idempotency_scope,idempotency_key)
);
CREATE INDEX ix_order_customer_history ON commerce_order(customer_id,created_at DESC,id) WHERE customer_id IS NOT NULL;
CREATE INDEX ix_order_reservation_expiry ON commerce_order(reservation_expires_at,id) WHERE order_status IN ('PENDING_PAYMENT','CONFIRMED') AND payment_status <> 'PAID';

CREATE TABLE order_item (
    id uuid PRIMARY KEY,
    order_id uuid NOT NULL REFERENCES commerce_order(id),
    sku_id uuid NOT NULL REFERENCES sku(id),
    sku_code varchar(64) NOT NULL CHECK (length(btrim(sku_code)) > 0),
    product_name varchar(200) NOT NULL CHECK (length(btrim(product_name)) > 0),
    variant text,
    image_url text,
    quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 10),
    unit_price numeric(19,0) NOT NULL CHECK (unit_price >= 0),
    subtotal numeric(19,0) NOT NULL CHECK (subtotal = unit_price * quantity),
    discount_amount numeric(19,0) NOT NULL DEFAULT 0 CHECK (discount_amount = 0),
    tax_amount numeric(19,0) NOT NULL DEFAULT 0 CHECK (tax_amount = 0),
    UNIQUE (order_id,sku_id)
);
CREATE INDEX ix_order_item_sku ON order_item(sku_id);

CREATE TABLE payment_attempt (
    id uuid PRIMARY KEY,
    order_id uuid NOT NULL REFERENCES commerce_order(id),
    idempotency_key varchar(128) NOT NULL CHECK (length(btrim(idempotency_key)) > 0),
    provider_reference varchar(128) NOT NULL UNIQUE CHECK (length(btrim(provider_reference)) > 0),
    status varchar(16) NOT NULL CHECK (status IN ('PENDING','SUCCEEDED','FAILED','CANCELLED','EXPIRED')),
    amount numeric(19,0) NOT NULL CHECK (amount >= 0),
    currency char(3) NOT NULL DEFAULT 'VND' CHECK (currency = 'VND'),
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (order_id,idempotency_key),
    CHECK (expires_at > created_at)
);
CREATE INDEX ix_payment_attempt_order ON payment_attempt(order_id,created_at,id);
CREATE UNIQUE INDEX uq_payment_attempt_succeeded_order ON payment_attempt(order_id) WHERE status = 'SUCCEEDED';

CREATE TABLE payment_event (
    id uuid PRIMARY KEY,
    attempt_id uuid NOT NULL REFERENCES payment_attempt(id),
    provider_event_id varchar(128) NOT NULL UNIQUE CHECK (length(btrim(provider_event_id)) > 0),
    payload_hash char(64) NOT NULL CHECK (payload_hash ~ '^[0-9a-f]{64}$'),
    status varchar(16) NOT NULL CHECK (status IN ('SUCCEEDED','FAILED','CANCELLED')),
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_payment_event_attempt ON payment_event(attempt_id,created_at,id);

CREATE TABLE inventory_reservation (
    order_id uuid NOT NULL REFERENCES commerce_order(id),
    sku_id uuid NOT NULL,
    warehouse_id uuid NOT NULL,
    quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 10),
    status varchar(16) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','RELEASED','CONSUMED','EXPIRED')),
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (order_id,sku_id,warehouse_id),
    FOREIGN KEY (sku_id,warehouse_id) REFERENCES inventory_balance(sku_id,warehouse_id),
    FOREIGN KEY (order_id,sku_id) REFERENCES order_item(order_id,sku_id),
    CHECK (expires_at > created_at)
);
CREATE INDEX ix_reservation_balance ON inventory_reservation(sku_id,warehouse_id,status);

CREATE TABLE order_event (
    id uuid PRIMARY KEY,
    order_id uuid NOT NULL REFERENCES commerce_order(id),
    event_type varchar(64) NOT NULL CHECK (length(btrim(event_type)) > 0),
    details jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(details) = 'object'),
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_order_event_timeline ON order_event(order_id,created_at,id);

CREATE FUNCTION guard_order_snapshot() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        RAISE EXCEPTION 'orders cannot be deleted' USING ERRCODE = '23514';
    END IF;
    IF (to_jsonb(NEW) - ARRAY['cart_id','order_status','payment_status','fulfillment_status','installation_status','return_status','refund_status','updated_at'])
        IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['cart_id','order_status','payment_status','fulfillment_status','installation_status','return_status','refund_status','updated_at']) THEN
        RAISE EXCEPTION 'order snapshot is immutable' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER order_snapshot BEFORE UPDATE OR DELETE ON commerce_order FOR EACH ROW EXECUTE FUNCTION guard_order_snapshot();

CREATE FUNCTION prevent_commerce_history_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'commerce history is append-only' USING ERRCODE = '23514';
END $$;
CREATE TRIGGER order_item_snapshot BEFORE UPDATE OR DELETE ON order_item FOR EACH ROW EXECUTE FUNCTION prevent_commerce_history_change();
CREATE TRIGGER order_event_append_only BEFORE UPDATE OR DELETE ON order_event FOR EACH ROW EXECUTE FUNCTION prevent_commerce_history_change();
CREATE TRIGGER payment_event_append_only BEFORE UPDATE OR DELETE ON payment_event FOR EACH ROW EXECUTE FUNCTION prevent_commerce_history_change();

CREATE FUNCTION guard_payment_attempt() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        RAISE EXCEPTION 'payment attempts cannot be deleted' USING ERRCODE = '23514';
    END IF;
    IF (to_jsonb(NEW) - 'status') IS DISTINCT FROM (to_jsonb(OLD) - 'status') THEN
        RAISE EXCEPTION 'payment attempt identity and amount are immutable' USING ERRCODE = '23514';
    END IF;
    IF OLD.status <> 'PENDING' AND NEW.status <> OLD.status THEN
        RAISE EXCEPTION 'terminal payment attempt cannot change' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER payment_attempt_history BEFORE UPDATE OR DELETE ON payment_attempt FOR EACH ROW EXECUTE FUNCTION guard_payment_attempt();
