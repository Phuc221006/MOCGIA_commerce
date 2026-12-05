-- MG-017B: staff MFA, recovery and admin challenge state. No staff credentials are seeded.
INSERT INTO role (code) VALUES ('OPERATIONS'), ('WAREHOUSE'), ('CUSTOMER_SERVICE') ON CONFLICT (code) DO NOTHING;

CREATE TABLE staff_mfa (
    user_id uuid PRIMARY KEY REFERENCES app_user(id),
    secret_ciphertext text NOT NULL,
    enabled boolean NOT NULL DEFAULT false,
    last_verified_step bigint NOT NULL DEFAULT -1 CHECK (last_verified_step >= -1),
    failed_attempts integer NOT NULL DEFAULT 0 CHECK (failed_attempts >= 0),
    locked_until timestamptz,
    enrolled_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE mfa_recovery_code (
    id uuid PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES app_user(id),
    code_hash char(64) NOT NULL UNIQUE CHECK (code_hash ~ '^[0-9a-f]{64}$'),
    used_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_mfa_recovery_user ON mfa_recovery_code(user_id, used_at);

CREATE TABLE admin_auth_challenge (
    id uuid PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES app_user(id),
    token_hash char(64) NOT NULL UNIQUE CHECK (token_hash ~ '^[0-9a-f]{64}$'),
    purpose varchar(32) NOT NULL CHECK (purpose IN ('ENROLLMENT', 'VERIFICATION')),
    expires_at timestamptz NOT NULL,
    attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    consumed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (expires_at > created_at)
);
CREATE INDEX ix_admin_challenge_user ON admin_auth_challenge(user_id, expires_at);

