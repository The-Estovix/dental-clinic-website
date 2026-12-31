"use client";

import { AlertCircle } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function DashboardError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  // Never display raw errors; requests may involve personal information.
  return (
    <Card className="mx-auto max-w-xl">
      <AlertCircle aria-hidden="true" className="size-8 text-danger" />
      <h1 className="mt-4 text-2xl text-ink">Unable to load this page</h1>
      <p className="mt-3 text-navy/80" role="alert">
        Try again, or return to the dashboard. If you were saving a change,
        check its status before submitting again.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button onClick={retry}>Try again</Button>
        <ButtonLink href="/dashboard" variant="outline">
          Dashboard overview
        </ButtonLink>
      </div>
    </Card>
  );
}
