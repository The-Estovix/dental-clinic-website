import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/dashboard/empty-state";
import { FilterBar } from "@/components/dashboard/inbox/filter-bar";
import { InboxPagination } from "@/components/dashboard/inbox/pagination";
import { StatusPill } from "@/components/dashboard/inbox/status-pill";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth/admin";
import { formatReceived } from "@/lib/inbox/format";
import {
  ENQUIRY_STATUSES,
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
  title: "Enquiries",
  robots: { index: false, follow: false },
};

export default async function EnquiriesPage(
  props: PageProps<"/dashboard/enquiries">,
) {
  await requireAdmin();
  const filters = parseInboxFilters(await props.searchParams, ENQUIRY_STATUSES);
  const supabase = await createClient();

  const { start, end } = inboxRange(filters.page);
  let query = supabase
    .from("enquiries")
    .select(
      "id, name, phone, email, message, status, created_at, branches(name)",
      { count: "exact" },
    );
  const dates = receivedDateRange(filters);
  if (dates.start) query = query.gte("created_at", dates.start);
  if (dates.end) query = query.lt("created_at", dates.end);
  if (filters.status) query = query.eq("status", filters.status);
  if (filters.branch) query = query.eq("branch_id", filters.branch);
  if (isRequestReference(filters.q)) {
    query = query.eq("id", filters.q);
  } else {
    const search = searchFilter(filters.q, [
      "name",
      "phone",
      "email",
      "message",
    ]);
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
        title="Enquiries"
        description="Messages from the website, newest first."
      />
      <FilterBar
        basePath="/dashboard/enquiries"
        filters={filters}
        statuses={ENQUIRY_STATUSES}
        branches={branches ?? []}
      />
      {error && !stalePage ? (
        <p role="alert" className="text-danger">
          Could not load enquiries. Try again.
        </p>
      ) : stalePage ? (
        <EmptyState
          title="This page is no longer available"
          description="Return to the first page to refresh the results."
        />
      ) : rows.length === 0 ? (
        <EmptyState
          title={filtered ? "No matching enquiries" : "No enquiries yet"}
          description={
            filtered
              ? "Try a different search or clear the filters."
              : "Messages from the website will appear here."
          }
        />
      ) : (
        <Card className="overflow-x-auto p-0 sm:p-0">
          <table role="table" className="w-full text-left text-sm max-xl:block">
            <caption className="sr-only">Enquiries</caption>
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
                  From
                </th>
                <th
                  role="columnheader"
                  scope="col"
                  className="px-4 py-3 font-medium"
                >
                  Message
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
                  Received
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
                      href={`/dashboard/enquiries/${row.id}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {row.name}
                    </Link>
                    <span className="block font-normal text-navy/80">
                      {row.phone || row.email}
                    </span>
                  </th>
                  <td
                    role="cell"
                    className="min-w-0 break-words px-4 py-3 max-xl:col-span-2 max-xl:px-0 max-xl:py-1 xl:max-w-xs"
                  >
                    <span
                      aria-hidden="true"
                      className="block text-xs font-medium text-navy/70 xl:hidden"
                    >
                      Message
                    </span>
                    <span className="line-clamp-2">{row.message}</span>
                  </td>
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
                  <td role="cell" className="px-4 py-3 max-xl:px-0 max-xl:py-1">
                    <span
                      aria-hidden="true"
                      className="mb-1 block text-xs font-medium text-navy/70 xl:hidden"
                    >
                      Status
                    </span>
                    <StatusPill
                      status={row.status}
                      label={statusLabel(ENQUIRY_STATUSES, row.status)}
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
          basePath="/dashboard/enquiries"
          filters={filters}
          count={count}
          rowCount={rows.length}
        />
      )}
    </div>
  );
}
