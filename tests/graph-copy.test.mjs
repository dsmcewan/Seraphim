// The knowledge-graph copy stays a copy: every file in PROVENANCE.json is byte-identical to its recorded SHA-256, the
// test manifest names files and tests that exist, every exclusion has a reason the runner knows, and no CI was copied.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { applies } from "../scripts/test-graph.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const provenance = JSON.parse(readFileSync(join(ROOT, "PROVENANCE.json"), "utf8"));
const manifest = JSON.parse(readFileSync(join(ROOT, "graph/test-manifest.json"), "utf8"));

test("every copied file matches the SHA-256 recorded in PROVENANCE.json", () => {
  const files = Object.entries(provenance.files);
  assert.ok(files.length > 400, `expected the board engine and the graph, got ${files.length} files`);
  const changed = files.filter(([f, h]) => !existsSync(join(ROOT, f)) || `sha256:${createHash("sha256").update(readFileSync(join(ROOT, f))).digest("hex")}` !== h).map(([f]) => f);
  assert.deepEqual(changed, [], "a copied file changed or disappeared; copies are never edited in place");
  for (const own of provenance.seraphim_own) assert.equal(own in provenance.files, false, `${own} is Seraphim's own and must not be listed as a copy`);
});

test("the copy is from one pinned OPHANIM commit and no CI workflow was copied", () => {
  assert.equal(provenance.source.commit, "4e5cdd2a8cc7ae0cd665f3c6c481e42c79f5340c");
  assert.equal(Object.keys(provenance.files).some(f => f.startsWith(".github/")), false);
  assert.equal(existsSync(join(ROOT, ".github")), false);
});

test("the test manifest names copied test files and tests that exist, each with a reason the runner applies", () => {
  assert.equal(new Set(manifest.files).size, manifest.files.length);
  for (const f of manifest.files) assert.ok(f in provenance.files, `${f} is not a recorded copy`);
  const seen = new Set();
  for (const e of manifest.exclusions) {
    assert.ok(manifest.files.includes(e.file), `${e.test}: ${e.file} is not a manifest file`);
    assert.ok(typeof applies[e.reason] === "function", `${e.test}: unknown reason ${e.reason}`);
    assert.ok(manifest.reasons[e.reason]?.why, `${e.reason} has no stated reason`);
    assert.ok(!seen.has(e.test), `${e.test} is listed twice`); seen.add(e.test);
    // Stale entry check: the test's name still occurs in its file (compared on a prefix free of escapes).
    const prefix = e.test.slice(0, 48).split(/['"`\\]/)[0];
    assert.ok(readFileSync(join(ROOT, e.file), "utf8").includes(prefix), `${e.file} no longer has a test named "${e.test}"`);
  }
  const counts = {};
  for (const e of manifest.exclusions) counts[e.reason] = (counts[e.reason] ?? 0) + 1;
  assert.deepEqual(counts, { "ophanim-root": 40, "needs-full-history": 2, "needs-antigravity-sdk": 1, "needs-node24": 3, "needs-telos": 12 });
});
