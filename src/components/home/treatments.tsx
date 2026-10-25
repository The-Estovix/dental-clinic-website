import { Section } from "@/components/ui/section";
import type { Service } from "@/data/types";

// Hidden when there are no published treatments.
export function Treatments({ services }: { services: Service[] }) {
  if (services.length === 0) return null;

  return (
    <Section id="treatments" tone="cloud" className="scroll-mt-16">
      <h2 className="text-4xl sm:text-5xl">Treatments</h2>
      <p className="mt-4 max-w-prose text-lg text-navy/80">
        Everything we offer, in one place. Your branch can tell you which
        treatments it provides.
      </p>
      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <li key={service.id}>
            <div className="h-full overflow-hidden rounded-card bg-surface shadow-card">
              <div
                aria-hidden="true"
                className="aspect-[3/2] bg-gradient-to-br from-ice to-mist"
              />
              <div className="p-6">
                <h3 className="text-2xl">{service.title}</h3>
                <p className="mt-2 text-navy/80">{service.shortDescription}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
