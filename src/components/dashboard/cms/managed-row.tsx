import Link from "next/link";
import { DeleteButton, VisibilityToggle } from "./row-actions";
import { StatusBadge } from "./status-badge";

/** One row of a management list: thumbnail, title, status and the row actions. */
export function ManagedRow({
  table,
  id,
  title,
  subtitle,
  thumbnailUrl,
  visible,
  editHref,
  onLabel,
  offLabel,
  badgeOn,
  badgeOff,
}: {
  table: string;
  id: string;
  title: string;
  subtitle?: string;
  thumbnailUrl?: string | null;
  visible: boolean;
  editHref: string;
  onLabel?: string;
  offLabel?: string;
  badgeOn?: string;
  badgeOff?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {thumbnailUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={thumbnailUrl}
          alt=""
          className="size-14 rounded-control border border-line object-cover"
        />
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{title}</p>
        {subtitle && (
          <p className="truncate text-sm text-navy/80">{subtitle}</p>
        )}
        <div className="mt-1">
          <StatusBadge on={visible} onLabel={badgeOn} offLabel={badgeOff} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <VisibilityToggle
          table={table}
          id={id}
          visible={visible}
          title={title}
          onLabel={onLabel}
          offLabel={offLabel}
        />
        <Link
          href={editHref}
          aria-label={`Edit ${title}`}
          className="inline-flex h-11 items-center rounded-full border border-navy px-6 text-sm font-medium hover:bg-navy hover:text-cloud"
        >
          Edit
        </Link>
        <DeleteButton table={table} id={id} title={title} />
      </div>
    </div>
  );
}
