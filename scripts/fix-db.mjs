import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  console.error("HATA: .env.local içinde DATABASE_URL bulunamadı.");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);

async function checkTables(label) {
  console.log(`\n--- ${label} ---`);
  const checks = [
    ["event_settings", () => sql`SELECT event_date, venue, instagram_url, application_deadline, application_open, application_policy_url FROM event_settings WHERE id = 1`],
    ["announcements", () => sql`SELECT id, title, body, author_label, created_at FROM announcements WHERE published = true LIMIT 1`],
    ["activity_log", () => sql`SELECT id, action, description, actor, department, created_at FROM activity_log LIMIT 1`],
    ["people", () => sql`SELECT id, name, title, image_url, sort_order FROM people LIMIT 1`],
    ["sponsors", () => sql`SELECT id, name, logo_url, website_url, sort_order FROM sponsors LIMIT 1`],
    ["applications", () => sql`SELECT id, department, tracking_code FROM applications LIMIT 1`],
    ["panel_members", () => sql`SELECT id, department FROM panel_members LIMIT 1`],
    ["feedback_entries", () => sql`SELECT id FROM feedback_entries LIMIT 1`],
    ["community_messages", () => sql`SELECT id FROM community_messages LIMIT 1`],
    ["contact_messages", () => sql`SELECT id FROM contact_messages LIMIT 1`],
  ];

  for (const [name, fn] of checks) {
    try {
      const rows = await fn();
      console.log(`OK: ${name} (rows: ${rows.length})`);
    } catch (error) {
      console.log(`FAIL: ${name} -> ${error.message}`);
    }
  }
}

async function main() {
  await checkTables("ÖNCE");
  console.log("\n--- MIGRATION UYGULANIYOR ---");

  await sql`ALTER TABLE announcements ADD COLUMN IF NOT EXISTS author_label text NOT NULL DEFAULT ''`;
  await sql`CREATE TABLE IF NOT EXISTS activity_log (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), action text NOT NULL, description text NOT NULL, actor text NOT NULL, department text, created_at timestamptz NOT NULL DEFAULT now())`;
  await sql`ALTER TABLE applications ADD COLUMN IF NOT EXISTS tracking_code text UNIQUE`;
  await sql`ALTER TABLE applications DROP CONSTRAINT IF EXISTS applications_department_check`;
  await sql`ALTER TABLE applications ADD CONSTRAINT applications_department_check CHECK (department IS NULL OR department IN ('PR', 'SAHA', 'PRESS', 'IT', 'FINANS', 'IK', 'DELEGE'))`;
  await sql`ALTER TABLE panel_members DROP CONSTRAINT IF EXISTS panel_members_department_check`;
  await sql`ALTER TABLE panel_members ADD CONSTRAINT panel_members_department_check CHECK (department IS NULL OR department IN ('PR', 'SAHA', 'PRESS', 'IT', 'FINANS', 'IK'))`;
  await sql`CREATE TABLE IF NOT EXISTS feedback_entries (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), entry_type text NOT NULL CHECK (entry_type IN ('rating', 'suggestion')), rating_org integer CHECK (rating_org IS NULL OR rating_org BETWEEN 1 AND 5), rating_sessions integer CHECK (rating_sessions IS NULL OR rating_sessions BETWEEN 1 AND 5), rating_overall integer CHECK (rating_overall IS NULL OR rating_overall BETWEEN 1 AND 5), category text NOT NULL DEFAULT '', title text NOT NULL DEFAULT '', message text NOT NULL, name text NOT NULL DEFAULT '', email text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS community_messages (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), category text NOT NULL CHECK (category IN ('Anonim İtiraf', 'Etkinlik Düşüncesi', 'Soru', 'Komik Anı', 'Genel Mesaj')), message text NOT NULL CHECK (char_length(message) BETWEEN 3 AND 600), approved boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS contact_messages (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), subject text NOT NULL, name text NOT NULL DEFAULT '', email text NOT NULL, message text NOT NULL, created_at timestamptz NOT NULL DEFAULT now())`;

  console.log("OK: Tüm migration adımları tamamlandı");
  await checkTables("SONRA");
}

main().catch((error) => {
  console.error("Beklenmeyen hata:", error);
  process.exit(1);
});
