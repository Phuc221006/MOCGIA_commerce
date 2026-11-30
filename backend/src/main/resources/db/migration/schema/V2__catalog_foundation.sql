-- MG-013B authoritative Catalog/Pricing/Inventory foundation. Auth V1 is immutable.
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE category (
    id uuid PRIMARY KEY, code varchar(64) NOT NULL UNIQUE, slug varchar(160) NOT NULL UNIQUE,
    name varchar(200) NOT NULL, parent_id uuid REFERENCES category(id),
    status varchar(16) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','ARCHIVED')),
    display_order integer NOT NULL DEFAULT 0,
    CHECK (parent_id IS NULL OR parent_id <> id), CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
CREATE INDEX ix_category_parent ON category(parent_id,status,display_order,id);

CREATE TABLE product (
    id uuid PRIMARY KEY, slug varchar(160) NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    name varchar(200) NOT NULL CHECK (length(btrim(name)) > 0), description text NOT NULL DEFAULT '',
    category_id uuid NOT NULL REFERENCES category(id), room_ids text[] NOT NULL DEFAULT '{}', style_ids text[] NOT NULL DEFAULT '{}',
    status varchar(16) NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','PUBLISHED','ARCHIVED')),
    display_rank integer NOT NULL DEFAULT 0, published_at timestamptz, default_sku_id uuid,
    rating_average numeric(3,2) CHECK (rating_average BETWEEN 0 AND 5), rating_count integer NOT NULL DEFAULT 0 CHECK (rating_count >= 0),
    warranty text, care_instructions text[], is_demo boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), version bigint NOT NULL DEFAULT 0 CHECK (version >= 0)
);
CREATE INDEX ix_product_public ON product(status,category_id,published_at,id);

CREATE TABLE product_attribute (
    id uuid PRIMARY KEY, code varchar(64) NOT NULL UNIQUE CHECK (code ~ '^[a-z][a-z0-9_]*$'),
    label varchar(120) NOT NULL, display_order integer NOT NULL DEFAULT 0
);
CREATE TABLE product_attribute_value (
    id uuid PRIMARY KEY, attribute_id uuid NOT NULL REFERENCES product_attribute(id), code varchar(64) NOT NULL,
    label varchar(120) NOT NULL, swatch varchar(7) CHECK (swatch IS NULL OR swatch ~ '^#[0-9a-fA-F]{6}$'),
    UNIQUE(attribute_id,code), UNIQUE(id,attribute_id)
);
CREATE TABLE product_attribute_assignment (
    product_id uuid NOT NULL REFERENCES product(id), attribute_id uuid NOT NULL REFERENCES product_attribute(id),
    required boolean NOT NULL DEFAULT true, display_order integer NOT NULL DEFAULT 0,
    PRIMARY KEY(product_id,attribute_id)
);

CREATE TABLE sku (
    id uuid PRIMARY KEY, product_id uuid NOT NULL REFERENCES product(id),
    sku_code varchar(64) NOT NULL UNIQUE CHECK (sku_code ~ '^[A-Z0-9][A-Z0-9_-]*$'), barcode varchar(64),
    status varchar(16) NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','ACTIVE','DISCONTINUED')),
    fulfillment_type varchar(24) NOT NULL CHECK (fulfillment_type IN ('stock','transfer','made_to_order')),
    width_mm integer CHECK (width_mm > 0), depth_mm integer CHECK (depth_mm > 0), height_mm integer CHECK (height_mm > 0),
    package_width_mm integer CHECK (package_width_mm > 0), package_depth_mm integer CHECK (package_depth_mm > 0),
    package_height_mm integer CHECK (package_height_mm > 0), weight_grams integer CHECK (weight_grams > 0),
    lead_time_min_days integer CHECK (lead_time_min_days >= 0), lead_time_max_days integer CHECK (lead_time_max_days >= lead_time_min_days),
    max_per_order integer CHECK (max_per_order > 0), variant_key jsonb,
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), version bigint NOT NULL DEFAULT 0 CHECK (version >= 0),
    UNIQUE(id,product_id), CONSTRAINT uq_sku_variant UNIQUE(product_id,variant_key) DEFERRABLE INITIALLY DEFERRED
);
ALTER TABLE product ADD CONSTRAINT fk_product_default_sku FOREIGN KEY(default_sku_id,id) REFERENCES sku(id,product_id) DEFERRABLE INITIALLY DEFERRED;
CREATE INDEX ix_sku_product ON sku(product_id,status,id);

CREATE TABLE sku_option_value (
    sku_id uuid NOT NULL, product_id uuid NOT NULL, attribute_id uuid NOT NULL, value_id uuid NOT NULL,
    PRIMARY KEY(sku_id,attribute_id),
    FOREIGN KEY(sku_id,product_id) REFERENCES sku(id,product_id),
    FOREIGN KEY(product_id,attribute_id) REFERENCES product_attribute_assignment(product_id,attribute_id),
    FOREIGN KEY(value_id,attribute_id) REFERENCES product_attribute_value(id,attribute_id)
);
CREATE INDEX ix_sku_option_filter ON sku_option_value(attribute_id,value_id,sku_id);

