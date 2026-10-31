import {
  CalendarCheck,
  Image as ImageIcon,
  MessageSquare,
  Stethoscope,
} from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { requireAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Overview",
  robots: { index: false, follow: false },
};

export default async function DashboardPage() {
  await requireAdmin();
  const supabase = await createClient();

  // Head-only count queries: no rows are fetched. A failed query shows a dash, not a wrong zero.
  const count = async (query: PromiseLike<{ count: number | null }>) =>
    (await query).count;
  const [appointments, enquiries, doctors, gallery] = await Promise.all([
    count(
      supabase
        .from("appointments")
        .select("*", { count: "exact", head: true })
        .eq("status", "new"),
    ),
    count(
      supabase
        .from("enquiries")
        .select("*", { count: "exact", head: true })
        .eq("status", "new"),
    ),
    count(supabase.from("doctors").select("*", { count: "exact", head: true })),
    count(
      supabase
        .from("website_media")
        .select("*", { count: "exact", head: true }),
    ),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Overview"
        description="What needs attention across the clinic website."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="New appointments"
          value={appointments}
          href="/dashboard/appointments"
          icon={CalendarCheck}
        />
        <SummaryCard
          label="New enquiries"
          value={enquiries}
          href="/dashboard/enquiries"
          icon={MessageSquare}
        />
        <SummaryCard
          label="Doctors"
          value={doctors}
          href="/dashboard/doctors"
          icon={Stethoscope}
        />
        <SummaryCard
          label="Gallery items"
          value={gallery}
          href="/dashboard/gallery"
          icon={ImageIcon}
        />
      </div>
      {appointments === 0 && enquiries === 0 && (
        <EmptyState
          title="You are all caught up"
          description="New appointment requests and enquiries will appear here."
        />
      )}
    </div>
  );
}
