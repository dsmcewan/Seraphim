// The knowledge-graph copy stays a copy: every file in PROVENANCE.json is byte-identical to its recorded SHA-256 (or, if
// changed on purpose later, to the digest its `diverged` entry records, with why and the board ticket); `files` itself is
// unchanged; the test manifest names files and tests that exist, every exclusion has a reason the runner knows; and no
// CI was copied.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { applies } from "../scripts/test-graph.mjs";
import { checkRecord, filesDigest } from "./lib/provenance.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const provenance = JSON.parse(readFileSync(join(ROOT, "PROVENANCE.json"), "utf8"));
const manifest = JSON.parse(readFileSync(join(ROOT, "graph/test-manifest.json"), "utf8"));

test("every copied file matches the SHA-256 recorded in PROVENANCE.json", () => {
  const files = Object.entries(provenance.files);
  assert.ok(files.length > 400, `expected the board engine and the graph, got ${files.length} files`);
  assert.deepEqual(checkRecord(ROOT, provenance), [], "a copied file changed or disappeared; a deliberate change is recorded in `diverged`");
  for (const own of provenance.seraphim_own) assert.equal(own in provenance.files, false, `${own} is Seraphim's own and must not be listed as a copy`);
});

// The digest of PROVENANCE.json's `files` map: what the record says was copied. A deliberate later edit of a copy goes in
// `diverged` and leaves this alone; a change here changes what was copied, and has to be argued in review.
test("what PROVENANCE.json says was copied is unchanged", () => {
  assert.equal(filesDigest(provenance), "sha256:8cc28401ce660a56bdd691c97b0c4fd34f404ac51eac5275a751d6dde741a74e");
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
  assert.deepEqual(counts, { "ophanim-root": 43, "needs-full-history": 2, "needs-antigravity-sdk": 1, "needs-telos": 12 });
});

// The Eye's final decision of 2026-11-23 (EYE-D-KG-RECORDS): OPHANIM's records stay in Seraphim, frozen. They are
// copies the graph reads, never Seraphim's own records, so no ticket may record one as deliberately changed.
const OPHANIM_RECORDS = ["status/ledger/", "docs/OPEN-LIMITATIONS.md", "docs/execution/", "ophanim/lessons/corrections.json"];
test("OPHANIM's records stay frozen copies: all 107 are listed, and none is recorded as diverged", () => {
  const isRecord = f => OPHANIM_RECORDS.some(r => (r.endsWith("/") ? f.startsWith(r) : f === r));
  assert.equal(Object.keys(provenance.files).filter(isRecord).length, 107, "87 ledger files, the limitations list, 18 execution reports, the lessons registry");
  assert.deepEqual(Object.keys(provenance.diverged ?? {}).filter(isRecord), [], "a frozen record was recorded as changed");
});
