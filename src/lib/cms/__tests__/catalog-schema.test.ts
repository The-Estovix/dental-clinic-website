// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  branchSchema,
  formatPairs,
  parseHours,
  parseSubTreatments,
  resolveSlug,
  serviceSchema,
} from "../catalog-schema";

const branch = {
  name: "Kottayam",
  slug: "",
  address: "Main Road",
  phones: ["+91 98765 43210"],
  email: "",
  mapUrl: "https://maps.google.com/?q=x",
  isPublished: true,
  serviceIds: [],
};

describe("branchSchema", () => {
  it("accepts a valid branch", () => {
    expect(branchSchema.safeParse(branch).success).toBe(true);
  });

  it.each([
    ["short phone", { phones: ["12345"] }],
    ["letters in phone", { phones: ["call me maybe"] }],
    ["http map link", { mapUrl: "http://maps.example.com" }],
    ["bad email", { email: "nope" }],
    ["bad slug", { slug: "Not A Slug" }],
    ["no name", { name: "" }],
    ["too many phones", { phones: Array(6).fill("+91 98765 43210") }],
    ["bad service id", { serviceIds: ["abc"] }],
  ])("rejects %s", (_n, patch) => {
    expect(branchSchema.safeParse({ ...branch, ...patch }).success).toBe(false);
  });
});

describe("serviceSchema", () => {
  it("accepts a valid treatment and rejects a missing title", () => {
    const ok = {
      title: "Root canal",
      slug: "root-canal",
      shortDescription: "",
      longDescription: "",
      isPublished: false,
      branchIds: [],
    };
    expect(serviceSchema.safeParse(ok).success).toBe(true);
    expect(serviceSchema.safeParse({ ...ok, title: "" }).success).toBe(false);
  });
});

describe("resolveSlug", () => {
  it("prefers the typed slug and falls back to the name", () => {
    expect(resolveSlug("kochi", "Anything")).toBe("kochi");
    expect(resolveSlug("", "Kochi Branch")).toBe("kochi-branch");
    expect(resolveSlug("", "!!!")).toBe("");
  });
});

describe("pairs", () => {
  it("parses opening hours and round-trips", () => {
    const r = parseHours(["Mon - Sat | 9 AM - 6 PM", "Sun | Closed"]);
    expect(r).toEqual({
      ok: true,
      data: [
        { days: "Mon - Sat", hours: "9 AM - 6 PM" },
        { days: "Sun", hours: "Closed" },
      ],
    });
    expect(
      r.ok &&
        formatPairs(r.data.map((h) => ({ first: h.days, second: h.hours }))),
    ).toBe("Mon - Sat | 9 AM - 6 PM\nSun | Closed");
  });

  it("requires hours for each day line", () => {
    expect(parseHours(["Mon - Sat"]).ok).toBe(false);
  });

  it("allows sub-treatments without a description", () => {
    expect(
      parseSubTreatments(["Whitening", "Braces | Metal and clear"]),
    ).toEqual({
      ok: true,
      data: [
        { title: "Whitening", description: "" },
        { title: "Braces", description: "Metal and clear" },
      ],
    });
    expect(parseSubTreatments(Array(21).fill("x")).ok).toBe(false);
  });
});
