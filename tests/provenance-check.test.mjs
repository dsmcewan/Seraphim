// How a provenance record is checked (tests/lib/provenance.mjs), on throwaway records. `files` holds the source commit's
// digests and is never rewritten; a copied file later changed on purpose is recorded in `diverged`, with its new digest,
// why, and the board ticket that changed it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkRecord, filesDigest } from "./lib/provenance.mjs";

const sha = s => `sha256:${createHash("sha256").update(s).digest("hex")}`;
const tree = files => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "provenance-"));
  for (const [f, body] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), body); }
  return root;
};

test("an unchanged copy passes", () => {
  assert.deepEqual(checkRecord(tree({ "a.mjs": "one" }), { files: { "a.mjs": sha("one") } }), []);
});

test("a changed copy with no diverged entry is named, with both digests", () => {
  const [p] = checkRecord(tree({ "a.mjs": "two" }), { files: { "a.mjs": sha("one") } });
  assert.match(p, /a\.mjs/); assert.ok(p.includes(sha("one")) && p.includes(sha("two")), p);
});

test("a changed copy recorded in diverged, with why and ticket, passes", () => {
  const record = { files: { "a.mjs": sha("one") }, diverged: { "a.mjs": { sha256: sha("two"), why: "the torn-tail fix", ticket: "KG-LEDGER-RACE" } } };
  assert.deepEqual(checkRecord(tree({ "a.mjs": "two" }), record), []);
});

test("a diverged entry without why or ticket is refused", () => {
  for (const entry of [{ sha256: sha("two"), ticket: "KG-LEDGER-RACE" }, { sha256: sha("two"), why: "fix" }, { sha256: sha("two"), why: "fix", ticket: "not a key" }]) {
    const problems = checkRecord(tree({ "a.mjs": "two" }), { files: { "a.mjs": sha("one") }, diverged: { "a.mjs": entry } });
    assert.equal(problems.length, 1, JSON.stringify(entry)); assert.match(problems[0], /a\.mjs/);
  }
});

test("a diverged entry whose digest does not match the file is refused", () => {
  const record = { files: { "a.mjs": sha("one") }, diverged: { "a.mjs": { sha256: sha("two"), why: "fix", ticket: "KG-LEDGER-RACE" } } };
  const [p] = checkRecord(tree({ "a.mjs": "three" }), record);
  assert.match(p, /a\.mjs/); assert.ok(p.includes(sha("three")), p);
});

test("a diverged entry for a path the record never copied is refused", () => {
  const record = { files: { "a.mjs": sha("one") }, diverged: { "b.mjs": { sha256: sha("two"), why: "fix", ticket: "KG-LEDGER-RACE" } } };
  const problems = checkRecord(tree({ "a.mjs": "one", "b.mjs": "two" }), record);
  assert.equal(problems.length, 1); assert.match(problems[0], /b\.mjs/);
});

test("filesDigest does not depend on key order, and changes with any digest", () => {
  const a = filesDigest({ files: { "a.mjs": sha("one"), "b.mjs": sha("two") } });
  assert.equal(filesDigest({ files: { "b.mjs": sha("two"), "a.mjs": sha("one") } }), a);
  assert.notEqual(filesDigest({ files: { "a.mjs": sha("one"), "b.mjs": sha("three") } }), a);
  assert.match(a, /^sha256:[0-9a-f]{64}$/);
});

test("a diverged entry without a well-formed sha256 is refused, even when the file is unchanged", () => {
  for (const entry of [{ why: "fix", ticket: "KG-LEDGER-RACE" }, { sha256: "abc", why: "fix", ticket: "KG-LEDGER-RACE" }]) {
    const problems = checkRecord(tree({ "a.mjs": "one" }), { files: { "a.mjs": sha("one") }, diverged: { "a.mjs": entry } });
    assert.equal(problems.length, 1, JSON.stringify(entry)); assert.match(problems[0], /a\.mjs.*sha256/);
  }
});

// A copied symlink is recorded in `symlinks` {path: target}; its `files` digest is of the bytes it points at.
const linked = () => {
  const root = tree({ "b/t.json": "data", "b/u.json": "data" });
  fs.mkdirSync(path.join(root, "a")); fs.symlinkSync("../b/t.json", path.join(root, "a/l.json"));
  return root;
};
const linkRecord = { files: { "a/l.json": sha("data"), "b/t.json": sha("data") }, symlinks: { "a/l.json": "../b/t.json" } };

test("a copy recorded as a symlink passes while it is that symlink", () => {
  assert.deepEqual(checkRecord(linked(), linkRecord), []);
});

test("a copy recorded as a symlink is refused when it becomes a regular file or points elsewhere, even with the same bytes", () => {
  const plain = linked(); fs.rmSync(path.join(plain, "a/l.json")); fs.writeFileSync(path.join(plain, "a/l.json"), "data");
  const elsewhere = linked(); fs.rmSync(path.join(elsewhere, "a/l.json")); fs.symlinkSync("../b/u.json", path.join(elsewhere, "a/l.json"));
  for (const root of [plain, elsewhere]) {
    const problems = checkRecord(root, linkRecord);
    assert.equal(problems.length, 1, problems.join("; ")); assert.match(problems[0], /a\/l\.json.*symlink/);
  }
});

test("a symlink the record lists as a regular file, or a symlink entry for a path never copied, is refused", () => {
  const unlisted = checkRecord(linked(), { files: linkRecord.files });
  assert.equal(unlisted.length, 1, unlisted.join("; ")); assert.match(unlisted[0], /a\/l\.json.*symlink/);
  const stray = checkRecord(linked(), { ...linkRecord, symlinks: { ...linkRecord.symlinks, "c/x.json": "../b/t.json" } });
  assert.equal(stray.length, 1, stray.join("; ")); assert.match(stray[0], /c\/x\.json/);
});
