import type { Metadata } from "next";
import { ManagedList } from "@/components/dashboard/cms/managed-list";
import { requireAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Gallery",
  robots: { index: false, follow: false },
};

export default async function GalleryPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("website_media")
    .select("id, type, url, category, caption, is_published")
    .order("sort_order")
    .order("created_at");

  return (
    <ManagedList
      title="Gallery"
      description="Photos and videos shown in the website gallery."
      table="website_media"
      basePath="/dashboard/gallery"
      addLabel="Add to gallery"
      emptyTitle="The gallery is empty"
      emptyDescription="Add the first photo or video to show it on the website."
      items={(data ?? []).map((m) => ({
        id: m.id,
        title: m.caption || `${m.category} ${m.type}`,
        subtitle: `${m.category} · ${m.type}${m.url ? "" : " · no file yet"}`,
        thumbnailUrl: m.type === "image" ? m.url : null,
        visible: m.is_published,
      }))}
    />
  );
}