CREATE TABLE product_media (
    id uuid PRIMARY KEY, product_id uuid NOT NULL REFERENCES product(id), sku_id uuid,
    url text NOT NULL CHECK (url ~ '^https://'), alt varchar(500) NOT NULL,
    width integer NOT NULL CHECK (width > 0), height integer NOT NULL CHECK (height > 0),
    display_order integer NOT NULL DEFAULT 0 CHECK (display_order >= 0),
    FOREIGN KEY(sku_id,product_id) REFERENCES sku(id,product_id)
);
CREATE UNIQUE INDEX uq_product_media_order ON product_media(product_id,display_order) WHERE sku_id IS NULL;
CREATE UNIQUE INDEX uq_sku_media_order ON product_media(sku_id,display_order) WHERE sku_id IS NOT NULL;
CREATE INDEX ix_product_media ON product_media(product_id,sku_id,display_order,id);

CREATE TABLE sku_price (
    id uuid PRIMARY KEY, sku_id uuid NOT NULL REFERENCES sku(id),
    channel varchar(32) NOT NULL DEFAULT 'storefront' CHECK (channel = 'storefront'),
    currency char(3) NOT NULL DEFAULT 'VND' CHECK (currency = 'VND'),
    amount numeric(19,0) NOT NULL CHECK (amount >= 0),
    effective_from timestamptz NOT NULL, effective_to timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (effective_to IS NULL OR effective_to > effective_from),
    CONSTRAINT ex_sku_price_no_overlap EXCLUDE USING gist (sku_id WITH =, channel WITH =, tstzrange(effective_from,effective_to,'[)') WITH &&)
);
CREATE INDEX ix_sku_price_lookup ON sku_price(sku_id,channel,effective_from DESC);

CREATE TABLE warehouse (
    id uuid PRIMARY KEY, code varchar(64) NOT NULL UNIQUE, name varchar(200) NOT NULL,
    active boolean NOT NULL DEFAULT true, publicly_sellable boolean NOT NULL DEFAULT true
);
CREATE TABLE inventory_balance (
    sku_id uuid NOT NULL REFERENCES sku(id), warehouse_id uuid NOT NULL REFERENCES warehouse(id),
    on_hand bigint NOT NULL DEFAULT 0 CHECK (on_hand >= 0), reserved bigint NOT NULL DEFAULT 0 CHECK (reserved >= 0),
    blocked bigint NOT NULL DEFAULT 0 CHECK (blocked >= 0),
    available_to_promise bigint GENERATED ALWAYS AS (on_hand - reserved - blocked) STORED,
    updated_at timestamptz NOT NULL DEFAULT now(), version bigint NOT NULL DEFAULT 0 CHECK (version >= 0),
    PRIMARY KEY(sku_id,warehouse_id), CHECK (on_hand - reserved >= blocked)
);

CREATE FUNCTION guard_category_hierarchy() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    PERFORM pg_advisory_xact_lock(13013);
    IF NEW.parent_id IS NOT NULL AND EXISTS (
        WITH RECURSIVE ancestors AS (SELECT id,parent_id FROM category WHERE id=NEW.parent_id
            UNION SELECT c.id,c.parent_id FROM category c JOIN ancestors a ON c.id=a.parent_id)
        SELECT 1 FROM ancestors WHERE id=NEW.id
    ) THEN RAISE EXCEPTION 'category hierarchy cycle' USING ERRCODE='23514'; END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER category_hierarchy BEFORE INSERT OR UPDATE OF parent_id ON category FOR EACH ROW EXECUTE FUNCTION guard_category_hierarchy();

CREATE FUNCTION guard_sku_identity() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP='DELETE' OR NEW.id<>OLD.id OR NEW.product_id<>OLD.product_id OR NEW.sku_code<>OLD.sku_code THEN
        RAISE EXCEPTION 'SKU identity is immutable; discontinue instead' USING ERRCODE='23514';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER sku_identity BEFORE UPDATE OR DELETE ON sku FOR EACH ROW EXECUTE FUNCTION guard_sku_identity();

CREATE FUNCTION guard_price_history() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP='DELETE' THEN RAISE EXCEPTION 'price history is immutable' USING ERRCODE='23514'; END IF;
    IF NEW.id<>OLD.id OR NEW.sku_id<>OLD.sku_id OR NEW.channel<>OLD.channel OR NEW.currency<>OLD.currency
        OR NEW.amount<>OLD.amount OR NEW.effective_from<>OLD.effective_from OR NEW.created_at<>OLD.created_at
        OR OLD.effective_to IS NOT NULL OR NEW.effective_to IS NULL THEN
        RAISE EXCEPTION 'only one-time closure of an open price interval is allowed' USING ERRCODE='23514';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER price_history BEFORE UPDATE OR DELETE ON sku_price FOR EACH ROW EXECUTE FUNCTION guard_price_history();

