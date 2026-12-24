import type {
  Branch,
  DoctorWithBranches,
  MediaItem,
  Service,
  Testimonial,
} from "@/data/types";

export type PreviewView = "all" | "live";

export type PreviewInput = {
  branches: Branch[];
  services: Service[];
  doctors: DoctorWithBranches[];
  media: MediaItem[];
  testimonials: Testimonial[];
  branchServices: { branchId: string; serviceId: string }[];
};

const byOrder = <T extends { id: string; sortOrder: number }>(a: T, b: T) =>
  a.sortOrder - b.sortOrder || a.id.localeCompare(b.id);

/**
 * The homepage sections as visitors would see them (`live`: published and approved only),
 * or with drafts and hidden items included (`all`), the same way for both.
 */
export function buildPreview(input: PreviewInput, view: PreviewView) {
  const shown = (published: boolean) => view === "all" || published;

  const branches = input.branches
    .filter((b) => shown(b.isPublished))
    .sort(byOrder);
  const services = input.services
    .filter((s) => shown(s.isPublished))
    .sort(byOrder);
  const branchIds = new Set(branches.map((b) => b.id));
  const serviceIds = new Set(services.map((s) => s.id));

  const servicesByBranch: Record<string, Service[]> = {};
  for (const branch of branches) {
    const offered = new Set(
      input.branchServices
        .filter((l) => l.branchId === branch.id && serviceIds.has(l.serviceId))
        .map((l) => l.serviceId),
    );
    servicesByBranch[branch.id] = services.filter((s) => offered.has(s.id));
  }

  const doctors = input.doctors
    .filter((d) => d.type === "doctor" && shown(d.isPublished))
    .sort(byOrder)
    .map((d) => ({
      ...d,
      branchIds: d.branchIds.filter((id) => branchIds.has(id)),
    }));

  return {
    branches,
    services,
    servicesByBranch,
    doctors,
    media: input.media.filter((m) => shown(m.isPublished)).sort(byOrder),
    testimonials: input.testimonials
      .filter((t) => shown(t.isApproved))
      .sort(byOrder),
  };
}

/** How many items exist but are not visible to visitors yet, for the note above the preview. */
export function countDrafts(input: PreviewInput) {
  return {
    branches: input.branches.filter((b) => !b.isPublished).length,
    treatments: input.services.filter((s) => !s.isPublished).length,
    doctors: input.doctors.filter((d) => d.type === "doctor" && !d.isPublished)
      .length,
    gallery: input.media.filter((m) => !m.isPublished).length,
    testimonials: input.testimonials.filter((t) => !t.isApproved).length,
  };
}
