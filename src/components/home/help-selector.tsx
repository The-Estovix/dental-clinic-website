import {
  ArrowUpRight,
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
        <h2 className="text-3xl sm:text-4xl">How can we help you today?</h2>
        <p className="mt-4 text-lg text-navy/80">
          Select one option that best describes your need.
        </p>
      </div>
      <Stagger className="mt-10 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {needs.map(({ label, Icon }) => (
          <StaggerItem key={label}>
            <Link
              href={`${bookingHref}?reason=${encodeURIComponent(label)}`}
              className="group flex h-full items-center gap-3 rounded-card bg-surface p-4 shadow-card transition duration-300 hover:-translate-y-0.5 hover:shadow-lift motion-reduce:transform-none"
            >
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-tint text-accent transition-colors duration-300 group-hover:bg-accent group-hover:text-white"
              >
                <Icon className="size-5" />
              </span>
              <span className="min-w-0 flex-1 font-medium">{label}</span>
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 shrink-0 text-navy/30 transition-colors duration-300 group-hover:text-accent"
              />
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  );
}
