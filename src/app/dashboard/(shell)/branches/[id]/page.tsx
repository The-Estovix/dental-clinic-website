import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { PageHeader } from "@/components/dashboard/page-header";
import { BranchForm } from "@/components/dashboard/cms/branch-form";
import { requireAdmin } from "@/lib/auth/admin";
import { formatPairs } from "@/lib/cms/catalog-schema";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Edit branch",
  robots: { index: false, follow: false },
};

type Hours = { days: string; hours: string }[];

export default async function EditBranchPage(
  props: PageProps<"/dashboard/branches/[id]">,
) {
  await requireAdmin();
  const { id } = await props.params;
  if (!z.uuid().safeParse(id).success) notFound();

  const supabase = await createClient();
  const [{ data: branch }, { data: services }, { data: links }] =
    await Promise.all([
      supabase.from("branches").select("*").eq("id", id).maybeSingle(),
      supabase.from("services").select("id, title").order("sort_order"),
      supabase.from("branch_services").select("service_id").eq("branch_id", id),
    ]);
  if (!branch) notFound();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={`Edit ${branch.name}`} />
      <BranchForm
        saved={{
          id: branch.id,
          name: branch.name,
          slug: branch.slug,
          address: branch.address,
          phones: branch.phones.join("\n"),
          email: branch.email,
          mapUrl: branch.map_url,
          hours: formatPairs(
            (branch.opening_hours as Hours).map((h) => ({
              first: h.days,
              second: h.hours,
            })),
          ),
          photoUrls: branch.photo_urls,
          isPublished: branch.is_published,
          serviceIds: (links ?? []).map((l) => l.service_id),
        }}
        services={(services ?? []).map((s) => ({ id: s.id, label: s.title }))}
      />
    </div>
  );
}
