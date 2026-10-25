// Shapes mirror the future Supabase tables (see the design spec, section 5).
// Phase 5 swaps the placeholder files for database reads without changing these types.

export type WebsiteSettings = {
  clinicName: string;
  tagline: string;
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
