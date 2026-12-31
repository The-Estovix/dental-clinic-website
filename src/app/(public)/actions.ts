"use server";

import { z } from "zod";
import { CONSENT_VERSION, validateAppointment } from "@/lib/appointment-schema";
import { validateEnquiry } from "@/lib/enquiry-schema";
import {
  RATE_LIMIT,
  UNAVAILABLE,
  createPublicClient,
  createServiceClient,
  formValues,
  hasFormEnv,
  requestFingerprint,
  visitorKey,
  type SubmitState,
} from "@/lib/forms/submit";

const TOO_MANY = "Too many requests. Please wait a while or call us instead.";

/** True when the caller still has a slot; false when over the limit or the check failed. */
async function takeSlot(
  supabase: ReturnType<typeof createServiceClient>,
  key: string,
) {
  const { data, error } = await supabase.rpc("take_form_slot", {
    p_key: key,
    p_limit: RATE_LIMIT.max,
    p_window: RATE_LIMIT.window,
  });
  return !error && data === true;
}

/**
 * True when the row is visible to the public (a published branch or service). The server key skips Row Level
 * Security, so the check the old insert policy made now happens here, through the public client.
 */
async function isPublished(table: "branches" | "services", id: string) {
  const { data, error } = await createPublicClient()
    .from(table)
    .select("id")
    .eq("id", id)
    .maybeSingle();
  return !error && Boolean(data);
}

export async function submitAppointment(
  _prev: SubmitState,
  formData: FormData,
): Promise<SubmitState> {
  const result = validateAppointment(formValues(formData));
  if (!result.ok) return { ok: false, fieldErrors: result.errors };
  const d = result.data;

  // A filled honeypot fails validation above (the schema allows no characters in it), so bots store nothing.
  if (!z.uuid().safeParse(d.branchId).success) {
    return { ok: false, error: UNAVAILABLE };
  }
  if (d.serviceId && !z.uuid().safeParse(d.serviceId).success) {
    return { ok: false, error: UNAVAILABLE };
  }
  if (!hasFormEnv()) return { ok: false, error: UNAVAILABLE };

  if (
    !(await isPublished("branches", d.branchId)) ||
    (d.serviceId && !(await isPublished("services", d.serviceId)))
  ) {
    return { ok: false, error: UNAVAILABLE };
  }

  if (d.serviceId) {
    // The treatment must actually be offered at the selected published branch.
    const { data, error } = await createPublicClient()
      .from("branch_services")
      .select("service_id")
      .eq("branch_id", d.branchId)
      .eq("service_id", d.serviceId)
      .maybeSingle();
    if (error) return { ok: false, error: UNAVAILABLE };
    if (!data)
      return {
        ok: false,
        fieldErrors: {
          serviceId:
            "Choose a treatment offered at this branch, or Not sure yet.",
        },
      };
  }

  const supabase = createServiceClient();
  const visitor = await visitorKey("appointment");
  if (!(await takeSlot(supabase, visitor))) {
    return { ok: false, error: TOO_MANY };
  }

  const { error } = await supabase.from("appointments").upsert(
    {
      name: d.name,
      phone: d.phone,
      email: d.email,
      branch_id: d.branchId,
      service_id: d.serviceId || null,
      preferred_date: d.preferredDate || null,
      preferred_time: d.preferredTime || null,
      message: d.message,
      consented_at: new Date().toISOString(),
      consent_version: CONSENT_VERSION,
      request_fingerprint: requestFingerprint(visitor, d),
    },
    { onConflict: "request_fingerprint", ignoreDuplicates: true },
  );
  if (error) return { ok: false, error: UNAVAILABLE };
  return { ok: true, name: d.name };
}

export async function submitEnquiry(
  _prev: SubmitState,
  formData: FormData,
): Promise<SubmitState> {
  const result = validateEnquiry(formValues(formData));
  if (!result.ok) return { ok: false, fieldErrors: result.errors };
  const d = result.data;

  if (d.branchId && !z.uuid().safeParse(d.branchId).success) {
    return { ok: false, error: UNAVAILABLE };
  }
  if (!hasFormEnv()) return { ok: false, error: UNAVAILABLE };
  if (d.branchId && !(await isPublished("branches", d.branchId))) {
    return { ok: false, error: UNAVAILABLE };
  }

  const supabase = createServiceClient();
  const visitor = await visitorKey("enquiry");
  if (!(await takeSlot(supabase, visitor))) {
    return { ok: false, error: TOO_MANY };
  }

  const { error } = await supabase.from("enquiries").upsert(
    {
      name: d.name,
      phone: d.phone,
      email: d.email,
      message: d.message,
      branch_id: d.branchId || null,
      consented_at: new Date().toISOString(),
      consent_version: CONSENT_VERSION,
      request_fingerprint: requestFingerprint(visitor, d),
    },
    { onConflict: "request_fingerprint", ignoreDuplicates: true },
  );
  if (error) return { ok: false, error: UNAVAILABLE };
  return { ok: true, name: d.name };
}
