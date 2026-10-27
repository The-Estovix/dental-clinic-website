import { Card } from "@/components/ui/card";

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <Card className="border border-dashed border-line text-center shadow-none">
      <h2 className="text-lg font-medium">{title}</h2>
      <p className="mx-auto mt-1 max-w-md text-navy/80">{description}</p>
    </Card>
  );
}
