import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main id="main" className="flex flex-1 items-center py-24">
      <Container>
        <h1 className="text-4xl sm:text-5xl">Page not found</h1>
        <p className="mt-4 max-w-prose text-lg text-navy/80">
          The page you are looking for does not exist or has moved.
        </p>
        <ButtonLink href="/" size="lg" className="mt-8">
          Back to home
        </ButtonLink>
      </Container>
    </main>
  );
}
