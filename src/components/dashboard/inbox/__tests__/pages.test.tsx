import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  createClient: vi.fn(),
}));
vi.mock("@/lib/auth/admin", () => ({ requireAdmin: mocks.requireAdmin }));
vi.mock("@/lib/supabase/server", () => ({ createClient: mocks.createClient }));

import AppointmentsPage from "@/app/dashboard/(shell)/appointments/page";
import EnquiriesPage from "@/app/dashboard/(shell)/enquiries/page";

const records = Array.from({ length: 105 }, (_, i) => ({
  id: String(i + 1),
  name: `Test request ${i + 1}`,
  phone: "0000000000",
  message: "Synthetic message",
  status: "new",
  created_at: "2026-11-02T12:00:00Z",
  preferred_date: "2026-11-05",
  preferred_time: "morning",
  branches: { name: "Test branch" },
  services: { title: "Test service" },
}));

function mockInbox(stale = false) {
  const query = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    gte: vi.fn().mockReturnThis(),
    lte: vi.fn().mockReturnThis(),
    lt: vi.fn().mockReturnThis(),
    or: vi.fn().mockReturnThis(),
    range: vi.fn(async (start: number, end: number) =>
      stale
        ? { data: null, count: null, error: { code: "PGRST103" } }
        : {
            data: records.slice(start, end + 1),
            count: records.length,
            error: null,
          },
    ),
  };
  mocks.createClient.mockResolvedValue({
    from: (table: string) =>
      table === "branches"
        ? { select: () => ({ order: async () => ({ data: [] }) }) }
        : query,
  });
  return query;
}

const props = (searchParams: Record<string, string>) => ({
  params: Promise.resolve({}),
  searchParams: Promise.resolve(searchParams),
});

beforeEach(() => vi.clearAllMocks());

describe("dashboard inbox pages", () => {
  it.each([
    [AppointmentsPage, "/dashboard/appointments"],
    [EnquiriesPage, "/dashboard/enquiries"],
  ] as const)(
    "loads records beyond the old 100-record cap",
    async (Page, path) => {
      const query = mockInbox();
      render(await Page(props({ page: "5", status: "new", q: "Test" })));
      expect(mocks.requireAdmin).toHaveBeenCalled();
      expect(query.select).toHaveBeenCalledWith(expect.any(String), {
        count: "exact",
      });
      expect(query.eq).toHaveBeenCalledWith("status", "new");
      expect(query.order.mock.calls).toEqual([
        ["created_at", { ascending: false }],
        ["id", { ascending: false }],
      ]);
      expect(query.range).toHaveBeenCalledWith(100, 124);
      expect(
        screen.getByRole("link", { name: "Test request 105" }),
      ).toBeVisible();
      expect(screen.getByText(/Showing 101–105 of 105/)).toBeVisible();
      expect(
        screen.queryByRole("link", { name: "Next" }),
      ).not.toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Previous" })).toHaveAttribute(
        "href",
        `${path}?q=Test&status=new&page=4`,
      );
    },
  );

  it("uses preferred-date agenda ordering and keeps filters in the next link", async () => {
    const query = mockInbox();
    render(
      await AppointmentsPage(
        props({ dateField: "preferred", from: "2026-11-01", to: "2026-11-05" }),
      ),
    );
    expect(query.order).toHaveBeenNthCalledWith(1, "preferred_date", {
      ascending: true,
      nullsFirst: false,
    });
    expect(query.gte).toHaveBeenCalledWith("preferred_date", "2026-11-01");
    expect(query.lte).toHaveBeenCalledWith("preferred_date", "2026-11-05");
    expect(screen.getByText(/not confirmed calendar slots/)).toBeVisible();
    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute(
      "href",
      "/dashboard/appointments?from=2026-11-01&to=2026-11-05&dateField=preferred&page=2",
    );
  });

  it("uses exact request reference and IST date boundaries", async () => {
    const query = mockInbox();
    const ref = "11111111-1111-4111-8111-111111111111";
    render(
      await EnquiriesPage(
        props({ q: ref, from: "2026-11-01", to: "2026-11-01" }),
      ),
    );
    expect(query.eq).toHaveBeenCalledWith("id", ref);
    expect(query.or).not.toHaveBeenCalled();
    expect(query.gte).toHaveBeenCalledWith(
      "created_at",
      "2026-10-31T18:30:00.000Z",
    );
    expect(query.lt).toHaveBeenCalledWith(
      "created_at",
      "2026-11-01T18:30:00.000Z",
    );
  });

  it("recovers from a stale, out-of-range page without losing filters", async () => {
    mockInbox(true);
    render(await EnquiriesPage(props({ page: "9", status: "new" })));
    expect(screen.getByText("This page is no longer available")).toBeVisible();
    expect(screen.getByRole("link", { name: "First page" })).toHaveAttribute(
      "href",
      "/dashboard/enquiries?status=new",
    );
  });
});
