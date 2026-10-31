import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { PageHeader } from "@/components/dashboard/page-header";
import { MediaForm } from "@/components/dashboard/cms/media-form";
import { requireAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Edit gallery item",
  robots: { index: false, follow: false },
};

export default async function EditMediaPage(
  props: PageProps<"/dashboard/gallery/[id]">,
) {
  await requireAdmin();
  const { id } = await props.params;
  if (!z.uuid().safeParse(id).success) notFound();

  const supabase = await createClient();
  const [{ data: item }, { data: branches }, { data: media }] =
    await Promise.all([
      supabase.from("website_media").select("*").eq("id", id).maybeSingle(),
      supabase.from("branches").select("id, name").order("sort_order"),
      supabase.from("website_media").select("category"),
    ]);
  if (!item) notFound();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Edit gallery item" />
      <MediaForm
        saved={{
          id: item.id,
          type: item.type === "video" ? "video" : "image",
          url: item.url,
          category: item.category,
          caption: item.caption,
          branchId: item.branch_id ?? "",
          isPublished: item.is_published,
        }}
        branches={(branches ?? []).map((b) => ({ id: b.id, label: b.name }))}
        categories={[...new Set((media ?? []).map((m) => m.category))]}
      />
    </div>
  );
}
