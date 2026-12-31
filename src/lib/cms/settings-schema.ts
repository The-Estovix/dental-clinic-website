import { z } from "zod";
import { httpsUrl, linkTarget, optionalEmail } from "./form";

const ctaPair = (label: string, href: string) =>
  [
    (v: Record<string, string>) => !v[label] || Boolean(v[href]),
    { message: "Add where the button goes", path: [href] },
  ] satisfies [unknown, { message: string; path: string[] }];

export const heroSchema = z
  .object({
    heroHeading: z.string().trim().min(1, "Enter a heading").max(120),
    heroDescription: z.string().trim().max(400, "Keep it under 400 characters"),
    primaryLabel: z.string().trim().max(40, "Keep it under 40 characters"),
    primaryHref: linkTarget,
    secondaryLabel: z.string().trim().max(40, "Keep it under 40 characters"),
    secondaryHref: linkTarget,
    posterAlt: z.string().trim().max(160, "Keep it under 160 characters"),
  })
  .refine(...ctaPair("primaryLabel", "primaryHref"))
  .refine(...ctaPair("secondaryLabel", "secondaryHref"));

export const MAX_HERO_VIDEOS = 5;

export type Highlight = { value: string; label: string };

/** One "Value | Label" per line, for example "15+ | Years of care". */
export function parseHighlights(
  rows: string[],
): { ok: true; data: Highlight[] } | { ok: false; error: string } {
  if (rows.length > 6) return { ok: false, error: "Use at most 6 highlights." };
  const data: Highlight[] = [];
  for (const row of rows) {
    const [value, ...rest] = row.split("|");
    const label = rest.join("|").trim();
    if (!value.trim() || !label) {
      return {
        ok: false,
        error: `"${row}" needs a value and a label, like 15+ | Years of care.`,
      };
    }
    if (value.trim().length > 20 || label.length > 60) {
      return { ok: false, error: `"${row}" is too long.` };
    }
    data.push({ value: value.trim(), label });
  }
  return { ok: true, data };
}

export const formatHighlights = (rows: Highlight[]) =>
  rows.map((h) => `${h.value} | ${h.label}`).join("\n");

export const aboutSchema = z.object({
  aboutHeading: z.string().trim().max(120, "Keep it under 120 characters"),
  aboutText: z
    .string()
    .trim()
    .max(4000, "Keep it under 4000 characters")
    .refine(
      (v) => v.split(/\n\s*\n/).filter((p) => p.trim()).length <= 6,
      "Use at most 6 paragraphs",
    ),
});

/** Paragraphs are separated by a blank line. */
export const splitParagraphs = (value: string) =>
  value
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

// WhatsApp links want digits with the country code, for example 919876543210.
export const whatsappSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s+-]/g, ""))
  .refine(
    (v) => v === "" || /^\d{10,15}$/.test(v),
    "Use digits with the country code, for example 91 98765 43210",
  );

export const settingsSchema = z.object({
  clinicName: z
    .string()
    .trim()
    .min(2, "Enter the clinic name")
    .max(80, "Keep it under 80 characters"),
  tagline: z.string().trim().max(160, "Keep it under 160 characters"),
  email: optionalEmail,
  whatsappNumber: whatsappSchema,
  instagramUrl: httpsUrl("The Instagram link"),
  facebookUrl: httpsUrl("The Facebook link"),
  seoTitle: z.string().trim().max(70, "Keep it under 70 characters"),
  seoDescription: z.string().trim().max(160, "Keep it under 160 characters"),
});

/** Optional owner-confirmed feature cards; no default claims are published. */
export function parseClinicFeatures(
  rows: string[],
):
  | { ok: true; data: { title: string; text: string }[] }
  | { ok: false; error: string } {
  if (rows.length > 6)
    return { ok: false, error: "Use at most 6 feature cards." };
  const data = [];
  for (const row of rows) {
    const [title, ...rest] = row.split("|");
    const text = rest.join("|").trim();
    if (
      !title.trim() ||
      title.trim().length > 100 ||
      !text ||
      text.length > 240
    ) {
      return {
        ok: false,
        error:
          "Each card needs a title (up to 100 characters) and description (up to 240), separated by |.",
      };
    }
    data.push({ title: title.trim(), text });
  }
  return { ok: true, data };
}

export const whyChooseSchema = z
  .array(z.string().trim().min(1).max(160))
  .max(8);
