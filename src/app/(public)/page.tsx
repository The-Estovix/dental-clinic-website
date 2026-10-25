import { Container } from "@/components/ui/container";

// Temporary placeholder. The real homepage is built in Phase 1.
export default function Home() {
  return (
    <main id="main" className="flex flex-1 items-center py-24">
      <Container>
        <h1 className="text-5xl sm:text-6xl">Diligent Dental Studio</h1>
        <p className="mt-4 max-w-prose text-lg text-navy/80">
          Counting smiles ahead.
        </p>
      </Container>
    </main>
  );
}
