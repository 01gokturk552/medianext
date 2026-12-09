-- Panel üyeleri ve roller
CREATE TABLE IF NOT EXISTS panel_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  role text NOT NULL CHECK (role IN ('admin', 'president', 'member')),
  department text CHECK (department IS NULL OR department IN ('PR', 'SAHA', 'IT', 'FINANS', 'IK')),
  allowed_ips text[] NOT NULL DEFAULT '{}',
  last_ip text,
  last_seen_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Personel referans fotoğrafı
ALTER TABLE applications
  ADD COLUMN IF NOT EXISTS reference_photo text;

-- Delege başvuruları departman olarak DELEGE ile kaydedilir
ALTER TABLE applications
  DROP CONSTRAINT IF EXISTS applications_department_check;

ALTER TABLE applications
  ADD CONSTRAINT applications_department_check
  CHECK (department IS NULL OR department IN ('PR', 'SAHA', 'IT', 'FINANS', 'IK', 'DELEGE'));
