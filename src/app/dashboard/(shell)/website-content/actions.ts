"use server";

import { revalidatePath } from "next/cache";
import { revalidateSite } from "@/lib/site/revalidate";
import { assertAdmin } from "@/lib/auth/admin";
import { failure, invalid, lines, text } from "@/lib/cms/form";
import {
  aboutSchema,
  heroSchema,
  parseHighlights,
  splitParagraphs,
} from "@/lib/cms/settings-schema";
import type { CmsState } from "@/lib/cms/types";
import { removeMedia, resolveMedia } from "@/lib/cms/upload";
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
    .select("hero_video_url, hero_mobile_video_url, hero_poster_url")
    .maybeSingle();
  if (!current) {
    return failure(formData, "Website settings are missing. Run the seed.");
  }

  const video = await resolveMedia(
    supabase,
    formData,
    "heroVideo",
    "video",
    "hero",
    current.hero_video_url,
  );
  if (!video.ok) return failure(formData, "", { heroVideo: video.error });
  const mobile = await resolveMedia(
    supabase,
    formData,
    "heroMobileVideo",
    "video",
    "hero",
    current.hero_mobile_video_url,
  );
  if (!mobile.ok)
    return failure(formData, "", { heroMobileVideo: mobile.error });
  const poster = await resolveMedia(
    supabase,
    formData,
    "heroPoster",
    "image",
    "hero",
    current.hero_poster_url,
    { allowLink: false },
  );
  if (!poster.ok) return failure(formData, "", { heroPoster: poster.error });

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
      hero_video_url: video.url,
      hero_mobile_video_url: mobile.url,
      hero_poster_url: poster.url,
      highlights: highlights.data,
      about_heading: about.data.aboutHeading,
      about_paragraphs: splitParagraphs(about.data.aboutText),
    })
    .eq("id", true);
  if (error) return failure(formData, "Could not save. Try again.");

  await removeMedia(supabase, [video.stale, mobile.stale, poster.stale]);
  revalidatePath("/dashboard", "layout");
  revalidateSite();
  return { ok: true, message: "Saved." };
}
