import type { Metadata } from "next";
import { ManagedList } from "@/components/dashboard/cms/managed-list";
import { requireAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Branches",
  robots: { index: false, follow: false },
};

export default async function BranchesPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("branches")
    .select("id, name, address, photo_urls, is_published")
    .order("sort_order")
    .order("created_at");

  return (
    <ManagedList
      title="Branches"
      description="Addresses, phone numbers, opening hours and photos for each clinic."
      table="branches"
      basePath="/dashboard/branches"
      addLabel="Add branch"
      emptyTitle="No branches yet"
      emptyDescription="Add the first branch to show it on the website."
      items={(data ?? []).map((b) => ({
        id: b.id,
        title: b.name,
        subtitle: b.address,
        thumbnailUrl: b.photo_urls[0] ?? null,
        visible: b.is_published,
      }))}
    />
  );
}
