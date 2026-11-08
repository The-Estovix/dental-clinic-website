import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import type { Hero as HeroData } from "@/data/types";
import { HeroMedia } from "./hero-media";

export function Hero({ hero }: { hero: HeroData }) {
  return (
    <section className="relative isolate overflow-hidden">
      <HeroMedia
        videoUrls={hero.videoUrls}
        posterUrl={hero.posterUrl}
        posterAlt={hero.posterAlt}
      />
      {/* Light wash so the dark text stays readable over the video. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cloud/70 lg:bg-transparent lg:bg-gradient-to-r lg:from-cloud/90 lg:from-0% lg:via-cloud/60 lg:via-45% lg:to-transparent lg:to-75%"
      />
      <Container className="pointer-events-none relative flex min-h-[32rem] items-center py-12 sm:py-20 lg:min-h-[36rem]">
        <div className="pointer-events-auto max-w-2xl">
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
      </Container>
    </section>
  );
}
