import { CountUp } from "@/components/motion/count-up";
import { Container } from "@/components/ui/container";
import type { Highlight } from "@/data/types";

// Hidden when there are no verified facts to show.
export function Highlights({ highlights }: { highlights: Highlight[] }) {
  if (highlights.length === 0) return null;

  return (
    <section
      aria-label="Highlights"
      className="border-y border-line bg-surface py-8"
    >
      <Container>
        <dl className="grid grid-cols-2 gap-6 text-center sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]">
          {highlights.map((item) => (
            <div key={item.label} className="flex flex-col-reverse">
              <dt className="text-sm text-navy/80">{item.label}</dt>
              <dd className="font-semibold tracking-tight text-4xl text-accent">
                <CountUp value={item.value} />
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
