import { metric } from "@vercel/functions";
import { getPanelAccess, isSameOrigin, jsonError } from "@/lib/admin-auth";
import { getSql } from "@/lib/db";
import {
  announcementInputSchema,
  memberInputSchema,
  personInputSchema,
  settingsInputSchema,
  sponsorInputSchema,
} from "@/lib/site-data";
import {
  isApplicationDepartment,
  type ApplicationDepartmentId,
} from "@/lib/content-types";

type RouteContext = { params: Promise<{ resource: string }> };
const allowedResources = new Set([
  "settings",
  "announcements",
  "applications",
  "people",
  "sponsors",
  "members",
]);

function isoDate(value: unknown) {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) {
    throw new Error("Database returned an invalid timestamp.");
  }
  return date.toISOString();
}

function announcementAuthorLabel(
  access: Extract<Awaited<ReturnType<typeof getPanelAccess>>, { ok: true }>,
) {
  const roleTitle =
    access.role === "owner"
      ? "Üye Geliştirme Ekibi"
      : access.role === "admin"
        ? "Admin"
        : access.role === "president"
          ? `${access.department ?? ""} Başkanı`.trim()
          : `${access.department ?? ""} Üyesi`.trim();
  return `${roleTitle} - ${access.name}`;
}

function applicationDepartment(value: unknown): ApplicationDepartmentId | null {
  if (value === null) return null;
  if (!isApplicationDepartment(value)) {
    throw new Error("Database returned an invalid application department.");
  }
  return value;
}

function departmentAnswers(value: unknown): Record<string, string> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("Database returned invalid application answers.");
  }

  const answers: Record<string, string> = {};
  for (const [key, answer] of Object.entries(value)) {
    if (typeof answer !== "string") {
      throw new Error("Database returned a non-string application answer.");
    }
    answers[key] = answer;
  }
  return answers;
}

