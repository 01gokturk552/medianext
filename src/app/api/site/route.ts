import { metric, waitUntil } from "@vercel/functions";
import { getPublicSiteData } from "@/lib/site-data";
import { processDueJobs } from "@/lib/jobs";

export const dynamic = "force-dynamic";

export async function GET() {
  const startedAt = performance.now();
  let outcome = "success";

  try {
    waitUntil(processDueJobs().catch(() => {}));
    const data = await getPublicSiteData();
    return Response.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    outcome = "error";
    console.error("Failed to load public MediaNext content.", error);
    return Response.json(
      { error: "Site içeriği yüklenemedi. Veritabanı kurulumunu kontrol edin." },
      { status: 503 },
    );
  } finally {
    metric("site_content.read", 1, { outcome });
    metric("site_content.duration_ms", performance.now() - startedAt, {
      outcome,
    });
  }
}
