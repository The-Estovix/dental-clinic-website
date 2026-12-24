import { pathToFileURL } from "node:url";
import { isIP } from "node:net";

function origin(value) {
  if (
    typeof value !== "string" ||
    !/^https:\/\//i.test(value) ||
    value.trim() !== value ||
    Array.from(value).some(
      (c) => c === "\\" || c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127,
    )
  )
    return null;
  try {
    const u = new URL(value);
    if (
      u.protocol !== "https:" ||
      u.username ||
      u.password ||
      u.pathname !== "/" ||
      u.search ||
      u.hash ||
      isIP(u.hostname.replace(/^\[|\]$/g, "")) ||
      u.hostname === "localhost" ||
      u.hostname.endsWith(".localhost") ||
      !u.hostname.includes(".")
    )
      return null;
    return u;
  } catch {
    return null;
  }
}

// Legacy Supabase JWTs are decoded only for configuration checks, not authentication.
// Never output the JWT or its claims.
function keyInfo(value) {
  if (typeof value !== "string" || value.trim() !== value || !value)
    return null;
  if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(value)) return { role: "anon" };
  if (/^sb_secret_[A-Za-z0-9_-]+$/.test(value)) return { role: "service_role" };
  const parts = value.split(".");
  if (
    parts.length !== 3 ||
    parts.some((part) => !/^[A-Za-z0-9_-]+$/.test(part))
  )
    return null;
  try {
    const payload = JSON.parse(
      Buffer.from(parts[1], "base64url").toString("utf8"),
    );
    if (payload.role === "anon" || payload.role === "service_role")
      return { role: payload.role, ref: payload.ref };
  } catch {
    // Invalid or unsupported key format.
  }
  return null;
}

/** Offline checks only. Return field names and actionable messages, never secret values. */
export function validateReleaseEnv(env, mode = "staging") {
  const errors = [];
  if (!["staging", "production"].includes(mode))
    return ["Choose --mode staging or --mode production."];
  const site = origin(env.NEXT_PUBLIC_SITE_URL);
  const supabase = origin(env.NEXT_PUBLIC_SUPABASE_URL);
  if (!site)
    errors.push(
      "NEXT_PUBLIC_SITE_URL must be a hosted HTTPS origin without a path, credentials, or query.",
    );
  if (!supabase)
    errors.push("NEXT_PUBLIC_SUPABASE_URL must be a hosted HTTPS origin.");
  const publicKey = keyInfo(env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const serverKey = keyInfo(env.SUPABASE_SERVICE_ROLE_KEY);
  if (publicKey?.role !== "anon")
    errors.push(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY must be a publishable/anon key.",
    );
  if (serverKey?.role !== "service_role")
    errors.push(
      "SUPABASE_SERVICE_ROLE_KEY must be a server-only secret/service-role key.",
    );
  if (
    env.SUPABASE_SERVICE_ROLE_KEY &&
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY === env.SUPABASE_SERVICE_ROLE_KEY
  )
    errors.push("Public and server keys must be different.");
  for (const [key, value] of Object.entries(env)) {
    if (
      key.startsWith("NEXT_PUBLIC_") &&
      value &&
      (value === env.SUPABASE_SERVICE_ROLE_KEY ||
        keyInfo(value)?.role === "service_role")
    )
      errors.push(`${key} must not contain a service-role/secret key.`);
  }
  if (publicKey?.ref && serverKey?.ref && publicKey.ref !== serverKey.ref)
    errors.push("Legacy Supabase keys refer to different projects.");
  const project = supabase?.hostname.match(/^([a-z0-9]+)\.supabase\.co$/)?.[1];
  if (
    project &&
    [publicKey?.ref, serverKey?.ref].some((ref) => ref && ref !== project)
  )
    errors.push(
      "Legacy Supabase key project does not match NEXT_PUBLIC_SUPABASE_URL.",
    );
  if (mode === "staging" && env.SITE_INDEXING_ENABLED === "true")
    errors.push("Staging must keep SITE_INDEXING_ENABLED=false or unset.");
  if (
    env.SITE_INDEXING_ENABLED &&
    !["true", "false"].includes(env.SITE_INDEXING_ENABLED)
  )
    errors.push("SITE_INDEXING_ENABLED must be true, false, or unset.");
  if (
    mode === "production" &&
    env.VERCEL_ENV &&
    env.VERCEL_ENV !== "production"
  )
    errors.push("Production checks require a production deployment context.");
  return errors;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const args = process.argv.slice(2);
  const mode =
    args.length === 0
      ? "staging"
      : args.length === 2 && args[0] === "--mode"
        ? args[1]
        : "invalid";
  const errors = validateReleaseEnv(process.env, mode);
  if (errors.length) {
    console.error("Release configuration check failed:");
    for (const error of errors) console.error(`- ${error}`);
    process.exitCode = 1;
  } else {
    console.log(
      "Release configuration shapes passed. Credentials, hosted database, migrations, and owner approval still require verification.",
    );
  }
}
