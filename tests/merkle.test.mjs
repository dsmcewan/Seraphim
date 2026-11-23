// EYE-D-SCH3 L2 A: a ledger line's merkle_root_sha256 is the RFC 6962 (Certificate Transparency) Merkle Tree Hash over
// the full canonical bytes, signature included, of lines 0 to seq_no - 1. Checked three ways: the reference vectors that
// accompany the Certificate Transparency reference code, a second implementation in Python, and the ledger rules.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { merkleRoot, ledgerMerkleRoot, EMPTY_ROOT } from "../schemas/drafts/merkle.mjs";
import { canonical } from "../schemas/drafts/signed-bytes.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sha = b => createHash("sha256").update(b).digest("hex");
const hex = s => Buffer.from(s, "hex");

// Certificate Transparency's merkle_tree_test.cc: eight leaf inputs and the root of each prefix of 1 to 8 leaves.
const CT_LEAVES = ["", "00", "10", "2021", "3031", "40414243", "5051525354555657", "606162636465666768696a6b6c6d6e6f"].map(hex);
const CT_ROOTS = [
  "6e340b9cffb37a989ca544e6bb780a2c78901d3fb33738768511a30617afa01d",
  "fac54203e7cc696cf0dfcb42c92a1d9dbaf70ad9e621f4bd8d98662f00e3c125",
  "aeb6bcfe274b70a14fb067a5e5578264db0fa9b51af5e0ba159158f329e06e77",
  "d37ee418976dd95753c1c73862b9398fa2a2cf9b4ff0fdfe8b30cd95209614b7",
  "4e3bbb1f7b478dcfe71fb631631519a3bca12c9aefca1612bfce4c13a86264d4",
  "76e67dadbcdf1e10e1b74ddc608abd2f98dfb16fbce75277b5232a127f2087ef",
  "ddb89be403809e325750d3d263cd78929c2942b7942a34b77e122c9594a74c8c",
  "5dc9da79a70659a9ad559cb701ded9a2ab9d823aad2f4960cfe370eff4604328",
];

test("the empty tree's root is SHA-256 of the empty string, and a leaf is hashed with a 0x00 prefix (RFC 6962 section 2.1)", () => {
  assert.equal(EMPTY_ROOT, sha(Buffer.alloc(0)));
  assert.equal(merkleRoot([]), EMPTY_ROOT);
  assert.equal(merkleRoot([Buffer.from("x")]), sha(Buffer.concat([Buffer.from([0]), Buffer.from("x")])));
});

test("the Certificate Transparency reference vectors: every prefix of 1 to 8 leaves", () => {
  for (let n = 1; n <= 8; n++) assert.equal(merkleRoot(CT_LEAVES.slice(0, n)), CT_ROOTS[n - 1], `${n} leaves`);
});

const PY = spawnSync("python3", ["-I", "-c", "import hashlib"], { encoding: "utf8" });
test("a second implementation in Python agrees on 0 to 70 leaves", { skip: PY.status !== 0 ? "python3 is not installed" : false }, () => {
  const cases = Array.from({ length: 71 }, (_, n) => Array.from({ length: n }, (_, i) => sha(`leaf ${n}.${i}`).slice(0, 2 * (i % 33))));
  const run = spawnSync("python3", ["-I", join(ROOT, "tests/cross/merkle_check.py")], { input: JSON.stringify(cases), encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  const py = JSON.parse(run.stdout);
  assert.equal(py.length, cases.length);
  cases.forEach((leaves, n) => assert.equal(py[n], merkleRoot(leaves.map(hex)), `${n} leaves`));
});

const line = (seq_no, sig) => ({ seq_no, prev_line_sha256: seq_no ? "1".repeat(64) : null, controller_sig_ed25519: sig.repeat(64) });
test("a ledger line commits to the full canonical bytes of every earlier line, signature included, and never to itself", () => {
  const lines = [line(0, "ab"), line(1, "cd"), line(2, "ef")];
  assert.equal(ledgerMerkleRoot(lines, 0), EMPTY_ROOT, "line 0 carries the empty tree's root");
  assert.equal(ledgerMerkleRoot(lines, 2), merkleRoot(lines.slice(0, 2).map(l => Buffer.from(canonical(l), "utf8"))));
  const resigned = [line(0, "00"), ...lines.slice(1)];
  for (const n of [1, 2, 3]) assert.notEqual(ledgerMerkleRoot(resigned, n), ledgerMerkleRoot(lines, n), `a re-signed line 0 changes the root of line ${n}`);
  assert.equal(ledgerMerkleRoot([...lines, line(3, "99")], 3), ledgerMerkleRoot(lines, 3), "a later line does not change an earlier root");
  assert.throws(() => ledgerMerkleRoot(lines, 4), /MERKLE_RANGE/);
});

// S2 A, as tightened 2026-11-23: text is hashed exactly as written. Nothing on the signing or verifying path normalizes
// Unicode, so the two ways of writing "café" (NFC, one code point for é; NFD, e plus a combining accent) are different
// bytes, different signatures and different roots. A verifier that normalized would compute a root the writer never did.
test("text is hashed exactly as written: NFC and NFD forms of the same word give different canonical bytes and roots", () => {
  const nfc = { ...line(0, "ab"), note: "café" }, nfd = { ...line(0, "ab"), note: "café" };
  assert.equal(nfc.note.normalize("NFD"), nfd.note, "the two notes are canonically equivalent Unicode");
  assert.notEqual(canonical(nfc), canonical(nfd));
  assert.ok(canonical(nfc).includes("café") && canonical(nfd).includes("café"), "each is kept as written");
  assert.notEqual(ledgerMerkleRoot([nfc], 1), ledgerMerkleRoot([nfd], 1));
});
