import { cn } from "@/lib/cn";

// Colour is never the only signal: every pill also carries its text label.
const tone: Record<string, string> = {
  new: "bg-accent text-white",
  confirmed: "bg-tint text-accent",
  replied: "bg-tint text-accent",
  completed: "bg-cloud text-navy",
  closed: "bg-cloud text-navy",
  cancelled: "bg-danger/10 text-danger",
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
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        tone[status] ?? tone.closed,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}