-- Relational option rows are truth; JSONB object equality makes tuple identity independent of insertion order.
CREATE FUNCTION validate_product_skus(p_id uuid) RETURNS void LANGUAGE plpgsql AS $$
DECLARE p product; s sku; tuple jsonb; incomplete boolean;
BEGIN
    SELECT * INTO p FROM product WHERE id=p_id FOR UPDATE;
    IF NOT FOUND THEN RETURN; END IF;
    FOR s IN SELECT * FROM sku WHERE product_id=p_id LOOP
        SELECT EXISTS (SELECT 1 FROM product_attribute_assignment a WHERE a.product_id=p_id AND a.required
            AND NOT EXISTS (SELECT 1 FROM sku_option_value v WHERE v.sku_id=s.id AND v.attribute_id=a.attribute_id)) INTO incomplete;
        SELECT COALESCE(jsonb_object_agg(v.attribute_id::text,v.value_id::text),'{}'::jsonb) INTO tuple
            FROM sku_option_value v WHERE v.sku_id=s.id;
        IF incomplete THEN tuple:=NULL; END IF;
        IF s.variant_key IS DISTINCT FROM tuple THEN UPDATE sku SET variant_key=tuple WHERE id=s.id; END IF;
        IF s.status='ACTIVE' AND (incomplete OR s.width_mm IS NULL OR s.depth_mm IS NULL OR s.height_mm IS NULL
            OR s.package_width_mm IS NULL OR s.package_depth_mm IS NULL OR s.package_height_mm IS NULL OR s.weight_grams IS NULL) THEN
            RAISE EXCEPTION 'active SKU requires complete options and physical/package dimensions' USING ERRCODE='23514';
        END IF;
    END LOOP;
    IF p.status='PUBLISHED' AND (NOT EXISTS(SELECT 1 FROM category WHERE id=p.category_id AND status='ACTIVE')
        OR NOT EXISTS(SELECT 1 FROM sku WHERE product_id=p_id AND status='ACTIVE')
        OR (p.default_sku_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM sku WHERE id=p.default_sku_id AND product_id=p_id AND status='ACTIVE'))) THEN
        RAISE EXCEPTION 'published product requires active category and valid active SKU' USING ERRCODE='23514';
    END IF;
END $$;
CREATE FUNCTION catalog_integrity_trigger() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE p_id uuid;
BEGIN
    IF TG_TABLE_NAME='product' THEN p_id:=COALESCE(NEW.id,OLD.id);
    ELSE p_id:=COALESCE(NEW.product_id,OLD.product_id); END IF;
    PERFORM validate_product_skus(p_id);
    IF TG_TABLE_NAME<>'product' THEN
        IF TG_OP='UPDATE' AND OLD.product_id IS DISTINCT FROM NEW.product_id THEN PERFORM validate_product_skus(OLD.product_id); END IF;
    END IF;
    RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER product_integrity AFTER INSERT OR UPDATE ON product DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION catalog_integrity_trigger();
CREATE CONSTRAINT TRIGGER sku_integrity AFTER INSERT OR UPDATE OF product_id,status,width_mm,depth_mm,height_mm,package_width_mm,package_depth_mm,package_height_mm,weight_grams ON sku DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION catalog_integrity_trigger();
CREATE CONSTRAINT TRIGGER option_integrity AFTER INSERT OR UPDATE OR DELETE ON sku_option_value DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION catalog_integrity_trigger();
CREATE CONSTRAINT TRIGGER assignment_integrity AFTER INSERT OR UPDATE OR DELETE ON product_attribute_assignment DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION catalog_integrity_trigger();

CREATE FUNCTION guard_product_publish() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.status='PUBLISHED' AND (TG_OP='INSERT' OR OLD.status IS DISTINCT FROM 'PUBLISHED') THEN
        IF NOT EXISTS (SELECT 1 FROM sku s WHERE s.product_id=NEW.id AND s.status='ACTIVE'
            AND s.package_width_mm IS NOT NULL AND s.package_depth_mm IS NOT NULL AND s.package_height_mm IS NOT NULL AND s.weight_grams IS NOT NULL
            AND EXISTS(SELECT 1 FROM sku_price pr WHERE pr.sku_id=s.id AND pr.channel='storefront' AND pr.effective_from<=CURRENT_TIMESTAMP AND (pr.effective_to IS NULL OR CURRENT_TIMESTAMP<pr.effective_to))
            AND EXISTS(SELECT 1 FROM inventory_balance ib JOIN warehouse w ON w.id=ib.warehouse_id WHERE ib.sku_id=s.id AND w.active AND w.publicly_sellable)) THEN
            RAISE EXCEPTION 'publishing requires an active SKU with current price and inventory balance' USING ERRCODE='23514';
        END IF;
        NEW.published_at:=COALESCE(NEW.published_at,CURRENT_TIMESTAMP);
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER product_publish BEFORE INSERT OR UPDATE OF status ON product FOR EACH ROW EXECUTE FUNCTION guard_product_publish();
