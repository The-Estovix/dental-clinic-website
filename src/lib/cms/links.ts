import type { SupabaseClient } from "@supabase/supabase-js";

// Helpers for the join tables and ordering, which run on several tables, so the client is untyped.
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

/**
 * Makes the rows of a join table for one owner match `wanted`: adds the missing ones, removes the rest.
 * Done as a difference so a failure part-way never wipes links that should stay.
 */
export async function syncLinks(
  supabase: Db,
  table: "branch_services" | "doctor_branches",
  ownerColumn: string,
  ownerId: string,
  otherColumn: string,
  wanted: string[],
): Promise<boolean> {
  const { data, error } = await supabase
    .from(table)
    .select(otherColumn)
    .eq(ownerColumn, ownerId);
  if (error) return false;

  const have = new Set(
    (data as unknown as Record<string, string>[]).map((r) => r[otherColumn]),
  );
  const want = new Set(wanted);
  const toAdd = [...want].filter((id) => !have.has(id));
  const toRemove = [...have].filter((id) => !want.has(id));

  if (toAdd.length > 0) {
    const { error: addError } = await supabase
      .from(table)
      .insert(
        toAdd.map((id) => ({ [ownerColumn]: ownerId, [otherColumn]: id })),
      );
    if (addError) return false;
  }
  if (toRemove.length > 0) {
    const { error: removeError } = await supabase
      .from(table)
      .delete()
      .eq(ownerColumn, ownerId)
      .in(otherColumn, toRemove);
    if (removeError) return false;
  }
  return true;
}
