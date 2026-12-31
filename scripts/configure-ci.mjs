import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** Give each PR a separate local project and non-overlapping port block.
 * Hosted GitHub runners are already isolated; this also supports shared Docker
 * hosts. A shared host must reserve this range and avoid concurrent slots
 * separated by a multiple of 1400.
 */
export function isolateConfig(config, { pr, run, attempt }) {
  for (const value of [pr, run, attempt]) {
    if (!/^\d+$/.test(String(value))) throw new Error("Invalid CI identifier");
  }
  const base = 10000 + (Number(pr) % 1400) * 32;
  const replaceRequired = (pattern, replacement) => {
    if (!pattern.test(config)) throw new Error(`Missing config: ${pattern}`);
    config = config.replace(pattern, replacement);
  };
  replaceRequired(
    /^project_id = "[^"]+"$/m,
    `project_id = "dental-ci-${pr}-${run}-${attempt}"`,
  );
  for (const [index, old] of [
    54321, 54322, 54320, 54329, 54323, 54324, 54327, 8083,
  ].entries()) {
    replaceRequired(
      new RegExp(`^((?:port|shadow_port|inspector_port) = )${old}$`, "m"),
      `$1${base + index}`,
    );
  }
  const webPort = base + 10;
  replaceRequired(/:3000\b/g, `:${webPort}`);
  return { config, webPort };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const path = "supabase/config.toml";
  const result = isolateConfig(readFileSync(path, "utf8"), {
    pr: process.env.CI_PR_NUMBER,
    run: process.env.GITHUB_RUN_ID,
    attempt: process.env.GITHUB_RUN_ATTEMPT,
  });
  if (!process.env.GITHUB_ENV) throw new Error("GITHUB_ENV is required");
  writeFileSync(path, result.config);
  appendFileSync(process.env.GITHUB_ENV, `E2E_PORT=${result.webPort}\n`);
}
