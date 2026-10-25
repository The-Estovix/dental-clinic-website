// Shapes mirror the future Supabase tables (see the design spec, section 5).
// Phase 5 swaps the placeholder files for database reads without changing these types.

export type HeroCta = { label: string; href: string };

export type Hero = {
  heading: string;
  description: string;
  primaryCta: HeroCta;
  secondaryCta: HeroCta;
  // Null until the client supplies media. Phones only get mobileVideoUrl, never videoUrl.
  videoUrl: string | null;
  mobileVideoUrl: string | null;
  posterUrl: string | null;
  posterAlt: string;
};

// Only facts the client has verified. An empty list hides the strip.
export type Highlight = { value: string; label: string };

export type About = { heading: string; paragraphs: string[] };

export type WebsiteSettings = {
  clinicName: string;
  tagline: string;
  hero: Hero;
  highlights: Highlight[];
  about: About;
  email: string;
  whatsappNumber: string;
  social: { instagram: string; facebook: string };
  // True while any value above has not been confirmed by the client.
  isPlaceholder: boolean;
};

export type OpeningHours = { days: string; hours: string };

export type Branch = {
  id: string;
  name: string;
  slug: string;
  address: string;
  phones: string[];
  email: string;
  mapUrl: string;
  openingHours: OpeningHours[];
  isPublished: boolean;
  sortOrder: number;
  isPlaceholder: boolean;
};

export type MediaItem = {
  id: string;
  type: "image" | "video";
  // Null until the client supplies the file; the gallery shows a labelled placeholder tile.
  url: string | null;
  category: string;
  branchId: string | null;
  caption: string;
  isPublished: boolean;
  sortOrder: number;
  isPlaceholder: boolean;
};

export type Testimonial = {
  id: string;
  patientName: string;
  text: string;
  rating: number;
  source: string;
  // Only approved rows are shown.
  isApproved: boolean;
  sortOrder: number;
};
