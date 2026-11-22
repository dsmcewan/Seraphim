// `node --test` silently ignores a glob that matches nothing, so a typo or a missing copy would drop a whole suite from
// `npm test` with nothing red. Every glob in the test script must match at least one test file.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("every glob in npm test matches at least one file", () => {
  const script = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).scripts.test;
  const globs = script.split(/\s+/).filter(a => a.includes("*"));
  assert.ok(globs.length > 0, "the test script names no globs");
  for (const g of globs) assert.ok(fs.globSync(g, { cwd: ROOT }).length > 0, `${g} matches no file, so npm test runs none of it`);
});
