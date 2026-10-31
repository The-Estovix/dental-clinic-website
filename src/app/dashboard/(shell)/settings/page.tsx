import type { Metadata } from "next";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { SettingsForm } from "@/components/dashboard/cms/settings-form";
import { requireAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Settings",
  robots: { index: false, follow: false },
};

export default async function SettingsPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data: s } = await supabase
    .from("website_settings")
    .select("*")
    .maybeSingle();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Settings"
        description="Clinic name, contact details and site-wide options."
      />
      {s ? (
        <SettingsForm
          saved={{
            clinicName: s.clinic_name,
            tagline: s.tagline,
            email: s.email,
            whatsappNumber: s.whatsapp_number,
            instagramUrl: s.instagram_url,
            facebookUrl: s.facebook_url,
            seoTitle: s.seo_title,
            seoDescription: s.seo_description,
            logoUrl: s.logo_url,
            seoImageUrl: s.seo_image_url,
            confirmed: !s.is_placeholder,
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
