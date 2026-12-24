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

/** Text fields of a submission, to hand back so the form keeps what was typed. */
export function submitted(formData: FormData) {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") values[key] = value;
  }
  return values;
}

function submittedLists(formData: FormData) {
  return {
    branchIds: ids(formData, "branchIds"),
    serviceIds: ids(formData, "serviceIds"),
  };
}

export function invalid(error: z.ZodError, formData: FormData): CmsState {
  return {
    ok: false,
    error: "Fix the highlighted fields and try again.",
    fieldErrors: fieldErrorsFrom(error),
    values: submitted(formData),
    lists: submittedLists(formData),
  };
}

/** A failed save that is not a field problem (upload rejected, database error). */
export function failure(
  formData: FormData,
  error: string,
  fieldErrors?: Record<string, string>,
): CmsState {
  return {
    ok: false,
    error: error || "Fix the highlighted fields and try again.",
    fieldErrors,
    values: submitted(formData),
    lists: submittedLists(formData),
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

// URL parsers normalize backslashes and control characters. Reject them before parsing
// so a path which appears internal cannot become an external navigation.
function unsafeUrlCharacter(value: string) {
  return Array.from(value).some(
    (c) => c === "\\" || c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127,
  );
}

function safeHttps(value: string) {
  if (!/^https:\/\//i.test(value) || unsafeUrlCharacter(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

export const httpsUrl = (what: string) =>
  z
    .string()
    .trim()
    .refine(
      (value) => value === "" || safeHttps(value),
      `${what} must start with https://`,
    );

/** A button or link target: a page on this site, an anchor, https, tel or mailto. */
export const linkTarget = z
  .string()
  .trim()
  .refine((value) => {
    if (unsafeUrlCharacter(value)) return false;
    return (
      value === "" ||
      /^\/(?!\/)/.test(value) ||
      /^#[\w-]+$/.test(value) ||
      safeHttps(value) ||
      /^(tel:\+?[\d\s-]+$|mailto:[^\s@]+@[^\s@]+$)/.test(value)
    );
  }, "Use a page like /contact, an anchor like #branches, or a link starting with https://, tel: or mailto:");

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
