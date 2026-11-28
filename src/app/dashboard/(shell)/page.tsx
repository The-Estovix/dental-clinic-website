import {
  CalendarCheck,
  ExternalLink,
  Image as ImageIcon,
  MessageSquare,
  Plus,
  Stethoscope,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/dashboard/empty-state";
import { StatusPill } from "@/components/dashboard/inbox/status-pill";
import { PageHeader } from "@/components/dashboard/page-header";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth/admin";
import { formatReceived } from "@/lib/inbox/format";
import {
  APPOINTMENT_STATUSES,
  ENQUIRY_STATUSES,
  statusLabel,
} from "@/lib/inbox/query";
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
  const [
    appointments,
    enquiries,
    doctors,
    gallery,
    { data: latestAppointments },
    { data: latestEnquiries },
  ] = await Promise.all([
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
    supabase
      .from("appointments")
      .select("id, name, status, created_at, services(title)")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("enquiries")
      .select("id, name, status, created_at, message")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Overview"
        description="What needs attention across the clinic website."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/dashboard/services/new"
              className={buttonStyles({ variant: "outline" })}
            >
              <Plus aria-hidden="true" className="size-4" />
              Add treatment
            </Link>
            <Link
              href="/dashboard/doctors/new"
              className={buttonStyles({ variant: "outline" })}
            >
              <Plus aria-hidden="true" className="size-4" />
              Add doctor
            </Link>
            <Link href="/" target="_blank" className={buttonStyles()}>
              View website
              <ExternalLink aria-hidden="true" className="size-4" />
            </Link>
          </div>
        }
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
      <div className="grid gap-6 xl:grid-cols-2">
        <LatestList
          title="Latest appointments"
          href="/dashboard/appointments"
          empty="No appointments yet."
          items={(latestAppointments ?? []).map((row) => ({
            id: row.id,
            href: `/dashboard/appointments/${row.id}`,
            name: row.name,
            detail: row.services?.title ?? "No treatment chosen",
            at: row.created_at,
            status: row.status,
            statusText: statusLabel(APPOINTMENT_STATUSES, row.status),
          }))}
        />
        <LatestList
          title="Latest enquiries"
          href="/dashboard/enquiries"
          empty="No enquiries yet."
          items={(latestEnquiries ?? []).map((row) => ({
            id: row.id,
            href: `/dashboard/enquiries/${row.id}`,
            name: row.name,
            detail: row.message,
            at: row.created_at,
            status: row.status,
            statusText: statusLabel(ENQUIRY_STATUSES, row.status),
          }))}
        />
      </div>
    </div>
  );
}

type LatestItem = {
  id: string;
  href: string;
  name: string;
  detail: string;
  at: string;
  status: string;
  statusText: string;
};

function LatestList({
  title,
  href,
  empty,
  items,
}: {
  title: string;
  href: string;
  empty: string;
  items: LatestItem[];
}) {
  return (
    <Card className="p-0 sm:p-0">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="font-semibold tracking-tight">{title}</h2>
        <Link
          href={href}
          className="text-sm font-medium text-accent hover:underline"
        >
          View all
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-navy/70">{empty}</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.id} className="border-b border-line last:border-0">
              <Link
                href={item.href}
                className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-cloud/70"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">
                    {item.name}
                  </span>
                  <span className="block truncate text-sm text-navy/70">
                    {item.detail}
                  </span>
                </span>
                <span className="hidden shrink-0 text-xs text-navy/60 sm:block">
                  {formatReceived(item.at)}
                </span>
                <StatusPill status={item.status} label={item.statusText} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
