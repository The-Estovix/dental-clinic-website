import { unstable_cache } from "next/cache";
import { branches as placeholderBranches } from "@/data/placeholder/branches";
import { doctorBranches, doctors } from "@/data/placeholder/doctors";
import { media } from "@/data/placeholder/media";
import {
  branchServices as placeholderBranchServices,
  services as placeholderServices,
} from "@/data/placeholder/services";
import { settings as placeholderSettings } from "@/data/placeholder/settings";
import { testimonials as placeholderTestimonials } from "@/data/placeholder/testimonials";
import type {
  Branch,
  DoctorWithBranches,
  MediaItem,
  Service,
  Testimonial,
  WebsiteSettings,
} from "@/data/types";
import {
  toBranch,
  toDoctor,
  toMedia,
  toService,
  toSettings,
  toTestimonial,
} from "@/lib/cms/mappers";
import { buildPreview, type PreviewInput } from "@/lib/cms/preview";
import { createPublicClient, hasSupabaseEnv } from "@/lib/supabase/public";
import { SITE_CACHE_TAG } from "./tags";

export type SubTreatment = { title: string; description: string };

export type SiteData = {
  settings: WebsiteSettings;
  branches: Branch[];
  services: Service[];
  servicesByBranch: Record<string, Service[]>;
  doctors: DoctorWithBranches[];
  media: MediaItem[];
  testimonials: Testimonial[];
  /** Long text and sub-treatments, keyed by service id, for the treatment pages. */
  serviceDetails: Record<
    string,
    { longDescription: string; subTreatments: SubTreatment[] }
  >;
};

// Same published-only rules as the dashboard preview, so what the owner previews is what visitors get.
function assemble(
  settings: WebsiteSettings,
  input: PreviewInput,
  serviceDetails: SiteData["serviceDetails"],
): SiteData {
  const live = buildPreview(input, "live");
  return {
    // The public data boundary, not just one component, suppresses unverified
    // contact actions (footer, mobile CTA, enquiry, booking and branch details).
    settings: settings.isPlaceholder
      ? {
          ...settings,
          email: "",
          whatsappNumber: "",
          social: { instagram: "", facebook: "" },
        }
      : settings,
    branches: live.branches.map((branch) =>
      branch.isPlaceholder
        ? { ...branch, phones: [], email: "", mapUrl: "" }
        : branch,
    ),
    services: live.services,
    servicesByBranch: live.servicesByBranch,
    doctors: live.doctors,
    media: live.media,
    testimonials: live.testimonials,
    serviceDetails: Object.fromEntries(
      live.services
        .filter((s) => serviceDetails[s.id])
        .map((s) => [s.id, serviceDetails[s.id]]),
    ),
  };
}

// Before Supabase is configured (a fresh clone, CI), the site shows the typed placeholder content.
function placeholderSite(): SiteData {
  return assemble(
    placeholderSettings,
    {
      branches: placeholderBranches,
      services: placeholderServices,
      doctors: doctors.map((d) => ({
        ...d,
        branchIds: doctorBranches
          .filter((l) => l.doctorId === d.id)
          .map((l) => l.branchId),
      })),
      media,
      testimonials: placeholderTestimonials,
      branchServices: placeholderBranchServices,
    },
    {},
  );
}

async function loadSite(): Promise<SiteData> {
  const supabase = createPublicClient();
  const [
    settings,
    branches,
    services,
    doctorRows,
    mediaRows,
    testimonials,
    branchServices,
    doctorBranchRows,
  ] = await Promise.all([
    supabase.from("website_settings").select("*").maybeSingle(),
    supabase.from("branches").select("*"),
    supabase.from("services").select("*"),
    supabase.from("doctors").select("*"),
    supabase.from("website_media").select("*"),
    supabase.from("testimonials").select("*"),
    supabase.from("branch_services").select("*"),
    supabase.from("doctor_branches").select("*"),
  ]);

  const failed = [
    settings,
    branches,
    services,
    doctorRows,
    mediaRows,
    testimonials,
    branchServices,
    doctorBranchRows,
  ].find((r) => r.error);
  if (failed?.error) {
    // Thrown, not swallowed: a failed read must never be cached as "no content".
    throw new Error(`Could not load site content: ${failed.error.message}`);
  }
  if (!settings.data) {
    // A configured production database must never silently publish demo contacts.
    throw new Error(
      "Website settings are missing from the configured database.",
    );
  }

  const serviceRows = services.data ?? [];
  return assemble(
    toSettings(settings.data),
    {
      branches: (branches.data ?? []).map(toBranch),
      services: serviceRows.map(toService),
      doctors: (doctorRows.data ?? []).map((d) =>
        toDoctor(
          d,
          (doctorBranchRows.data ?? [])
            .filter((l) => l.doctor_id === d.id)
            .map((l) => l.branch_id),
        ),
      ),
      media: (mediaRows.data ?? []).map(toMedia),
      testimonials: (testimonials.data ?? []).map(toTestimonial),
      branchServices: (branchServices.data ?? []).map((l) => ({
        branchId: l.branch_id,
        serviceId: l.service_id,
      })),
    },
    Object.fromEntries(
      serviceRows.map((s) => [
        s.id,
        {
          longDescription: s.long_description,
          subTreatments: s.sub_treatments as SubTreatment[],
        },
      ]),
    ),
  );
}

const loadSiteCached = unstable_cache(loadSite, ["site-data"], {
  tags: [SITE_CACHE_TAG],
  // Safety net only. Dashboard saves expire the tag straight away.
  revalidate: 3600,
});

/** Everything the public pages show, published rows only. Cached until a dashboard save. */
export const getSiteData = () =>
  hasSupabaseEnv() ? loadSiteCached() : Promise.resolve(placeholderSite());

export async function getBranchBySlug(slug: string) {
  const site = await getSiteData();
  const branch = site.branches.find((b) => b.slug === slug);
  if (!branch) return null;
  return {
    branch,
    services: site.servicesByBranch[branch.id] ?? [],
    doctors: site.doctors.filter((d) => d.branchIds.includes(branch.id)),
    settings: site.settings,
  };
}

export async function getServiceBySlug(slug: string) {
  const site = await getSiteData();
  const service = site.services.find((s) => s.slug === slug);
  if (!service) return null;
  return {
    service,
    details: site.serviceDetails[service.id] ?? {
      longDescription: "",
      subTreatments: [],
    },
    branches: site.branches.filter((b) =>
      (site.servicesByBranch[b.id] ?? []).some((s) => s.id === service.id),
    ),
    settings: site.settings,
  };
}
