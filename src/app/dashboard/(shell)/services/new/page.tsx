import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import {
  ServiceForm,
  emptyService,
} from "@/components/dashboard/cms/service-form";
import { requireAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Add treatment",
  robots: { index: false, follow: false },
};

export default async function NewServicePage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data: branches } = await supabase
    .from("branches")
    .select("id, name")
    .order("sort_order");

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Add treatment" />
      <ServiceForm
        saved={emptyService}
        branches={(branches ?? []).map((b) => ({ id: b.id, label: b.name }))}
      />
    </div>
  );
}
