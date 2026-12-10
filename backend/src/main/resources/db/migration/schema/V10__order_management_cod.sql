-- MG-021: bounded order fulfillment states and auditable COD reconciliation.
ALTER TABLE commerce_order DROP CONSTRAINT IF EXISTS commerce_order_order_status_check;
ALTER TABLE commerce_order DROP CONSTRAINT IF EXISTS commerce_order_fulfillment_status_check;
ALTER TABLE commerce_order
    ADD CONSTRAINT ck_order_management_status CHECK (order_status IN ('PENDING_PAYMENT','CONFIRMED','EXPIRED','CANCELLED')),
    ADD CONSTRAINT ck_order_management_fulfillment CHECK (fulfillment_status IN ('UNFULFILLED','PREPARING','SHIPPING','DELIVERED','CANCELLED'));

CREATE TABLE cod_reconciliation (
    id uuid PRIMARY KEY,
    order_id uuid NOT NULL UNIQUE REFERENCES commerce_order(id),
    idempotency_key varchar(128) NOT NULL UNIQUE CHECK (length(btrim(idempotency_key)) > 0),
    received_amount numeric(19,0) NOT NULL CHECK (received_amount >= 0),
    actor_user_id uuid NOT NULL REFERENCES app_user(id),
    note varchar(500) NOT NULL CHECK (length(btrim(note)) > 0),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE FUNCTION prevent_cod_reconciliation_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'COD reconciliation is append-only' USING ERRCODE = '23514';
END $$;
CREATE TRIGGER cod_reconciliation_append_only
    BEFORE UPDATE OR DELETE ON cod_reconciliation
    FOR EACH ROW EXECUTE FUNCTION prevent_cod_reconciliation_change();

CREATE INDEX ix_order_admin_search ON commerce_order(order_status, fulfillment_status, created_at DESC, id);
