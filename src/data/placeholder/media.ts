import type { MediaItem } from "../types";

const placeholder = {
  type: "image" as const,
  url: null,
  branchId: null,
  isPublished: true,
  isPlaceholder: true,
};

// PLACEHOLDER: replaced by the website_media table in Phase 5.
// No clinic photos have been supplied, so every tile renders as a labelled placeholder.
export const media: MediaItem[] = [
  {
    id: "placeholder-media-1",
    category: "Clinic",
    caption: "Reception area",
    sortOrder: 1,
    ...placeholder,
  },
  {
    id: "placeholder-media-2",
    category: "Clinic",
    caption: "Treatment room",
    sortOrder: 2,
    ...placeholder,
  },
  {
    id: "placeholder-media-3",
    category: "Clinic",
    caption: "Waiting lounge",
    sortOrder: 3,
    ...placeholder,
  },
  {
    id: "placeholder-media-4",
    category: "Treatments",
    caption: "Check-up in progress",
    sortOrder: 4,
    ...placeholder,
  },
  {
    id: "placeholder-media-5",
    category: "Treatments",
    caption: "Orthodontic consultation",
    sortOrder: 5,
    ...placeholder,
  },
  {
    id: "placeholder-media-6",
    category: "Smiles",
    caption: "Before and after (placeholder)",
    sortOrder: 6,
    ...placeholder,
  },
];
