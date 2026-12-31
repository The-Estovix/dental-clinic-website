import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import {
  inboxHref,
  inboxRange,
  PAGE_LIMIT,
  type InboxFilters,
} from "@/lib/inbox/query";

/** Paging links carry the same validated filters; empty/out-of-range pages can recover. */
export function InboxPagination({
  basePath,
  filters,
  count,
  rowCount,
}: {
  basePath: string;
  filters: InboxFilters;
  count: number | null;
  rowCount: number;
}) {
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE_LIMIT));
  if (!count && filters.page === 1) return null;
  const { start } = inboxRange(filters.page);
  const stale = filters.page > pages || (!rowCount && filters.page > 1);
  return (
    <nav
      aria-label="Inbox pagination"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <p className="text-sm text-navy/80" role="status">
        {stale
          ? count === null
            ? "Page no longer available"
            : `Page no longer available · ${count} matching requests`
          : `Showing ${start + 1}–${start + rowCount} of ${count} · Page ${filters.page} of ${pages}`}
      </p>
      <div className="flex flex-wrap gap-2">
        {stale ? (
          <Link
            href={inboxHref(basePath, filters, 1)}
            className={buttonStyles({ variant: "outline" })}
          >
            First page
          </Link>
        ) : (
          <>
            {filters.page > 1 && (
              <Link
                href={inboxHref(basePath, filters, filters.page - 1)}
                rel="prev"
                className={buttonStyles({ variant: "outline" })}
              >
                Previous
              </Link>
            )}
            {filters.page < pages && (
              <Link
                href={inboxHref(basePath, filters, filters.page + 1)}
                rel="next"
                className={buttonStyles({ variant: "outline" })}
              >
                Next
              </Link>
            )}
          </>
        )}
      </div>
    </nav>
  );
}
