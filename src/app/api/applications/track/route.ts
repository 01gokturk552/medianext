import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

const statusLabels: Record<string, string> = {
  pending: "Değerlendirme bekliyor",
  reviewing: "İnceleniyor",
  accepted: "Kabul edildi",
  rejected: "Olumsuz sonuçlandı",
};

type DelegationParticipant = {
  fullName: string;
  email?: string;
  grade?: string;
  trackingCode: string;
};

type DepartmentAnswers = {
  applicationType?: string;
  organizationName?: string;
  participants?: DelegationParticipant[];
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const rawCode = (url.searchParams.get("code") ?? "").trim().toUpperCase();

  if (!/^[A-Z0-9]{8,64}$/.test(rawCode)) {
    return Response.json(
      { error: "Lütfen geçerli bir takip kodu girin." },
      { status: 400 },
    );
  }

  try {
    const sql = getSql();
    const rows = await sql`
      SELECT id, full_name, department, interest_area, status, created_at, department_answers, tracking_code
      FROM applications
      WHERE upper(tracking_code) = ${rawCode}
         OR (
           department_answers ? 'participants'
           AND EXISTS (
             SELECT 1
             FROM jsonb_array_elements(department_answers->'participants') AS p
             WHERE upper(p->>'trackingCode') = ${rawCode}
           )
         )
      LIMIT 1
    `;
    const row = rows[0];
    if (!row) {
      return Response.json(
        { error: "Bu takip koduna ait bir başvuru bulunamadı." },
        { status: 404 },
      );
    }

    const status = String(row.status);
    const id = String(row.id);
    const origin = url.origin;
    const answers = (row.department_answers ?? {}) as DepartmentAnswers;
    const isDelegation =
      answers.applicationType === "delegation" &&
      Array.isArray(answers.participants);

    const matchedParticipant = isDelegation
      ? answers.participants?.find(
          (p) => p.trackingCode?.toUpperCase() === rawCode,
        )
      : undefined;

    const participants = isDelegation
      ? (matchedParticipant ? [matchedParticipant] : answers.participants ?? []).map(
          (p) => ({
            fullName: String(p.fullName),
            trackingCode: String(p.trackingCode).toUpperCase(),
            qrUrl:
              status === "accepted"
                ? `${origin}/kapi/${id}?p=${encodeURIComponent(p.trackingCode)}`
                : null,
          }),
        )
      : undefined;

    return Response.json({
      trackingCode: rawCode,
      fullName: matchedParticipant
        ? matchedParticipant.fullName
        : String(row.full_name),
      organizationName: isDelegation ? answers.organizationName ?? null : null,
      department: isDelegation
        ? "DELEGASYON"
        : row.department
          ? String(row.department)
          : null,
      status,
      statusLabel: statusLabels[status] ?? status,
      createdAt:
        row.created_at instanceof Date
          ? row.created_at.toISOString()
          : String(row.created_at),
      qrUrl:
        status === "accepted" && !isDelegation ? `${origin}/kapi/${id}` : null,
      participants,
    });
  } catch (error) {
    console.error("Failed to track application.", error);
    return Response.json(
      { error: "Takip sorgusu şu anda gerçekleştirilemiyor." },
      { status: 503 },
    );
  }
}
