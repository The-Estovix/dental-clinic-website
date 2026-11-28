import { ArrowUpRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { CountUp } from "@/components/motion/count-up";
import { Card } from "@/components/ui/card";

export function SummaryCard({
  label,
  value,
  href,
  icon: Icon,
}: {
  label: string;
  value: number | null;
  href: string;
  icon?: LucideIcon;
}) {
  return (
    <Link href={href} className="group block rounded-card">
      <Card className="h-full transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-lift motion-reduce:transform-none sm:p-5">
        <div className="flex items-center justify-between">
          {Icon && (
            <span
              aria-hidden="true"
              className="flex size-10 items-center justify-center rounded-xl bg-tint text-accent transition-colors duration-300 group-hover:bg-accent group-hover:text-white"
            >
              <Icon className="size-5" />
            </span>
          )}
          <ArrowUpRight
            aria-hidden="true"
            className="size-4 text-navy/30 transition-colors duration-300 group-hover:text-accent"
          />
        </div>
        <p className="mt-5 text-4xl font-semibold tracking-tight">
          {value === null ? "–" : <CountUp value={String(value)} />}
        </p>
        <p className="mt-1 text-sm text-navy/70">{label}</p>
      </Card>
    </Link>
  );
}
