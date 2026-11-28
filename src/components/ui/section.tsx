import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Reveal } from "@/components/motion/reveal";
import { Container } from "./container";

type SectionProps = ComponentProps<"section"> & {
  tone?: "cloud" | "white" | "ink";
};

const tones = {
  cloud: "bg-cloud text-navy",
  white: "bg-surface text-navy",
  ink: "bg-ink text-cloud",
};

export function Section({
  tone = "cloud",
  className,
  children,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn("py-16 sm:py-24", tones[tone], className)}
      {...props}
    >
      <Container>
        <Reveal>{children}</Reveal>
      </Container>
    </section>
  );
}
