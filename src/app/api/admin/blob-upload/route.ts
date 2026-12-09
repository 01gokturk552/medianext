import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getPanelAccess, jsonError } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const access = await getPanelAccess();
  if (!access.ok) return jsonError(access.message, access.status);

  const body = (await request.json()) as HandleUploadBody;
  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const allowed = [
          "pr-videos/",
          "pr-inventory/",
          "depot/",
        ].some((prefix) => pathname.startsWith(prefix));
        if (!allowed) {
          throw new Error("Bu klasöre yükleme yapılamaz.");
        }
        return {
          allowedContentTypes: [
            "video/mp4",
            "video/quicktime",
            "image/jpeg",
            "image/png",
            "image/webp",
          ],
          maximumSizeInBytes: 500 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
    });
    return Response.json(jsonResponse);
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Yükleme başarısız.",
      400,
    );
  }
}
