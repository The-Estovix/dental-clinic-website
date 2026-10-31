import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import type { Hero as HeroData } from "@/data/types";
import { HeroMedia } from "./hero-media";

export function Hero({ hero }: { hero: HeroData }) {
  return (
    <section className="py-12 sm:py-20">
      <Container className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div>
          <Reveal>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl">{hero.heading}</h1>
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
        </div>
        <Reveal delay={0.15} className="mx-auto w-full max-w-sm lg:max-w-md">
          <HeroMedia
            videoUrl={hero.videoUrl}
            mobileVideoUrl={hero.mobileVideoUrl}
            posterUrl={hero.posterUrl}
            posterAlt={hero.posterAlt}
          />
        </Reveal>
      </Container>
    </section>
  );
}
