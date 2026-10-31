import Link from "next/link";
import { buttonStyles, Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/field";
import type { InboxFilters } from "@/lib/inbox/query";

/** Search and filters as a plain GET form, so the URL holds the state and it works without scripts. */
export function FilterBar({
  basePath,
  filters,
  statuses,
  branches,
}: {
  basePath: string;
  filters: InboxFilters;
  statuses: readonly { value: string; label: string }[];
  branches: { id: string; name: string }[];
}) {
  const active = Boolean(filters.q || filters.status || filters.branch);
  return (
    <Card className="p-4 sm:p-4">
      <form
        method="get"
        action={basePath}
        role="search"
        className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto]"
      >
        <Input
          label="Search"
          name="q"
          type="search"
          defaultValue={filters.q}
          placeholder="Name, phone or email"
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
        <div className="flex gap-2">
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
