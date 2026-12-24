import type { SupabaseClient } from "@supabase/supabase-js";

// Helper for ordering, which run on several tables, so the client is untyped.
type Db = SupabaseClient;

/** sort_order that puts a new row last. */
export async function nextSortOrder(supabase: Db, table: string) {
  const { data } = await supabase
    .from(table)
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  return ((data?.sort_order as number | undefined) ?? -1) + 1;
}
