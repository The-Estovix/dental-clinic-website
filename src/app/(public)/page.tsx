import { About } from "@/components/home/about";
import { AppointmentForm } from "@/components/home/appointment-form";
import { Gallery } from "@/components/home/gallery";
import { Hero } from "@/components/home/hero";
import { Highlights } from "@/components/home/highlights";
import { Testimonials } from "@/components/home/testimonials";
import { getBranches, getMedia, getSettings, getTestimonials } from "@/data";

export default function Home() {
  const { hero, highlights, about } = getSettings();

  return (
    <main id="main" className="flex-1">
      <Hero hero={hero} />
      <Highlights highlights={highlights} />
      <About about={about} />
      <Gallery items={getMedia()} />
      <Testimonials items={getTestimonials()} />
      <AppointmentForm branches={getBranches()} />
    </main>
  );
}
