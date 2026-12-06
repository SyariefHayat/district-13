CREATE TABLE IF NOT EXISTS notification_reads (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  audit_log_id uuid NOT NULL REFERENCES audit_logs(id) ON DELETE CASCADE,
  read_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, audit_log_id)
);

CREATE TABLE IF NOT EXISTS notification_deliveries (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  audit_log_id uuid NOT NULL REFERENCES audit_logs(id) ON DELETE CASCADE,
  delivered_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz,
  PRIMARY KEY (user_id, audit_log_id)
);

CREATE INDEX IF NOT EXISTS notification_deliveries_user_read_idx
  ON notification_deliveries (user_id, read_at, delivered_at);

INSERT INTO notification_deliveries (user_id, audit_log_id, delivered_at, read_at)
SELECT recipient.id, log.id, log.created_at, old_read.read_at
FROM audit_logs AS log
JOIN users AS recipient ON lower(recipient.role::text) IN ('owner', 'admin') AND recipient.is_active = true
LEFT JOIN notification_reads AS old_read
  ON old_read.user_id = recipient.id AND old_read.audit_log_id = log.id
WHERE log.action NOT LIKE 'AUTH_%'
  AND recipient.id IS DISTINCT FROM log.user_id
ON CONFLICT (user_id, audit_log_id) DO NOTHING;

INSERT INTO notification_deliveries (user_id, audit_log_id, delivered_at, read_at)
SELECT recipient.id, log.id, log.created_at, old_read.read_at
FROM audit_logs AS log
JOIN LATERAL (
  SELECT log.metadata->>'userId' AS user_id
  UNION
  SELECT jsonb_array_elements_text(
    CASE
      WHEN jsonb_typeof(log.metadata->'userIds') = 'array' THEN log.metadata->'userIds'
      ELSE '[]'::jsonb
    END
  )
) AS target ON true
JOIN users AS recipient ON recipient.id::text = target.user_id
LEFT JOIN notification_reads AS old_read
  ON old_read.user_id = recipient.id AND old_read.audit_log_id = log.id
WHERE log.action IN ('SCHEDULE_CREATED', 'SCHEDULE_UPDATED', 'SCHEDULE_DELETED', 'SCHEDULES_BATCH_DELETED')
  AND recipient.id IS DISTINCT FROM log.user_id
ON CONFLICT (user_id, audit_log_id) DO NOTHING;

INSERT INTO notification_deliveries (user_id, audit_log_id, delivered_at, read_at)
SELECT recipient.id, log.id, log.created_at, old_read.read_at
FROM audit_logs AS log
JOIN users AS recipient ON recipient.id = log.entity_id
LEFT JOIN notification_reads AS old_read
  ON old_read.user_id = recipient.id AND old_read.audit_log_id = log.id
WHERE log.action IN ('USER_CREATED', 'USER_UPDATED', 'USER_ACTIVATED', 'USER_DEACTIVATED', 'USER_PASSWORD_RESET', 'USER_ROLE_CHANGED')
  AND recipient.id IS DISTINCT FROM log.user_id
ON CONFLICT (user_id, audit_log_id) DO NOTHING;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'pos_app') THEN
    GRANT SELECT, INSERT, UPDATE ON notification_deliveries TO pos_app;
  END IF;
END $$;
