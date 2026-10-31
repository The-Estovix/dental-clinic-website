// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  aboutSchema,
  formatHighlights,
  heroSchema,
  parseHighlights,
  settingsSchema,
  splitParagraphs,
  whatsappSchema,
} from "../settings-schema";

const hero = {
  heroHeading: "Gentle care",
  heroDescription: "",
  primaryLabel: "Book",
  primaryHref: "/#appointment",
  secondaryLabel: "",
  secondaryHref: "",
  posterAlt: "",
};

describe("heroSchema", () => {
  it("accepts a valid hero", () => {
    expect(heroSchema.safeParse(hero).success).toBe(true);
  });

  it("needs a heading", () => {
    expect(heroSchema.safeParse({ ...hero, heroHeading: " " }).success).toBe(
      false,
    );
  });

  it("needs a target for a button that has a label", () => {
    const r = heroSchema.safeParse({ ...hero, primaryHref: "" });
    expect(r.success).toBe(false);
    expect(!r.success && r.error.issues[0].path).toEqual(["primaryHref"]);
  });

  it("rejects script links", () => {
    expect(
      heroSchema.safeParse({ ...hero, primaryHref: "javascript:alert(1)" })
        .success,
    ).toBe(false);
  });
});

describe("highlights", () => {
  it("parses Value | Label lines and round-trips", () => {
    const r = parseHighlights(["15+ | Years of care", "4 | Branches"]);
    expect(r).toEqual({
      ok: true,
      data: [
        { value: "15+", label: "Years of care" },
        { value: "4", label: "Branches" },
      ],
    });
    expect(r.ok && formatHighlights(r.data)).toBe(
      "15+ | Years of care\n4 | Branches",
    );
  });

  it("accepts none, which hides the strip", () => {
    expect(parseHighlights([])).toEqual({ ok: true, data: [] });
  });

  it("rejects a missing label, too many rows and long values", () => {
    expect(parseHighlights(["15+"]).ok).toBe(false);
    expect(parseHighlights(["| Years"]).ok).toBe(false);
    expect(parseHighlights(Array(7).fill("1 | a")).ok).toBe(false);
    expect(parseHighlights(["x".repeat(21) + " | a"]).ok).toBe(false);
  });
});

describe("about", () => {
  it("splits paragraphs on blank lines", () => {
    expect(splitParagraphs("One\n\n\nTwo\nstill two\n\n")).toEqual([
      "One",
      "Two\nstill two",
    ]);
  });

  it("limits the number of paragraphs", () => {
    const seven = Array(7).fill("p").join("\n\n");
    expect(
      aboutSchema.safeParse({ aboutHeading: "", aboutText: seven }).success,
    ).toBe(false);
  });
});

describe("settingsSchema", () => {
  const ok = {
    clinicName: "Diligent Dental Studio",
    tagline: "",
    email: "",
    whatsappNumber: "+91 98765-43210",
    instagramUrl: "https://instagram.com/x",
    facebookUrl: "",
    seoTitle: "",
    seoDescription: "",
  };

  it("accepts valid settings and stores WhatsApp as digits", () => {
    const r = settingsSchema.safeParse(ok);
    expect(r.success && r.data.whatsappNumber).toBe("919876543210");
  });

  it("rejects bad email, non-https social links and a missing name", () => {
    expect(settingsSchema.safeParse({ ...ok, email: "nope" }).success).toBe(
      false,
    );
    expect(
      settingsSchema.safeParse({ ...ok, facebookUrl: "http://fb.com/x" })
        .success,
    ).toBe(false);
    expect(settingsSchema.safeParse({ ...ok, clinicName: "" }).success).toBe(
      false,
    );
  });

  it("validates the WhatsApp number", () => {
    expect(whatsappSchema.safeParse("12345").success).toBe(false);
    expect(whatsappSchema.safeParse("").success).toBe(true);
  });
});
