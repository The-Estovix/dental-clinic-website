// Creates the first owner account: an auth user plus a row in public.admins.
// Set SUPABASE_SERVICE_ROLE_KEY and OWNER_PASSWORD securely in the process environment.
// Usage: node --env-file=.env.local scripts/create-owner.mjs <email>
// The service role key bypasses RLS. Never expose it to the browser.
import { createClient } from "@supabase/supabase-js";

const [email, localTestPassword] = process.argv.slice(2);
const password = process.env.OWNER_PASSWORD || localTestPassword;
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!email || !password || !url || !serviceKey) {
  console.error(
    "Set SUPABASE_SERVICE_ROLE_KEY, NEXT_PUBLIC_SUPABASE_URL and OWNER_PASSWORD, then run: node scripts/create-owner.mjs <email>",
  );
  process.exit(1);
}
if (password.length < 10) {
  console.error("Password must be at least 10 characters.");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { data, error } = await supabase.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
});
if (error) {
  console.error(`Could not create user: ${error.message}`);
  process.exit(1);
}

const { error: adminError } = await supabase
  .from("admins")
  .insert({ user_id: data.user.id });
if (adminError) {
  console.error(`User created but admin row failed: ${adminError.message}`);
  process.exit(1);
}

console.log(`Owner created: ${email} (${data.user.id})`);
