import { currentUser } from "@clerk/nextjs/server";
import { headers } from "next/headers";
import { getSql } from "@/lib/db";
import {
  isApplicationDepartment,
  type ApplicationDepartmentId,
} from "@/lib/content-types";

export type PanelRole = "owner" | "admin" | "president" | "member";

export type PanelAccess =
  | {
      ok: true;
      email: string;
      role: PanelRole;
      department: ApplicationDepartmentId | null;
      canManageContent: boolean;
      canReviewApplications: boolean;
      canPostAnnouncements: boolean;
      name: string;
      memberId: string | null;
    }
  | {
      ok: false;
      status: 401 | 403 | 503;
      message: string;
    };

function getClientIp(forwarded: string | null, realIp: string | null) {
  const first = forwarded?.split(",")[0]?.trim();
  return first || realIp?.trim() || "";
}

export async function getPanelAccess(): Promise<PanelAccess> {
  if (
    !process.env.CLERK_SECRET_KEY ||
    !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ||
    !process.env.ADMIN_EMAILS
  ) {
    return {
      ok: false,
      status: 503,
      message: "Admin authentication is not configured.",
    };
  }

  const user = await currentUser();
  if (!user) {
    return { ok: false, status: 401, message: "Sign in is required." };
  }

  const verifiedEmail = user.emailAddresses.find(
    (email) => email.verification?.status === "verified",
  );
  if (!verifiedEmail) {
    return { ok: false, status: 403, message: "Doğrulanmış e-posta gerekli." };
  }

  const email = verifiedEmail.emailAddress.toLowerCase();
  const name =
    [user.firstName, user.lastName].filter(Boolean).join(" ").trim() ||
    email.split("@")[0];
  const ownerEmails = new Set(
    process.env.ADMIN_EMAILS.split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean),
  );

  if (ownerEmails.has(email)) {
    return {
      ok: true,
      email,
      role: "owner",
      department: null,
      canManageContent: true,
      canReviewApplications: true,
      canPostAnnouncements: true,
      name,
      memberId: null,
    };
  }

  const headerList = await headers();
  const ip = getClientIp(
    headerList.get("x-forwarded-for"),
    headerList.get("x-real-ip"),
  );

  let member: Record<string, unknown> | undefined;
  try {
    const sql = getSql();
    const rows = await sql`
      SELECT id, email, role, department, allowed_ips
      FROM panel_members
      WHERE lower(email) = ${email}
      LIMIT 1
    `;
    member = rows[0] as Record<string, unknown> | undefined;
  } catch {
    return {
      ok: false,
      status: 503,
      message: "Panel üyeleri yüklenemedi.",
    };
  }
  if (!member) {
    return { ok: false, status: 403, message: "Admin access is not allowed." };
  }

  const allowedIps = Array.isArray(member.allowed_ips)
    ? member.allowed_ips.map(String)
    : [];
  if (allowedIps.length > 0 && (!ip || !allowedIps.includes(ip))) {
    return {
      ok: false,
      status: 403,
      message: "Bu IP adresinden erişim izniniz yok.",
    };
  }

  const role = String(member.role) as PanelRole;
  const department =
    member.department && isApplicationDepartment(member.department)
      ? member.department
      : null;

  if ((role === "president" || role === "member") && !department) {
    return {
      ok: false,
      status: 403,
      message: "Üye departmanı tanımlanmamış.",
    };
  }

  try {
    const sql = getSql();
    await sql`
      UPDATE panel_members
      SET last_ip = ${ip || null}, last_seen_at = now()
      WHERE id = ${String(member.id)}
    `;
  } catch {
    // Son görülme kaydı kritik değil; erişim akışını bozma.
  }

  return {
    ok: true,
    email,
    role,
    department,
    canManageContent: role === "admin",
    canReviewApplications: role === "president",
    canPostAnnouncements: role !== "member",
    name,
    memberId: String(member.id),
  };
}

export function hasDepartmentAccess(
  access: Extract<PanelAccess, { ok: true }>,
  department: ApplicationDepartmentId,
) {
  return access.canManageContent || access.department === department;
}

export function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return origin !== null && origin === new URL(request.url).origin;
}
