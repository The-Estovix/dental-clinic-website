import { BadgeCheck } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { Section } from "@/components/ui/section";

export function ClinicHighlights({
  features,
}: {
  features: { title: string; text: string }[];
}) {
  if (!features.length) return null;
  return (
    <Section id="our-highlights" tone="cloud" className="scroll-mt-16">
      <h2 className="text-3xl sm:text-4xl">Our Highlights</h2>
      <Stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-6">
        {features.map(({ title, text }, i) => (
          <StaggerItem
            key={`${title}-${i}`}
            className={
              features.length === 2 || (features.length === 5 && i > 2)
                ? "lg:col-span-3"
                : features.length === 1
                  ? "lg:col-span-6"
                  : "lg:col-span-2"
            }
          >
            <div className="h-full rounded-card bg-surface p-6 shadow-card">
              <span
                aria-hidden="true"
                className="flex size-11 items-center justify-center rounded-xl bg-tint text-accent"
              >
                <BadgeCheck className="size-6" />
              </span>
              <h3 className="mt-4 text-2xl">{title}</h3>
              <p className="mt-2 text-navy/80">{text}</p>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  );
}
