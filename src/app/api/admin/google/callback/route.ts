import { redirect } from "next/navigation";
import { getPanelAccess, jsonError } from "@/lib/admin-auth";
import { googleOAuthConfigured } from "@/lib/gmail";
import { getIntegration, setIntegration } from "@/lib/integrations";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const access = await getPanelAccess();
  if (!access.ok) return jsonError(access.message, access.status);
  if (!access.canManageContent) {
    return jsonError("Google bağlantısını yalnızca yöneticiler kurabilir.", 403);
  }
  if (!googleOAuthConfigured()) {
    return jsonError("GOOGLE OAuth yapılandırılmamış.", 503);
  }

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const stored = await getIntegration<{ state?: string; createdAt?: number }>(
    "google_oauth_state",
  );
  if (
    !code ||
    !state ||
    stored?.state !== state ||
    !stored.createdAt ||
    Date.now() - stored.createdAt > 10 * 60 * 1000
  ) {
    return jsonError("Google bağlantı isteği doğrulanamadı.", 400);
  }

  const redirectUri = `${url.origin}/api/admin/google/callback`;
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      code,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
    }),
  });
  const tokens = (await tokenResponse.json().catch(() => null)) as {
    refresh_token?: string;
    access_token?: string;
    expires_in?: number;
    error?: string;
  } | null;
  if (!tokenResponse.ok || !tokens?.refresh_token) {
    return jsonError(
      tokens?.error ?? "Google yetkilendirmesi tamamlanamadı.",
      400,
    );
  }

  let email = "";
  if (tokens.access_token) {
    const userInfo = await fetch(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      { headers: { Authorization: `Bearer ${tokens.access_token}` } },
    );
    const info = (await userInfo.json().catch(() => null)) as {
      email?: string;
    } | null;
    email = info?.email ?? "";
  }

  await setIntegration("google", {
    refresh_token: tokens.refresh_token,
    access_token: tokens.access_token,
    access_token_expires_at: tokens.access_token
      ? Date.now() + (tokens.expires_in ?? 3600) * 1000
      : undefined,
    email,
    connectedBy: access.email,
    connectedAt: new Date().toISOString(),
  });

  redirect("/admin");
}
