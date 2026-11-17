-- MG-014 customer authentication. No users, passwords or tokens are seeded.
CREATE TABLE app_user (
    id uuid PRIMARY KEY,
    email varchar(254) NOT NULL,
    email_normalized varchar(254) GENERATED ALWAYS AS (lower(btrim(email))) STORED,
    password_hash varchar(255) NOT NULL,
    email_verified boolean NOT NULL DEFAULT false,
    status varchar(16) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'DISABLED')),
    session_version bigint NOT NULL DEFAULT 0 CHECK (session_version >= 0),
    full_name varchar(120) NOT NULL CHECK (length(btrim(full_name)) BETWEEN 1 AND 120),
    phone varchar(30),
    birth_date date,
    failed_login_attempts integer NOT NULL DEFAULT 0 CHECK (failed_login_attempts >= 0),
    locked_until timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 0 CHECK (version >= 0),
    CONSTRAINT uq_app_user_email UNIQUE (email_normalized),
    CONSTRAINT ck_app_user_email CHECK (length(email_normalized) BETWEEN 3 AND 254 AND position('@' IN email_normalized) > 1),
    CONSTRAINT ck_app_user_password_hash CHECK (password_hash ~ '^\$2[aby]\$[0-9]{2}\$[./A-Za-z0-9]{53}$')
);

CREATE TABLE role (
    code varchar(32) PRIMARY KEY CHECK (code ~ '^[A-Z][A-Z_]{1,31}$')
);
INSERT INTO role (code) VALUES ('CUSTOMER'), ('STAFF'), ('ADMIN');

CREATE TABLE user_role (
    user_id uuid NOT NULL REFERENCES app_user(id),
    role_code varchar(32) NOT NULL REFERENCES role(code),
    PRIMARY KEY (user_id, role_code)
);

CREATE TABLE refresh_token (
    id uuid PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES app_user(id),
    family_id uuid NOT NULL,
    parent_id uuid,
    replaced_by_id uuid,
    token_hash char(64) NOT NULL UNIQUE CHECK (token_hash ~ '^[0-9a-f]{64}$'),
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    revoked_at timestamptz,
    rotated_at timestamptz,
    CHECK (expires_at > created_at),
    CHECK (parent_id IS NULL OR parent_id <> id),
    CHECK (replaced_by_id IS NULL OR replaced_by_id <> id),
    UNIQUE (id, user_id, family_id),
    FOREIGN KEY (parent_id, user_id, family_id) REFERENCES refresh_token(id, user_id, family_id),
    FOREIGN KEY (replaced_by_id, user_id, family_id) REFERENCES refresh_token(id, user_id, family_id) DEFERRABLE INITIALLY DEFERRED
);
CREATE INDEX ix_refresh_token_user ON refresh_token(user_id, expires_at);
CREATE INDEX ix_refresh_token_family ON refresh_token(family_id);

CREATE TABLE password_reset_token (
    id uuid PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES app_user(id),
    token_hash char(64) NOT NULL UNIQUE CHECK (token_hash ~ '^[0-9a-f]{64}$'),
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    consumed_at timestamptz,
    revoked_at timestamptz,
    CHECK (expires_at > created_at)
);
CREATE INDEX ix_password_reset_token_user ON password_reset_token(user_id, expires_at);

CREATE TABLE email_verification_token (
    id uuid PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES app_user(id),
    token_hash char(64) NOT NULL UNIQUE CHECK (token_hash ~ '^[0-9a-f]{64}$'),
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    consumed_at timestamptz,
    revoked_at timestamptz,
    CHECK (expires_at > created_at)
);
CREATE INDEX ix_email_verification_token_user ON email_verification_token(user_id, expires_at);

CREATE TABLE address (
    id uuid PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES app_user(id),
    label varchar(60),
    recipient_name varchar(120) NOT NULL CHECK (length(btrim(recipient_name)) > 0),
    phone varchar(30) NOT NULL CHECK (length(btrim(phone)) > 0),
    line1 varchar(250) NOT NULL CHECK (length(btrim(line1)) > 0),
    line2 varchar(250),
    ward varchar(120),
    district varchar(120) NOT NULL CHECK (length(btrim(district)) > 0),
    province varchar(120) NOT NULL CHECK (length(btrim(province)) > 0),
    postal_code varchar(20),
    is_default boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 0 CHECK (version >= 0)
);
CREATE INDEX ix_address_user ON address(user_id, created_at);
CREATE UNIQUE INDEX uq_address_default_user ON address(user_id) WHERE is_default;

CREATE TABLE security_audit_event (
    id uuid PRIMARY KEY,
    user_id uuid REFERENCES app_user(id),
    event_type varchar(64) NOT NULL CHECK (length(btrim(event_type)) > 0),
    outcome varchar(16) NOT NULL CHECK (outcome IN ('SUCCESS', 'FAILURE', 'DENIED')),
    correlation_id varchar(128) NOT NULL CHECK (length(btrim(correlation_id)) > 0),
    ip_hash char(64) CHECK (ip_hash IS NULL OR ip_hash ~ '^[0-9a-f]{64}$'),
    details jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(details) = 'object'),
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_security_audit_event_user ON security_audit_event(user_id, created_at DESC);
CREATE INDEX ix_security_audit_event_type ON security_audit_event(event_type, created_at DESC);
CREATE INDEX ix_security_audit_event_correlation ON security_audit_event(correlation_id);

CREATE FUNCTION prevent_security_audit_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'security audit events are append-only' USING ERRCODE = '23514';
END;
$$;
CREATE TRIGGER security_audit_event_append_only
BEFORE UPDATE OR DELETE ON security_audit_event
FOR EACH ROW EXECUTE FUNCTION prevent_security_audit_change();
