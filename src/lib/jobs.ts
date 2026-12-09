import { getSql } from "@/lib/db";
import { googleOAuthConfigured, sendCampaignEmail } from "@/lib/gmail";
import {
  createInstagramVideoContainer,
  getInstagramContainerStatus,
  instagramConfigured,
  publishInstagramContainer,
} from "@/lib/instagram";

async function processMailCampaigns() {
  if (!googleOAuthConfigured()) return;
  const sql = getSql();
  const due = await sql`
    SELECT id, subject, body, recipients
    FROM mail_campaigns
    WHERE status = 'scheduled' AND send_at <= now()
    ORDER BY send_at ASC
    LIMIT 5
  `;
  for (const campaign of due) {
    try {
      await sendCampaignEmail({
        recipients: Array.isArray(campaign.recipients)
          ? campaign.recipients.map(String)
          : [],
        subject: String(campaign.subject),
        body: String(campaign.body),
      });
      await sql`UPDATE mail_campaigns SET status = 'sent', sent_at = now() WHERE id = ${String(campaign.id)}`;
    } catch (error) {
      await sql`UPDATE mail_campaigns SET status = 'failed', error = ${error instanceof Error ? error.message : "Mail gönderilemedi."} WHERE id = ${String(campaign.id)}`;
    }
  }
}

async function processPrVideos() {
  const sql = getSql();

  const due = await sql`
    SELECT id, title, video_url, caption
    FROM pr_videos
    WHERE status = 'scheduled' AND scheduled_at <= now()
    ORDER BY scheduled_at ASC
    LIMIT 5
  `;
  for (const video of due) {
    try {
      const containerId = await createInstagramVideoContainer({
        videoUrl: String(video.video_url),
        caption: String(video.caption || video.title),
      });
      await sql`UPDATE pr_videos SET status = 'publishing', instagram_media_id = ${containerId}, updated_at = now() WHERE id = ${String(video.id)}`;
    } catch (error) {
      await sql`UPDATE pr_videos SET status = 'failed', error = ${error instanceof Error ? error.message : "Instagram videosu hazırlanamadı."}, updated_at = now() WHERE id = ${String(video.id)}`;
    }
  }

  const publishing = await sql`
    SELECT id, instagram_media_id
    FROM pr_videos
    WHERE status = 'publishing' AND instagram_media_id IS NOT NULL
    LIMIT 10
  `;
  for (const video of publishing) {
    const containerId = String(video.instagram_media_id);
    try {
      const status = await getInstagramContainerStatus(containerId);
      if (status === "FINISHED") {
        const mediaId = await publishInstagramContainer(containerId);
        await sql`UPDATE pr_videos SET status = 'published', instagram_media_id = ${mediaId}, updated_at = now() WHERE id = ${String(video.id)}`;
      } else if (status === "ERROR" || status === "EXPIRED") {
        await sql`UPDATE pr_videos SET status = 'failed', error = 'Instagram video işleme hatası.', updated_at = now() WHERE id = ${String(video.id)}`;
      }
    } catch (error) {
      await sql`UPDATE pr_videos SET error = ${error instanceof Error ? error.message : "Instagram durumu alınamadı."}, updated_at = now() WHERE id = ${String(video.id)}`;
    }
  }
}

export async function processDueJobs() {
  if (!googleOAuthConfigured() && !instagramConfigured()) return;
  await Promise.allSettled([processMailCampaigns(), processPrVideos()]);
}
