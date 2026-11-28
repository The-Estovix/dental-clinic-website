import { Section } from "@/components/ui/section";
import type { Testimonial } from "@/data/types";

// Hidden when there are no approved testimonials. Never filled with invented reviews.
export function Testimonials({ items }: { items: Testimonial[] }) {
  if (items.length === 0) return null;

  return (
    <Section id="testimonials" tone="white" className="scroll-mt-16">
      <h2 className="text-3xl sm:text-4xl">What patients say</h2>
      <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li key={item.id}>
            <figure className="h-full rounded-card bg-cloud p-6 shadow-card">
              <p className="sr-only">{item.rating} out of 5 stars</p>
              <blockquote className="text-lg">{item.text}</blockquote>
              <figcaption className="mt-4 text-sm text-navy/80">
                {item.patientName}
                {item.source ? `, ${item.source}` : ""}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  );
}
