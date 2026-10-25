import { About } from "@/components/home/about";
import { BranchesSection } from "@/components/home/branches-section";
import { Doctors } from "@/components/home/doctors";
import { Hero } from "@/components/home/hero";
import { Highlights } from "@/components/home/highlights";
import { Treatments } from "@/components/home/treatments";
import {
  getBranches,
  getDoctors,
  getServices,
  getServicesForBranch,
  getSettings,
} from "@/data";

export default function Home() {
  const { hero, highlights, about } = getSettings();
  const branches = getBranches();
  const servicesByBranch = Object.fromEntries(
    branches.map((branch) => [branch.id, getServicesForBranch(branch.id)]),
  );

  return (
    <main id="main" className="flex-1">
      <Hero hero={hero} />
      <Highlights highlights={highlights} />
      <About about={about} />
      <Treatments services={getServices()} />
      <BranchesSection
        branches={branches}
        servicesByBranch={servicesByBranch}
      />
      <Doctors doctors={getDoctors()} branches={branches} />
    </main>
  );
}
