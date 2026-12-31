import { CircleCheck } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { Section } from "@/components/ui/section";

export function WhyChooseUs({
  clinicName,
  points,
}: {
  clinicName: string;
  points: string[];
}) {
  if (!points.length) return null;
  return (
    <Section id="why-choose-us" tone="ink" className="scroll-mt-16">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-accent-bright">
            Why Choose Us
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl">{clinicName}</h2>
        </div>
        <Stagger className="grid self-center sm:grid-cols-2 sm:gap-x-10">
          {points.map((point, i) => (
            <StaggerItem key={`${point}-${i}`}>
              <div className="flex h-full items-start gap-3 border-t border-white/10 py-5">
                <CircleCheck
                  aria-hidden="true"
                  className="mt-0.5 size-5 shrink-0 text-accent-bright"
                />
                <span className="text-lg">{point}</span>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </Section>
  );
}
