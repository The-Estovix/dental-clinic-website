"use client";

import { AnimatePresence, motion } from "motion/react";
import { Bell } from "lucide-react";
import Link from "next/link";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createClient } from "@/lib/supabase/client";
import { fetchUnread, type Unread } from "@/lib/inbox/unread";

const TOAST_MS = 8000;

const UnreadContext = createContext<Unread>({ appointments: 0, enquiries: 0 });

/** How many requests are still new, kept current by the provider. */
export const useUnread = () => useContext(UnreadContext);

type Toast = { id: number; text: string; href: string };

type NewRow = { name?: string };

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
  const [toast, setToast] = useState<Toast | null>(null);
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

    const refresh = async () => {
      const next = await fetchUnread(supabase);
      if (active && next) setUnread(next);
    };
    const announce = (text: string, href: string) => {
      toastId.current += 1;
      setToast({ id: toastId.current, text, href });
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
          if (status === "SUBSCRIBED") void refresh();
        });

    // Realtime only picks up the session token on SIGNED_IN or TOKEN_REFRESHED, and the admin signs
    // in through a server action, so this browser client never sees either. Without handing the
    // token over before joining, the channel runs as anon and row level security hides every event.
    let channel: ReturnType<typeof listen> | undefined;
    const start = async () => {
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      if (data.session) {
        await supabase.realtime.setAuth(data.session.access_token);
        if (!active) return;
      }
      channel = listen();
    };
    void start();

    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      active = false;
      document.removeEventListener("visibilitychange", onVisible);
      if (channel) void supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <UnreadContext.Provider value={unread}>
      {children}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-control bg-navy px-4 py-3 text-sm font-medium text-cloud shadow-lift"
          >
            <Bell aria-hidden="true" className="size-5" />
            <span>{toast.text}</span>
            <Link
              href={toast.href}
              onClick={() => setToast(null)}
              className="underline underline-offset-4"
            >
              View
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </UnreadContext.Provider>
  );
}
