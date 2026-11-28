"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assertAdmin } from "@/lib/auth/admin";
import { failure, invalid, submitted, text } from "@/lib/cms/form";
import type { CmsState } from "@/lib/cms/types";
import { enquiryUpdateSchema } from "@/lib/inbox/schema";
import { createClient } from "@/lib/supabase/server";

export async function updateEnquiry(
  _prev: CmsState,
  formData: FormData,
): Promise<CmsState> {
  await assertAdmin();

  const id = text(formData, "id");
  if (!z.uuid().safeParse(id).success) {
    return failure(formData, "Invalid request.");
  }

  const parsed = enquiryUpdateSchema.safeParse({
    status: text(formData, "status"),
  });
  if (!parsed.success) return invalid(parsed.error, formData);

  const supabase = await createClient();
  const saved = await supabase
    .from("enquiries")
    .update({ status: parsed.data.status })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (saved.error || !saved.data) {
    return failure(
      formData,
      saved.error
        ? "Could not save. Try again."
        : "This enquiry no longer exists.",
    );
  }

  revalidatePath("/dashboard", "layout");
  // Hand the saved values back: React resets the form after the action, and without them the
  // field would snap back to the old value and a later save would silently undo this one.
  return { ok: true, message: "Saved.", values: submitted(formData) };
}
