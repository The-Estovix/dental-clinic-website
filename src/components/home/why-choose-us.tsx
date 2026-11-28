import { CircleCheck } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { Section } from "@/components/ui/section";

const points = [
  "Full-time Orthodontist and Endodontist in-house",
  "Specialists available for immediate concerns",
  "Patient-friendly treatment approach",
  "Modern and advancing treatment technologies",
  "Emergency dental care available",
  "Treating patients like family",
] as const;

// The one dark section on the page: it gives the long scroll a change of pace.
export function WhyChooseUs() {
  return (
    <Section id="why-choose-us" tone="ink" className="scroll-mt-16">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-accent-bright">
            Why Choose Us
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl">
            The Diligent Dental Difference
          </h2>
          <p className="mt-5 text-lg text-cloud/75">
            We walk that extra mile to make sure your treatment experience is
            pleasant, comfortable and pain-free with our dedicated team of
            specialized dentists.
          </p>
        </div>
        <Stagger className="grid self-center sm:grid-cols-2 sm:gap-x-10">
          {points.map((point) => (
            <StaggerItem key={point}>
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
