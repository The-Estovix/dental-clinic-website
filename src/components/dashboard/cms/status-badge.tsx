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
        "inline-block rounded-full px-3 py-0.5 text-xs font-medium",
        on ? "bg-tint text-navy" : "border border-line bg-surface text-navy/80",
      )}
    >
      {on ? onLabel : offLabel}
    </span>
  );
}
