import { z } from "zod";
import { getSql } from "@/lib/db";
import { isSameOrigin } from "@/lib/admin-auth";

const contactSchema = z.object({
  subject: z.enum(["Genel iletişim", "Sponsorluk / İş birliği", "Basın / Medya", "Diğer"]),
  name: z.string().trim().max(120).optional().default(""),
  email: z.string().trim().email().max(254),
  message: z.string().trim().min(10).max(2000),
  website: z.string().max(0).optional(),
});

export async function POST(request: Request) {
  try {
    if (!isSameOrigin(request)) {
      return Response.json({ error: "İstek kaynağı doğrulanamadı." }, { status: 403 });
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: "Lütfen geçerli bir e-posta ve en az 10 karakterli mesaj girin." },
        { status: 400 },
      );
    }

    const data = parsed.data;
    if (data.website) {
      return Response.json({ error: "Gönderim doğrulanamadı." }, { status: 400 });
    }

    const sql = getSql();
    await sql`
      INSERT INTO contact_messages (subject, name, email, message)
      VALUES (${data.subject}, ${data.name}, ${data.email}, ${data.message})
    `;

    return Response.json(
      { message: "Mesajın alındı. En kısa sürede dönüş yapacağız." },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to save contact message.", error);
    return Response.json(
      { error: "Mesaj gönderilemedi. Lütfen daha sonra tekrar deneyin." },
      { status: 500 },
    );
  }
}
