"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { revalidateSite } from "@/lib/site/revalidate";
import { z } from "zod";
import { assertAdmin } from "@/lib/auth/admin";
import { MANAGED_TABLES, VISIBILITY_COLUMN } from "@/lib/cms/types";
import { createClient } from "@/lib/supabase/server";

export type ActionResult = { ok: true } | { ok: false; error: string };

const tableSchema = z.enum(MANAGED_TABLES);
const idSchema = z.uuid();

// The shared actions run on any managed table, so they use an untyped client.
async function db() {
  return (await createClient()) as unknown as SupabaseClient;
}

const failed = (error: string): ActionResult => ({ ok: false, error });

function refresh() {
  revalidatePath("/dashboard", "layout");
  revalidateSite();
}

/** Publish or hide a row (approve or hide, for testimonials). */
export async function setVisibility(
  table: string,
  id: string,
  visible: boolean,
): Promise<ActionResult> {
  await assertAdmin();
  const t = tableSchema.safeParse(table);
  if (!t.success || !idSchema.safeParse(id).success) {
    return failed("Invalid request.");
  }

  const supabase = await db();
  const { error } = await supabase
    .from(t.data)
    .update({ [VISIBILITY_COLUMN[t.data]]: visible })
    .eq("id", id);
  if (error) return failed("Could not update. Try again.");
  refresh();
  return { ok: true };
}

export async function deleteRow(
  table: string,
  id: string,
): Promise<ActionResult> {
  await assertAdmin();
  const t = tableSchema.safeParse(table);
  if (!t.success || !idSchema.safeParse(id).success) {
    return failed("Invalid request.");
  }

  const supabase = await db();
  // Keep previously published files: another draft, page, or cached link can reuse the URL.
  const { error } = await supabase.from(t.data).delete().eq("id", id);
  if (error) return failed("Could not delete. Try again.");

  refresh();
  return { ok: true };
}

/** Saves a new order: the first id gets sort_order 0, the next 1, and so on. */
export async function reorderRows(
  table: string,
  orderedIds: string[],
): Promise<ActionResult> {
  await assertAdmin();
  const t = tableSchema.safeParse(table);
  const list = z.array(z.uuid()).min(1).max(500).safeParse(orderedIds);
  if (
    !t.success ||
    !list.success ||
    new Set(list.data).size !== list.data.length
  ) {
    return failed("Invalid request.");
  }

  const supabase = await db();
  const { data, error } = await supabase.rpc("reorder_content", {
    p_table: t.data,
    p_ids: list.data,
  });
  if (error || data !== true) {
    return failed(
      "Could not save the new order. Refresh the list and try again.",
    );
  }
  refresh();
  return { ok: true };
}
