import { cn } from "@/lib/cn";

export function StatusBadge({
  on,
  onLabel = "Published",
  offLabel = "Draft",
}: {
  on: boolean;
  onLabel?: string;
  offLabel?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        on ? "bg-tint text-accent" : "bg-cloud text-navy/70",
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {on ? onLabel : offLabel}
    </span>
  );
}
