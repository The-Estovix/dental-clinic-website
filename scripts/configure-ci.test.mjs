import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { isolateConfig } from "./configure-ci.mjs";

const source = readFileSync(
  new URL("../supabase/config.toml", import.meta.url),
  "utf8",
);
const ids = { pr: "110", run: "12345678", attempt: "1" };
test("CI isolates database, service, inspector and web ports", () => {
  const first = isolateConfig(source, ids);
  const second = isolateConfig(source, { ...ids, pr: "111" });
  const ports = (config) =>
    [...config.matchAll(/^(?:port|shadow_port|inspector_port) = (\d+)$/gm)].map(
      (m) => Number(m[1]),
    );
  assert.equal(ports(first.config).length, 8);
  assert.equal(new Set(ports(first.config)).size, 8);
  assert.ok(
    ports(first.config).every((p) => !ports(second.config).includes(p)),
  );
  assert.notEqual(first.webPort, second.webPort);
  assert.match(first.config, /project_id = "dental-ci-110-12345678-1"/);
  assert.ok(first.config.includes(`http://localhost:${first.webPort}/**`));
  assert.ok(!first.config.includes(":3000"));
  assert.throws(() => isolateConfig(source, { ...ids, pr: "bad" }));
  assert.throws(() => isolateConfig("", ids));
});
