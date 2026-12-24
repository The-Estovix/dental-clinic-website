import assert from "node:assert/strict";
import { test } from "node:test";
import { validateReleaseEnv } from "./check-release-env.mjs";

const valid = {
  NEXT_PUBLIC_SITE_URL: "https://clinic.example",
  NEXT_PUBLIC_SUPABASE_URL: "https://testproject.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_example",
  SUPABASE_SERVICE_ROLE_KEY: "sb_secret_example",
  SITE_INDEXING_ENABLED: "false",
};
const jwt = (role, ref) =>
  [
    Buffer.from(JSON.stringify({ alg: "HS256" })).toString("base64url"),
    Buffer.from(JSON.stringify({ role, ref })).toString("base64url"),
    "fake_signature",
  ].join(".");

test("valid hosted staging configuration shape", () =>
  assert.deepEqual(validateReleaseEnv(valid), []));
test("rejects missing, local, HTTP and non-origin configuration", () => {
  for (const url of [
    "",
    "http://clinic.example",
    "https://localhost",
    "https://127.0.0.1",
    "https://clinic.example/path",
    "https://user:pass@clinic.example",
  ]) {
    assert.ok(
      validateReleaseEnv({ ...valid, NEXT_PUBLIC_SITE_URL: url }).some((e) =>
        e.includes("NEXT_PUBLIC_SITE_URL"),
      ),
    );
  }
});
test("rejects accidentally published privileged keys, without exposing values", () => {
  const errors = validateReleaseEnv({
    ...valid,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: valid.SUPABASE_SERVICE_ROLE_KEY,
    NEXT_PUBLIC_OTHER: valid.SUPABASE_SERVICE_ROLE_KEY,
  });
  assert.ok(errors.some((e) => e.includes("NEXT_PUBLIC_OTHER")));
  assert.ok(!errors.join(" ").includes(valid.SUPABASE_SERVICE_ROLE_KEY));
});
test("refuses enabling search indexing on staging", () => {
  assert.ok(
    validateReleaseEnv({ ...valid, SITE_INDEXING_ENABLED: "true" }).length,
  );
  assert.deepEqual(
    validateReleaseEnv(
      { ...valid, SITE_INDEXING_ENABLED: "true" },
      "production",
    ),
    [],
  );
});
test("validates legacy key roles and project references", () => {
  const old = {
    ...valid,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: jwt("anon", "testproject"),
    SUPABASE_SERVICE_ROLE_KEY: jwt("service_role", "testproject"),
  };
  assert.deepEqual(validateReleaseEnv(old), []);
  assert.ok(
    validateReleaseEnv({
      ...old,
      SUPABASE_SERVICE_ROLE_KEY: jwt("service_role", "wrongproject"),
    }).some((e) => e.includes("project")),
  );
  assert.ok(
    validateReleaseEnv({
      ...old,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: jwt("service_role", "testproject"),
    }).length,
  );
});
test("cannot treat a preview deployment as production", () => {
  assert.ok(
    validateReleaseEnv({ ...valid, VERCEL_ENV: "preview" }, "production")
      .length,
  );
});
