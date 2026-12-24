// @vitest-environment node
import { describe, expect, it } from "vitest";
import type {
  Branch,
  DoctorWithBranches,
  MediaItem,
  Service,
  Testimonial,
} from "@/data/types";
import { buildPreview, countDrafts, type PreviewInput } from "../preview";

const branch = (id: string, isPublished: boolean, sortOrder = 0): Branch => ({
  id,
  name: id,
  slug: id,
  address: "",
  phones: [],
  email: "",
  mapUrl: "",
  openingHours: [],
  photoUrls: [],
  isPublished,
  sortOrder,
  isPlaceholder: false,
});
const service = (id: string, isPublished: boolean, sortOrder = 0): Service => ({
  id,
  title: id,
  slug: id,
  shortDescription: "",
  imageUrl: null,
  isPublished,
  sortOrder,
  isPlaceholder: false,
});
const doctor = (
  id: string,
  isPublished: boolean,
  type: "doctor" | "staff",
  branchIds: string[],
): DoctorWithBranches => ({
  id,
  name: id,
  qualifications: "",
  specialization: "",
  photoUrl: null,
  type,
  isPublished,
  sortOrder: 0,
  isPlaceholder: false,
  branchIds,
});
const media = (id: string, isPublished: boolean): MediaItem => ({
  id,
  type: "image",
  url: null,
  category: "c",
  branchId: null,
  caption: "",
  isPublished,
  sortOrder: 0,
  isPlaceholder: false,
});
const testimonial = (id: string, isApproved: boolean): Testimonial => ({
  id,
  patientName: id,
  text: "text",
  rating: 5,
  source: "",
  isApproved,
  sortOrder: 0,
});

const input: PreviewInput = {
  branches: [branch("b-draft", false, 2), branch("b-live", true, 1)],
  services: [service("s-draft", false), service("s-live", true)],
  doctors: [
    doctor("d-live", true, "doctor", ["b-live", "b-draft"]),
    doctor("d-draft", false, "doctor", []),
    doctor("staff", true, "staff", []),
  ],
  media: [media("m-draft", false), media("m-live", true)],
  testimonials: [testimonial("t-hidden", false), testimonial("t-ok", true)],
  branchServices: [
    { branchId: "b-live", serviceId: "s-live" },
    { branchId: "b-live", serviceId: "s-draft" },
  ],
};

describe("buildPreview", () => {
  it("live view shows only what visitors would see", () => {
    const p = buildPreview(input, "live");
    expect(p.branches.map((b) => b.id)).toEqual(["b-live"]);
    expect(p.services.map((s) => s.id)).toEqual(["s-live"]);
    expect(p.servicesByBranch["b-live"].map((s) => s.id)).toEqual(["s-live"]);
    expect(p.doctors.map((d) => d.id)).toEqual(["d-live"]);
    expect(p.doctors[0].branchIds).toEqual(["b-live"]);
    expect(p.media.map((m) => m.id)).toEqual(["m-live"]);
    expect(p.testimonials.map((t) => t.id)).toEqual(["t-ok"]);
  });

  it("orders equal sort positions deterministically even if database rows arrive reversed", () => {
    const data = { ...input, branches: [branch("z", true), branch("a", true)] };
    expect(buildPreview(data, "live").branches.map((b) => b.id)).toEqual([
      "a",
      "z",
    ]);
  });

  it("all view includes drafts and hidden items, in order, but never staff as doctors", () => {
    const p = buildPreview(input, "all");
    expect(p.branches.map((b) => b.id)).toEqual(["b-live", "b-draft"]);
    expect(p.services).toHaveLength(2);
    expect(p.doctors.map((d) => d.id).sort()).toEqual(["d-draft", "d-live"]);
    expect(p.testimonials).toHaveLength(2);
    expect(p.servicesByBranch["b-live"]).toHaveLength(2);
  });
});

describe("countDrafts", () => {
  it("counts what is not yet visible", () => {
    expect(countDrafts(input)).toEqual({
      branches: 1,
      treatments: 1,
      doctors: 1,
      gallery: 1,
      testimonials: 1,
    });
  });
});
