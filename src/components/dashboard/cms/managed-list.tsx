import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "../empty-state";
import { PageHeader } from "../page-header";
import { ManagedRow } from "./managed-row";
import { SortableList } from "./sortable-list";

export type ListItem = {
  id: string;
  title: string;
  subtitle?: string;
  thumbnailUrl?: string | null;
  visible: boolean;
};

/** A management page: heading, add button, and the rows with show/hide, edit, delete and reorder. */
export function ManagedList({
  title,
  description,
  table,
  basePath,
  addLabel,
  emptyTitle,
  emptyDescription,
  items,
  labels,
  extra,
  sortable = true,
}: {
  title: string;
  description: string;
  table: string;
  basePath: string;
  addLabel: string;
  emptyTitle: string;
  emptyDescription: string;
  items: ListItem[];
  labels?: {
    on?: string;
    off?: string;
    badgeOn?: string;
    badgeOff?: string;
  };
  extra?: ReactNode;
  sortable?: boolean;
}) {
  const rows = items.map((item) => ({
    id: item.id,
    label: item.title,
    content: (
      <ManagedRow
        table={table}
        id={item.id}
        title={item.title}
        subtitle={item.subtitle}
        thumbnailUrl={item.thumbnailUrl}
        visible={item.visible}
        editHref={`${basePath}/${item.id}`}
        onLabel={labels?.on}
        offLabel={labels?.off}
        badgeOn={labels?.badgeOn}
        badgeOff={labels?.badgeOff}
      />
    ),
  }));

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={title}
        description={description}
        actions={<ButtonLink href={`${basePath}/new`}>{addLabel}</ButtonLink>}
      />
      {extra}
      {items.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <SortableList table={table} items={rows} />
      )}
      {sortable && items.length > 1 && (
        <p className="text-sm text-navy/70">
          Drag a row, or use the arrows, to change the order shown on the
          website.
        </p>
      )}
    </div>
  );
}
