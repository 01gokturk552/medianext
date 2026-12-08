import { z } from "zod";
import { getSql } from "@/lib/db";
import type { PublicSiteData, SiteSettings } from "@/lib/content-types";

const httpsUrl = z.string().url().max(500).refine(
  (value) => new URL(value).protocol === "https:",
  "HTTPS URL required.",
);
const instagramUrl = httpsUrl.refine((value) => {
  const hostname = new URL(value).hostname;
  return hostname === "instagram.com" || hostname === "www.instagram.com";
});
const safeImageUrl = z.string().max(500).refine(
  (value) =>
    value === "" ||
    (value.startsWith("/") && !value.startsWith("//")) ||
    (value.startsWith("https://") && httpsUrl.safeParse(value).success),
);

export const settingsInputSchema = z.object({
  eventDate: z.string().trim().min(1).max(100),
  venue: z.string().trim().min(1).max(240),
  instagramUrl: instagramUrl.max(300),
  applicationDeadline: z.string().max(40),
  applicationOpen: z.boolean(),
  applicationPolicyUrl: z.union([httpsUrl, z.literal("")]),
});

export const announcementInputSchema = z.object({
  title: z.string().trim().min(3).max(140),
  body: z.string().trim().min(3).max(3000),
  published: z.boolean(),
});

export const personInputSchema = z.object({
  section: z.enum(["team", "speaker"]),
  name: z.string().trim().min(2).max(100),
  title: z.string().trim().min(2).max(120),
  imageUrl: safeImageUrl,
  sortOrder: z.number().int().min(0).max(1000),
  visible: z.boolean(),
});

export const sponsorInputSchema = z.object({
  name: z.string().trim().min(2).max(100),
  logoUrl: safeImageUrl,
  websiteUrl: z.union([httpsUrl, z.literal("")]),
  sortOrder: z.number().int().min(0).max(1000),
  visible: z.boolean(),
});

export const applicationInputSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  schoolOrWorkplace: z.string().trim().min(2).max(160),
  interestArea: z.string().trim().min(2).max(100),
  motivation: z.string().trim().min(20).max(2000),
  privacyAccepted: z.literal(true),
  website: z.string().max(0).optional(),
});

function toIsoDate(value: unknown) {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) {
    throw new Error("Database returned an invalid timestamp.");
  }
  return date.toISOString();
}

export async function getPublicSiteData(): Promise<PublicSiteData> {
  const sql = getSql();
  const [settingsRows, announcementRows, teamRows, speakerRows, sponsorRows] =
    await Promise.all([
      sql`SELECT event_date, venue, instagram_url, application_deadline, application_open, application_policy_url FROM event_settings WHERE id = 1`,
      sql`SELECT id, title, body, created_at FROM announcements WHERE published = true ORDER BY created_at DESC LIMIT 20`,
      sql`SELECT id, name, title, image_url, sort_order FROM people WHERE section = 'team' AND visible = true ORDER BY sort_order ASC, created_at ASC`,
      sql`SELECT id, name, title, image_url, sort_order FROM people WHERE section = 'speaker' AND visible = true ORDER BY sort_order ASC, created_at ASC`,
      sql`SELECT id, name, logo_url, website_url, sort_order FROM sponsors WHERE visible = true ORDER BY sort_order ASC, created_at ASC`,
    ]);

  const row = settingsRows[0];
  if (!row) throw new Error("Event settings are missing. Run database/schema.sql.");

  const settings: SiteSettings = settingsInputSchema.parse({
    eventDate: row.event_date,
    venue: row.venue,
    instagramUrl: row.instagram_url,
    applicationDeadline: toIsoDate(row.application_deadline),
    applicationOpen: row.application_open,
    applicationPolicyUrl: row.application_policy_url,
  });

  return {
    settings,
    announcements: announcementRows.map((announcement) => ({
      id: String(announcement.id),
      title: String(announcement.title),
      body: String(announcement.body),
      createdAt: toIsoDate(announcement.created_at),
    })),
    team: teamRows.map((person) => ({
      id: String(person.id),
      name: String(person.name),
      title: String(person.title),
      imageUrl: String(person.image_url),
    })),
    speakers: speakerRows.map((person) => ({
      id: String(person.id),
      name: String(person.name),
      title: String(person.title),
      imageUrl: String(person.image_url),
    })),
    sponsors: sponsorRows.map((sponsor) => ({
      id: String(sponsor.id),
      name: String(sponsor.name),
      logoUrl: String(sponsor.logo_url),
      websiteUrl: String(sponsor.website_url),
    })),
  };
}
