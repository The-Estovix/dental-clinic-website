import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import {
  BranchForm,
  emptyBranch,
} from "@/components/dashboard/cms/branch-form";
import { requireAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Add branch",
  robots: { index: false, follow: false },
};

export default async function NewBranchPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data: services } = await supabase
    .from("services")
    .select("id, title")
    .order("sort_order");

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Add branch" />
      <BranchForm
        saved={emptyBranch}
        services={(services ?? []).map((s) => ({ id: s.id, label: s.title }))}
      />
    </div>
  );
}
