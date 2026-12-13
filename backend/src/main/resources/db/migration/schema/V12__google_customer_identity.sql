-- Google identities are linked only after a verified OIDC authorization-code exchange.
CREATE TABLE customer_google_identity (
    subject varchar(255) PRIMARY KEY,
    user_id uuid NOT NULL UNIQUE REFERENCES app_user(id),
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (length(btrim(subject)) > 0)
);

CREATE TABLE google_oidc_flow (
    state_hash char(64) PRIMARY KEY,
    nonce varchar(128) NOT NULL,
    code_verifier varchar(128) NOT NULL,
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_google_oidc_flow_expiry ON google_oidc_flow(expires_at);
