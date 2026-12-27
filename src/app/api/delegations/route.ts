import { z } from "zod";
import { getSql } from "@/lib/db";
import { isSameOrigin } from "@/lib/admin-auth";

const participantSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254).optional().or(z.literal("")),
  grade: z.string().trim().max(40).optional().or(z.literal("")),
});

const delegationInputSchema = z.object({
  organizationName: z.string().trim().min(2).max(160),
  advisorName: z.string().trim().min(2).max(120),
  advisorEmail: z.string().trim().email().max(254),
  advisorPhone: z.string().trim().min(7).max(40),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
  participants: z.array(participantSchema).min(5).max(20),
  privacyAccepted: z.literal(true),
  website: z.string().max(0).optional(),
});

function makeCode(length = 12) {
  return crypto.randomUUID().replaceAll("-", "").slice(0, length).toUpperCase();
}

export async function POST(request: Request) {
  try {
    if (!isSameOrigin(request)) {
      return Response.json(
        { error: "İstek kaynağı doğrulanamadı." },
        { status: 403 },
      );
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = delegationInputSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        {
          error:
            "Lütfen okul/kurum bilgilerini, en az 5 (en fazla 20) katılımcıyı ve onay kutusunu kontrol edin.",
        },
        { status: 400 },
      );
    }

    const data = parsed.data;
    if (data.website) {
      return Response.json({ error: "Başvuru doğrulanamadı." }, { status: 400 });
    }

    const sql = getSql();
    const controlsRows = await sql`
      SELECT value FROM integrations WHERE key = 'application_controls' LIMIT 1
    `.catch(() => []);
    const controls = (controlsRows[0]?.value ?? {}) as {
      delegationOpen?: boolean;
    };
    if (controls.delegationOpen === false) {
      return Response.json(
        { error: "Delegasyon başvuruları şu anda kapalı." },
        { status: 409 },
      );
    }

    const masterCode = makeCode(16);
    const participantsWithCodes = data.participants.map((p) => ({
      fullName: p.fullName,
      email: p.email || "",
      grade: p.grade || "",
      trackingCode: makeCode(12),
    }));

    const answers = {
      applicationType: "delegation",
      organizationName: data.organizationName,
      advisorName: data.advisorName,
      advisorPhone: data.advisorPhone,
      participantCount: participantsWithCodes.length,
      participants: participantsWithCodes,
    };

    const motivation =
      data.notes?.trim() ||
      `${data.organizationName} adına ${participantsWithCodes.length} kişilik delegasyon başvurusu.`;

    try {
      await sql`
        INSERT INTO applications (
          full_name,
          email,
          school_or_workplace,
          interest_area,
          motivation,
          department,
          department_answers,
          tracking_code
        ) VALUES (
          ${data.advisorName},
          ${data.advisorEmail},
          ${data.organizationName},
          ${"DELEGASYON"},
          ${motivation},
          ${"DELEGE"},
          ${JSON.stringify(answers)}::jsonb,
          ${masterCode}
        )
      `;
    } catch {
      await sql`
        INSERT INTO applications (
          full_name,
          email,
          school_or_workplace,
          interest_area,
          motivation,
          department,
          department_answers
        ) VALUES (
          ${data.advisorName},
          ${data.advisorEmail},
          ${data.organizationName},
          ${"DELEGASYON"},
          ${motivation},
          ${"DELEGE"},
          ${JSON.stringify(answers)}::jsonb
        )
      `;
    }

    return Response.json(
      {
        message: "Delegasyon başvurunuz alındı.",
        trackingCode: masterCode,
        participants: participantsWithCodes.map((p) => ({
          fullName: p.fullName,
          trackingCode: p.trackingCode,
        })),
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to save delegation application.", error);
    return Response.json(
      { error: "Delegasyon başvurusu kaydedilemedi. Lütfen tekrar deneyin." },
      { status: 500 },
    );
  }
}
