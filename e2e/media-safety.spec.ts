import { expect, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import type { Database } from "../src/lib/supabase/database.types";

const email = process.env.E2E_ADMIN_EMAIL;
const password = process.env.E2E_ADMIN_PASSWORD;
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

// Test with the actual supported Storage API, not direct SQL deletion.
test("a clinic admin cannot remove referenced media, but can remove unused media", async () => {
  test.skip(!email || !password || !url || !key, "Requires local Supabase");
  const supabase = createClient<Database>(url!, key!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: email!,
    password: password!,
  });
  expect(signInError).toBeNull();
  const prefix = `e2e-media-${randomUUID()}`;
  const shared = `${prefix}/shared.png`;
  const unused = `${prefix}/unused.png`;
  const storage = supabase.storage.from("images");
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jWZkAAAAASUVORK5CYII=",
    "base64",
  );
  let rowId: string | undefined;
  try {
    for (const path of [shared, unused]) {
      const { error } = await storage.upload(path, png, {
        contentType: "image/png",
        upsert: false,
      });
      expect(error).toBeNull();
    }
    const { data, error } = await supabase
      .from("services")
      .insert({
        slug: prefix,
        title: "Media safety test",
        image_url: storage.getPublicUrl(shared).data.publicUrl,
        is_published: false,
      })
      .select("id")
      .single();
    expect(error).toBeNull();
    rowId = data!.id;
    await storage.remove([shared]);
    const result = await storage.list(prefix);
    expect(result.error).toBeNull();
    expect(result.data?.map((file) => file.name)).toContain("shared.png");
    const removed = await storage.remove([unused]);
    expect(removed.error).toBeNull();
    const remaining = await storage.list(prefix);
    expect(remaining.error).toBeNull();
    expect(remaining.data?.map((file) => file.name)).not.toContain(
      "unused.png",
    );
  } finally {
    if (rowId) await supabase.from("services").delete().eq("id", rowId);
    await storage.remove([shared, unused]);
    await supabase.auth.signOut();
  }
});
