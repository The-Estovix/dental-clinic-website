import { Container } from "@/components/ui/container";

// Shown while a public route streams in. Plain shapes, no spinner motion.
export default function Loading() {
  return (
    <main
      id="main"
      aria-busy="true"
      aria-label="Loading"
      className="flex-1 py-16"
    >
      <Container className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <div className="h-16 w-4/5 rounded-control bg-tint" />
          <div className="h-5 w-3/5 rounded-control bg-tint" />
          <div className="h-14 w-48 rounded-full bg-tint" />
        </div>
        <div className="mx-auto aspect-[4/5] w-full max-w-sm rounded-t-[999px] bg-tint" />
      </Container>
    </main>
  );
}
