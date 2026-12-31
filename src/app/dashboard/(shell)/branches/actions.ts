"use server";

import { revalidatePath } from "next/cache";
import { revalidateSite } from "@/lib/site/revalidate";
import { redirect } from "next/navigation";
import { assertAdmin } from "@/lib/auth/admin";
import {
  MAX_BRANCH_PHOTOS,
  branchSchema,
  parseHours,
  resolveSlug,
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
  selectedUploads,
  storeSelectedUpload,
  uploadError,
} from "@/lib/cms/upload";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

export async function saveBranch(
  _prev: CmsState,
  formData: FormData,
): Promise<CmsState> {
  await assertAdmin();

  const id = text(formData, "id");
  if (id && !z.uuid().safeParse(id).success) {
    return failure(formData, "Invalid request.");
  }

  const parsed = branchSchema.safeParse({
    name: text(formData, "name"),
    slug: text(formData, "slug"),
    address: text(formData, "address"),
    phones: lines(formData, "phones"),
    email: text(formData, "email"),
    mapUrl: text(formData, "mapUrl"),
    isPublished: checked(formData, "isPublished"),
    serviceIds: ids(formData, "serviceIds"),
  });
  if (!parsed.success) return invalid(parsed.error, formData);
  const hours = parseHours(lines(formData, "hours"));
  if (!hours.ok) return failure(formData, "", { hours: hours.error });
  const b = parsed.data;
  const slug = resolveSlug(b.slug, b.name);
  if (!slug) {
    return failure(formData, "", {
      slug: "Enter a web address for this branch",
    });
  }

  const supabase = await createClient();

  let existing: string[] = [];
  if (id) {
    const { data } = await supabase
      .from("branches")
      .select("photo_urls")
      .eq("id", id)
      .maybeSingle();
    if (!data) return failure(formData, "This branch no longer exists.");
    existing = data.photo_urls;
  }

  const removed = ids(formData, "removePhoto").filter((u) =>
    existing.includes(u),
  );
  const kept = existing.filter((u) => !removed.includes(u));
  const files = selectedUploads(formData, "photos");
  if (kept.length + files.length > MAX_BRANCH_PHOTOS) {
    return failure(formData, "", {
      photos: `A branch can have at most ${MAX_BRANCH_PHOTOS} photos.`,
    });
  }

  const uploaded: string[] = [];
  const stages: string[] = [];
  for (const file of files) {
    const result = await storeSelectedUpload(
      supabase,
      file,
      "image",
      "branches",
    );
    if (!result.ok) {
      await removeMedia(supabase, uploaded);
      return failure(formData, "", { photos: uploadError(file, result.error) });
    }
    uploaded.push(result.url);
    if (result.stage) stages.push(result.stage);
  }

  const row = {
    name: b.name,
    slug,
    address: b.address,
    phones: b.phones,
    email: b.email,
    map_url: b.mapUrl,
    opening_hours: hours.data,
    photo_urls: [...kept, ...uploaded],
    is_published: b.isPublished,
  };

  const saved = await supabase.rpc("save_catalog_content", {
    p_table: "branches",
    p_id: id || null,
    p_values: row,
    p_related_ids: b.serviceIds,
  });

  if (saved.error || !saved.data) {
    // Only discard newly uploaded files when the transaction is known to have failed.
    // An unconfirmed network response may have committed, so keep the file in that case.
    if (!saved.error || /^[0-9A-Z]{5}$/.test(saved.error.code)) {
      await removeMedia(supabase, uploaded);
    }
    if (isUniqueViolation(saved.error)) {
      return failure(formData, "", {
        slug: "That web address is already used by another branch.",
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

  await clearStagedUploads(supabase, stages);
  revalidatePath("/dashboard", "layout");
  revalidateSite();

  if (!id) redirect("/dashboard/branches");
  return { ok: true, message: "Saved." };
}
