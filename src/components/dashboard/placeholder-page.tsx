import { EmptyState } from "./empty-state";
import { PageHeader } from "./page-header";

/** Stand-in body for a dashboard section whose management screens arrive in a later phase. */
export function PlaceholderPage({
  title,
  description,
  phase,
}: {
  title: string;
  description: string;
  phase: string;
}) {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={title} description={description} />
      <EmptyState
        title="Nothing to manage yet"
        description={`This section is built in ${phase}.`}
      />
    </div>
  );
}
