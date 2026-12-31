import { Section } from "@/components/ui/section";
import type { About as AboutData } from "@/data/types";

export function About({ about }: { about: AboutData }) {
  if (!about.heading && !about.paragraphs.length) return null;
  return (
    <Section id="about" tone="white" className="scroll-mt-16">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <h2 className="text-3xl sm:text-4xl">{about.heading}</h2>
        <div className="space-y-5 text-lg text-navy/80">
          {about.paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      </div>
    </Section>
  );
}
