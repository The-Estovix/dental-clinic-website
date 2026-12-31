export const PAGE_LIMIT = 25;

export const APPOINTMENT_STATUSES = [
  { value: "new", label: "New" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
] as const;

export const ENQUIRY_STATUSES = [
  { value: "new", label: "New" },
  { value: "replied", label: "Replied" },
  { value: "closed", label: "Closed" },
] as const;

export type InboxFilters = {
  q: string;
  status: string;
  branch: string;
  from: string;
  to: string;
  dateField: "received" | "preferred";
  page: number;
};

type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const validDate = (value: string) => {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value.slice(0, 4) < "1900" ||
    value.slice(0, 4) > "9998"
  )
    return "";
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) &&
    date.toISOString().slice(0, 10) === value
    ? value
    : "";
};

const readPage = (value: string) => {
  const page = Number(value);
  return /^\d+$/.test(value) &&
    Number.isSafeInteger(page) &&
    page >= 1 &&
    page <= 1_000_000
    ? page
    : 1;
};

/** Reads validated list filters from the URL. Preferred-date mode is only used for appointments. */
export function parseInboxFilters(
  params: SearchParams,
  statuses: readonly { value: string }[],
  allowPreferred = false,
): InboxFilters {
  const status = first(params.status);
  const branch = first(params.branch);
  let from = validDate(first(params.from));
  let to = validDate(first(params.to));
  if (from && to && from > to) [from, to] = [to, from];
  return {
    q: first(params.q).trim().slice(0, 80),
    status: statuses.some((s) => s.value === status) ? status : "",
    branch: UUID.test(branch) ? branch : "",
    from,
    to,
    dateField:
      allowPreferred && first(params.dateField) === "preferred"
        ? "preferred"
        : "received",
    page: readPage(first(params.page)),
  };
}

export function isInboxFiltered(filters: InboxFilters) {
  return Boolean(
    filters.q ||
    filters.status ||
    filters.branch ||
    filters.from ||
    filters.to ||
    filters.dateField !== "received",
  );
}

export function inboxHref(
  basePath: string,
  filters: InboxFilters,
  page: number,
) {
  const params = new URLSearchParams();
  for (const key of ["q", "status", "branch", "from", "to"] as const) {
    if (filters[key]) params.set(key, filters[key]);
  }
  if (filters.dateField === "preferred")
    params.set("dateField", filters.dateField);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

/** PostgREST's inclusive range endpoints. */
export function inboxRange(page: number) {
  const start = (page - 1) * PAGE_LIMIT;
  return { start, end: start + PAGE_LIMIT - 1 };
}

/** Received-date filters use the clinic's local midnight, with an exclusive end boundary. */
export function receivedDateRange(filters: Pick<InboxFilters, "from" | "to">) {
  const midnight = (date: string) => new Date(`${date}T00:00:00+05:30`);
  return {
    start: filters.from ? midnight(filters.from).toISOString() : null,
    end: filters.to
      ? new Date(midnight(filters.to).getTime() + 86_400_000).toISOString()
      : null,
  };
}

export const isRequestReference = (q: string) => UUID.test(q);

/**
 * The search term as a PostgREST `or` filter over the given columns. Characters that carry meaning
 * in the filter syntax or in LIKE patterns are removed so a search cannot change the query.
 */
export function searchFilter(q: string, columns: string[]) {
  const term = q
    .replace(/[,()%*_\\"'.:]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!term) return null;
  return columns.map((column) => `${column}.ilike.%${term}%`).join(",");
}

export function statusLabel(
  statuses: readonly { value: string; label: string }[],
  value: string,
) {
  return statuses.find((s) => s.value === value)?.label ?? value;
}