export async function GET(request: Request, context: RouteContext) {
  const startedAt = performance.now();
  const { resource } = await context.params;
  const safeResource = allowedResources.has(resource) ? resource : "unknown";
  let outcome = "success";

  try {
    const access = await getPanelAccess();
    if (!access.ok) return jsonError(access.message, access.status);
    if (safeResource === "unknown") return jsonError("Bilinmeyen kaynak.", 404);

    const sql = getSql();
    if (resource === "members") {
      if (!access.canManageContent) {
        return jsonError("Bu bölüme erişim izniniz yok.", 403);
      }
      const rows = await sql`SELECT id, email, role, department, allowed_ips, last_ip, last_seen_at, created_at FROM panel_members ORDER BY created_at ASC`;
      return Response.json(
        rows.map((row) => ({
          id: String(row.id),
          email: String(row.email),
          role: String(row.role),
          department: row.department ? String(row.department) : null,
          allowedIps: Array.isArray(row.allowed_ips)
            ? row.allowed_ips.map(String)
            : [],
          lastIp: row.last_ip ? String(row.last_ip) : null,
          lastSeenAt: row.last_seen_at ? isoDate(row.last_seen_at) : null,
          createdAt: isoDate(row.created_at),
        })),
      );
    }

    const canReadResource =
      resource === "applications" ||
      (resource === "announcements" && access.canPostAnnouncements) ||
      access.canManageContent;
    if (!canReadResource) {
      return jsonError("Bu bölüme erişim izniniz yok.", 403);
    }

    if (resource === "settings") {
      const rows = await sql`SELECT event_date, venue, instagram_url, application_deadline, application_open, application_policy_url FROM event_settings WHERE id = 1`;
      if (!rows[0]) return jsonError("Etkinlik ayarları bulunamadı.", 404);
      return Response.json({
        eventDate: String(rows[0].event_date),
        venue: String(rows[0].venue),
        instagramUrl: String(rows[0].instagram_url),
        applicationDeadline: isoDate(rows[0].application_deadline),
        applicationOpen: Boolean(rows[0].application_open),
        applicationPolicyUrl: String(rows[0].application_policy_url),
      });
    }

    if (resource === "announcements") {
      const rows = await sql`SELECT id, title, body, published, author_label, created_at FROM announcements ORDER BY created_at DESC`;
      return Response.json(
        rows.map((row) => ({
          id: String(row.id),
          title: String(row.title),
          body: String(row.body),
          published: Boolean(row.published),
          authorLabel: row.author_label ? String(row.author_label) : "",
          createdAt: isoDate(row.created_at),
        })),
      );
    }

    if (resource === "applications") {
      const scopedDepartment =
        access.role === "president" || access.role === "member"
          ? access.department
          : null;
      const [rows, countRows] = await Promise.all([
        scopedDepartment
          ? sql`SELECT id, full_name, email, school_or_workplace, interest_area, motivation, department, department_answers, status, reference_photo, created_at FROM applications WHERE department = ${scopedDepartment} ORDER BY created_at DESC`
          : sql`SELECT id, full_name, email, school_or_workplace, interest_area, motivation, department, department_answers, status, reference_photo, created_at FROM applications ORDER BY created_at DESC`,
        scopedDepartment
          ? sql`SELECT count(*)::int AS total FROM applications WHERE department = ${scopedDepartment}`
          : sql`SELECT count(*)::int AS total FROM applications`,
      ]);
      return Response.json({
        total: Number(countRows[0]?.total ?? 0),
        items: rows.map((row) => ({
          id: String(row.id),
          fullName: String(row.full_name),
          email: String(row.email),
          schoolOrWorkplace: String(row.school_or_workplace),
          department: applicationDepartment(row.department),
          departmentAnswers: departmentAnswers(row.department_answers),
          interestArea: String(row.interest_area),
          motivation: String(row.motivation),
          status: String(row.status),
          hasPhoto: Boolean(row.reference_photo),
          createdAt: isoDate(row.created_at),
        })),
      });
    }

    if (resource === "people") {
      const section = new URL(request.url).searchParams.get("section");
      if (section !== "team" && section !== "speaker") {
        return jsonError("Geçerli bölüm seçilmedi.", 400);
      }
      const rows = await sql`SELECT id, section, name, title, image_url, sort_order, visible FROM people WHERE section = ${section} ORDER BY sort_order ASC, created_at ASC`;
      return Response.json(
        rows.map((row) => ({
          id: String(row.id),
          section: String(row.section),
          name: String(row.name),
          title: String(row.title),
          imageUrl: String(row.image_url),
          sortOrder: Number(row.sort_order),
          visible: Boolean(row.visible),
        })),
      );
    }

    const rows = await sql`SELECT id, name, logo_url, website_url, sort_order, visible FROM sponsors ORDER BY sort_order ASC, created_at ASC`;
    return Response.json(
      rows.map((row) => ({
        id: String(row.id),
        name: String(row.name),
        logoUrl: String(row.logo_url),
        websiteUrl: String(row.website_url),
        sortOrder: Number(row.sort_order),
        visible: Boolean(row.visible),
      })),
    );
  } catch (error) {
    outcome = "error";
    console.error("Failed to load admin content.", error);
    return jsonError("Yönetim içeriği yüklenemedi.", 500);
  } finally {
    metric("admin_content.read", 1, {
      resource: safeResource,
      outcome,
    });
    metric("admin_content.read_duration_ms", performance.now() - startedAt, {
      resource: safeResource,
      outcome,
    });
  }
}

