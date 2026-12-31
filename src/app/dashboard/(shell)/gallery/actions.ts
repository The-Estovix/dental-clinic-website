"use server";

import { revalidatePath } from "next/cache";
import { revalidateSite } from "@/lib/site/revalidate";
import { redirect } from "next/navigation";
import { z } from "zod";
import { assertAdmin } from "@/lib/auth/admin";
import { checked, failure, invalid, text } from "@/lib/cms/form";
import { nextSortOrder } from "@/lib/cms/links";
import { mediaSchema } from "@/lib/cms/media-schema";
import type { CmsState } from "@/lib/cms/types";
import {
  clearStagedUploads,
  confirmedSaveFailure,
  removeMedia,
  resolveMedia,
  selectedUploads,
  storeSelectedUpload,
  uploadError,
} from "@/lib/cms/upload";
import { createClient } from "@/lib/supabase/server";

const MAX_BULK_UPLOAD = 20;

export async function saveMedia(
  _prev: CmsState,
  formData: FormData,
): Promise<CmsState> {
  await assertAdmin();

  const id = text(formData, "id");
  if (id && !z.uuid().safeParse(id).success) {
    return failure(formData, "Invalid request.");
  }

  const parsed = mediaSchema.safeParse({
    type: text(formData, "type"),
    category: text(formData, "category"),
    caption: text(formData, "caption"),
    branchId: text(formData, "branchId"),
    isPublished: checked(formData, "isPublished"),
  });
  if (!parsed.success) return invalid(parsed.error, formData);
  const m = parsed.data;

  const supabase = await createClient();

  // Several files chosen at once: each becomes its own gallery item with the same details.
  const files = id ? [] : selectedUploads(formData, "file");
  if (files.length > 1) {
    if (files.length > MAX_BULK_UPLOAD) {
      return failure(formData, "", {
        file: `Choose at most ${MAX_BULK_UPLOAD} files at a time.`,
      });
    }
    const urls: string[] = [];
    const stages: string[] = [];
    for (const file of files) {
      const uploaded = await storeSelectedUpload(
        supabase,
        file,
        m.type,
        "gallery",
      );
      if (!uploaded.ok) {
        await removeMedia(supabase, urls);
        return failure(formData, "", {
          file: uploadError(file, uploaded.error),
        });
      }
      urls.push(uploaded.url);
      if (uploaded.stage) stages.push(uploaded.stage);
    }
    const first = await nextSortOrder(supabase, "website_media");
    const inserted = await supabase.from("website_media").insert(
      urls.map((url, i) => ({
        type: m.type,
        url,
        category: m.category,
        caption: m.caption,
        branch_id: m.branchId || null,
        is_published: m.isPublished,
        is_placeholder: false,
        sort_order: first + i,
      })),
    );
    if (inserted.error) {
      if (confirmedSaveFailure(inserted.error))
        await removeMedia(supabase, urls);
      return failure(formData, "Could not save. Try again.");
    }
    await clearStagedUploads(supabase, stages);
    revalidatePath("/dashboard", "layout");
    revalidateSite();
    redirect("/dashboard/gallery");
  }

  let current: { url: string | null; type: string } | null = null;
  if (id) {
    const { data } = await supabase
      .from("website_media")
      .select("url, type")
      .eq("id", id)
      .maybeSingle();
    if (!data) return failure(formData, "This item no longer exists.");
    // The kind cannot change after the item exists, so a stored file never disagrees with its type.
    if (data.type !== m.type) return failure(formData, "Invalid request.");
    current = data;
  }

  const file = await resolveMedia(
    supabase,
    formData,
    "file",
    m.type,
    "gallery",
    current?.url ?? null,
  );
  if (!file.ok) return failure(formData, "", { file: file.error });
  if (!file.url) {
    return failure(formData, "", {
      file: `Add a ${m.type} file or paste a link.`,
    });
  }

  const row = {
    type: m.type,
    url: file.url,
    category: m.category,
    caption: m.caption,
    branch_id: m.branchId || null,
    is_published: m.isPublished,
    is_placeholder: false,
  };

  const saved = id
    ? await supabase
        .from("website_media")
        .update(row)
        .eq("id", id)
        .select("id")
        .maybeSingle()
    : await supabase
        .from("website_media")
        .insert({
          ...row,
          sort_order: await nextSortOrder(supabase, "website_media"),
        })
        .select("id")
        .maybeSingle();

  if (saved.error || !saved.data) {
    if (confirmedSaveFailure(saved.error))
      await removeMedia(supabase, [file.added]);
    return failure(formData, "Could not save. Try again.");
  }

  await clearStagedUploads(supabase, [file.stage]);
  revalidatePath("/dashboard", "layout");
  revalidateSite();
  if (!id) redirect("/dashboard/gallery");
  return { ok: true, message: "Saved." };
}
