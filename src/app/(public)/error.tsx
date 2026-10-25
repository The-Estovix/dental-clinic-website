"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export default function PublicError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main" className="flex flex-1 items-center py-24">
      <Container>
        <h1 className="text-4xl sm:text-5xl">Something went wrong</h1>
        <p className="mt-4 max-w-prose text-lg text-navy/80">
          We could not load this page. You can try again, or call the clinic and
          we will help you directly.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" onClick={() => retry()}>
            Try again
          </Button>
          <ButtonLink href="/" size="lg" variant="outline">
            Back to home
          </ButtonLink>
        </div>
      </Container>
    </main>
  );
}
