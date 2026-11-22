// The code reader (ophanim/graph/deps/parse.mjs, copied unchanged from OPHANIM 4e5cdd2) loads the `typescript` package at
// runtime with createRequire, not with a static import. Its version is written into the graph's facts, so it is pinned at
// the version OPHANIM's lockfile held at 4e5cdd2. This fails, naming the fix, when the parser would come from anywhere but
// this repository's own install (a global NODE_PATH, say) or at another version.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PINNED = "5.9.3";

test("the code reader's parser is this repository's pinned typescript", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  assert.equal(pkg.devDependencies?.typescript, PINNED, `package.json must pin typescript ${PINNED} exactly`);
  const req = createRequire(path.join(ROOT, "ophanim/graph/deps/parse.mjs"));
  let resolved;
  try { resolved = req.resolve("typescript"); } catch { assert.fail(`typescript is not installed here; run npm ci`); }
  assert.ok(resolved.startsWith(path.join(ROOT, "node_modules") + path.sep), `typescript resolves outside this repository (${resolved}); run npm ci`);
  assert.equal(req("typescript").version, PINNED, `run npm ci: typescript ${req("typescript").version} is installed, ${PINNED} is pinned`);
});
