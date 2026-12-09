import { getSql } from "@/lib/db";

export async function getIntegration<T>(key: string): Promise<T | null> {
  const sql = getSql();
  const rows = await sql`SELECT value FROM integrations WHERE key = ${key} LIMIT 1`;
  const value = rows[0]?.value;
  return value ? (value as T) : null;
}

export async function setIntegration(key: string, value: unknown) {
  const sql = getSql();
  await sql`INSERT INTO integrations (key, value, updated_at) VALUES (${key}, ${JSON.stringify(value)}::jsonb, now()) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
}
