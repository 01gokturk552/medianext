CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS event_settings (
  id integer PRIMARY KEY CHECK (id = 1),
  event_date text NOT NULL,
  venue text NOT NULL,
  instagram_url text NOT NULL,
  application_deadline timestamptz,
  application_open boolean NOT NULL DEFAULT true,
  application_policy_url text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO event_settings (id, event_date, venue, instagram_url)
VALUES (
  1,
  '17–18 Nisan 2027',
  'Bağcılar Belediyesi Başkanlık Salonu (Yeni Hizmet Binası)',
  'https://www.instagram.com/medianext.zirve/'
)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text NOT NULL,
  author_label text NOT NULL DEFAULT '',
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  school_or_workplace text NOT NULL,
  interest_area text NOT NULL,
  motivation text NOT NULL,
  department text CONSTRAINT applications_department_check
    CHECK (department IS NULL OR department IN ('PR', 'SAHA', 'PRESS', 'IT', 'FINANS', 'IK', 'DELEGE')),
  department_answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  reference_photo text,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'reviewing', 'accepted', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE applications
  ADD COLUMN IF NOT EXISTS department text;

ALTER TABLE applications
  ADD COLUMN IF NOT EXISTS department_answers jsonb NOT NULL DEFAULT '{}'::jsonb;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'applications_department_check'
      AND conrelid = 'applications'::regclass
  ) THEN
    ALTER TABLE applications
      ADD CONSTRAINT applications_department_check
      CHECK (department IS NULL OR department IN ('PR', 'SAHA', 'PRESS', 'IT', 'FINANS', 'IK', 'DELEGE'));
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS people (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section text NOT NULL CHECK (section IN ('team', 'speaker')),
  name text NOT NULL,
  title text NOT NULL,
  image_url text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS panel_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  role text NOT NULL CHECK (role IN ('admin', 'president', 'member')),
  department text CHECK (department IS NULL OR department IN ('PR', 'SAHA', 'PRESS', 'IT', 'FINANS', 'IK')),
  allowed_ips text[] NOT NULL DEFAULT '{}',
  last_ip text,
  last_seen_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sponsors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  logo_url text NOT NULL DEFAULT '',
  website_url text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pr_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  video_url text NOT NULL,
  caption text NOT NULL DEFAULT '',
  scheduled_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'scheduled'
    CHECK (status IN ('scheduled', 'publishing', 'published', 'failed', 'cancelled')),
  instagram_media_id text,
  error text,
  created_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pr_inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  photo_url text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS depot_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  quantity integer NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  unit text NOT NULL DEFAULT 'adet',
  note text NOT NULL DEFAULT '',
  updated_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS mail_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  department text NOT NULL CHECK (department IN ('FINANS', 'IK')),
  subject text NOT NULL,
  body text NOT NULL,
  recipients text[] NOT NULL DEFAULT '{}',
  send_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'scheduled'
    CHECK (status IN ('scheduled', 'sending', 'sent', 'failed', 'cancelled')),
  error text,
  sent_at timestamptz,
  created_by text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS integrations (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action text NOT NULL,
  description text NOT NULL,
  actor text NOT NULL,
  department text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE applications
  ADD COLUMN IF NOT EXISTS tracking_code text UNIQUE;

CREATE TABLE IF NOT EXISTS feedback_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_type text NOT NULL CHECK (entry_type IN ('rating', 'suggestion')),
  rating_org integer CHECK (rating_org IS NULL OR rating_org BETWEEN 1 AND 5),
  rating_sessions integer CHECK (rating_sessions IS NULL OR rating_sessions BETWEEN 1 AND 5),
  rating_overall integer CHECK (rating_overall IS NULL OR rating_overall BETWEEN 1 AND 5),
  category text NOT NULL DEFAULT '',
  title text NOT NULL DEFAULT '',
  message text NOT NULL,
  name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS community_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL CHECK (category IN ('Anonim İtiraf', 'Etkinlik Düşüncesi', 'Soru', 'Komik Anı', 'Genel Mesaj')),
  message text NOT NULL CHECK (char_length(message) BETWEEN 3 AND 600),
  approved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject text NOT NULL,
  name text NOT NULL DEFAULT '',
  email text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
