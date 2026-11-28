import type { ReactNode } from "react";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="font-semibold tracking-tight text-3xl">{title}</h1>
        {description && <p className="mt-1 text-navy/80">{description}</p>}
      </div>
      {actions}
    </header>
  );
}
