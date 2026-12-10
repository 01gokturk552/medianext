import { getSql } from "@/lib/db";

export async function logActivity(input: {
  action: string;
  description: string;
  actor: string;
  department?: string | null;
}) {
  const sql = getSql();
  await sql`
    INSERT INTO activity_log (action, description, actor, department)
    VALUES (${input.action}, ${input.description}, ${input.actor}, ${input.department || null})
  `;
}
