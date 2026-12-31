"use server";

import { revalidatePath } from "next/cache";
import { revalidateSite } from "@/lib/site/revalidate";
import { redirect } from "next/navigation";
import { z } from "zod";
import { assertAdmin } from "@/lib/auth/admin";
import { checked, failure, ids, invalid, text } from "@/lib/cms/form";
import { PERSON_LABELS, personSchema } from "@/lib/cms/people-schema";
import type { CmsState } from "@/lib/cms/types";
import {
  clearStagedUploads,
  removeMedia,
  resolveMedia,
} from "@/lib/cms/upload";
import { createClient } from "@/lib/supabase/server";

/** Saves a doctor or a staff member; the form's hidden `type` field says which. */
export async function savePerson(
  _prev: CmsState,
  formData: FormData,
): Promise<CmsState> {
  await assertAdmin();

  const id = text(formData, "id");
  if (id && !z.uuid().safeParse(id).success) {
    return failure(formData, "Invalid request.");
  }

  const parsed = personSchema.safeParse({
    type: text(formData, "type"),
    name: text(formData, "name"),
    qualifications: text(formData, "qualifications"),
    specialization: text(formData, "specialization"),
    bio: text(formData, "bio"),
    isPublished: checked(formData, "isPublished"),
    branchIds: ids(formData, "branchIds"),
  });
  if (!parsed.success) return invalid(parsed.error, formData);
  const p = parsed.data;
  const labels = PERSON_LABELS[p.type];

  const supabase = await createClient();

  let currentPhoto: string | null = null;
  if (id) {
    const { data } = await supabase
      .from("doctors")
      .select("photo_url")
      .eq("id", id)
      .eq("type", p.type)
      .maybeSingle();
    if (!data) {
      return failure(formData, `This ${labels.singular} no longer exists.`);
    }
    currentPhoto = data.photo_url;
  }

  const photo = await resolveMedia(
    supabase,
    formData,
    "photo",
    "image",
    "people",
    currentPhoto,
    { allowLink: false },
  );
  if (!photo.ok) return failure(formData, "", { photo: photo.error });

  const row = {
    type: p.type,
    name: p.name,
    qualifications: p.qualifications,
    specialization: p.specialization,
    bio: p.bio,
    photo_url: photo.url,
    is_published: p.isPublished,
  };

  const saved = await supabase.rpc("save_catalog_content", {
    p_table: "doctors",
    p_id: id || null,
    p_values: row,
    p_related_ids: p.branchIds,
  });

  if (saved.error || !saved.data) {
    // Only discard newly uploaded files when the transaction is known to have failed.
    // An unconfirmed network response may have committed, so keep the file in that case.
    if (!saved.error || /^[0-9A-Z]{5}$/.test(saved.error.code)) {
      await removeMedia(supabase, [photo.added]);
    }
    if (saved.error?.code === "23503") {
      return failure(
        formData,
        "A selected relationship no longer exists. Refresh the form and choose again.",
      );
    }
    return failure(
      formData,
      "Could not confirm the save. Refresh the list before trying again.",
    );
  }

  await clearStagedUploads(supabase, [photo.stage]);
  revalidatePath("/dashboard", "layout");
  revalidateSite();

  if (!id) redirect(labels.path);
  return { ok: true, message: "Saved." };
}
