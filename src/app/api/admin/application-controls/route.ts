import { z } from "zod";
import { getPanelAccess, isSameOrigin, jsonError } from "@/lib/admin-auth";
import { getIntegration, setIntegration } from "@/lib/integrations";
import {
  applicationDepartmentIds,
  defaultApplicationControls,
  type ApplicationControls,
} from "@/lib/content-types";

export const dynamic = "force-dynamic";

const teamDepartmentIds = applicationDepartmentIds.filter((id) => id !== "DELEGE");

const controlsSchema = z.object({
  delegateOpen: z.boolean(),
  delegationOpen: z.boolean(),
  feedbackOpen: z.boolean(),
  closedDepartments: z.array(z.enum(teamDepartmentIds as [string, ...string[]])),
});

export async function GET() {
  const access = await getPanelAccess();
  if (!access.ok) return jsonError(access.message, access.status);
  if (!access.canManageContent) {
    return jsonError("Bu bölüme erişim izniniz yok.", 403);
  }
  const saved = await getIntegration<Partial<ApplicationControls>>(
    "application_controls",
  ).catch(() => null);
  return Response.json({
    ...defaultApplicationControls,
    ...(saved ?? {}),
    closedDepartments: Array.isArray(saved?.closedDepartments)
      ? saved.closedDepartments
      : [],
  });
}

export async function PUT(request: Request) {
  if (!isSameOrigin(request)) return jsonError("İstek kaynağı doğrulanamadı.", 403);
  const access = await getPanelAccess();
  if (!access.ok) return jsonError(access.message, access.status);
  if (!access.canManageContent) {
    return jsonError("Bu işlem için izniniz yok.", 403);
  }
  const body: unknown = await request.json().catch(() => null);
  const parsed = controlsSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Geçersiz başvuru ayarı.", 400);
  }
  await setIntegration("application_controls", parsed.data);
  return Response.json(parsed.data);
}
