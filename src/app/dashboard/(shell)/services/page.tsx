import type { Metadata } from "next";
import { ManagedList } from "@/components/dashboard/cms/managed-list";
import { requireAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Treatments",
  robots: { index: false, follow: false },
};

export default async function ServicesPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("services")
    .select("id, title, short_description, image_url, is_published")
    .order("sort_order")
    .order("created_at");

  return (
    <ManagedList
      title="Treatments"
      description="The treatments shown on the website and which branches offer them."
      table="services"
      basePath="/dashboard/services"
      addLabel="Add treatment"
      emptyTitle="No treatments yet"
      emptyDescription="Add the first treatment to show it on the website."
      items={(data ?? []).map((s) => ({
        id: s.id,
        title: s.title,
        subtitle: s.short_description,
        thumbnailUrl: s.image_url,
        visible: s.is_published,
      }))}
    />
  );
}
