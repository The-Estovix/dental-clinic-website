"use server";

import { revalidatePath } from "next/cache";
import { revalidateSite } from "@/lib/site/revalidate";
import { redirect } from "next/navigation";
import { z } from "zod";
import { assertAdmin } from "@/lib/auth/admin";
import { checked, failure, invalid, text } from "@/lib/cms/form";
import { nextSortOrder } from "@/lib/cms/links";
import { testimonialSchema } from "@/lib/cms/media-schema";
import type { CmsState } from "@/lib/cms/types";
import { createClient } from "@/lib/supabase/server";

export async function saveTestimonial(
  _prev: CmsState,
  formData: FormData,
): Promise<CmsState> {
  await assertAdmin();

  const id = text(formData, "id");
  if (id && !z.uuid().safeParse(id).success) {
    return failure(formData, "Invalid request.");
  }

  const parsed = testimonialSchema.safeParse({
    patientName: text(formData, "patientName"),
    text: text(formData, "text"),
    rating: text(formData, "rating"),
    source: text(formData, "source"),
    isApproved: checked(formData, "isApproved"),
  });
  if (!parsed.success) return invalid(parsed.error, formData);
  const t = parsed.data;

  const supabase = await createClient();
  const row = {
    patient_name: t.patientName,
    text: t.text,
    rating: t.rating,
    source: t.source,
    is_approved: t.isApproved,
    is_placeholder: false,
  };

  const saved = id
    ? await supabase
        .from("testimonials")
        .update(row)
        .eq("id", id)
        .select("id")
        .maybeSingle()
    : await supabase
        .from("testimonials")
        .insert({
          ...row,
          sort_order: await nextSortOrder(supabase, "testimonials"),
        })
        .select("id")
        .maybeSingle();

  if (saved.error || !saved.data) {
    return failure(
      formData,
      id && !saved.error
        ? "This testimonial no longer exists."
        : "Could not save. Try again.",
    );
  }

  revalidatePath("/dashboard", "layout");
  revalidateSite();
  if (!id) redirect("/dashboard/testimonials");
  return { ok: true, message: "Saved." };
}
