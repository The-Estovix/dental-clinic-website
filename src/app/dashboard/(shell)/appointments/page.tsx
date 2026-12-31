import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/dashboard/empty-state";
import { FilterBar } from "@/components/dashboard/inbox/filter-bar";
import { InboxPagination } from "@/components/dashboard/inbox/pagination";
import { StatusPill } from "@/components/dashboard/inbox/status-pill";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card } from "@/components/ui/card";
import { timeSlots } from "@/lib/appointment-schema";
import { requireAdmin } from "@/lib/auth/admin";
import { formatDay, formatReceived } from "@/lib/inbox/format";
import {
  APPOINTMENT_STATUSES,
  inboxRange,
  isInboxFiltered,
  isRequestReference,
  parseInboxFilters,
  receivedDateRange,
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
    true,
  );
  const supabase = await createClient();

  const { start, end } = inboxRange(filters.page);
  let query = supabase
    .from("appointments")
    .select(
      "id, name, phone, status, created_at, preferred_date, preferred_time, branches(name), services(title)",
      { count: "exact" },
    );
  if (filters.dateField === "preferred") {
    query = query.order("preferred_date", {
      ascending: true,
      nullsFirst: false,
    });
    if (filters.from) query = query.gte("preferred_date", filters.from);
    if (filters.to) query = query.lte("preferred_date", filters.to);
  } else {
    const dates = receivedDateRange(filters);
    if (dates.start) query = query.gte("created_at", dates.start);
    if (dates.end) query = query.lt("created_at", dates.end);
  }
  if (filters.status) query = query.eq("status", filters.status);
  if (filters.branch) query = query.eq("branch_id", filters.branch);
  if (isRequestReference(filters.q)) {
    query = query.eq("id", filters.q);
  } else {
    const search = searchFilter(filters.q, ["name", "phone", "email"]);
    if (search) query = query.or(search);
  }

  const [{ data, error, count }, { data: branches }] = await Promise.all([
    query
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(start, end),
    supabase.from("branches").select("id, name").order("sort_order"),
  ]);
  const rows = data ?? [];
  const filtered = isInboxFiltered(filters);
  // PostgREST may return a range error when records were removed since a page link
  // was generated. Let the first-page link recover instead of showing a load failure.
  const stalePage =
    filters.page > 1 &&
    (error?.code === "PGRST103" || (!error && !rows.length));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Appointments"
        description={
          filters.dateField === "preferred"
            ? "Requested visit dates, earliest first. These are patient preferences, not confirmed calendar slots."
            : "Booking requests from the website, newest first."
        }
      />
      <FilterBar
        basePath="/dashboard/appointments"
        filters={filters}
        statuses={APPOINTMENT_STATUSES}
        branches={branches ?? []}
        allowPreferred
      />
      {error && !stalePage ? (
        <p role="alert" className="text-danger">
          Could not load appointments. Try again.
        </p>
      ) : stalePage ? (
        <EmptyState
          title="This page is no longer available"
          description="Return to the first page to refresh the results."
        />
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
          <table role="table" className="w-full text-left text-sm max-xl:block">
            <caption className="sr-only">Appointment requests</caption>
            <thead
              role="rowgroup"
              className="border-b border-line bg-cloud text-xs tracking-wide text-navy/70 uppercase max-xl:sr-only"
            >
              <tr role="row">
                <th
                  role="columnheader"
                  scope="col"
                  className="px-4 py-3 font-medium"
                >
                  Patient
                </th>
                <th
                  role="columnheader"
                  scope="col"
                  className="px-4 py-3 font-medium"
                >
                  Branch
                </th>
                <th
                  role="columnheader"
                  scope="col"
                  className="px-4 py-3 font-medium"
                >
                  Treatment
                </th>
                <th
                  role="columnheader"
                  scope="col"
                  className="px-4 py-3 font-medium"
                >
                  Received
                </th>
                <th
                  role="columnheader"
                  scope="col"
                  className="px-4 py-3 font-medium"
                >
                  Requested visit
                </th>
                <th
                  role="columnheader"
                  scope="col"
                  className="px-4 py-3 font-medium"
                >
                  Status
                </th>
              </tr>
            </thead>
            <tbody role="rowgroup" className="max-xl:block">
              {rows.map((row) => (
                <tr
                  key={row.id}
                  role="row"
                  className="border-b border-line transition-colors last:border-0 hover:bg-cloud/70 max-xl:grid max-xl:grid-cols-2 max-xl:gap-x-3 max-xl:p-4"
                >
                  <th
                    role="rowheader"
                    scope="row"
                    className="min-w-0 break-words px-4 py-3 font-medium max-xl:col-span-2 max-xl:px-0 max-xl:pt-0"
                  >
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
                  <td
                    role="cell"
                    className="min-w-0 break-words px-4 py-3 max-xl:px-0 max-xl:py-1"
                  >
                    <span
                      aria-hidden="true"
                      className="block text-xs font-medium text-navy/70 xl:hidden"
                    >
                      Branch
                    </span>
                    {row.branches?.name ?? "–"}
                  </td>
                  <td
                    role="cell"
                    className="min-w-0 break-words px-4 py-3 max-xl:px-0 max-xl:py-1"
                  >
                    <span
                      aria-hidden="true"
                      className="block text-xs font-medium text-navy/70 xl:hidden"
                    >
                      Treatment
                    </span>
                    {row.services?.title ?? "–"}
                  </td>
                  <td
                    role="cell"
                    className="min-w-0 px-4 py-3 max-xl:px-0 max-xl:py-1"
                  >
                    <span
                      aria-hidden="true"
                      className="block text-xs font-medium text-navy/70 xl:hidden"
                    >
                      Received
                    </span>
                    {formatReceived(row.created_at)}
                  </td>
                  <td
                    role="cell"
                    className="min-w-0 px-4 py-3 max-xl:px-0 max-xl:py-1"
                  >
                    <span
                      aria-hidden="true"
                      className="block text-xs font-medium text-navy/70 xl:hidden"
                    >
                      Requested visit
                    </span>
                    {row.preferred_date
                      ? formatDay(row.preferred_date)
                      : "No date"}
                    {row.preferred_time && (
                      <span className="block text-navy/80">
                        {timeSlots.find(
                          (slot) => slot.value === row.preferred_time,
                        )?.label ?? "–"}
                      </span>
                    )}
                  </td>
                  <td role="cell" className="px-4 py-3 max-xl:px-0 max-xl:py-1">
                    <span
                      aria-hidden="true"
                      className="mb-1 block text-xs font-medium text-navy/70 xl:hidden"
                    >
                      Status
                    </span>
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
      {(!error || stalePage) && (
        <InboxPagination
          basePath="/dashboard/appointments"
          filters={filters}
          count={count}
          rowCount={rows.length}
        />
      )}
    </div>
  );
}
