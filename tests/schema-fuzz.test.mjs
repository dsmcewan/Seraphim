// Differential fuzzing as a standing check (kept from the reflection experiment schemas/differential-fuzz, 2026-11-23):
// random mutations of valid records get the same verdict from the hand-written checker, Ajv and Python jsonschema.
// The full run is `node tests/fuzz/schema-fuzz.mjs` (10,000 cases per schema); this keeps a small, fixed sample in the suite.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { fuzz, TARGETS } from "./fuzz/schema-fuzz.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PY = spawnSync("python3", ["-I", "-c", "import jsonschema"], { encoding: "utf8" }).status === 0;

test("three implementations agree on 600 mutated records per schema, and the same seed gives the same cases", () => {
  const r = fuzz({ cases: 600, seed: 1, python: PY });
  assert.equal(r.length, 7); assert.equal(TARGETS.length, 7, "the six schemas, and audit_record.v1.json (SCH-4 restructured, SCH-REV-4)");
  for (const t of r) { assert.deepEqual(t.disagreements, [], t.file); assert.ok(t.valid >= 20 && t.invalid >= 300, `${t.file}: the sample has both valid (${t.valid}) and invalid (${t.invalid}) records`); }
  assert.equal(JSON.stringify(fuzz({ cases: 200, seed: 9, python: false })), JSON.stringify(fuzz({ cases: 200, seed: 9, python: false })));
  assert.notEqual(JSON.stringify(fuzz({ cases: 200, seed: 9, python: false })), JSON.stringify(fuzz({ cases: 200, seed: 10, python: false })));
});

test("the fuzzer is not blind: with the 8d69c55 anchor bug planted, it finds Python accepting what Node refuses", { skip: PY ? false : "python3 with jsonschema is not installed" }, () => {
  const file = "schemas/drafts/agent_identity_chain.v1.json", orig = readFileSync(join(ROOT, file), "utf8");
  const planted = join(mkdtempSync(join(tmpdir(), "fuzz-")), "planted.json");
  writeFileSync(planted, orig.split("(?![\\\\s\\\\S])").join("$"));
  assert.notEqual(readFileSync(planted, "utf8"), orig, "the bug is planted in a copy; the repository file is never touched");
  const r = fuzz({ cases: 3000, seed: 1, overrides: { [file]: planted } }).find(t => t.file === file);
  assert.ok(r.disagreements.length >= 5, `found ${r.disagreements.length}`);
  for (const d of r.disagreements) assert.deepEqual([d.mini, d.ajv, d.python], [false, false, true], "Node refuses a trailing line feed that Python's $ admits");
});
