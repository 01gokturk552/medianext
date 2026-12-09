import { metric } from "@vercel/functions";
import { processDueJobs } from "@/lib/jobs";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  const startedAt = performance.now();
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return Response.json({ error: "Yetkisiz." }, { status: 401 });
  }

  let outcome = "success";
  try {
    await processDueJobs();
    return Response.json({ ok: true });
  } catch (error) {
    outcome = "error";
    console.error("Scheduled jobs failed.", error);
    return Response.json({ error: "İşler çalıştırılamadı." }, { status: 500 });
  } finally {
    metric("cron.process", 1, { outcome });
    metric("cron.process_duration_ms", performance.now() - startedAt, {
      outcome,
    });
  }
}
