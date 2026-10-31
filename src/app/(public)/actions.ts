"use server";

import { z } from "zod";
import { validateAppointment } from "@/lib/appointment-schema";
import { validateEnquiry } from "@/lib/enquiry-schema";
import {
  RATE_LIMIT,
  UNAVAILABLE,
  createPublicClient,
  formValues,
  hasSupabaseEnv,
  visitorKey,
  type SubmitState,
} from "@/lib/forms/submit";

const TOO_MANY = "Too many requests. Please wait a while or call us instead.";

/** True when the caller still has a slot; false when over the limit or the check failed. */
async function takeSlot(
  supabase: ReturnType<typeof createPublicClient>,
  form: string,
) {
  const { data, error } = await supabase.rpc("take_form_slot", {
    p_key: await visitorKey(form),
    p_limit: RATE_LIMIT.max,
    p_window: RATE_LIMIT.window,
  });
  return !error && data === true;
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
  if (!hasSupabaseEnv()) return { ok: false, error: UNAVAILABLE };

  const supabase = createPublicClient();
  if (!(await takeSlot(supabase, "appointment"))) {
    return { ok: false, error: TOO_MANY };
  }

  const { error } = await supabase.from("appointments").insert({
    name: d.name,
    phone: d.phone,
    email: d.email,
    branch_id: d.branchId,
    service_id: d.serviceId || null,
    preferred_date: d.preferredDate || null,
    preferred_time: d.preferredTime || null,
    message: d.message,
    consented_at: new Date().toISOString(),
  });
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
  if (!hasSupabaseEnv()) return { ok: false, error: UNAVAILABLE };

  const supabase = createPublicClient();
  if (!(await takeSlot(supabase, "enquiry"))) {
    return { ok: false, error: TOO_MANY };
  }

  const { error } = await supabase.from("enquiries").insert({
    name: d.name,
    phone: d.phone,
    email: d.email,
    message: d.message,
    branch_id: d.branchId || null,
    consented_at: new Date().toISOString(),
  });
  if (error) return { ok: false, error: UNAVAILABLE };
  return { ok: true, name: d.name };
}
