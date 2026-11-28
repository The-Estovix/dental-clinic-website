import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/dashboard/empty-state";
import { FilterBar } from "@/components/dashboard/inbox/filter-bar";
import { StatusPill } from "@/components/dashboard/inbox/status-pill";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth/admin";
import { formatReceived } from "@/lib/inbox/format";
import {
  APPOINTMENT_STATUSES,
  PAGE_LIMIT,
  parseInboxFilters,
  searchFilter,
  statusLabel,
} from "@/lib/inbox/query";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Appointments",
  robots: { index: false, follow: false },
};

export default async function AppointmentsPage(
  props: PageProps<"/dashboard/appointments">,
) {
  await requireAdmin();
  const filters = parseInboxFilters(
    await props.searchParams,
    APPOINTMENT_STATUSES,
  );
  const supabase = await createClient();

  let query = supabase
    .from("appointments")
    .select(
      "id, name, phone, status, created_at, preferred_date, branches(name), services(title)",
    )
    .order("created_at", { ascending: false })
    .limit(PAGE_LIMIT);
  if (filters.status) query = query.eq("status", filters.status);
  if (filters.branch) query = query.eq("branch_id", filters.branch);
  const search = searchFilter(filters.q, ["name", "phone", "email"]);
  if (search) query = query.or(search);

  const [{ data, error }, { data: branches }] = await Promise.all([
    query,
    supabase.from("branches").select("id, name").order("sort_order"),
  ]);
  const rows = data ?? [];
  const filtered = Boolean(filters.q || filters.status || filters.branch);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Appointments"
        description="Booking requests from the website, newest first."
      />
      <FilterBar
        basePath="/dashboard/appointments"
        filters={filters}
        statuses={APPOINTMENT_STATUSES}
        branches={branches ?? []}
      />
      {error ? (
        <p role="alert" className="text-danger">
          Could not load appointments. Try again.
        </p>
      ) : rows.length === 0 ? (
        <EmptyState
          title={filtered ? "No matching appointments" : "No appointments yet"}
          description={
            filtered
              ? "Try a different search or clear the filters."
              : "Booking requests from the website will appear here."
          }
        />
      ) : (
        <Card className="overflow-x-auto p-0 sm:p-0">
          <table className="w-full min-w-160 text-left text-sm">
            <caption className="sr-only">Appointment requests</caption>
            <thead className="border-b border-line bg-cloud text-xs tracking-wide text-navy/70 uppercase">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Patient
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Branch
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Treatment
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Received
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-line transition-colors last:border-0 hover:bg-cloud/70"
                >
                  <th scope="row" className="px-4 py-3 font-medium">
                    <Link
                      href={`/dashboard/appointments/${row.id}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {row.name}
                    </Link>
                    <span className="block font-normal text-navy/80">
                      {row.phone}
                    </span>
                  </th>
                  <td className="px-4 py-3">{row.branches?.name ?? "–"}</td>
                  <td className="px-4 py-3">{row.services?.title ?? "–"}</td>
                  <td className="px-4 py-3">
                    {formatReceived(row.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill
                      status={row.status}
                      label={statusLabel(APPOINTMENT_STATUSES, row.status)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      {rows.length === PAGE_LIMIT && (
        <p className="text-sm text-navy/80">
          Showing the latest {PAGE_LIMIT}. Use search or filters to find older
          ones.
        </p>
      )}
    </div>
  );
}
