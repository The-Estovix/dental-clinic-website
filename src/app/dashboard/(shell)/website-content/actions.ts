"use server";

import { revalidatePath } from "next/cache";
import { revalidateSite } from "@/lib/site/revalidate";
import { assertAdmin } from "@/lib/auth/admin";
import { failure, invalid, lines, text } from "@/lib/cms/form";
import {
  aboutSchema,
  heroSchema,
  MAX_HERO_VIDEOS,
  parseHighlights,
  parseClinicFeatures,
  whyChooseSchema,
  splitParagraphs,
} from "@/lib/cms/settings-schema";
import type { CmsState } from "@/lib/cms/types";
import {
  clearStagedUploads,
  confirmedSaveFailure,
  removeMedia,
  resolveMedia,
  resolveMediaList,
} from "@/lib/cms/upload";
import { createClient } from "@/lib/supabase/server";

export async function saveWebsiteContent(
  _prev: CmsState,
  formData: FormData,
): Promise<CmsState> {
  await assertAdmin();

  const hero = heroSchema.safeParse({
    heroHeading: text(formData, "heroHeading"),
    heroDescription: text(formData, "heroDescription"),
    primaryLabel: text(formData, "primaryLabel"),
    primaryHref: text(formData, "primaryHref"),
    secondaryLabel: text(formData, "secondaryLabel"),
    secondaryHref: text(formData, "secondaryHref"),
    posterAlt: text(formData, "posterAlt"),
  });
  const about = aboutSchema.safeParse({
    aboutHeading: text(formData, "aboutHeading"),
    aboutText: text(formData, "aboutText"),
  });
  const highlights = parseHighlights(lines(formData, "highlights"));
  const features = parseClinicFeatures(lines(formData, "clinicFeatures"));
  const reasons = whyChooseSchema.safeParse(lines(formData, "whyChoosePoints"));
  if (!features.ok)
    return failure(formData, "", { clinicFeatures: features.error });
  if (!reasons.success)
    return failure(formData, "", {
      whyChoosePoints:
        "Enter up to 8 lines, each no longer than 160 characters.",
    });

  if (!hero.success) return invalid(hero.error, formData);
  if (!about.success) return invalid(about.error, formData);
  if (!highlights.ok) {
    return failure(formData, "Fix the highlighted fields and try again.", {
      highlights: highlights.error,
    });
  }

  const supabase = await createClient();
  const { data: current } = await supabase
    .from("website_settings")
    .select("hero_video_urls, hero_poster_url")
    .maybeSingle();
  if (!current) {
    return failure(formData, "Website settings are missing. Run the seed.");
  }

  const video = await resolveMediaList(
    supabase,
    formData,
    "heroVideo",
    "video",
    "hero",
    current.hero_video_urls,
    MAX_HERO_VIDEOS,
  );
  if (!video.ok) return failure(formData, "", { heroVideo: video.error });
  const poster = await resolveMedia(
    supabase,
    formData,
    "heroPoster",
    "image",
    "hero",
    current.hero_poster_url,
    { allowLink: false },
  );
  if (!poster.ok) {
    await removeMedia(supabase, video.added);
    return failure(formData, "", { heroPoster: poster.error });
  }

  const h = hero.data;
  const { error } = await supabase
    .from("website_settings")
    .update({
      hero_heading: h.heroHeading,
      hero_description: h.heroDescription,
      hero_primary_cta_label: h.primaryLabel,
      hero_primary_cta_href: h.primaryHref,
      hero_secondary_cta_label: h.secondaryLabel,
      hero_secondary_cta_href: h.secondaryHref,
      hero_poster_alt: h.posterAlt,
      hero_video_urls: video.urls,
      hero_poster_url: poster.url,
      highlights: highlights.data,
      clinic_features: features.data,
      why_choose_points: reasons.data,
      about_heading: about.data.aboutHeading,
      about_paragraphs: splitParagraphs(about.data.aboutText),
    })
    .eq("id", true);
  if (error) {
    if (confirmedSaveFailure(error))
      await removeMedia(supabase, [...video.added, poster.added]);
    return failure(formData, "Could not save. Try again.");
  }

  await clearStagedUploads(supabase, [...video.stages, poster.stage]);
  revalidatePath("/dashboard", "layout");
  revalidateSite();
  return { ok: true, message: "Saved." };
}
