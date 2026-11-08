import { Sparkles } from "lucide-react";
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
      <h2 className="text-4xl sm:text-5xl">Treatments</h2>
      <p className="mt-4 max-w-prose text-lg text-navy/80">
        Everything we offer, in one place. Your branch can tell you which
        treatments it provides.
      </p>
      <Stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <StaggerItem key={service.id}>
            <div className="group h-full overflow-hidden rounded-card bg-surface shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift motion-reduce:transform-none">
              {service.imageUrl ? (
                <div className="relative aspect-[3/2] bg-gradient-to-br from-ice to-mist">
                  <Image
                    src={service.imageUrl}
                    alt={service.title}
                    fill
                    sizes="(min-width: 1024px) 24rem, (min-width: 640px) 45vw, 100vw"
                    className="object-cover"
                  />
                </div>
              ) : (
                <div
                  aria-hidden="true"
                  className="flex aspect-[3/2] items-center justify-center bg-gradient-to-br from-ice to-mist"
                >
                  <Sparkles className="size-10 text-navy/40 transition-transform duration-300 group-hover:scale-110 motion-reduce:transform-none" />
                </div>
              )}
              <div className="p-6">
                <h3 className="text-2xl">
                  <Link
                    href={`/treatments/${service.slug}`}
                    className="underline-offset-4 hover:underline"
                  >
                    {service.title}
                  </Link>
                </h3>
                <p className="mt-2 text-navy/80">{service.shortDescription}</p>
              </div>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  );
}
