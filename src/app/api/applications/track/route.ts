import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

const statusLabels: Record<string, string> = {
  pending: "Değerlendirme bekliyor",
  reviewing: "İnceleniyor",
  accepted: "Kabul edildi",
  rejected: "Olumsuz sonuçlandı",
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
      SELECT id, full_name, department, status, created_at
      FROM applications
      WHERE upper(tracking_code) = ${rawCode}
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

    return Response.json({
      trackingCode: rawCode,
      fullName: String(row.full_name),
      department: row.department ? String(row.department) : null,
      status,
      statusLabel: statusLabels[status] ?? status,
      createdAt:
        row.created_at instanceof Date
          ? row.created_at.toISOString()
          : String(row.created_at),
      qrUrl: status === "accepted" ? `${origin}/kapi/${id}` : null,
    });
  } catch (error) {
    console.error("Failed to track application.", error);
    return Response.json(
      { error: "Takip sorgusu şu anda gerçekleştirilemiyor." },
      { status: 503 },
    );
  }
}
