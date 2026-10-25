import { branches } from "./placeholder/branches";
import { media } from "./placeholder/media";
import { settings } from "./placeholder/settings";
import { testimonials } from "./placeholder/testimonials";

// Single read point for site data. Phase 5 changes these to database reads.
export function getSettings() {
  return settings;
}

export function getBranches() {
  return branches
    .filter((branch) => branch.isPublished)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getMedia() {
  return media
    .filter((item) => item.isPublished)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getTestimonials() {
  return testimonials
    .filter((item) => item.isApproved)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function telHref(phone: string) {
  return `tel:+${phone.replace(/\D/g, "")}`;
}

export function whatsappHref(number: string) {
  return `https://wa.me/${number.replace(/\D/g, "")}`;
}
