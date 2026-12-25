import { z } from "zod";
import { getSql } from "@/lib/db";
import { isSameOrigin } from "@/lib/admin-auth";

const ratingSchema = z.object({
  entryType: z.literal("rating"),
  ratingOrg: z.number().int().min(1).max(5),
  ratingSessions: z.number().int().min(1).max(5),
  ratingOverall: z.number().int().min(1).max(5),
  message: z.string().trim().min(5).max(2000),
  name: z.string().trim().max(120).optional().default(""),
  email: z.union([z.string().trim().email().max(254), z.literal("")]).optional().default(""),
  website: z.string().max(0).optional(),
});

const suggestionSchema = z.object({
  entryType: z.literal("suggestion"),
  category: z.enum(["Öneri", "Şikâyet / Eleştiri", "Yeni Fikir", "Diğer"]),
  title: z.string().trim().min(3).max(140),
  message: z.string().trim().min(10).max(2000),
  name: z.string().trim().max(120).optional().default(""),
  email: z.union([z.string().trim().email().max(254), z.literal("")]).optional().default(""),
  website: z.string().max(0).optional(),
});

const feedbackSchema = z.discriminatedUnion("entryType", [
  ratingSchema,
  suggestionSchema,
]);

export async function POST(request: Request) {
  try {
    if (!isSameOrigin(request)) {
      return Response.json({ error: "İstek kaynağı doğrulanamadı." }, { status: 403 });
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = feedbackSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: "Lütfen tüm zorunlu alanları doğru doldurun." },
        { status: 400 },
      );
    }

    const data = parsed.data;
    if (data.website) {
      return Response.json({ error: "Gönderim doğrulanamadı." }, { status: 400 });
    }

    const sql = getSql();
    if (data.entryType === "rating") {
      await sql`
        INSERT INTO feedback_entries (
          entry_type, rating_org, rating_sessions, rating_overall,
          category, title, message, name, email
        ) VALUES (
          'rating', ${data.ratingOrg}, ${data.ratingSessions}, ${data.ratingOverall},
          '', '', ${data.message}, ${data.name}, ${data.email}
        )
      `;
    } else {
      await sql`
        INSERT INTO feedback_entries (
          entry_type, category, title, message, name, email
        ) VALUES (
          'suggestion', ${data.category}, ${data.title}, ${data.message}, ${data.name}, ${data.email}
        )
      `;
    }

    return Response.json(
      { message: "Geri bildirimin alındı, teşekkür ederiz." },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to save feedback.", error);
    return Response.json(
      { error: "Geri bildirim kaydedilemedi. Lütfen daha sonra tekrar deneyin." },
      { status: 500 },
    );
  }
}
