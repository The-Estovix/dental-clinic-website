import { branches } from "./placeholder/branches";
import { settings } from "./placeholder/settings";

// Single read point for site data. Phase 5 changes these to database reads.
export function getSettings() {
  return settings;
}

export function getBranches() {
  return branches
    .filter((branch) => branch.isPublished)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function telHref(phone: string) {
  return `tel:+${phone.replace(/\D/g, "")}`;
}

export function whatsappHref(number: string) {
  return `https://wa.me/${number.replace(/\D/g, "")}`;
}
