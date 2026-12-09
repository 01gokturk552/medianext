import { getPanelAccess, jsonError } from "@/lib/admin-auth";

export async function GET() {
  try {
    const access = await getPanelAccess();
    if (!access.ok) {
      return Response.json(
        { allowed: false },
        { status: access.status === 401 ? 200 : access.status },
      );
    }
    return Response.json({
      allowed: true,
      role: access.role,
      department: access.department,
    });
  } catch (error) {
    console.error("Panel access check failed.", error);
    return jsonError("Erişim kontrolü yapılamadı.", 500);
  }
}
