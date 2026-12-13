CREATE TABLE staff_mfa_session (
    family_id uuid PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES app_user(id),
    verified_at timestamptz NOT NULL DEFAULT now()
);
