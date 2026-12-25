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
