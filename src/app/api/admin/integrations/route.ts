import { getPanelAccess, jsonError } from "@/lib/admin-auth";
import { googleOAuthConfigured } from "@/lib/gmail";
import { getIntegration } from "@/lib/integrations";
import { instagramConfigured } from "@/lib/instagram";

export const dynamic = "force-dynamic";

export async function GET() {
  const access = await getPanelAccess();
  if (!access.ok) return jsonError(access.message, access.status);

  const google = await getIntegration<{ email?: string; refresh_token?: string }>(
    "google",
  );
  return Response.json({
    googleOAuthConfigured: googleOAuthConfigured(),
    googleConnected: Boolean(google?.refresh_token),
    googleEmail: google?.email ?? "",
    instagramConfigured: instagramConfigured(),
  });
}
