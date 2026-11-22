// Guards on the knowledge graph copied from OPHANIM: the copy stays byte-identical to what PROVENANCE.json
// records, no copied test file is left unrun, and the exclusions in graph/test-manifest.json stay true to the files.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MANIFEST, plan, skipPattern } from "../scripts/test-graph.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PROVENANCE = JSON.parse(readFileSync(resolve(REPO, "PROVENANCE.json"), "utf8"));
const sha = file => "sha256:" + createHash("sha256").update(readFileSync(resolve(REPO, file))).digest("hex");

test("every copied file is still byte-identical to the SHA-256 PROVENANCE.json records", () => {
  const files = Object.entries(PROVENANCE.files);
  assert.ok(files.length > 400, `expected the board engine and the knowledge graph, found ${files.length} files`);
  const missing = files.filter(([f]) => !existsSync(resolve(REPO, f))).map(([f]) => f);
  assert.deepEqual(missing, [], "a recorded file is missing");
  const changed = files.filter(([f, h]) => sha(f) !== h).map(([f]) => f);
  assert.deepEqual(changed, [], "a copied file was edited; copies are never edited, fix it in OPHANIM's terms or record a new copy");
});

test("PROVENANCE.json names the source commit the knowledge-graph manifest names", () => {
  assert.equal(PROVENANCE.source.commit, MANIFEST.source.commit);
  assert.equal(PROVENANCE.source.repo, "dsmcewan/OPHANIM");
});

test("no copied test file is left unrun: each is run by `npm test` directly or by scripts/test-graph.mjs", () => {
  const run = new Set(MANIFEST.files);
  const unrun = Object.keys(PROVENANCE.files)
    .filter(f => f.endsWith(".test.mjs") && !/^pantheon\/tests\/board-[^/]+\.test\.mjs$/.test(f) && !run.has(f));
  assert.deepEqual(unrun, []);
  for (const f of MANIFEST.files) {
    assert.ok(existsSync(resolve(REPO, f)), `${f} is listed in the manifest but does not exist`);
    assert.ok(f in PROVENANCE.files, `${f} is listed in the manifest but is not a recorded copy`);
  }
});

test("each exclusion names a test that is really in the file it names, once, for a stated reason", () => {
  const seen = new Set();
  for (const e of MANIFEST.excluded) {
    assert.ok(e.because in MANIFEST.reasons, `${e.test}: reason ${e.because} is not stated`);
    assert.ok(MANIFEST.files.includes(e.file), `${e.file} is not a file the runner runs`);
    const text = readFileSync(resolve(REPO, e.file), "utf8");
    // Test titles with quotes are escaped in source; compare on the part before the first character that may be.
    const stem = e.test.split(/['"`\\]/)[0];
    assert.ok(stem.length >= 20 && text.includes(stem), `${e.file} no longer contains the test "${e.test.slice(0, 60)}"`);
    const key = `${e.file}\u0000${e.test}`;
    assert.ok(!seen.has(key), `${e.test.slice(0, 60)} is excluded twice`);
    seen.add(key);
  }
});

test("the runner always leaves out the OPHANIM-root tests, and leaves out the environment-gated ones only when the environment lacks it", () => {
  const rootOnly = MANIFEST.excluded.filter(e => e.because === "ophanim-root").length;
  const gated = which => MANIFEST.excluded.filter(e => e.because === which).length;
  const none = plan({ telos: false, bwrap: false });
  assert.equal(none.left_out.length, MANIFEST.excluded.length);
  const all = plan({ telos: true, bwrap: true });
  assert.equal(all.left_out.length, rootOnly);
  assert.equal(all.run_because_environment_allows.length, gated("needs-telos") + gated("needs-bwrap"));
  const telosOnly = plan({ telos: true, bwrap: false });
  assert.equal(telosOnly.left_out.length, rootOnly + gated("needs-bwrap"));
});

test("the skip pattern matches exactly the excluded titles, with regular-expression characters escaped", () => {
  const left = [{ test: "a (b) [c] d.e+f?" }, { test: "plain title" }];
  const re = new RegExp(skipPattern(left));
  assert.ok(re.test("a (b) [c] d.e+f?") && re.test("plain title"));
  assert.ok(!re.test("a b c d.e+f?") && !re.test("plain title and more") && !re.test("a plain title"));
  assert.equal(skipPattern([]), null);
});
