import { About } from "@/components/home/about";
import { Hero } from "@/components/home/hero";
import { Highlights } from "@/components/home/highlights";
import { getSettings } from "@/data";

export default function Home() {
  const { hero, highlights, about } = getSettings();

  return (
    <main id="main" className="flex-1">
      <Hero hero={hero} />
      <Highlights highlights={highlights} />
      <About about={about} />
    </main>
  );
}
