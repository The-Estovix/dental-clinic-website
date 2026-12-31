import { describe, expect, it } from "vitest";
import { formatDay, formatReceived } from "../format";
import {
  APPOINTMENT_STATUSES,
  ENQUIRY_STATUSES,
  inboxHref,
  inboxRange,
  isRequestReference,
  parseInboxFilters,
  receivedDateRange,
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
    ).toEqual({
      q: "asha",
      status: "confirmed",
      branch: BRANCH,
      from: "",
      to: "",
      dateField: "received",
      page: 1,
    });
  });

  it("drops unknown statuses and malformed branch ids", () => {
    expect(
      parseInboxFilters(
        { status: "replied", branch: "x' or 1=1" },
        APPOINTMENT_STATUSES,
      ),
    ).toEqual({
      q: "",
      status: "",
      branch: "",
      from: "",
      to: "",
      dateField: "received",
      page: 1,
    });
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

describe("pagination and dates", () => {
  it("preserves filters across page links, resetting page 1 to the canonical URL", () => {
    const filters = parseInboxFilters(
      {
        q: "A & B",
        branch: BRANCH,
        status: "new",
        from: "2026-11-02",
        to: "2026-11-05",
        dateField: "preferred",
        page: "5",
      },
      APPOINTMENT_STATUSES,
      true,
    );
    const path = "/dashboard/appointments";
    expect(inboxRange(filters.page)).toEqual({ start: 100, end: 124 });
    const url = new URL(inboxHref(path, filters, 6), "https://example.test");
    expect(
      parseInboxFilters(
        Object.fromEntries(url.searchParams),
        APPOINTMENT_STATUSES,
        true,
      ),
    ).toEqual({ ...filters, page: 6 });
    expect(
      new URL(
        inboxHref(path, filters, 1),
        "https://example.test",
      ).searchParams.has("page"),
    ).toBe(false);
  });

  it.each(["0", "-1", "2.5", "NaN", "1e4", "1000001", "99999999999999999"])(
    "rejects invalid page %s",
    (page) => {
      expect(parseInboxFilters({ page }, ENQUIRY_STATUSES).page).toBe(1);
    },
  );

  it("uses inclusive dates in clinic time and handles date-only preferred filters", () => {
    const filters = parseInboxFilters(
      { from: "2026-11-30", to: "2026-11-01", dateField: "preferred" },
      ENQUIRY_STATUSES,
    );
    expect(filters).toMatchObject({
      from: "2026-11-01",
      to: "2026-11-30",
      dateField: "received",
    });
    expect(receivedDateRange(filters)).toEqual({
      start: "2026-10-31T18:30:00.000Z",
      end: "2026-11-30T18:30:00.000Z",
    });
    expect(receivedDateRange({ from: "", to: "2028-02-29" })).toEqual({
      start: null,
      end: "2028-02-29T18:30:00.000Z",
    });
  });

  it("rejects invalid dates and non-UUID references", () => {
    expect(
      parseInboxFilters(
        { from: "2026-02-30", to: "2026-11-01Z" },
        APPOINTMENT_STATUSES,
      ),
    ).toMatchObject({ from: "", to: "" });
    expect(isRequestReference(BRANCH)).toBe(true);
    expect(isRequestReference(BRANCH.slice(0, 8))).toBe(false);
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
