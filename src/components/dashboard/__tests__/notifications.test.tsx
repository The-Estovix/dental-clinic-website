import { act, fireEvent, render, screen, within } from "@testing-library/react";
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
let readCounts:
  (() => Promise<{ appointments: number; enquiries: number }>) | undefined;

// The signed-in session the fake client holds, and the order Realtime was set up in.
let session: string | null = "admin-token";
let calls: string[] = [];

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
      auth: {
        getSession: async () => ({
          data: { session: session && { access_token: session } },
        }),
      },
      realtime: {
        setAuth: async (token: string) => {
          calls.push(`setAuth:${token}`);
        },
      },
      channel: () => {
        calls.push("channel");
        return channel;
      },
      removeChannel,
      from: (table: "appointments" | "enquiries") => ({
        select: () => ({
          eq: async () =>
            failCounts
              ? { count: null, error: { message: "down" } }
              : {
                  count: (readCounts ? await readCounts() : counts)[table],
                  error: null,
                },
        }),
      }),
    };
  },
}));

import { InboxConnection, NotificationsProvider } from "../notifications";
import { Sidebar } from "../sidebar";
import { FormMessages } from "../cms/form-messages";

// Realtime starts after the session is read, so let that settle before the test acts.
const renderSidebar = async (initial = { appointments: 2, enquiries: 0 }) => {
  const view = render(
    <NotificationsProvider initial={initial}>
      <Sidebar />
      <InboxConnection />
    </NotificationsProvider>,
  );
  await act(async () => {});
  return view;
};

beforeEach(() => {
  vi.clearAllMocks();
  session = "admin-token";
  calls = [];
  onSubscribe = undefined;
  for (const key of Object.keys(handlers)) delete handlers[key];
  counts = { appointments: 2, enquiries: 0 };
  failCounts = false;
  readCounts = undefined;
});

describe("NotificationsProvider", () => {
  it("shows the unread count the server gave, only where there is one", async () => {
    await renderSidebar();
    expect(
      screen.getByRole("link", { name: /Appointments/ }),
    ).toHaveTextContent("2 new");
    expect(
      screen.getByRole("link", { name: /Enquiries/ }),
    ).not.toHaveTextContent("new");
  });

  // The admin signs in through a server action, so the browser client never sees SIGNED_IN. Without
  // handing Realtime the session token before joining, the channel runs as anon and row level
  // security hides every new request from the dashboard.
  it("gives Realtime the session token before it joins the channel", async () => {
    await renderSidebar();
    expect(calls).toEqual(["setAuth:admin-token", "channel"]);
  });

  it("does not join realtime without an authenticated session", async () => {
    session = null;
    await renderSidebar();
    expect(calls).toEqual([]);
    expect(screen.getByText("Live updates delayed")).toBeInTheDocument();
  });

  it("reports connection state and refreshes visible counts while disconnected", async () => {
    vi.useFakeTimers();
    try {
      const view = await renderSidebar();
      expect(screen.getByText("Connecting live updates")).toBeInTheDocument();
      await act(async () => onSubscribe?.("SUBSCRIBED"));
      expect(screen.getByText("Live updates connected")).toBeInTheDocument();
      await act(async () => onSubscribe?.("CHANNEL_ERROR"));
      expect(screen.getByText("Live updates delayed")).toBeInTheDocument();
      counts = { appointments: 4, enquiries: 2 };
      await act(async () => vi.advanceTimersByTimeAsync(30_000));
      expect(
        screen.getByRole("link", { name: /Appointments/ }),
      ).toHaveTextContent("4 new");
      await act(async () => onSubscribe?.("SUBSCRIBED"));
      expect(screen.getByText("Live updates connected")).toBeInTheDocument();
      counts = { appointments: 5, enquiries: 2 };
      await act(async () => vi.advanceTimersByTimeAsync(30_000));
      expect(
        screen.getByRole("link", { name: /Appointments/ }),
      ).toHaveTextContent("4 new");
      view.unmount();
    } finally {
      vi.useRealTimers();
    }
  });

  it("announces a new appointment and updates the badge", async () => {
    await renderSidebar();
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
    await renderSidebar();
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

  it("keeps simultaneous booking and enquiry alerts visible independently", async () => {
    await renderSidebar();
    counts = { appointments: 3, enquiries: 1 };
    await act(async () => {
      handlers["INSERT:appointments"]({ new: { name: "Patient One" } });
      handlers["INSERT:enquiries"]({ new: { name: "Patient Two" } });
    });
    // Select each individual alert by its content; unrelated arrivals must not replace it.
    const alerts = screen.getAllByRole("status");
    expect(alerts).toHaveLength(2);
    expect(alerts[0]).toHaveTextContent("New appointment from Patient One");
    expect(alerts[1]).toHaveTextContent("New enquiry from Patient Two");
    fireEvent.click(
      within(alerts[0]).getByRole("button", { name: "Dismiss notification" }),
    );
    expect(alerts[1]).toHaveTextContent("New enquiry from Patient Two");
    expect(
      screen.getByRole("link", { name: /Appointments/ }),
    ).toHaveTextContent("3 new");
  });

  it("keeps the saved confirmation independently identifiable with incoming alerts", async () => {
    const { container } = render(
      <NotificationsProvider initial={{ appointments: 0, enquiries: 0 }}>
        <FormMessages state={{ ok: true, message: "Saved." }} />
      </NotificationsProvider>,
    );
    await act(async () => {});
    await act(async () => {
      handlers["INSERT:appointments"]({ new: { name: "Another Patient" } });
    });
    const saved = screen.getByRole("status", { name: "Save confirmation" });
    expect(saved).toHaveTextContent("Saved.");
    const inbox = container.querySelector("[data-inbox-notifications]")!;
    expect(within(inbox as HTMLElement).getByRole("status")).toHaveTextContent(
      "New appointment from Another Patient",
    );
    expect(inbox).not.toContainElement(saved);
    expect(inbox).toHaveClass("top-4");
    expect(saved).toHaveClass("bottom-20");
  });

  it("re-reads the counts when a status changes, without a toast", async () => {
    await renderSidebar();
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
    await renderSidebar({ appointments: 0, enquiries: 0 });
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

  it("does not overwrite a current badge with an older overlapping refresh", async () => {
    await renderSidebar();
    let resolveOld!: (value: {
      appointments: number;
      enquiries: number;
    }) => void;
    const old = new Promise<{ appointments: number; enquiries: number }>(
      (resolve) => {
        resolveOld = resolve;
      },
    );
    readCounts = () => old;
    await act(async () => {
      handlers["UPDATE:appointments"]({ new: {} });
    });
    readCounts = undefined;
    counts = { appointments: 7, enquiries: 0 };
    await act(async () => {
      handlers["UPDATE:appointments"]({ new: {} });
    });
    await act(async () => {
      resolveOld({ appointments: 3, enquiries: 0 });
    });
    expect(
      screen.getByRole("link", { name: /Appointments/ }),
    ).toHaveTextContent("7 new");
  });

  it("keeps the last known count when a refresh fails", async () => {
    await renderSidebar();
    failCounts = true;
    await act(async () => {
      handlers["UPDATE:appointments"]({ new: {} });
    });
    expect(
      screen.getByRole("link", { name: /Appointments/ }),
    ).toHaveTextContent("2 new");
  });

  it("stops listening when it is removed", async () => {
    const { unmount } = await renderSidebar();
    unmount();
    expect(removeChannel).toHaveBeenCalledTimes(1);
  });
});
