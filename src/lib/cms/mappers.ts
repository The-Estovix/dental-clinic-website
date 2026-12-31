import type {
  Branch,
  DoctorWithBranches,
  MediaItem,
  Service,
  Testimonial,
  WebsiteSettings,
} from "@/data/types";
import type { Row } from "./types";

// Database rows to the shapes the public sections already take (src/data/types.ts).
// Phase 5 reads the same way; the dashboard preview uses these first.

export function toSettings(s: Row<"website_settings">): WebsiteSettings {
  return {
    clinicName: s.clinic_name,
    tagline: s.tagline,
    logoUrl: s.logo_url,
    seo: {
      title: s.seo_title,
      description: s.seo_description,
      imageUrl: s.seo_image_url,
    },
    hero: {
      heading: s.hero_heading,
      description: s.hero_description,
      primaryCta: {
        label: s.hero_primary_cta_label,
        href: s.hero_primary_cta_href,
      },
      secondaryCta: {
        label: s.hero_secondary_cta_label,
        href: s.hero_secondary_cta_href,
      },
      videoUrls: s.hero_video_urls,
      posterUrl: s.hero_poster_url,
      posterAlt: s.hero_poster_alt,
    },
    highlights: s.highlights as WebsiteSettings["highlights"],
    clinicFeatures: (s.clinic_features ??
      []) as WebsiteSettings["clinicFeatures"],
    whyChoosePoints: s.why_choose_points ?? [],
    about: { heading: s.about_heading, paragraphs: s.about_paragraphs },
    email: s.email,
    whatsappNumber: s.whatsapp_number,
    social: { instagram: s.instagram_url, facebook: s.facebook_url },
    isPlaceholder: s.is_placeholder,
  };
}

export function toBranch(b: Row<"branches">): Branch {
  return {
    id: b.id,
    name: b.name,
    slug: b.slug,
    address: b.address,
    phones: b.phones,
    email: b.email,
    mapUrl: b.map_url,
    openingHours: b.opening_hours as Branch["openingHours"],
    photoUrls: b.photo_urls,
    isPublished: b.is_published,
    sortOrder: b.sort_order,
    isPlaceholder: b.is_placeholder,
  };
}

export function toService(s: Row<"services">): Service {
  return {
    id: s.id,
    title: s.title,
    slug: s.slug,
    shortDescription: s.short_description,
    imageUrl: s.image_url,
    isPublished: s.is_published,
    sortOrder: s.sort_order,
    isPlaceholder: s.is_placeholder,
  };
}

export function toDoctor(
  d: Row<"doctors">,
  branchIds: string[],
): DoctorWithBranches {
  return {
    id: d.id,
    name: d.name,
    qualifications: d.qualifications,
    specialization: d.specialization,
    photoUrl: d.photo_url,
    type: d.type === "staff" ? "staff" : "doctor",
    isPublished: d.is_published,
    sortOrder: d.sort_order,
    isPlaceholder: d.is_placeholder,
    branchIds,
  };
}

export function toMedia(m: Row<"website_media">): MediaItem {
  return {
    id: m.id,
    type: m.type === "video" ? "video" : "image",
    url: m.url,
    category: m.category,
    branchId: m.branch_id,
    caption: m.caption,
    isPublished: m.is_published,
    sortOrder: m.sort_order,
    isPlaceholder: m.is_placeholder,
  };
}

export function toTestimonial(t: Row<"testimonials">): Testimonial {
  return {
    id: t.id,
    patientName: t.patient_name,
    text: t.text,
    rating: t.rating,
    source: t.source,
    isApproved: t.is_approved,
    sortOrder: t.sort_order,
  };
}
