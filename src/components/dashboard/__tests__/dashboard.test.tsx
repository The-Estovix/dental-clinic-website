import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

let pathname = "/dashboard";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => {
    const channel = {
      on: () => channel,
      subscribe: () => channel,
    };
    return {
      auth: { getSession: async () => ({ data: { session: null } }) },
      realtime: { setAuth: async () => {} },
      channel: () => channel,
      removeChannel: async () => "ok",
      from: () => ({}),
    };
  },
}));

import { EmptyState } from "../empty-state";
import { Sidebar } from "../sidebar";
import { SummaryCard } from "../summary-card";

describe("Sidebar", () => {
  it("lists every dashboard section and marks only the current one", () => {
    pathname = "/dashboard/doctors";
    render(<Sidebar />);
    const links = screen.getAllByRole("link");
    expect(links.map((l) => l.textContent)).toEqual([
      "Overview",
      "Appointments",
      "Enquiries",
      "Website content",
      "Branches",
      "Treatments",
      "Doctors",
      "Staff",
      "Gallery",
      "Testimonials",
      "Preview",
      "Settings",
    ]);
    expect(screen.getByRole("link", { name: "Doctors" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Overview" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("marks Overview only on the dashboard root", () => {
    pathname = "/dashboard";
    render(<Sidebar />);
    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});

describe("SummaryCard", () => {
  it("shows the count, or a dash when the count is unavailable", () => {
    const { rerender } = render(
      <SummaryCard label="Doctors" value={4} href="/dashboard/doctors" />,
    );
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/dashboard/doctors",
    );
    expect(screen.getByText("4")).toBeInTheDocument();
    rerender(
      <SummaryCard label="Doctors" value={null} href="/dashboard/doctors" />,
    );
    expect(screen.getByText("–")).toBeInTheDocument();
  });
});

describe("empty states", () => {
  it("renders an empty state", () => {
    render(<EmptyState title="Nothing here" description="Add something." />);
    expect(
      screen.getByRole("heading", { name: "Nothing here" }),
    ).toBeInTheDocument();
  });
});

describe("ShellFrame", () => {
  it("toggles the mobile menu and collapses the sidebar", async () => {
    const { ShellFrame } = await import("../shell-frame");
    const { default: userEvent } = await import("@testing-library/user-event");
    render(
      <ShellFrame
        email="owner@example.com"
        signOut={<button>Sign out</button>}
        unread={{ appointments: 0, enquiries: 0 }}
      >
        <p>Body</p>
      </ShellFrame>,
    );
    const user = userEvent.setup();
    const menu = screen.getByRole("button", { name: "Open menu" });
    expect(menu).toHaveAttribute("aria-expanded", "false");
    await user.click(menu);
    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    const collapse = screen.getByRole("button", { name: "Collapse sidebar" });
    await user.click(collapse);
    expect(collapse).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Body")).toBeInTheDocument();
  });
});

describe("Dashboard error recovery", () => {
  it("offers retry and overview without exposing sensitive errors", async () => {
    const { default: ErrorPage } =
      await import("@/app/dashboard/(shell)/error");
    const { default: userEvent } = await import("@testing-library/user-event");
    const retry = vi.fn();
    render(
      <ErrorPage error={new Error("private patient details")} retry={retry} />,
    );
    expect(
      screen.queryByText("private patient details"),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Dashboard overview" }),
    ).toHaveAttribute("href", "/dashboard");
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledOnce();
  });
});
