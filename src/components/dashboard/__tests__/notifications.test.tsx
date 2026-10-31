import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const pathname = "/dashboard";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));

type Handler = (payload: { new: Record<string, unknown> }) => void;
const handlers: Record<string, Handler> = {};
let onSubscribe: ((status: string) => void) | undefined;
const removeChannel = vi.fn(async () => "ok");

// What the database says is new; the fake count queries read it.
let counts = { appointments: 0, enquiries: 0 };
let failCounts = false;

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => {
    const channel = {
      on: (
        _type: string,
        filter: { event: string; table: string },
        cb: Handler,
      ) => {
        handlers[`${filter.event}:${filter.table}`] = cb;
        return channel;
      },
      subscribe: (cb: (status: string) => void) => {
        onSubscribe = cb;
        return channel;
      },
    };
    return {
      channel: () => channel,
      removeChannel,
      from: (table: "appointments" | "enquiries") => ({
        select: () => ({
          eq: async () =>
            failCounts
              ? { count: null, error: { message: "down" } }
              : { count: counts[table], error: null },
        }),
      }),
    };
  },
}));

import { NotificationsProvider } from "../notifications";
import { Sidebar } from "../sidebar";

const renderSidebar = (initial = { appointments: 2, enquiries: 0 }) =>
  render(
    <NotificationsProvider initial={initial}>
      <Sidebar />
    </NotificationsProvider>,
  );

beforeEach(() => {
  vi.clearAllMocks();
  for (const key of Object.keys(handlers)) delete handlers[key];
  counts = { appointments: 2, enquiries: 0 };
  failCounts = false;
});

describe("NotificationsProvider", () => {
  it("shows the unread count the server gave, only where there is one", () => {
    renderSidebar();
    expect(
      screen.getByRole("link", { name: /Appointments/ }),
    ).toHaveTextContent("2 new");
    expect(
      screen.getByRole("link", { name: /Enquiries/ }),
    ).not.toHaveTextContent("new");
  });

  it("announces a new appointment and updates the badge", async () => {
    renderSidebar();
    counts = { appointments: 3, enquiries: 0 };
    await act(async () => {
      handlers["INSERT:appointments"]({ new: { name: "Asha Nair" } });
    });
    expect(await screen.findByRole("status")).toHaveTextContent(
      "New appointment from Asha Nair",
    );
    expect(screen.getByRole("link", { name: "View" })).toHaveAttribute(
      "href",
      "/dashboard/appointments",
    );
    expect(
      screen.getByRole("link", { name: /Appointments/ }),
    ).toHaveTextContent("3 new");
  });

  it("announces a new enquiry", async () => {
    renderSidebar();
    counts = { appointments: 2, enquiries: 1 };
    await act(async () => {
      handlers["INSERT:enquiries"]({ new: { name: "Ravi" } });
    });
    expect(await screen.findByRole("status")).toHaveTextContent(
      "New enquiry from Ravi",
    );
    expect(screen.getByRole("link", { name: /Enquiries/ })).toHaveTextContent(
      "1 new",
    );
  });

  it("re-reads the counts when a status changes, without a toast", async () => {
    renderSidebar();
    counts = { appointments: 0, enquiries: 0 };
    await act(async () => {
      handlers["UPDATE:appointments"]({ new: {} });
    });
    expect(screen.queryByRole("status")).toBeNull();
    expect(
      screen.getByRole("link", { name: /Appointments/ }),
    ).not.toHaveTextContent("new");
  });

  it("catches up on requests that arrived while it was offline", async () => {
    renderSidebar({ appointments: 0, enquiries: 0 });
    counts = { appointments: 4, enquiries: 1 };
    await act(async () => {
      onSubscribe?.("SUBSCRIBED");
    });
    expect(
      screen.getByRole("link", { name: /Appointments/ }),
    ).toHaveTextContent("4 new");
    expect(screen.getByRole("link", { name: /Enquiries/ })).toHaveTextContent(
      "1 new",
    );
  });

  it("keeps the last known count when a refresh fails", async () => {
    renderSidebar();
    failCounts = true;
    await act(async () => {
      handlers["UPDATE:appointments"]({ new: {} });
    });
    expect(
      screen.getByRole("link", { name: /Appointments/ }),
    ).toHaveTextContent("2 new");
  });

  it("stops listening when it is removed", () => {
    const { unmount } = renderSidebar();
    unmount();
    expect(removeChannel).toHaveBeenCalledTimes(1);
  });
});
