import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { PageHeader } from "@/components/dashboard/page-header";
import { ServiceForm } from "@/components/dashboard/cms/service-form";
import { requireAdmin } from "@/lib/auth/admin";
import { formatPairs } from "@/lib/cms/catalog-schema";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Edit treatment",
  robots: { index: false, follow: false },
};

type Subs = { title: string; description: string }[];

export default async function EditServicePage(
  props: PageProps<"/dashboard/services/[id]">,
) {
  await requireAdmin();
  const { id } = await props.params;
  if (!z.uuid().safeParse(id).success) notFound();

  const supabase = await createClient();
  const [{ data: service }, { data: branches }, { data: links }] =
    await Promise.all([
      supabase.from("services").select("*").eq("id", id).maybeSingle(),
      supabase.from("branches").select("id, name").order("sort_order"),
      supabase.from("branch_services").select("branch_id").eq("service_id", id),
    ]);
  if (!service) notFound();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={`Edit ${service.title}`} />
      <ServiceForm
        saved={{
          id: service.id,
          title: service.title,
          slug: service.slug,
          shortDescription: service.short_description,
          longDescription: service.long_description,
          subTreatments: formatPairs(
            (service.sub_treatments as Subs).map((s) => ({
              first: s.title,
              second: s.description,
            })),
          ),
          imageUrl: service.image_url,
          isPublished: service.is_published,
          branchIds: (links ?? []).map((l) => l.branch_id),
        }}
        branches={(branches ?? []).map((b) => ({ id: b.id, label: b.name }))}
      />
    </div>
  );
}
