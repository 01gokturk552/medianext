const GRAPH_VERSION = "v21.0";

function instagramConfig() {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  const userId = process.env.INSTAGRAM_USER_ID;
  if (!token || !userId) return null;
  return { token, userId };
}

export function instagramConfigured() {
  return Boolean(instagramConfig());
}

async function graphRequest(path: string, init?: RequestInit) {
  const config = instagramConfig();
  if (!config) throw new Error("Instagram bağlı değil.");
  const separator = path.includes("?") ? "&" : "?";
  const response = await fetch(
    `https://graph.facebook.com/${GRAPH_VERSION}/${path}${separator}access_token=${encodeURIComponent(config.token)}`,
    {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    },
  );
  const data = (await response.json().catch(() => null)) as {
    id?: string;
    status_code?: string;
    error?: { message?: string };
  } | null;
  if (!response.ok) {
    throw new Error(
      data?.error?.message ?? `Instagram API hatası (${response.status}).`,
    );
  }
  return data;
}

export async function createInstagramVideoContainer(input: {
  videoUrl: string;
  caption: string;
}) {
  const config = instagramConfig();
  if (!config) throw new Error("Instagram bağlı değil.");
  const data = await graphRequest(`${config.userId}/media`, {
    method: "POST",
    body: JSON.stringify({
      media_type: "REELS",
      video_url: input.videoUrl,
      caption: input.caption,
    }),
  });
  if (!data?.id) throw new Error("Instagram video kabı oluşturulamadı.");
  return data.id;
}

export async function getInstagramContainerStatus(containerId: string) {
  const data = await graphRequest(`${containerId}?fields=status_code`);
  return data?.status_code ?? "";
}

export async function publishInstagramContainer(containerId: string) {
  const config = instagramConfig();
  if (!config) throw new Error("Instagram bağlı değil.");
  const data = await graphRequest(`${config.userId}/media_publish`, {
    method: "POST",
    body: JSON.stringify({ creation_id: containerId }),
  });
  if (!data?.id) throw new Error("Instagram gönderisi yayınlanamadı.");
  return data.id;
}
