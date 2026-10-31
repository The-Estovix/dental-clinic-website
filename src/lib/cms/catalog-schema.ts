import { z } from "zod";
import { httpsUrl, optionalEmail, slugSchema, slugify } from "./form";

export const MAX_BRANCH_PHOTOS = 8;

const phone = z.string().refine((v) => {
  const digits = v.replace(/\D/g, "");
  return /^[\d\s+()-]+$/.test(v) && digits.length >= 10 && digits.length <= 13;
}, "Enter valid phone numbers, one per line, for example +91 98765 43210");

export type Pair = { first: string; second: string };

/** "First | Second" per line. */
export function parsePairs(
  rows: string[],
  {
    max,
    secondRequired,
    example,
  }: { max: number; secondRequired: boolean; example: string },
): { ok: true; data: Pair[] } | { ok: false; error: string } {
  if (rows.length > max)
    return { ok: false, error: `Use at most ${max} lines.` };
  const data: Pair[] = [];
  for (const row of rows) {
    const [first, ...rest] = row.split("|");
    const second = rest.join("|").trim();
    if (!first.trim() || (secondRequired && !second)) {
      return { ok: false, error: `"${row}" should look like ${example}.` };
    }
    if (first.trim().length > 80 || second.length > 300) {
      return { ok: false, error: `"${row}" is too long.` };
    }
    data.push({ first: first.trim(), second });
  }
  return { ok: true, data };
}

export const parseHours = (rows: string[]) => {
  const r = parsePairs(rows, {
    max: 10,
    secondRequired: true,
    example: "Mon - Sat | 9:00 AM - 6:00 PM",
  });
  return r.ok
    ? {
        ok: true as const,
        data: r.data.map((p) => ({ days: p.first, hours: p.second })),
      }
    : r;
};

export const parseSubTreatments = (rows: string[]) => {
  const r = parsePairs(rows, {
    max: 20,
    secondRequired: false,
    example: "Name | Short description",
  });
  return r.ok
    ? {
        ok: true as const,
        data: r.data.map((p) => ({ title: p.first, description: p.second })),
      }
    : r;
};

export const formatPairs = (rows: Pair[]) =>
  rows.map((r) => (r.second ? `${r.first} | ${r.second}` : r.first)).join("\n");

/** The typed slug, or one built from the name. Empty when neither gives a usable slug. */
export function resolveSlug(slug: string, name: string) {
  return slug || slugify(name);
}

const slugField = slugSchema.or(z.literal(""));

export const branchSchema = z.object({
  name: z.string().trim().min(2, "Enter the branch name").max(80),
  slug: slugField,
  address: z.string().trim().max(300, "Keep it under 300 characters"),
  phones: z.array(phone).max(5, "Use at most 5 phone numbers"),
  email: optionalEmail,
  mapUrl: httpsUrl("The map link"),
  isPublished: z.boolean(),
  serviceIds: z.array(z.uuid()),
});

export const serviceSchema = z.object({
  title: z.string().trim().min(2, "Enter the treatment name").max(80),
  slug: slugField,
  shortDescription: z.string().trim().max(300, "Keep it under 300 characters"),
  longDescription: z.string().trim().max(4000, "Keep it under 4000 characters"),
  isPublished: z.boolean(),
  branchIds: z.array(z.uuid()),
});

export type BranchInput = z.infer<typeof branchSchema>;
export type ServiceInput = z.infer<typeof serviceSchema>;
