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
      CHECK (department IS NULL OR department IN ('PR', 'SAHA', 'IT', 'FINANS', 'IK'));
  END IF;
END $$;
