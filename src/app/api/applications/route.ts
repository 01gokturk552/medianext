import { metric } from "@vercel/functions";
import { getSql } from "@/lib/db";
import { applicationInputSchema } from "@/lib/site-data";
import { isSameOrigin } from "@/lib/admin-auth";

export async function POST(request: Request) {
  const startedAt = performance.now();
  let outcome = "success";
  let department = "unknown";

  try {
    if (!isSameOrigin(request)) {
      outcome = "origin_rejected";
      return Response.json({ error: "İstek kaynağı doğrulanamadı." }, { status: 403 });
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = applicationInputSchema.safeParse(body);
    if (!parsed.success) {
      outcome = "invalid";
      return Response.json(
        { error: "Lütfen form alanlarını ve onay kutusunu kontrol edin." },
        { status: 400 },
      );
    }

    const application = parsed.data;
    department = application.department;
    if (application.website) {
      outcome = "spam_rejected";
      return Response.json({ error: "Başvuru doğrulanamadı." }, { status: 400 });
    }

    const sql = getSql();
    const settingsRows = await sql`SELECT application_open, application_deadline, application_policy_url FROM event_settings WHERE id = 1`;
    const settings = settingsRows[0];

    if (!settings) {
      outcome = "configuration_error";
      return Response.json({ error: "Başvuru ayarları henüz yapılmamış." }, { status: 503 });
    }

    if (!settings.application_open && application.department !== "DELEGE") {
      outcome = "closed";
      return Response.json({ error: "Ekip başvuruları şu anda açık değil." }, { status: 409 });
    }

    const controlsRows = await sql`SELECT value FROM integrations WHERE key = 'application_controls' LIMIT 1`.catch(() => []);
    const controls = (controlsRows[0]?.value ?? {}) as {
      delegateOpen?: boolean;
      closedDepartments?: string[];
    };
    if (application.department === "DELEGE" && controls.delegateOpen === false) {
      outcome = "closed";
      return Response.json({ error: "Delege başvuruları şu anda kapalı." }, { status: 409 });
    }
    if (
      application.department !== "DELEGE" &&
      Array.isArray(controls.closedDepartments) &&
      controls.closedDepartments.includes(application.department)
    ) {
      outcome = "closed";
      return Response.json({ error: "Bu departmanın başvuruları şu anda kapalı." }, { status: 409 });
    }

    if (!settings.application_policy_url) {
      outcome = "configuration_error";
      return Response.json(
        { error: "Başvurular açılmadan önce aydınlatma metni yönetim paneline eklenmeli." },
        { status: 503 },
      );
    }

    if (
      settings.application_deadline &&
      new Date(String(settings.application_deadline)).getTime() <= Date.now()
    ) {
      outcome = "closed";
      return Response.json({ error: "Ekip başvuru süresi sona erdi." }, { status: 409 });
    }

    const trackingCode = crypto.randomUUID().replaceAll("-", "").slice(0, 16).toUpperCase();
    try {
      await sql`INSERT INTO applications (full_name, email, school_or_workplace, interest_area, motivation, department, department_answers, tracking_code) VALUES (${application.fullName}, ${application.email}, ${application.schoolOrWorkplace}, ${application.department}, ${application.motivation}, ${application.department}, ${JSON.stringify(application.departmentAnswers)}::jsonb, ${trackingCode})`;
      return Response.json(
        { message: "Başvurunuz alındı.", trackingCode },
        { status: 201 },
      );
    } catch {
      await sql`INSERT INTO applications (full_name, email, school_or_workplace, interest_area, motivation, department, department_answers) VALUES (${application.fullName}, ${application.email}, ${application.schoolOrWorkplace}, ${application.department}, ${application.motivation}, ${application.department}, ${JSON.stringify(application.departmentAnswers)}::jsonb)`;
      return Response.json({ message: "Başvurunuz alındı." }, { status: 201 });
    }
  } catch (error) {
    outcome = "error";
    console.error("Failed to save department application.", error);
    return Response.json({ error: "Başvuru kaydedilemedi. Lütfen daha sonra tekrar deneyin." }, { status: 500 });
  } finally {
    metric("applications.submission_attempts", 1, { outcome, department });
    if (outcome === "success") {
      metric("applications.submitted", 1, { outcome, department });
    }
    metric("applications.duration_ms", performance.now() - startedAt, {
      outcome,
      department,
    });
  }
}
