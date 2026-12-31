import type { Metadata } from "next";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { WebsiteContentForm } from "@/components/dashboard/cms/website-content-form";
import { requireAdmin } from "@/lib/auth/admin";
import { formatHighlights, type Highlight } from "@/lib/cms/settings-schema";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Website content",
  robots: { index: false, follow: false },
};

export default async function WebsiteContentPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data: s } = await supabase
    .from("website_settings")
    .select("*")
    .maybeSingle();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Website content"
        description="The hero, highlights and about text on the homepage."
      />
      {s ? (
        <WebsiteContentForm
          saved={{
            heroHeading: s.hero_heading,
            heroDescription: s.hero_description,
            primaryLabel: s.hero_primary_cta_label,
            primaryHref: s.hero_primary_cta_href,
            secondaryLabel: s.hero_secondary_cta_label,
            secondaryHref: s.hero_secondary_cta_href,
            posterAlt: s.hero_poster_alt,
            heroVideoUrls: s.hero_video_urls,
            heroPosterUrl: s.hero_poster_url,
            highlights: formatHighlights(s.highlights as Highlight[]),
            clinicFeatures: (
              (s.clinic_features ?? []) as { title: string; text: string }[]
            )
              .map((item) => `${item.title} | ${item.text}`)
              .join("\n"),
            whyChoosePoints: (s.why_choose_points ?? []).join("\n"),
            aboutHeading: s.about_heading,
            aboutText: s.about_paragraphs.join("\n\n"),
          }}
        />
      ) : (
        <EmptyState
          title="Website settings are missing"
          description="Run the database seed to create them."
        />
      )}
    </div>
  );
}
