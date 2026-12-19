CREATE TABLE IF NOT EXISTS idea_attempts (
  fingerprint TEXT PRIMARY KEY NOT NULL,
  sender TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  received INTEGER NOT NULL DEFAULT 0 CHECK (received IN (0, 1))
);
CREATE INDEX IF NOT EXISTS idea_attempts_sender ON idea_attempts (sender, created_at);
CREATE INDEX IF NOT EXISTS idea_attempts_expiry ON idea_attempts (created_at);
