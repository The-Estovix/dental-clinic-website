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
import { nextSortOrder, syncLinks } from "@/lib/cms/links";
import type { CmsState } from "@/lib/cms/types";
import { removeMedia, uploadMedia } from "@/lib/cms/upload";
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
  const files = formData
    .getAll("photos")
    .filter((f): f is File => f instanceof File && f.size > 0);
  if (kept.length + files.length > MAX_BRANCH_PHOTOS) {
    return failure(formData, "", {
      photos: `A branch can have at most ${MAX_BRANCH_PHOTOS} photos.`,
    });
  }

  const uploaded: string[] = [];
  for (const file of files) {
    const result = await uploadMedia(supabase, file, "image", "branches");
    if (!result.ok) {
      await removeMedia(supabase, uploaded);
      return failure(formData, "", { photos: `${file.name}: ${result.error}` });
    }
    uploaded.push(result.url);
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
    is_placeholder: false,
  };

  const saved = id
    ? await supabase
        .from("branches")
        .update(row)
        .eq("id", id)
        .select("id")
        .maybeSingle()
    : await supabase
        .from("branches")
        .insert({
          ...row,
          sort_order: await nextSortOrder(supabase, "branches"),
        })
        .select("id")
        .maybeSingle();

  if (saved.error || !saved.data) {
    await removeMedia(supabase, uploaded);
    if (isUniqueViolation(saved.error)) {
      return failure(formData, "", {
        slug: "That web address is already used by another branch.",
      });
    }
    return failure(formData, "Could not save. Try again.");
  }

  const linked = await syncLinks(
    supabase,
    "branch_services",
    "branch_id",
    saved.data.id,
    "service_id",
    b.serviceIds,
  );
  await removeMedia(supabase, removed);
  revalidatePath("/dashboard", "layout");
  revalidateSite();
  if (!linked) {
    return failure(
      formData,
      "The branch was saved, but its treatments could not be updated. Try again.",
    );
  }

  if (!id) redirect("/dashboard/branches");
  return { ok: true, message: "Saved." };
}
