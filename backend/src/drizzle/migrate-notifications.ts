import 'dotenv/config';
import postgres from 'postgres';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    'DATABASE_URL is not set. Add it to the backend environment.',
  );
}

const client = postgres(databaseUrl, { max: 1 });

try {
  await client.begin(async (transaction) => {
    await transaction`
      CREATE TABLE IF NOT EXISTS public.notification_reads (
        user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
        audit_log_id uuid NOT NULL REFERENCES public.audit_logs(id) ON DELETE CASCADE,
        read_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (user_id, audit_log_id)
      )
    `;

    await transaction`
      CREATE INDEX IF NOT EXISTS notification_reads_user_read_idx
      ON public.notification_reads (user_id, read_at DESC)
    `;

    await transaction`
      CREATE TABLE IF NOT EXISTS public.notification_deliveries (
        user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
        audit_log_id uuid NOT NULL REFERENCES public.audit_logs(id) ON DELETE CASCADE,
        delivered_at timestamptz NOT NULL DEFAULT now(),
        read_at timestamptz,
        PRIMARY KEY (user_id, audit_log_id)
      )
    `;

    await transaction`
      CREATE INDEX IF NOT EXISTS notification_deliveries_user_read_idx
      ON public.notification_deliveries (user_id, read_at, delivered_at)
    `;

    await transaction`
      CREATE TABLE IF NOT EXISTS public.notifications (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        recipient_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
        actor_user_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
        action varchar(100) NOT NULL,
        type varchar(30) NOT NULL,
        title varchar(180) NOT NULL,
        description varchar(500) NOT NULL,
        entity_type varchar(100),
        entity_id uuid,
        created_at timestamptz NOT NULL DEFAULT now(),
        read_at timestamptz
      )
    `;

    await transaction`
      CREATE INDEX IF NOT EXISTS notifications_recipient_read_created_idx
      ON public.notifications (recipient_id, read_at, created_at)
    `;

    await transaction`
      DELETE FROM public.notification_deliveries AS delivery
      USING public.audit_logs AS log, public.users AS recipient
      WHERE delivery.audit_log_id = log.id
        AND delivery.user_id = recipient.id
        AND lower(recipient.role::text) = 'admin'
        AND log.entity_type NOT IN ('PRODUCT', 'CATEGORY', 'BRAND', 'ADDON', 'DISCOUNT', 'INVENTORY', 'TRANSACTION', 'SHIFT', 'CASH_MOVEMENT', 'SCHEDULE')
        AND NOT (
          (log.action IN ('USER_CREATED', 'USER_UPDATED', 'USER_ACTIVATED', 'USER_DEACTIVATED', 'USER_PASSWORD_RESET', 'USER_ROLE_CHANGED') AND log.entity_id = recipient.id)
          OR (log.action IN ('SCHEDULE_CREATED', 'SCHEDULE_UPDATED', 'SCHEDULE_DELETED') AND log.metadata->>'userId' = recipient.id::text)
          OR (log.action = 'SCHEDULES_BATCH_DELETED' AND log.metadata->'userIds' ? recipient.id::text)
        )
    `;

    await transaction`
      INSERT INTO public.notification_deliveries (user_id, audit_log_id, delivered_at, read_at)
      SELECT recipient.id, log.id, log.created_at, old_read.read_at
      FROM public.audit_logs AS log
      JOIN public.users AS recipient
        ON recipient.is_active = true
        AND (
          lower(recipient.role::text) = 'owner'
          OR (lower(recipient.role::text) = 'admin' AND log.entity_type IN ('PRODUCT', 'CATEGORY', 'BRAND', 'ADDON', 'DISCOUNT', 'INVENTORY', 'TRANSACTION', 'SHIFT', 'CASH_MOVEMENT', 'SCHEDULE'))
        )
      LEFT JOIN public.notification_reads AS old_read
        ON old_read.user_id = recipient.id AND old_read.audit_log_id = log.id
      WHERE log.action NOT LIKE 'AUTH_%'
        AND (lower(recipient.role::text) = 'owner' OR recipient.id IS DISTINCT FROM log.user_id)
      ON CONFLICT (user_id, audit_log_id) DO NOTHING
    `;

    await transaction`
      INSERT INTO public.notification_deliveries (user_id, audit_log_id, delivered_at, read_at)
      SELECT recipient.id, log.id, log.created_at, old_read.read_at
      FROM public.audit_logs AS log
      JOIN LATERAL (
        SELECT log.metadata->>'targetUserId' AS user_id
        UNION
        SELECT tx_row.user_id::text
        FROM public.transactions AS tx_row
        WHERE log.action = 'TRANSACTION_VOIDED' AND tx_row.id = log.entity_id
        UNION
        SELECT shift_row.user_id::text
        FROM public.shifts AS shift_row
        WHERE log.action = 'SHIFT_CLOSED_BY_SUPERVISOR' AND shift_row.id = log.entity_id
      ) AS target ON true
      JOIN public.users AS recipient ON recipient.id::text = target.user_id
      LEFT JOIN public.notification_reads AS old_read
        ON old_read.user_id = recipient.id AND old_read.audit_log_id = log.id
      WHERE log.action IN ('TRANSACTION_VOIDED', 'SHIFT_CLOSED_BY_SUPERVISOR')
        AND recipient.id IS DISTINCT FROM log.user_id
      ON CONFLICT (user_id, audit_log_id) DO NOTHING
    `;

    await transaction`
      INSERT INTO public.notification_deliveries (user_id, audit_log_id, delivered_at, read_at)
      SELECT recipient.id, log.id, log.created_at, old_read.read_at
      FROM public.audit_logs AS log
      JOIN public.users AS recipient ON recipient.id = log.entity_id
      LEFT JOIN public.notification_reads AS old_read
        ON old_read.user_id = recipient.id AND old_read.audit_log_id = log.id
      WHERE log.action IN ('USER_CREATED', 'USER_UPDATED', 'USER_ACTIVATED', 'USER_DEACTIVATED', 'USER_PASSWORD_RESET', 'USER_ROLE_CHANGED')
        AND recipient.id IS DISTINCT FROM log.user_id
      ON CONFLICT (user_id, audit_log_id) DO NOTHING
    `;

    await transaction`
      INSERT INTO public.notification_deliveries (user_id, audit_log_id, delivered_at, read_at)
      SELECT recipient.id, log.id, log.created_at, old_read.read_at
      FROM public.audit_logs AS log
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
      JOIN public.users AS recipient ON recipient.id::text = target.user_id
      LEFT JOIN public.notification_reads AS old_read
        ON old_read.user_id = recipient.id AND old_read.audit_log_id = log.id
      WHERE log.action IN ('SCHEDULE_CREATED', 'SCHEDULE_UPDATED', 'SCHEDULE_DELETED', 'SCHEDULES_BATCH_DELETED')
        AND recipient.id IS DISTINCT FROM log.user_id
      ON CONFLICT (user_id, audit_log_id) DO NOTHING
    `;

    const [runtimeRole] = await transaction`
      SELECT 1 FROM pg_roles WHERE rolname = 'pos_app'
    `;
    if (runtimeRole) {
      await transaction`GRANT SELECT, INSERT ON public.notification_reads TO pos_app`;
      await transaction`GRANT SELECT, INSERT, UPDATE ON public.notification_deliveries TO pos_app`;
      await transaction`GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO pos_app`;
    }
  });

  console.log('Skema notifikasi personal berhasil diterapkan ✅');
} finally {
  await client.end();
}
