CREATE TABLE public.overdue_notifications (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  notified_on date NOT NULL DEFAULT (now() AT TIME ZONE 'Asia/Jerusalem')::date,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT overdue_notifications_unique UNIQUE (entity_type, entity_id, notified_on)
);

GRANT SELECT ON public.overdue_notifications TO authenticated;
GRANT ALL ON public.overdue_notifications TO service_role;

ALTER TABLE public.overdue_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read overdue notifications"
ON public.overdue_notifications
FOR SELECT
TO authenticated
USING (true);