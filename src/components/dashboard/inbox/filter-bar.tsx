import Link from "next/link";
import { buttonStyles, Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/field";
import {
  inboxHref,
  isInboxFiltered,
  type InboxFilters,
} from "@/lib/inbox/query";

/** Search and filters as a plain GET form, so the URL holds the state and it works without scripts. */
export function FilterBar({
  basePath,
  filters,
  statuses,
  branches,
  allowPreferred = false,
}: {
  basePath: string;
  filters: InboxFilters;
  statuses: readonly { value: string; label: string }[];
  branches: { id: string; name: string }[];
  allowPreferred?: boolean;
}) {
  const active = isInboxFiltered(filters) || filters.page > 1;
  return (
    <Card className="p-4 sm:p-4">
      <form
        key={inboxHref(basePath, filters, 1)}
        method="get"
        action={basePath}
        role="search"
        className="grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        <Input
          label="Search"
          name="q"
          type="search"
          defaultValue={filters.q}
          placeholder="Name, phone, email or reference"
          maxLength={80}
        />
        <Select label="Status" name="status" defaultValue={filters.status}>
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Select>
        <Select label="Branch" name="branch" defaultValue={filters.branch}>
          <option value="">All branches</option>
          {branches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </Select>
        {allowPreferred ? (
          <Select
            label="Date & sort by"
            name="dateField"
            defaultValue={filters.dateField}
          >
            <option value="received">Received (newest first)</option>
            <option value="preferred">Requested visit (agenda)</option>
          </Select>
        ) : null}
        <Input
          label={allowPreferred ? "Date from" : "Received from"}
          type="date"
          name="from"
          defaultValue={filters.from}
          min="1900-01-01"
          max="9998-12-31"
          className="min-w-0"
        />
        <Input
          label={allowPreferred ? "Date to" : "Received through"}
          type="date"
          name="to"
          defaultValue={filters.to}
          min="1900-01-01"
          max="9998-12-31"
          className="min-w-0"
        />
        <div className="flex flex-wrap gap-2">
          <Button type="submit">Filter</Button>
          {active && (
            <Link
              href={basePath}
              className={buttonStyles({ variant: "outline" })}
            >
              Clear
            </Link>
          )}
        </div>
      </form>
    </Card>
  );
}
