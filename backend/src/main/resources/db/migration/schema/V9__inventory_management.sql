-- MG-020C: append-only simple inventory ledger and adjustment approvals.
CREATE TABLE inventory_adjustment_request (
    id uuid PRIMARY KEY,
    sku_id uuid NOT NULL REFERENCES sku(id),
    warehouse_id uuid NOT NULL REFERENCES warehouse(id),
    quantity_delta bigint NOT NULL CHECK (quantity_delta <> 0),
    reason varchar(500) NOT NULL CHECK (length(btrim(reason)) > 0),
    estimated_value_vnd numeric(19,0),
    valuation_basis varchar(64) NOT NULL,
    status varchar(16) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','APPROVED','REJECTED')),
    requested_by uuid NOT NULL REFERENCES app_user(id),
    approved_by uuid REFERENCES app_user(id),
    idempotency_key varchar(128) NOT NULL UNIQUE,
    correlation_id varchar(128) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    decided_at timestamptz
);
CREATE INDEX ix_inventory_adjustment_status ON inventory_adjustment_request(status,created_at,id);

CREATE TABLE inventory_ledger (
    id uuid PRIMARY KEY,
    sku_id uuid NOT NULL REFERENCES sku(id),
    warehouse_id uuid NOT NULL REFERENCES warehouse(id),
    adjustment_request_id uuid REFERENCES inventory_adjustment_request(id),
    operation_type varchar(16) NOT NULL CHECK (operation_type IN ('RECEIPT','ISSUE','ADJUSTMENT')),
    quantity_delta bigint NOT NULL CHECK (quantity_delta <> 0),
    on_hand_before bigint NOT NULL CHECK (on_hand_before >= 0),
    on_hand_after bigint NOT NULL CHECK (on_hand_after >= 0),
    reserved_after bigint NOT NULL CHECK (reserved_after >= 0),
    blocked_after bigint NOT NULL CHECK (blocked_after >= 0),
    available_to_promise_after bigint NOT NULL CHECK (available_to_promise_after >= 0),
    reason varchar(500) NOT NULL CHECK (length(btrim(reason)) > 0),
    actor_user_id uuid NOT NULL REFERENCES app_user(id),
    idempotency_key varchar(128) NOT NULL UNIQUE,
    correlation_id varchar(128) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT ck_inventory_ledger_delta CHECK (on_hand_after = on_hand_before + quantity_delta),
    CONSTRAINT ck_inventory_ledger_request CHECK ((operation_type = 'ADJUSTMENT') = (adjustment_request_id IS NOT NULL))
);
CREATE INDEX ix_inventory_ledger_balance ON inventory_ledger(sku_id,warehouse_id,created_at DESC,id);
