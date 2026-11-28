import { CircleCheck } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import type { Hero as HeroData } from "@/data/types";
import { HeroMedia } from "./hero-media";

// Short, client-supplied facts that sit under the buttons. Same wording as the Our Highlights section.
const assurances = [
  "Certified Invisalign provider",
  "Needle-less painless injection",
  "Emergency care available",
] as const;

export function Hero({ hero }: { hero: HeroData }) {
  return (
    <section className="relative isolate overflow-hidden bg-surface">
      {/* Soft accent glow behind the media frame. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 -z-10 size-[28rem] rounded-full bg-tint blur-3xl"
      />
      <Container className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-20">
        <div>
          <Reveal>
            <h1 className="text-5xl sm:text-6xl xl:text-7xl">{hero.heading}</h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-prose text-lg text-navy/80">
              {hero.description}
            </p>
          </Reveal>
          <Reveal delay={0.2} className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href={hero.primaryCta.href} size="lg">
              {hero.primaryCta.label}
            </ButtonLink>
            <ButtonLink
              href={hero.secondaryCta.href}
              size="lg"
              variant="outline"
            >
              {hero.secondaryCta.label}
            </ButtonLink>
          </Reveal>
          <Reveal delay={0.3}>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-navy/80">
              {assurances.map((text) => (
                <li key={text} className="flex items-center gap-2">
                  <CircleCheck
                    aria-hidden="true"
                    className="size-4 shrink-0 text-accent"
                  />
                  {text}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
        <Reveal delay={0.15}>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-tint shadow-lift sm:aspect-[16/10] lg:aspect-[4/5]">
            <HeroMedia
              videoUrls={hero.videoUrls}
              posterUrl={hero.posterUrl}
              posterAlt={hero.posterAlt}
            />
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
