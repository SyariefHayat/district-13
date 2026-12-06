-- Reconcile databases whose migration history advanced past the first
-- notification migration before its read-state table was present.
CREATE TABLE IF NOT EXISTS public.notification_reads (
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  audit_log_id uuid NOT NULL REFERENCES public.audit_logs(id) ON DELETE CASCADE,
  read_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, audit_log_id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS notification_reads_user_read_idx
  ON public.notification_reads (user_id, read_at DESC);
--> statement-breakpoint
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'pos_app') THEN
    GRANT SELECT, INSERT ON public.notification_reads TO pos_app;
  END IF;
END $$;
