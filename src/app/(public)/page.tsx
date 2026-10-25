import { About } from "@/components/home/about";
import { AppointmentForm } from "@/components/home/appointment-form";
import { BranchesSection } from "@/components/home/branches-section";
import { Doctors } from "@/components/home/doctors";
import { Gallery } from "@/components/home/gallery";
import { Hero } from "@/components/home/hero";
import { Highlights } from "@/components/home/highlights";
import { Testimonials } from "@/components/home/testimonials";
import { Treatments } from "@/components/home/treatments";
import {
  getBranches,
  getDoctors,
  getMedia,
  getServices,
  getServicesForBranch,
  getSettings,
  getTestimonials,
} from "@/data";

export default function Home() {
  const { hero, highlights, about } = getSettings();
  const branches = getBranches();
  const services = getServices();
  const servicesByBranch = Object.fromEntries(
    branches.map((branch) => [branch.id, getServicesForBranch(branch.id)]),
  );

  return (
    <main id="main" className="flex-1">
      <Hero hero={hero} />
      <Highlights highlights={highlights} />
      <About about={about} />
      <Treatments services={services} />
      <BranchesSection
        branches={branches}
        servicesByBranch={servicesByBranch}
      />
      <Doctors doctors={getDoctors()} branches={branches} />
      <Gallery items={getMedia()} />
      <Testimonials items={getTestimonials()} />
      <AppointmentForm branches={branches} services={services} />
    </main>
  );
}
