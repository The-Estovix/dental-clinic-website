import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { CONSENT_VERSION } from "@/lib/appointment-schema";
import { createPublicClient, hasSupabaseEnv } from "@/lib/supabase/public";
import { createServiceClient, hasServiceEnv } from "@/lib/supabase/service";

/** What a public form action hands back to the form. */
export type SubmitState = {
  ok?: boolean;
  name?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
};

export const RATE_LIMIT = { max: 5, window: "1 hour" } as const;

export const UNAVAILABLE =
  "We could not send your request right now. Please call us instead.";

export const text = (formData: FormData, name: string) => {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
};

export function formValues(formData: FormData) {
  const values: Record<string, string> = Object.create(null);
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") values[key] = value;
  }
  return values;
}

/** A keyed hash of the caller's address; the database never stores a raw or easily guessable IP hash. */
export async function visitorKey(form: string) {
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown";
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY for visitor hashing.");
  }
  const digest = createHmac("sha256", secret)
    .update(ip)
    .digest("hex")
    .slice(0, 40);
  return `${form}:${digest}`;
}

/** Exact duplicate form retries in a five-minute UTC bucket use the same keyed hash.
 * The value is not an unhashed copy of the submitted contact details. */
export function requestFingerprint(
  visitor: string,
  data: Record<string, string>,
  now = Date.now(),
) {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY.");
  return createHmac("sha256", secret)
    .update(
      JSON.stringify([
        "request-v1",
        CONSENT_VERSION,
        visitor,
        Math.floor(now / 300_000),
        Object.entries(data).sort(([a], [b]) => a.localeCompare(b)),
      ]),
    )
    .digest("hex");
}

/** The forms need both the public client (published-row checks) and the server key (insert). */
export const hasFormEnv = () => hasSupabaseEnv() && hasServiceEnv();

export { createPublicClient, createServiceClient };
