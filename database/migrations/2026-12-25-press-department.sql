ALTER TABLE applications
  DROP CONSTRAINT IF EXISTS applications_department_check;

ALTER TABLE applications
  ADD CONSTRAINT applications_department_check
  CHECK (department IS NULL OR department IN ('PR', 'SAHA', 'PRESS', 'IT', 'FINANS', 'IK', 'DELEGE'));
