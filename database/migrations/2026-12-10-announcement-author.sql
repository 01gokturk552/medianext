ALTER TABLE announcements
  ADD COLUMN IF NOT EXISTS author_label text NOT NULL DEFAULT '';
