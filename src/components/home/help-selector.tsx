import {
  Baby,
  CalendarCheck,
  Frown,
  Siren,
  SmilePlus,
  Sparkles,
  Stethoscope,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { Section } from "@/components/ui/section";
import { bookingHref } from "@/components/site/nav-links";

const needs = [
  { label: "Regular Check-up", Icon: Stethoscope },
  { label: "Dental Implants", Icon: Wrench },
  { label: "Kids Dentistry", Icon: Baby },
  { label: "Braces & Aligners", Icon: SmilePlus },
  { label: "Follow Appointment", Icon: CalendarCheck },
  { label: "Tooth Pain", Icon: Frown },
  { label: "Tooth Cleaning", Icon: Sparkles },
  { label: "Emergency Care", Icon: Siren },
] as const;

export function HelpSelector() {
  return (
    <Section id="help" tone="white" className="scroll-mt-16">
      <div className="text-center">
        <h2 className="text-4xl sm:text-5xl">How can we help you today?</h2>
        <p className="mt-4 text-lg text-navy/80">
          Select one option that best describes your need.
        </p>
      </div>
      <Stagger className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {needs.map(({ label, Icon }) => (
          <StaggerItem key={label}>
            <Link
              href={`${bookingHref}?reason=${encodeURIComponent(label)}`}
              className="group flex h-full flex-col items-center gap-4 rounded-card bg-surface p-6 text-center shadow-card transition duration-300 hover:-translate-y-0.5 hover:shadow-lift motion-reduce:transform-none"
            >
              <span
                aria-hidden="true"
                className="flex size-14 items-center justify-center rounded-full bg-tint text-accent transition-transform duration-300 group-hover:scale-110 motion-reduce:transform-none"
              >
                <Icon className="size-7" />
              </span>
              <span className="text-lg font-medium">{label}</span>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  );
}
