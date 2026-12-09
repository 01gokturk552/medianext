import { getIntegration, setIntegration } from "@/lib/integrations";

type GoogleTokens = {
  refresh_token?: string;
  access_token?: string;
  access_token_expires_at?: number;
  email?: string;
};

function googleConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

export function googleOAuthConfigured() {
  return Boolean(googleConfig());
}

export async function getGoogleAccessToken(): Promise<string | null> {
  const config = googleConfig();
  if (!config) return null;

  const tokens = await getIntegration<GoogleTokens>("google");
  if (!tokens?.refresh_token) return null;

  if (
    tokens.access_token &&
    tokens.access_token_expires_at &&
    tokens.access_token_expires_at > Date.now() + 60_000
  ) {
    return tokens.access_token;
  }

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      refresh_token: tokens.refresh_token,
      grant_type: "refresh_token",
    }),
  });
  const data = (await response.json().catch(() => null)) as {
    access_token?: string;
    expires_in?: number;
    error?: string;
  } | null;
  if (!response.ok || !data?.access_token) {
    throw new Error(data?.error ?? "Google token yenilenemedi.");
  }

  await setIntegration("google", {
    ...tokens,
    access_token: data.access_token,
    access_token_expires_at: Date.now() + (data.expires_in ?? 3600) * 1000,
  });
  return data.access_token;
}

function encodeHeaderValue(value: string) {
  return /[^\x20-\x7E]/.test(value)
    ? `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`
    : value;
}

export async function sendCampaignEmail(input: {
  recipients: string[];
  subject: string;
  body: string;
}) {
  const accessToken = await getGoogleAccessToken();
  if (!accessToken) {
    throw new Error("Google hesabı bağlı değil.");
  }

  const mime = [
    `To: ${input.recipients.join(", ")}`,
    `Subject: ${encodeHeaderValue(input.subject)}`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(input.body, "utf8").toString("base64"),
  ].join("\r\n");

  const raw = Buffer.from(mime, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const response = await fetch(
    "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw }),
    },
  );
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Gmail gönderimi başarısız (${response.status}). ${detail.slice(0, 200)}`);
  }
}
