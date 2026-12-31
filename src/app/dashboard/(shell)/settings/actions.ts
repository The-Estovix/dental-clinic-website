"use server";

import { revalidatePath } from "next/cache";
import { revalidateSite } from "@/lib/site/revalidate";
import { assertAdmin } from "@/lib/auth/admin";
import { checked, failure, invalid, text } from "@/lib/cms/form";
import { settingsSchema } from "@/lib/cms/settings-schema";
import type { CmsState } from "@/lib/cms/types";
import {
  clearStagedUploads,
  confirmedSaveFailure,
  removeMedia,
  resolveMedia,
} from "@/lib/cms/upload";
import { createClient } from "@/lib/supabase/server";

export async function saveSettings(
  _prev: CmsState,
  formData: FormData,
): Promise<CmsState> {
  await assertAdmin();

  const parsed = settingsSchema.safeParse({
    clinicName: text(formData, "clinicName"),
    tagline: text(formData, "tagline"),
    email: text(formData, "email"),
    whatsappNumber: text(formData, "whatsappNumber"),
    instagramUrl: text(formData, "instagramUrl"),
    facebookUrl: text(formData, "facebookUrl"),
    seoTitle: text(formData, "seoTitle"),
    seoDescription: text(formData, "seoDescription"),
  });
  if (!parsed.success) return invalid(parsed.error, formData);

  const supabase = await createClient();
  const { data: current } = await supabase
    .from("website_settings")
    .select("logo_url, seo_image_url")
    .maybeSingle();
  if (!current) {
    return failure(formData, "Website settings are missing. Run the seed.");
  }

  const logo = await resolveMedia(
    supabase,
    formData,
    "logo",
    "image",
    "settings",
    current.logo_url,
    { allowLink: false },
  );
  if (!logo.ok) return failure(formData, "", { logo: logo.error });
  const seoImage = await resolveMedia(
    supabase,
    formData,
    "seoImage",
    "image",
    "settings",
    current.seo_image_url,
    { allowLink: false },
  );
  if (!seoImage.ok) {
    await removeMedia(supabase, [logo.added]);
    return failure(formData, "", { seoImage: seoImage.error });
  }

  const s = parsed.data;
  const { error } = await supabase
    .from("website_settings")
    .update({
      clinic_name: s.clinicName,
      tagline: s.tagline,
      email: s.email,
      whatsapp_number: s.whatsappNumber,
      instagram_url: s.instagramUrl,
      facebook_url: s.facebookUrl,
      seo_title: s.seoTitle,
      seo_description: s.seoDescription,
      logo_url: logo.url,
      seo_image_url: seoImage.url,
      is_placeholder: !checked(formData, "confirmed"),
    })
    .eq("id", true);
  if (error) {
    if (confirmedSaveFailure(error))
      await removeMedia(supabase, [logo.added, seoImage.added]);
    return failure(formData, "Could not save. Try again.");
  }

  await clearStagedUploads(supabase, [logo.stage, seoImage.stage]);
  revalidatePath("/dashboard", "layout");
  revalidateSite();
  return { ok: true, message: "Saved." };
}
