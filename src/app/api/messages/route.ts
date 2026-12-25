import { z } from "zod";
import { getSql } from "@/lib/db";
import { isSameOrigin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

const allowedCategories = [
  "Anonim İtiraf",
  "Etkinlik Düşüncesi",
  "Soru",
  "Komik Anı",
  "Genel Mesaj",
] as const;

const messageSchema = z.object({
  category: z.enum(allowedCategories),
  message: z.string().trim().min(3).max(600),
  website: z.string().max(0).optional(),
});

const blockedPatterns = [
  /\b[\w.+-]+@[\w-]+\.[\w.-]+\b/i,
  /\b0?5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}\b/,
];

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const category = url.searchParams.get("category") ?? "";
    const sql = getSql();

    const rows =
      category && allowedCategories.includes(category as (typeof allowedCategories)[number])
        ? await sql`
            SELECT id, category, message, created_at
            FROM community_messages
            WHERE approved = true AND category = ${category}
            ORDER BY created_at DESC
            LIMIT 60
          `
        : await sql`
            SELECT id, category, message, created_at
            FROM community_messages
            WHERE approved = true
            ORDER BY created_at DESC
            LIMIT 60
          `;

    return Response.json({
      items: rows.map((row) => ({
        id: String(row.id),
        category: String(row.category),
        message: String(row.message),
        createdAt:
          row.created_at instanceof Date
            ? row.created_at.toISOString()
            : String(row.created_at),
      })),
    });
  } catch (error) {
    console.warn("community_messages query failed; returning empty list.", error);
    return Response.json({ items: [] });
  }
}

export async function POST(request: Request) {
  try {
    if (!isSameOrigin(request)) {
      return Response.json({ error: "İstek kaynağı doğrulanamadı." }, { status: 403 });
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = messageSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: "Lütfen kategori seçip 3–600 karakter arası bir mesaj yazın." },
        { status: 400 },
      );
    }

    const data = parsed.data;
    if (data.website) {
      return Response.json({ error: "Gönderim doğrulanamadı." }, { status: 400 });
    }

    if (blockedPatterns.some((pattern) => pattern.test(data.message))) {
      return Response.json(
        { error: "Güvenlik gereği e-posta veya telefon numarası içeren mesajlar paylaşılamaz." },
        { status: 400 },
      );
    }

    const sql = getSql();
    await sql`
      INSERT INTO community_messages (category, message, approved)
      VALUES (${data.category}, ${data.message}, false)
    `;

    return Response.json(
      { message: "Mesajın moderasyon onayına gönderildi." },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to save community message.", error);
    return Response.json(
      { error: "Mesaj gönderilemedi. Lütfen daha sonra tekrar deneyin." },
      { status: 500 },
    );
  }
}
