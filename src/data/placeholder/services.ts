import type { BranchService, Service } from "../types";

const placeholder = { imageUrl: null, isPublished: true, isPlaceholder: true };

// PLACEHOLDER: replaced by the services and branch_services tables in Phase 5.
// Titles are common dental categories; descriptions are generic until the client supplies theirs.
export const services: Service[] = [
  {
    id: "placeholder-general",
    title: "General dentistry",
    slug: "general-dentistry",
    shortDescription:
      "Check-ups, cleaning and fillings to keep your teeth healthy.",
    sortOrder: 1,
    ...placeholder,
  },
  {
    id: "placeholder-cosmetic",
    title: "Cosmetic dentistry",
    slug: "cosmetic-dentistry",
    shortDescription: "Whitening and smile design for a brighter smile.",
    sortOrder: 2,
    ...placeholder,
  },
  {
    id: "placeholder-orthodontics",
    title: "Orthodontics",
    slug: "orthodontics",
    shortDescription: "Braces and aligners to straighten teeth.",
    sortOrder: 3,
    ...placeholder,
  },
  {
    id: "placeholder-implants",
    title: "Dental implants",
    slug: "dental-implants",
    shortDescription: "Lasting replacements for missing teeth.",
    sortOrder: 4,
    ...placeholder,
  },
  {
    id: "placeholder-root-canal",
    title: "Root canal treatment",
    slug: "root-canal-treatment",
    shortDescription: "Gentle treatment to save a painful or infected tooth.",
    sortOrder: 5,
    ...placeholder,
  },
  {
    id: "placeholder-pediatric",
    title: "Children's dentistry",
    slug: "childrens-dentistry",
    shortDescription: "Friendly, careful dental care for young patients.",
    sortOrder: 6,
    ...placeholder,
  },
];

// Every branch offers general care; the other splits are only to exercise the per-branch view.
export const branchServices: BranchService[] = [
  ...services.map((service) => ({
    branchId: "placeholder-kottayam",
    serviceId: service.id,
  })),
  ...[
    "placeholder-general",
    "placeholder-cosmetic",
    "placeholder-orthodontics",
    "placeholder-implants",
  ].map((serviceId) => ({ branchId: "placeholder-kochi", serviceId })),
];
