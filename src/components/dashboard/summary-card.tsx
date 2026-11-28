import type { LucideIcon } from "lucide-react";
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
      <Card className="h-full transition duration-300 group-hover:-translate-y-0.5 group-hover:bg-tint group-hover:shadow-lift motion-reduce:transform-none sm:p-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-navy/80">{label}</p>
          {Icon && <Icon aria-hidden="true" className="size-5 text-accent" />}
        </div>
        <p className="mt-2 font-semibold tracking-tight text-4xl">
          {value === null ? "–" : <CountUp value={String(value)} />}
        </p>
      </Card>
    </Link>
  );
}
