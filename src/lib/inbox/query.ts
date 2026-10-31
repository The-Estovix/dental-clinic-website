export const PAGE_LIMIT = 100;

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

export type InboxFilters = { q: string; status: string; branch: string };

type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Reads the list filters from the URL, dropping anything that is not a known status or branch id. */
export function parseInboxFilters(
  params: SearchParams,
  statuses: readonly { value: string }[],
): InboxFilters {
  const status = first(params.status);
  const branch = first(params.branch);
  return {
    q: first(params.q).trim().slice(0, 80),
    status: statuses.some((s) => s.value === status) ? status : "",
    branch: UUID.test(branch) ? branch : "",
  };
}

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
