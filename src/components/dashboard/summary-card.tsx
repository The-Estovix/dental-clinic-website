import Link from "next/link";
import { Card } from "@/components/ui/card";

export function SummaryCard({
  label,
  value,
  href,
}: {
  label: string;
  value: number | null;
  href: string;
}) {
  return (
    <Link href={href} className="block rounded-card">
      <Card className="h-full transition-colors hover:bg-ice sm:p-6">
        <p className="text-sm text-navy/80">{label}</p>
        <p className="mt-2 font-serif text-4xl">{value ?? "–"}</p>
      </Card>
    </Link>
  );
}
