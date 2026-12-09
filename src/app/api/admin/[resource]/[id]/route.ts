import { metric } from "@vercel/functions";
import { getPanelAccess, isSameOrigin, jsonError } from "@/lib/admin-auth";
import { getSql } from "@/lib/db";
import {
  announcementInputSchema,
  memberInputSchema,
  personInputSchema,
  sponsorInputSchema,
} from "@/lib/site-data";
import { z } from "zod";

type RouteContext = { params: Promise<{ resource: string; id: string }> };
const patchApplicationSchema = z.object({
  status: z.enum(["pending", "reviewing", "accepted", "rejected"]),
});
const photoInputSchema = z.object({
  photo: z
    .string()
    .max(4_500_000)
    .regex(/^data:image\/(jpeg|png|webp);base64,/),
});

async function canAccessApplication(
  sql: ReturnType<typeof getSql>,
  access: Extract<Awaited<ReturnType<typeof getPanelAccess>>, { ok: true }>,
  id: string,
) {
  if (access.department) {
    const rows = await sql`SELECT department FROM applications WHERE id = ${id} LIMIT 1`;
    return rows[0]?.department === access.department;
  }
  return true;
}

export async function PATCH(request: Request, context: RouteContext) {
  const startedAt = performance.now();
  const { resource, id } = await context.params;
  const safeResource = [
    "announcements",
    "applications",
    "people",
    "sponsors",
    "members",
  ].includes(resource)
    ? resource
    : "unknown";
  let outcome = "success";

  try {
    const access = await getPanelAccess();
    if (!access.ok) return jsonError(access.message, access.status);
    if (!isSameOrigin(request)) return jsonError("İstek kaynağı doğrulanamadı.", 403);
    if (safeResource === "unknown") return jsonError("Bilinmeyen kaynak.", 404);

    const body: unknown = await request.json().catch(() => null);
    const sql = getSql();

    if (resource === "members") {
      if (!access.canManageContent) {
        return jsonError("Bu işlem için yetkiniz yok.", 403);
      }
      const parsed = memberInputSchema.partial().safeParse(body);
      if (!parsed.success || Object.keys(parsed.data).length === 0) {
        return jsonError("Üye bilgileri geçersiz.", 400);
      }
      const member = parsed.data;
      const role = member.role;
      const department =
        role === "admin" ? null : member.department;
      if (role && role !== "admin" && member.department === null) {
        return jsonError("Başkan ve üye için departman seçilmelidir.", 400);
      }
      const rows = await sql`UPDATE panel_members SET email = COALESCE(${member.email ? member.email.toLowerCase() : null}, email), role = COALESCE(${role ?? null}, role), department = COALESCE(${department ?? null}, department), allowed_ips = COALESCE(${member.allowedIps ?? null}, allowed_ips) WHERE id = ${id} RETURNING id`;
      if (!rows.length) return jsonError("Üye bulunamadı.", 404);
      return Response.json({ message: "Üye güncellendi." });
    }

    if (resource === "applications") {
      if (!access.canReviewApplications && !access.canManageContent) {
        return jsonError("Başvuru durumu değiştirme yetkiniz yok.", 403);
      }
      const parsed = patchApplicationSchema.safeParse(body);
      if (!parsed.success) return jsonError("Başvuru durumu geçersiz.", 400);
      if (!(await canAccessApplication(sql, access, id))) {
        return jsonError("Bu başvuruya erişim izniniz yok.", 403);
      }
      const rows = await sql`UPDATE applications SET status = ${parsed.data.status} WHERE id = ${id} RETURNING id`;
      if (!rows.length) return jsonError("Başvuru bulunamadı.", 404);
      return Response.json({ message: "Başvuru durumu güncellendi." });
    }

    if (resource === "announcements") {
      if (!access.canPostAnnouncements) {
        return jsonError("Bu işlem için yetkiniz yok.", 403);
      }
      const parsed = announcementInputSchema.partial().safeParse(body);
      if (!parsed.success || Object.keys(parsed.data).length === 0) {
        return jsonError("Duyuru bilgileri geçersiz.", 400);
      }
      const title = parsed.data.title;
      const text = parsed.data.body;
      const published = parsed.data.published;
      const rows = await sql`UPDATE announcements SET title = COALESCE(${title ?? null}, title), body = COALESCE(${text ?? null}, body), published = COALESCE(${published ?? null}, published), updated_at = now() WHERE id = ${id} RETURNING id`;
      if (!rows.length) return jsonError("Duyuru bulunamadı.", 404);
      return Response.json({ message: "Duyuru güncellendi." });
    }

    if (!access.canManageContent) {
      return jsonError("Bu işlem için yetkiniz yok.", 403);
    }

    if (resource === "people") {
      const parsed = personInputSchema.partial().safeParse(body);
      if (!parsed.success || !parsed.data.section) {
        return jsonError("Ekip/konuşmacı bilgileri geçersiz.", 400);
      }
      const person = parsed.data;
      const rows = await sql`UPDATE people SET section = ${person.section}, name = COALESCE(${person.name ?? null}, name), title = COALESCE(${person.title ?? null}, title), image_url = COALESCE(${person.imageUrl ?? null}, image_url), sort_order = COALESCE(${person.sortOrder ?? null}, sort_order), visible = COALESCE(${person.visible ?? null}, visible) WHERE id = ${id} RETURNING id`;
      if (!rows.length) return jsonError("Kişi bulunamadı.", 404);
      return Response.json({ message: "Kişi bilgileri güncellendi." });
    }

    const parsed = sponsorInputSchema.partial().safeParse(body);
    if (!parsed.success || Object.keys(parsed.data).length === 0) {
      return jsonError("Sponsor bilgileri geçersiz.", 400);
    }
    const sponsor = parsed.data;
    const rows = await sql`UPDATE sponsors SET name = COALESCE(${sponsor.name ?? null}, name), logo_url = COALESCE(${sponsor.logoUrl ?? null}, logo_url), website_url = COALESCE(${sponsor.websiteUrl ?? null}, website_url), sort_order = COALESCE(${sponsor.sortOrder ?? null}, sort_order), visible = COALESCE(${sponsor.visible ?? null}, visible) WHERE id = ${id} RETURNING id`;
    if (!rows.length) return jsonError("Sponsor bulunamadı.", 404);
    return Response.json({ message: "Sponsor güncellendi." });
  } catch (error) {
    outcome = "error";
    console.error("Failed to update admin record.", error);
    return jsonError("Kayıt güncellenemedi.", 500);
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

export async function POST(request: Request, context: RouteContext) {
  const startedAt = performance.now();
  const { resource, id } = await context.params;
  let outcome = "success";

  try {
    const access = await getPanelAccess();
    if (!access.ok) return jsonError(access.message, access.status);
    if (!isSameOrigin(request)) return jsonError("İstek kaynağı doğrulanamadı.", 403);
    if (resource !== "applications") {
      return jsonError("Bu kaynak için işlem desteklenmiyor.", 405);
    }
    if (!access.department && !access.canManageContent && !access.canReviewApplications) {
      return jsonError("Referans fotoğrafı yükleme yetkiniz yok.", 403);
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = photoInputSchema.safeParse(body);
    if (!parsed.success) return jsonError("Fotoğraf geçersiz veya çok büyük.", 400);

    const sql = getSql();
    if (access.department) {
      const rows = await sql`UPDATE applications SET reference_photo = ${parsed.data.photo} WHERE id = ${id} AND department = ${access.department} RETURNING id`;
      if (!rows.length) return jsonError("Başvuru bulunamadı veya yetkiniz yok.", 404);
    } else {
      const rows = await sql`UPDATE applications SET reference_photo = ${parsed.data.photo} WHERE id = ${id} RETURNING id`;
      if (!rows.length) return jsonError("Başvuru bulunamadı.", 404);
    }
    return Response.json({ message: "Referans fotoğrafı kaydedildi." });
  } catch (error) {
    outcome = "error";
    console.error("Failed to save reference photo.", error);
    return jsonError("Fotoğraf kaydedilemedi.", 500);
  } finally {
    metric("admin_content.write", 1, {
      resource: "applications",
      outcome,
    });
    metric("admin_content.write_duration_ms", performance.now() - startedAt, {
      resource: "applications",
      outcome,
    });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const startedAt = performance.now();
  const { resource, id } = await context.params;
  const safeResource = ["announcements", "people", "sponsors", "members"].includes(
    resource,
  )
    ? resource
    : "unknown";
  let outcome = "success";

  try {
    const access = await getPanelAccess();
    if (!access.ok) return jsonError(access.message, access.status);
    if (!isSameOrigin(request)) return jsonError("İstek kaynağı doğrulanamadı.", 403);
    if (safeResource === "unknown") return jsonError("Bu kayıt silinemez.", 405);
    const canDelete =
      resource === "announcements"
        ? access.canPostAnnouncements
        : access.canManageContent;
    if (!canDelete) {
      return jsonError("Bu işlem için yetkiniz yok.", 403);
    }

    const sql = getSql();

    if (resource === "announcements") {
      const rows = await sql`DELETE FROM announcements WHERE id = ${id} RETURNING id`;
      if (!rows.length) return jsonError("Kayıt bulunamadı.", 404);
    } else if (resource === "people") {
      const rows = await sql`DELETE FROM people WHERE id = ${id} RETURNING id`;
      if (!rows.length) return jsonError("Kayıt bulunamadı.", 404);
    } else if (resource === "members") {
      if (access.memberId === id) {
        return jsonError("Kendi üyelik kaydınızı silemezsiniz.", 403);
      }
      const rows = await sql`DELETE FROM panel_members WHERE id = ${id} RETURNING id`;
      if (!rows.length) return jsonError("Kayıt bulunamadı.", 404);
    } else {
      const rows = await sql`DELETE FROM sponsors WHERE id = ${id} RETURNING id`;
      if (!rows.length) return jsonError("Kayıt bulunamadı.", 404);
    }

    return Response.json({ message: "Kayıt silindi." });
  } catch (error) {
    outcome = "error";
    console.error("Failed to delete admin record.", error);
    return jsonError("Kayıt silinemedi.", 500);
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
