CREATE TABLE IF NOT EXISTS activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action text NOT NULL,
  description text NOT NULL,
  actor text NOT NULL,
  department text,
  created_at timestamptz NOT NULL DEFAULT now()
);
