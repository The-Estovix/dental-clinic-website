import { Award, BadgeCheck, ScanLine, Syringe, Wallet } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { Section } from "@/components/ui/section";

const features = [
  {
    title: "Certified Invisalign Provider",
    text: "Expert care with clear aligner technology",
    Icon: BadgeCheck,
  },
  {
    title: "Certified BRAVA Provider",
    text: "Advanced dental technology",
    Icon: Award,
  },
  {
    title: "Easy EMI Options Available",
    text: "Affordable payment plans for all treatments",
    Icon: Wallet,
  },
  {
    title: "In-house Intraoral Digital Scan",
    text: "Precision digital impressions",
    Icon: ScanLine,
  },
  {
    title: "Needle-less Painless Injection",
    text: "Comfortable dental experience",
    Icon: Syringe,
  },
] as const;

export function ClinicHighlights() {
  return (
    <Section id="our-highlights" tone="cloud" className="scroll-mt-16">
      <h2 className="text-3xl sm:text-4xl">Our Highlights</h2>
      <p className="mt-4 max-w-prose text-lg text-navy/80">
        Discover what makes our dental studio stand out with advanced technology
        and patient-focused care.
      </p>
      <Stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-6">
        {features.map(({ title, text, Icon }, i) => (
          <StaggerItem
            key={title}
            className={i < 3 ? "lg:col-span-2" : "lg:col-span-3"}
          >
            <div className="h-full rounded-card bg-surface p-6 shadow-card">
              <span
                aria-hidden="true"
                className="flex size-11 items-center justify-center rounded-xl bg-tint text-accent"
              >
                <Icon className="size-6" />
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