export async function POST(request: Request, context: RouteContext) {
  const startedAt = performance.now();
  const { resource } = await context.params;
  const safeResource = allowedResources.has(resource) ? resource : "unknown";
  let outcome = "success";

  try {
    const access = await getPanelAccess();
    if (!access.ok) return jsonError(access.message, access.status);
    if (!isSameOrigin(request)) return jsonError("İstek kaynağı doğrulanamadı.", 403);
    if (safeResource === "unknown") return jsonError("Bilinmeyen kaynak.", 404);
    const canWriteResource =
      resource === "announcements"
        ? access.canPostAnnouncements
        : access.canManageContent;
    if (!canWriteResource) {
      return jsonError("Bu işlem için yetkiniz yok.", 403);
    }

    const body: unknown = await request.json().catch(() => null);
    const sql = getSql();

    if (resource === "members") {
      const parsed = memberInputSchema.safeParse(body);
      if (!parsed.success) return jsonError("Üye bilgileri geçersiz.", 400);
      const member = parsed.data;
      const department =
        member.role === "admin" ? null : member.department;
      if (member.role !== "admin" && !department) {
        return jsonError("Başkan ve üye için departman seçilmelidir.", 400);
      }
      try {
        const rows = await sql`INSERT INTO panel_members (email, role, department, allowed_ips) VALUES (${member.email.toLowerCase()}, ${member.role}, ${department}, ${member.allowedIps}) RETURNING id`;
        return Response.json({ id: String(rows[0].id) }, { status: 201 });
      } catch {
        return jsonError("Bu e-posta zaten kayıtlı.", 409);
      }
    }

    if (resource === "announcements") {
      const parsed = announcementInputSchema.safeParse(body);
      if (!parsed.success) return jsonError("Duyuru bilgileri geçersiz.", 400);
      const { title, body: text, published } = parsed.data;
      const authorLabel = announcementAuthorLabel(access);
      const rows = await sql`INSERT INTO announcements (title, body, published, author_label) VALUES (${title}, ${text}, ${published}, ${authorLabel}) RETURNING id`;
      return Response.json({ id: String(rows[0].id) }, { status: 201 });
    }

    if (resource === "people") {
      const parsed = personInputSchema.safeParse(body);
      if (!parsed.success) return jsonError("Kişi bilgileri geçersiz.", 400);
      const person = parsed.data;
      const rows = await sql`INSERT INTO people (section, name, title, image_url, sort_order, visible) VALUES (${person.section}, ${person.name}, ${person.title}, ${person.imageUrl}, ${person.sortOrder}, ${person.visible}) RETURNING id`;
      return Response.json({ id: String(rows[0].id) }, { status: 201 });
    }

    if (resource === "sponsors") {
      const parsed = sponsorInputSchema.safeParse(body);
      if (!parsed.success) return jsonError("Sponsor bilgileri geçersiz.", 400);
      const sponsor = parsed.data;
      const rows = await sql`INSERT INTO sponsors (name, logo_url, website_url, sort_order, visible) VALUES (${sponsor.name}, ${sponsor.logoUrl}, ${sponsor.websiteUrl}, ${sponsor.sortOrder}, ${sponsor.visible}) RETURNING id`;
      return Response.json({ id: String(rows[0].id) }, { status: 201 });
    }

    return jsonError("Bu kaynak için yeni kayıt eklenemez.", 405);
  } catch (error) {
    outcome = "error";
    console.error("Failed to create admin content.", error);
    return jsonError("Kayıt oluşturulamadı.", 500);
  } finally {
    metric("admin_content.write", 1, {
      resource: safeResource,
      outcome,
    });
    metric("admin_content.write_duration_ms", performance.now() - startedAt, {
      resource: safeResource,
      outcome,
    });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const startedAt = performance.now();
  const { resource } = await context.params;
  const safeResource = allowedResources.has(resource) ? resource : "unknown";
  let outcome = "success";

  try {
    const access = await getPanelAccess();
    if (!access.ok) return jsonError(access.message, access.status);
    if (!isSameOrigin(request)) return jsonError("İstek kaynağı doğrulanamadı.", 403);
    if (resource !== "settings") return jsonError("Kaynak güncellenemez.", 405);
    if (!access.canManageContent) {
      return jsonError("Bu işlem için yetkiniz yok.", 403);
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = settingsInputSchema.safeParse(body);
    if (!parsed.success) return jsonError("Etkinlik ayarları geçersiz.", 400);

    const settings = parsed.data;
    const deadline = settings.applicationDeadline
      ? new Date(settings.applicationDeadline)
      : null;
    if (deadline && Number.isNaN(deadline.getTime())) {
      return jsonError("Son başvuru tarihi geçersiz.", 400);
    }

    const sql = getSql();
    const rows = await sql`UPDATE event_settings SET event_date = ${settings.eventDate}, venue = ${settings.venue}, instagram_url = ${settings.instagramUrl}, application_deadline = ${deadline ? deadline.toISOString() : null}, application_open = ${settings.applicationOpen}, application_policy_url = ${settings.applicationPolicyUrl}, updated_at = now() WHERE id = 1 RETURNING id`;
    if (!rows.length) return jsonError("Etkinlik ayarları bulunamadı.", 404);
    return Response.json({ message: "Ayarlar kaydedildi." });
  } catch (error) {
    outcome = "error";
    console.error("Failed to update event settings.", error);
    return jsonError("Ayarlar kaydedilemedi.", 500);
  } finally {
    metric("admin_content.write", 1, {
      resource: safeResource,
      outcome,
    });
    metric("admin_content.write_duration_ms", performance.now() - startedAt, {
      resource: safeResource,
      outcome,
    });
  }
}
