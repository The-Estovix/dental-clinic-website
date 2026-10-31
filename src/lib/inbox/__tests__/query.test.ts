import { describe, expect, it } from "vitest";
import { formatDay, formatReceived } from "../format";
import {
  APPOINTMENT_STATUSES,
  ENQUIRY_STATUSES,
  parseInboxFilters,
  searchFilter,
  statusLabel,
} from "../query";
import { appointmentUpdateSchema, enquiryUpdateSchema } from "../schema";

const BRANCH = "11111111-1111-4111-8111-111111111111";

describe("parseInboxFilters", () => {
  it("keeps a known status, a branch id and a trimmed search", () => {
    expect(
      parseInboxFilters(
        { q: "  asha ", status: "confirmed", branch: BRANCH },
        APPOINTMENT_STATUSES,
      ),
    ).toEqual({ q: "asha", status: "confirmed", branch: BRANCH });
  });

  it("drops unknown statuses and malformed branch ids", () => {
    expect(
      parseInboxFilters(
        { status: "replied", branch: "x' or 1=1" },
        APPOINTMENT_STATUSES,
      ),
    ).toEqual({ q: "", status: "", branch: "" });
  });

  it("uses the status list it is given", () => {
    expect(
      parseInboxFilters({ status: "replied" }, ENQUIRY_STATUSES).status,
    ).toBe("replied");
  });

  it("takes the first value of a repeated parameter and caps the search length", () => {
    const result = parseInboxFilters(
      { q: ["a".repeat(200), "b"] },
      APPOINTMENT_STATUSES,
    );
    expect(result.q).toHaveLength(80);
  });
});

describe("searchFilter", () => {
  it("searches every column with ilike", () => {
    expect(searchFilter("asha", ["name", "phone"])).toBe(
      "name.ilike.%asha%,phone.ilike.%asha%",
    );
  });

  it("removes characters that could change the filter", () => {
    const filter = searchFilter('a,b)(or=*%_"\\', ["name"]);
    expect(filter).toBe("name.ilike.%a b or=%");
    expect(filter).not.toMatch(/[()*"\\_]/);
  });

  it("returns null when nothing searchable is left", () => {
    expect(searchFilter("  ,%  ", ["name"])).toBeNull();
    expect(searchFilter("", ["name"])).toBeNull();
  });
});

describe("statusLabel", () => {
  it("labels known statuses and passes unknown ones through", () => {
    expect(statusLabel(APPOINTMENT_STATUSES, "cancelled")).toBe("Cancelled");
    expect(statusLabel(APPOINTMENT_STATUSES, "odd")).toBe("odd");
  });
});

describe("update schemas", () => {
  it("accepts a known appointment status with notes", () => {
    expect(
      appointmentUpdateSchema.safeParse({
        status: "confirmed",
        internalNotes: "Called, booked 4pm",
      }).success,
    ).toBe(true);
  });

  it("rejects an unknown status and over-long notes", () => {
    expect(
      appointmentUpdateSchema.safeParse({
        status: "replied",
        internalNotes: "",
      }).success,
    ).toBe(false);
    expect(
      appointmentUpdateSchema.safeParse({
        status: "new",
        internalNotes: "x".repeat(2001),
      }).success,
    ).toBe(false);
  });

  it("limits enquiry statuses to new, replied and closed", () => {
    expect(enquiryUpdateSchema.safeParse({ status: "closed" }).success).toBe(
      true,
    );
    expect(enquiryUpdateSchema.safeParse({ status: "confirmed" }).success).toBe(
      false,
    );
  });
});

describe("formatting", () => {
  it("shows arrival time in India time", () => {
    expect(formatReceived("2026-11-01T10:00:00Z")).toMatch(/1 Nov 2026/);
    expect(formatReceived("2026-11-01T10:00:00Z")).toMatch(/3:30/);
  });

  it("formats a plain date without shifting the day", () => {
    expect(formatDay("2026-11-05")).toMatch(/5 Nov,? 2026/);
  });
});
