"use server";

import { revalidatePath } from "next/cache";
import { revalidateSite } from "@/lib/site/revalidate";
import { redirect } from "next/navigation";
import { z } from "zod";
import { assertAdmin } from "@/lib/auth/admin";
import {
  parseSubTreatments,
  resolveSlug,
  serviceSchema,
} from "@/lib/cms/catalog-schema";
import {
  checked,
  failure,
  ids,
  invalid,
  isUniqueViolation,
  lines,
  text,
} from "@/lib/cms/form";
import type { CmsState } from "@/lib/cms/types";
import {
  clearStagedUploads,
  removeMedia,
  resolveMedia,
} from "@/lib/cms/upload";
import { createClient } from "@/lib/supabase/server";

export async function saveService(
  _prev: CmsState,
  formData: FormData,
): Promise<CmsState> {
  await assertAdmin();

  const id = text(formData, "id");
  if (id && !z.uuid().safeParse(id).success) {
    return failure(formData, "Invalid request.");
  }

  const parsed = serviceSchema.safeParse({
    title: text(formData, "title"),
    slug: text(formData, "slug"),
    shortDescription: text(formData, "shortDescription"),
    longDescription: text(formData, "longDescription"),
    isPublished: checked(formData, "isPublished"),
    branchIds: ids(formData, "branchIds"),
  });
  if (!parsed.success) return invalid(parsed.error, formData);
  const subs = parseSubTreatments(lines(formData, "subTreatments"));
  if (!subs.ok) return failure(formData, "", { subTreatments: subs.error });
  const s = parsed.data;
  const slug = resolveSlug(s.slug, s.title);
  if (!slug) {
    return failure(formData, "", {
      slug: "Enter a web address for this treatment",
    });
  }

  const supabase = await createClient();

  let currentImage: string | null = null;
  if (id) {
    const { data } = await supabase
      .from("services")
      .select("image_url")
      .eq("id", id)
      .maybeSingle();
    if (!data) return failure(formData, "This treatment no longer exists.");
    currentImage = data.image_url;
  }

  const image = await resolveMedia(
    supabase,
    formData,
    "image",
    "image",
    "services",
    currentImage,
    { allowLink: false },
  );
  if (!image.ok) return failure(formData, "", { image: image.error });

  const row = {
    title: s.title,
    slug,
    short_description: s.shortDescription,
    long_description: s.longDescription,
    sub_treatments: subs.data,
    image_url: image.url,
    is_published: s.isPublished,
  };

  const saved = await supabase.rpc("save_catalog_content", {
    p_table: "services",
    p_id: id || null,
    p_values: row,
    p_related_ids: s.branchIds,
  });

  if (saved.error || !saved.data) {
    // Only discard newly uploaded files when the transaction is known to have failed.
    // An unconfirmed network response may have committed, so keep the file in that case.
    if (!saved.error || /^[0-9A-Z]{5}$/.test(saved.error.code)) {
      await removeMedia(supabase, [image.added]);
    }
    if (isUniqueViolation(saved.error)) {
      return failure(formData, "", {
        slug: "That web address is already used by another treatment.",
      });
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

  await clearStagedUploads(supabase, [image.stage]);
  revalidatePath("/dashboard", "layout");
  revalidateSite();

  if (!id) redirect("/dashboard/services");
  return { ok: true, message: "Saved." };
}
