import { z } from "zod";
import type { CmsState } from "./types";

/** First message per field from a failed zod parse. */
export function fieldErrorsFrom(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    errors[String(issue.path[0] ?? "form")] ??= issue.message;
  }
  return errors;
}

export function invalid(error: z.ZodError): CmsState {
  return {
    ok: false,
    error: "Fix the highlighted fields and try again.",
    fieldErrors: fieldErrorsFrom(error),
  };
}

/** Trimmed text from a form field; missing or file values become an empty string. */
export function text(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

/** One trimmed, non-empty value per line of a textarea. */
export function lines(formData: FormData, name: string) {
  return text(formData, name)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function checked(formData: FormData, name: string) {
  return formData.get(name) === "on";
}

export function ids(formData: FormData, name: string) {
  return formData
    .getAll(name)
    .filter((v): v is string => typeof v === "string" && v !== "");
}

// Blocks javascript: and data: URLs, which would run when rendered in href or src.
export const httpsUrl = (what: string) =>
  z
    .string()
    .trim()
    .refine((v) => {
      if (v === "") return true;
      try {
        return new URL(v).protocol === "https:";
      } catch {
        return false;
      }
    }, `${what} must start with https://`);

/** A button or link target: a page on this site, an anchor, https, tel or mailto. */
export const linkTarget = z
  .string()
  .trim()
  .refine(
    (v) =>
      v === "" ||
      /^\/(?!\/)/.test(v) ||
      /^#[\w-]+$/.test(v) ||
      /^(https:\/\/|tel:\+?[\d\s-]+$|mailto:[^\s@]+@[^\s@]+$)/.test(v),
    "Use a page like /contact, an anchor like #branches, or a link starting with https://, tel: or mailto:",
  );

export const optionalEmail = z.union([
  z.literal(""),
  z.email("Enter a valid email address"),
]);

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const slugSchema = z
  .string()
  .regex(
    /^[a-z0-9]+(-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers and single hyphens",
  );

/** Postgres unique violation. */
export const isUniqueViolation = (error: { code?: string } | null) =>
  error?.code === "23505";
