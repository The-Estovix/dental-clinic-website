import type { WebsiteSettings } from "../types";

// PLACEHOLDER: replaced by the website_settings table in Phase 5.
// Name and tagline come from the current site; contact details are not confirmed yet.
export const settings: WebsiteSettings = {
  clinicName: "Diligent Dental Studio",
  tagline: "Counting smiles ahead.",
  logoUrl: null,
  seo: { title: "", description: "", imageUrl: null },
  hero: {
    heading: "Gentle, specialist dental care.",
    description:
      "Thoughtful treatment for the whole family, in a calm and friendly clinic.",
    primaryCta: { label: "Book Appointment", href: "/book-appointment" },
    secondaryCta: { label: "Our treatments", href: "/#treatments" },
    videoUrls: [],
    posterUrl: null,
    posterAlt: "Inside the clinic",
  },
  // Empty on purpose: no achievements or statistics until the client verifies them.
  highlights: [],
  clinicFeatures: [],
  whyChoosePoints: [],
  about: {
    heading: "Care that takes its time",
    paragraphs: [
      "Diligent Dental Studio offers dental care built around comfort, clear explanations and results that last.",
      "This is placeholder copy. The clinic's own story replaces it once the client supplies and approves it.",
    ],
  },
  email: "hello@example.com",
  whatsappNumber: "910000000000",
  social: {
    instagram: "https://www.instagram.com/",
    facebook: "https://www.facebook.com/",
  },
  isPlaceholder: true,
};
