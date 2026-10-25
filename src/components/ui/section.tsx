import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Container } from "./container";

type SectionProps = ComponentProps<"section"> & {
  tone?: "pearl" | "white" | "forest";
};

const tones = {
  pearl: "bg-pearl text-forest",
  white: "bg-surface text-forest",
  forest: "bg-forest text-pearl",
};

export function Section({
  tone = "pearl",
  className,
  children,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn("py-20 sm:py-28", tones[tone], className)}
      {...props}
    >
      <Container>{children}</Container>
    </section>
  );
}
