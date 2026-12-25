ALTER TABLE applications
  DROP CONSTRAINT IF EXISTS applications_department_check;

ALTER TABLE applications
  ADD CONSTRAINT applications_department_check
  CHECK (department IS NULL OR department IN ('PR', 'SAHA', 'PRESS', 'IT', 'FINANS', 'IK', 'DELEGE'));

ALTER TABLE panel_members
  DROP CONSTRAINT IF EXISTS panel_members_department_check;

ALTER TABLE panel_members
  ADD CONSTRAINT panel_members_department_check
  CHECK (department IS NULL OR department IN ('PR', 'SAHA', 'PRESS', 'IT', 'FINANS', 'IK'));
