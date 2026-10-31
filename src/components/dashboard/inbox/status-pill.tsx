import { cn } from "@/lib/cn";

const tone: Record<string, string> = {
  new: "bg-navy text-cloud",
  confirmed: "bg-ice text-navy",
  replied: "bg-ice text-navy",
  completed: "border border-line bg-surface text-navy",
  closed: "border border-line bg-surface text-navy",
  cancelled: "border border-line bg-surface text-navy/80",
};

export function StatusPill({
  status,
  label,
}: {
  status: string;
  label: string;
}) {
  return (
    <span
      className={cn(
        "inline-block rounded-full px-3 py-0.5 text-xs font-medium",
        tone[status] ?? tone.closed,
      )}
    >
      {label}
    </span>
  );
}
