import { branches } from "./placeholder/branches";
import { doctorBranches, doctors } from "./placeholder/doctors";
import { media } from "./placeholder/media";
import { branchServices, services } from "./placeholder/services";
import { settings } from "./placeholder/settings";
import { testimonials } from "./placeholder/testimonials";
import type { DoctorWithBranches } from "./types";

// Single read point for site data. Phase 5 changes these to database reads.
export function getSettings() {
  return settings;
}

export function getBranches() {
  return branches
    .filter((branch) => branch.isPublished)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getServices() {
  return services
    .filter((service) => service.isPublished)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getServicesForBranch(branchId: string) {
  const offered = new Set(
    branchServices
      .filter((row) => row.branchId === branchId)
      .map((row) => row.serviceId),
  );
  return getServices().filter((service) => offered.has(service.id));
}

export function getDoctors(): DoctorWithBranches[] {
  return doctors
    .filter((doctor) => doctor.isPublished && doctor.type === "doctor")
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((doctor) => ({
      ...doctor,
      branchIds: doctorBranches
        .filter((row) => row.doctorId === doctor.id)
        .map((row) => row.branchId),
    }));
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
