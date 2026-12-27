import { z } from "zod";
import { getPanelAccess, isSameOrigin, jsonError } from "@/lib/admin-auth";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  id: z.string().uuid(),
  approved: z.boolean(),
});

const deleteSchema = z.object({
  table: z.enum(["feedback", "messages", "contact"]),
  id: z.string().uuid(),
});

function iso(value: unknown) {
  if (!value) return "";
  const d = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(d.getTime()) ? String(value) : d.toISOString();
}

export async function GET() {
  const access = await getPanelAccess();
  if (!access.ok) return jsonError(access.message, access.status);
  if (!access.canManageContent) {
    return jsonError("Bu bölüme erişim izniniz yok.", 403);
  }

  const sql = getSql();
  const [feedbackRows, messageRows, contactRows] = await Promise.all([
    sql`
      SELECT id, entry_type, rating_org, rating_sessions, rating_overall, category, title, message, name, email, created_at
      FROM feedback_entries
      ORDER BY created_at DESC
      LIMIT 100
    `.catch(() => []),
    sql`
      SELECT id, category, message, approved, created_at
      FROM community_messages
      ORDER BY approved ASC, created_at DESC
      LIMIT 100
    `.catch(() => []),
    sql`
      SELECT id, subject, name, email, message, created_at
      FROM contact_messages
      ORDER BY created_at DESC
      LIMIT 100
    `.catch(() => []),
  ]);

  return Response.json({
    feedback: feedbackRows.map((row) => ({
      id: String(row.id),
      entryType: String(row.entry_type),
      ratingOrg: row.rating_org != null ? Number(row.rating_org) : null,
      ratingSessions: row.rating_sessions != null ? Number(row.rating_sessions) : null,
      ratingOverall: row.rating_overall != null ? Number(row.rating_overall) : null,
      category: String(row.category ?? ""),
      title: String(row.title ?? ""),
      message: String(row.message ?? ""),
      name: String(row.name ?? ""),
      email: String(row.email ?? ""),
      createdAt: iso(row.created_at),
    })),
    messages: messageRows.map((row) => ({
      id: String(row.id),
      category: String(row.category ?? ""),
      message: String(row.message ?? ""),
      approved: Boolean(row.approved),
      createdAt: iso(row.created_at),
    })),
    contact: contactRows.map((row) => ({
      id: String(row.id),
      subject: String(row.subject ?? ""),
      name: String(row.name ?? ""),
      email: String(row.email ?? ""),
      message: String(row.message ?? ""),
      createdAt: iso(row.created_at),
    })),
  });
}

export async function PATCH(request: Request) {
  if (!isSameOrigin(request)) return jsonError("İstek kaynağı doğrulanamadı.", 403);
  const access = await getPanelAccess();
  if (!access.ok) return jsonError(access.message, access.status);
  if (!access.canManageContent) return jsonError("Bu işlem için izniniz yok.", 403);

  const body: unknown = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return jsonError("Geçersiz istek.", 400);

  const sql = getSql();
  await sql`
    UPDATE community_messages
    SET approved = ${parsed.data.approved}
    WHERE id = ${parsed.data.id}::uuid
  `;
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!isSameOrigin(request)) return jsonError("İstek kaynağı doğrulanamadı.", 403);
  const access = await getPanelAccess();
  if (!access.ok) return jsonError(access.message, access.status);
  if (!access.canManageContent) return jsonError("Bu işlem için izniniz yok.", 403);

  const body: unknown = await request.json().catch(() => null);
  const parsed = deleteSchema.safeParse(body);
  if (!parsed.success) return jsonError("Geçersiz istek.", 400);

  const sql = getSql();
  if (parsed.data.table === "feedback") {
    await sql`DELETE FROM feedback_entries WHERE id = ${parsed.data.id}::uuid`;
  } else if (parsed.data.table === "messages") {
    await sql`DELETE FROM community_messages WHERE id = ${parsed.data.id}::uuid`;
  } else {
    await sql`DELETE FROM contact_messages WHERE id = ${parsed.data.id}::uuid`;
  }
  return Response.json({ ok: true });
}
