CREATE TABLE admin_users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT admin_users_name_not_blank CHECK (length(btrim(name)) > 0),
  CONSTRAINT admin_users_email_not_blank CHECK (length(btrim(email)) > 0)
);

CREATE TABLE admin_sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES admin_users (id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX admin_sessions_user_id_idx ON admin_sessions (user_id);
