import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { getPanelAccess, jsonError } from "@/lib/admin-auth";
import { googleOAuthConfigured } from "@/lib/gmail";
import { setIntegration } from "@/lib/integrations";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const access = await getPanelAccess();
  if (!access.ok) return jsonError(access.message, access.status);
  if (!access.canManageContent) {
    return jsonError("Google bağlantısını yalnızca yöneticiler kurabilir.", 403);
  }
  if (!googleOAuthConfigured()) {
    return jsonError("GOOGLE_CLIENT_ID ve GOOGLE_CLIENT_SECRET tanımlı değil.", 503);
  }

  const state = randomBytes(16).toString("hex");
  await setIntegration("google_oauth_state", {
    state,
    createdAt: Date.now(),
  });

  const url = new URL(request.url);
  const redirectUri = `${url.origin}/api/admin/google/callback`;
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email https://www.googleapis.com/auth/gmail.send",
    access_type: "offline",
    prompt: "consent",
    state,
  });
  redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
}
