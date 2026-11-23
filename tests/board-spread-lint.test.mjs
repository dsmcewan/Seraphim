// EXP-SPREAD-LINT (reflection cycle 2, graph/spread-lint; EYE-D-REFLECT-2). BUG-BOARD-SLOT-CLOBBER was one pattern in
// six places: an object literal that spreads an entry's payload after fields it sets itself, so the payload overrides
// them. The first fix found five and missed the sixth. This test refuses the pattern anywhere in the board engine: in an
// object literal, a spread of a payload must come before every property the literal sets.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { payloadSpreadsAfterFields } from "../scripts/spread-lint.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const lint = (file, text = readFileSync(join(ROOT, file), "utf8")) => payloadSpreadsAfterFields(text, file);

test("the board engine has no payload spread after a field it sets", () => {
  const dir = "pantheon/src/board", files = readdirSync(join(ROOT, dir)).filter(f => f.endsWith(".mjs")).map(f => `${dir}/${f}`);
  assert.ok(files.length >= 10);
  assert.deepEqual(files.flatMap(f => lint(f)), []);
});

test("it finds all six sites of the engine before EYE-D-ENGINE-FIX", () => {
  const hits = lint("tests/fixtures/slot-clobber-43ce7ac.mjs");
  assert.deepEqual(hits.map(h => h.line), [3, 4, 5, 6, 7, 8]);
  assert.deepEqual(hits.map(h => h.overridable), [["slot", "cid", "links"], ["slot", "cid", "bytes"], ["slot", "cid"], ["slot", "cid", "visibility", "author"], ["cid", "bytes"], ["slot", "cid"]]);
});

test("a planted site is found, in any spelling of a payload; a payload spread first is allowed", () => {
  const found = src => payloadSpreadsAfterFields(src, "planted.mjs").length;
  for (const src of ["const a = e => ({ cid: e.cid, ...e.payload });", "const b = x => ({ hash: 1, ...view.payload(x) });",
    "const c = e => ({ slot: 's', ...e?.payload });", "const d = a => ({ id: 1, ...a.entry.payload });", "const f = e => [{ k: { cid: 1, ...e.payload } }];"]) {
    assert.equal(found(src), 1, src);
  }
  for (const src of ["const a = e => ({ ...e.payload, cid: e.cid });", "const b = e => ({ ...e.payload });", "const c = e => ({ cid: e.cid, ...e.links });"]) {
    assert.equal(found(src), 0, src);
  }
});
