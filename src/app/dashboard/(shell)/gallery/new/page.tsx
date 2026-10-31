import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { MediaForm, emptyMedia } from "@/components/dashboard/cms/media-form";
import { requireAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Add to gallery",
  robots: { index: false, follow: false },
};

export default async function NewMediaPage() {
  await requireAdmin();
  const supabase = await createClient();
  const [{ data: branches }, { data: media }] = await Promise.all([
    supabase.from("branches").select("id, name").order("sort_order"),
    supabase.from("website_media").select("category"),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Add to gallery" />
      <MediaForm
        saved={emptyMedia}
        branches={(branches ?? []).map((b) => ({ id: b.id, label: b.name }))}
        categories={[...new Set((media ?? []).map((m) => m.category))]}
      />
    </div>
  );
}
