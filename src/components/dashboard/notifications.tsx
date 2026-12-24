"use client";

import { AnimatePresence, motion } from "motion/react";
import { Bell, X } from "lucide-react";
import Link from "next/link";
import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createClient } from "@/lib/supabase/client";
import { fetchUnread, type Unread } from "@/lib/inbox/unread";

const TOAST_MS = 8000;
const MAX_VISIBLE_TOASTS = 3;
const FALLBACK_REFRESH_MS = 30_000;
type Connection = "connecting" | "live" | "delayed";
const ConnectionContext = createContext<Connection>("connecting");

const UnreadContext = createContext<Unread>({ appointments: 0, enquiries: 0 });

/** How many requests are still new, kept current by the provider. */
export const useUnread = () => useContext(UnreadContext);

/** The connection indicator distinguishes a subscribed inbox from delayed badge updates. */
export function InboxConnection({
  collapsed = false,
}: {
  collapsed?: boolean;
}) {
  const connection = useContext(ConnectionContext);
  const label = {
    connecting: "Connecting live updates",
    live: "Live updates connected",
    delayed: "Live updates delayed",
  }[connection];
  return (
    <div className="flex items-center gap-2 text-xs text-navy/80" title={label}>
      <span
        aria-hidden="true"
        className={`size-2 shrink-0 rounded-full ${connection === "live" ? "bg-accent" : "bg-navy/50"}`}
      />
      <span className={collapsed ? "md:sr-only" : undefined} aria-live="polite">
        {label}
      </span>
    </div>
  );
}

type Toast = { id: number; text: string; href: string };

type NewRow = { name?: string };

function NotificationToast({
  toast,
  onDismiss,
}: {
  toast: Toast;
  onDismiss: (id: number) => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(toast.id), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [toast.id, onDismiss]);

  return (
    <motion.div
      layout
      role="status"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      className="pointer-events-none flex shrink-0 items-center gap-3 rounded-control bg-navy px-4 py-3 text-sm font-medium text-cloud shadow-lift"
    >
      <Bell aria-hidden="true" className="size-5 shrink-0" />
      <span className="min-w-0 flex-1 break-words">{toast.text}</span>
      <Link
        href={toast.href}
        onClick={() => onDismiss(toast.id)}
        className="pointer-events-auto shrink-0 underline underline-offset-4"
      >
        View
      </Link>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(toast.id)}
        className="pointer-events-auto shrink-0 rounded-control p-2 hover:bg-white/15 focus-visible:outline-white"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </motion.div>
  );
}

/**
 * Keeps the unread counts live. Realtime tells it when a request arrives or changes, and each
 * event, a returning tab and a reconnect all re-read the counts from the database, so a missed
 * event only delays the badge and never loses a request.
 */
export function NotificationsProvider({
  initial,
  children,
}: {
  initial: Unread;
  children: ReactNode;
}) {
  const [unread, setUnread] = useState(initial);
  const [connection, setConnection] = useState<Connection>("connecting");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);
  const toastId = useRef(0);

  // The server re-renders the layout after a save, which hands down fresh counts.
  const [seenInitial, setSeenInitial] = useState(initial);
  if (seenInitial !== initial) {
    setSeenInitial(initial);
    setUnread(initial);
  }

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    let subscribed = false;
    let refreshSequence = 0;

    const refresh = async () => {
      if (!active) return;
      const sequence = ++refreshSequence;
      try {
        const next = await fetchUnread(supabase);
        if (active && sequence === refreshSequence && next) setUnread(next);
      } catch {
        // Keep the previous count until the connection recovers.
      }
    };
    const announce = (text: string, href: string) => {
      if (!active) return;
      const toast = { id: ++toastId.current, text, href };
      // Keep concurrent appointment and enquiry alerts distinct. Older arrivals still
      // remain in the unread badges, even when a busy inbox fills the toast stack.
      setToasts((current) => [...current, toast].slice(-MAX_VISIBLE_TOASTS));
    };

    const listen = () =>
      supabase
        .channel("dashboard-inbox")
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "appointments" },
          (payload) => {
            const name = (payload.new as NewRow).name;
            announce(
              name ? `New appointment from ${name}` : "New appointment",
              "/dashboard/appointments",
            );
            void refresh();
          },
        )
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "enquiries" },
          (payload) => {
            const name = (payload.new as NewRow).name;
            announce(
              name ? `New enquiry from ${name}` : "New enquiry",
              "/dashboard/enquiries",
            );
            void refresh();
          },
        )
        .on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "appointments" },
          () => void refresh(),
        )
        .on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "enquiries" },
          () => void refresh(),
        )
        // Catch up on anything missed while offline or asleep.
        .subscribe((status) => {
          if (!active) return;
          subscribed = status === "SUBSCRIBED";
          setConnection(subscribed ? "live" : "delayed");
          if (subscribed) void refresh();
        });

    // Realtime only picks up the session token on SIGNED_IN or TOKEN_REFRESHED, and the admin signs
    // in through a server action, so this browser client never sees either. Without handing the
    // token over before joining, the channel runs as anon and row level security hides every event.
    let channel: ReturnType<typeof listen> | undefined;
    const start = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!active) return;
        if (!data.session) {
          setConnection("delayed");
          return;
        }
        await supabase.realtime.setAuth(data.session.access_token);
        if (active) channel = listen();
      } catch {
        if (active) setConnection("delayed");
      }
    };
    void start();

    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    // A temporary socket failure must not leave the visible unread badges stale indefinitely.
    // Do not poll hidden tabs or a healthy realtime connection.
    const fallback = window.setInterval(() => {
      if (!subscribed && document.visibilityState === "visible") void refresh();
    }, FALLBACK_REFRESH_MS);

    return () => {
      active = false;
      window.clearInterval(fallback);
      document.removeEventListener("visibilitychange", onVisible);
      if (channel) void supabase.removeChannel(channel);
    };
  }, []);

  return (
    <UnreadContext.Provider value={unread}>
      <ConnectionContext.Provider value={connection}>
        {children}
        {/* Live requests and save confirmations must never sit on top of one another. */}
        <div
          data-inbox-notifications
          className="pointer-events-none fixed inset-x-4 top-4 z-50 flex max-h-[50dvh] flex-col gap-2 overflow-y-auto sm:left-auto sm:max-w-sm"
        >
          <AnimatePresence initial={false}>
            {toasts.map((toast) => (
              <NotificationToast
                key={toast.id}
                toast={toast}
                onDismiss={dismiss}
              />
            ))}
          </AnimatePresence>
        </div>
      </ConnectionContext.Provider>
    </UnreadContext.Provider>
  );
}
