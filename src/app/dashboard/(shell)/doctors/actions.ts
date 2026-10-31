"use server";

import { revalidatePath } from "next/cache";
import { revalidateSite } from "@/lib/site/revalidate";
import { redirect } from "next/navigation";
import { z } from "zod";
import { assertAdmin } from "@/lib/auth/admin";
import { checked, failure, ids, invalid, text } from "@/lib/cms/form";
import { nextSortOrder, syncLinks } from "@/lib/cms/links";
import { PERSON_LABELS, personSchema } from "@/lib/cms/people-schema";
import type { CmsState } from "@/lib/cms/types";
import { removeMedia, resolveMedia } from "@/lib/cms/upload";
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
    is_placeholder: false,
  };

  const saved = id
    ? await supabase
        .from("doctors")
        .update(row)
        .eq("id", id)
        .select("id")
        .maybeSingle()
    : await supabase
        .from("doctors")
        .insert({
          ...row,
          sort_order: await nextSortOrder(supabase, "doctors"),
        })
        .select("id")
        .maybeSingle();

  if (saved.error || !saved.data) {
    if (photo.url !== currentPhoto) await removeMedia(supabase, [photo.url]);
    return failure(formData, "Could not save. Try again.");
  }

  const linked = await syncLinks(
    supabase,
    "doctor_branches",
    "doctor_id",
    saved.data.id,
    "branch_id",
    p.branchIds,
  );
  await removeMedia(supabase, [photo.stale]);
  revalidatePath("/dashboard", "layout");
  revalidateSite();
  if (!linked) {
    return failure(
      formData,
      "Saved, but the branches could not be updated. Try again.",
    );
  }

  if (!id) redirect(labels.path);
  return { ok: true, message: "Saved." };
}
