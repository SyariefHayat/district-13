CREATE TABLE IF NOT EXISTS notification_reads (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  audit_log_id uuid NOT NULL REFERENCES audit_logs(id) ON DELETE CASCADE,
  read_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, audit_log_id)
);

CREATE INDEX IF NOT EXISTS notification_reads_user_read_idx
  ON notification_reads (user_id, read_at DESC);

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'pos_app') THEN
    GRANT SELECT, INSERT ON notification_reads TO pos_app;
  END IF;
END $$;
