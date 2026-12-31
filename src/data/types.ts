// Shapes mirror the future Supabase tables (see the design spec, section 5).
// Phase 5 swaps the placeholder files for database reads without changing these types.

export type HeroCta = { label: string; href: string };

export type Hero = {
  heading: string;
  description: string;
  primaryCta: HeroCta;
  secondaryCta: HeroCta;
  // Empty until the client supplies media. They play one after another.
  videoUrls: string[];
  posterUrl: string | null;
  posterAlt: string;
};

// Only facts the client has verified. An empty list hides the strip.
export type Highlight = { value: string; label: string };

export type About = { heading: string; paragraphs: string[] };

export type WebsiteSettings = {
  clinicName: string;
  tagline: string;
  // Uploaded in the dashboard (Settings). Null until the client supplies one.
  logoUrl: string | null;
  seo: { title: string; description: string; imageUrl: string | null };
  hero: Hero;
  highlights: Highlight[];
  clinicFeatures: { title: string; text: string }[];
  whyChoosePoints: string[];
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
  photoUrls: string[];
  isPublished: boolean;
  sortOrder: number;
  isPlaceholder: boolean;
};

export type Service = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  imageUrl: string | null;
  isPublished: boolean;
  sortOrder: number;
  isPlaceholder: boolean;
};

// Row of the future branch_services table.
export type BranchService = { branchId: string; serviceId: string };

export type Doctor = {
  id: string;
  name: string;
  qualifications: string;
  specialization: string;
  photoUrl: string | null;
  // Staff share the table but are not shown on the homepage.
  type: "doctor" | "staff";
  isPublished: boolean;
  sortOrder: number;
  isPlaceholder: boolean;
};

// Row of the future doctor_branches table.
export type DoctorBranch = { doctorId: string; branchId: string };

// A doctor with the branches they work at, as the homepage needs it.
export type DoctorWithBranches = Doctor & { branchIds: string[] };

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
