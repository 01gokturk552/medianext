import { z } from "zod";

const httpsUrl = z
  .string()
  .url()
  .max(1000)
  .refine((value) => {
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }, "HTTPS URL gerekli.");

const safeImageUrl = z
  .string()
  .max(1000)
  .refine(
    (value) =>
      value === "" ||
      value.startsWith("/") ||
      (() => {
        try {
          return new URL(value).protocol === "https:";
        } catch {
          return false;
        }
      })(),
    "Geçerli bir görsel URL'si girin.",
  );

const scheduledAt = z
  .string()
  .min(1)
  .refine((value) => !Number.isNaN(new Date(value).getTime()), "Geçerli tarih girin.");

export const prVideoInputSchema = z.object({
  title: z.string().trim().min(3).max(140),
  videoUrl: httpsUrl,
  caption: z.string().trim().max(2200).default(""),
  scheduledAt,
});

export const prInventoryInputSchema = z.object({
  name: z.string().trim().min(2).max(140),
  description: z.string().trim().max(1000).default(""),
  photoUrl: safeImageUrl,
  sortOrder: z.number().int().min(0).max(1000).default(0),
});

export const depotItemInputSchema = z.object({
  name: z.string().trim().min(2).max(140),
  quantity: z.number().int().min(0).max(1_000_000),
  unit: z.string().trim().min(1).max(30).default("adet"),
  note: z.string().trim().max(500).default(""),
});

const emailList = z
  .string()
  .max(20000)
  .transform((value) =>
    value
      .split(/[\s,;]+/)
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean),
  )
  .pipe(
    z
      .array(z.string().email().max(254))
      .min(1, "En az bir e-posta adresi girin.")
      .max(500),
  );

export const mailCampaignInputSchema = z.object({
  department: z.enum(["FINANS", "IK"]),
  subject: z.string().trim().min(3).max(200),
  body: z.string().trim().min(10).max(20000),
  recipients: emailList,
  sendAt: scheduledAt,
});

export const moduleIdParams = z.string().uuid();

const ISTANBUL_OFFSET_MS = 3 * 60 * 60 * 1000;

export function istanbulLocalToUtc(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value);
  if (!match) return new Date(value);
  const [, year, month, day, hour, minute] = match;
  return new Date(
    Date.UTC(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute),
    ) - ISTANBUL_OFFSET_MS,
  );
}
