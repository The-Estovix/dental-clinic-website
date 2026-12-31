import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { Section } from "@/components/ui/section";
import type { Service } from "@/data/types";

// Hidden when there are no published treatments.
export function Treatments({ services }: { services: Service[] }) {
  if (services.length === 0) return null;

  return (
    <Section id="treatments" tone="cloud" className="scroll-mt-16">
      <h2 className="text-3xl sm:text-4xl">Treatments</h2>
      <p className="mt-4 max-w-prose text-lg text-navy/80">
        Everything we offer, in one place. Your branch can tell you which
        treatments it provides.
      </p>
      <Stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <StaggerItem key={service.id}>
            <div className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-card bg-surface shadow-card transition duration-300 hover:-translate-y-0.5 hover:shadow-lift focus-within:shadow-lift motion-reduce:transform-none">
              {service.imageUrl ? (
                <div className="relative aspect-[3/2] bg-gradient-to-br from-tint to-tint-strong">
                  <Image
                    src={service.imageUrl}
                    alt={service.title}
                    fill
                    sizes="(min-width: 1024px) 24rem, (min-width: 640px) 45vw, 100vw"
                    className="object-cover"
                  />
                </div>
              ) : null}
              <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
                <h3 className="wrap-anywhere text-2xl">
                  <Link
                    href={`/treatments/${service.slug}`}
                    className="after:absolute after:inset-0"
                  >
                    {service.title}
                  </Link>
                </h3>
                <p className="mt-2 wrap-anywhere text-navy/80">
                  {service.shortDescription}
                </p>
                <span
                  aria-hidden="true"
                  className="mt-auto flex items-center gap-1.5 pt-5 text-sm font-medium text-accent"
                >
                  Learn more
                  <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none" />
                </span>
              </div>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  );
}
