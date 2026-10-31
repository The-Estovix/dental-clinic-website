import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

export type Unread = { appointments: number; enquiries: number };

/** Requests still marked new. The count lives in the database, so nothing is lost while the dashboard is closed. */
export async function fetchUnread(
  supabase: SupabaseClient<Database>,
): Promise<Unread | null> {
  const [appointments, enquiries] = await Promise.all([
    supabase
      .from("appointments")
      .select("*", { count: "exact", head: true })
      .eq("status", "new"),
    supabase
      .from("enquiries")
      .select("*", { count: "exact", head: true })
      .eq("status", "new"),
  ]);
  if (appointments.error || enquiries.error) return null;
  return {
    appointments: appointments.count ?? 0,
    enquiries: enquiries.count ?? 0,
  };
}
