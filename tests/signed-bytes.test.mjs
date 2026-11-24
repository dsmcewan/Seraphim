// EYE-D-SIGBYTES B: what each signature covers. Every signed draft names its field; the bytes are the domain prefix,
// the schema's $id and the record's RFC 8785 form without that field; a signature binds one record type; a second,
// Python construction of the bytes agrees.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { createHash, generateKeyPairSync, sign, verify } from "node:crypto";
import { signedBytes, canonical, DOMAIN } from "../schemas/drafts/signed-bytes.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const load = f => JSON.parse(readFileSync(join(ROOT, "schemas/drafts", f), "utf8"));
const SIGNED = {
  "mandate_envelope.v1.json": "originator_sig_ed25519",
  "ledger_line.v1.json": "controller_sig_ed25519",
  "ab1405_report.v1.json": "compliance_statement_sig_ed25519",
  "model_route_policy.v1.json": "eye_approval_sig_ed25519",
};
const sha = b => createHash("sha256").update(b).digest("hex");
const record = { mandate_id: "m-1", max_spend_micros: 2500000, allowed_write_globs: ["src/**"], parent_mandate_id: null, originator_sig_ed25519: "ab".repeat(64) };

test("each signed draft names its signature field; the identity chain carries none", () => {
  for (const [f, field] of Object.entries(SIGNED)) {
    const s = load(f), a = s["x-seraphim-signature"];
    assert.equal(a.field, field, f);
    assert.equal(a.algorithm, "Ed25519", f);
    assert.ok(a.signed_bytes.includes(s.$id) && a.signed_bytes.includes(DOMAIN), f);
    assert.ok(field in s.properties && s.required.includes(field), `${f}: ${field} is a required field`);
  }
  assert.equal("x-seraphim-signature" in load("agent_identity_chain.v1.json"), false);
  assert.throws(() => signedBytes(load("agent_identity_chain.v1.json"), {}), /UNSIGNED_SCHEMA/);
});

test("the bytes: prefix, $id, then JCS without the signature field, independent of key order and of the signature", () => {
  const s = load("mandate_envelope.v1.json");
  const b = signedBytes(s, record).toString("utf8");
  assert.equal(b, `seraphim-sig-v1\nseraphim:schemas/mandate_envelope.v1.json\n{"allowed_write_globs":["src/**"],"mandate_id":"m-1","max_spend_micros":2500000,"parent_mandate_id":null}`);
  const reordered = Object.fromEntries(Object.entries(record).reverse());
  assert.equal(signedBytes(s, reordered).toString("utf8"), b);
  assert.equal(signedBytes(s, { ...record, originator_sig_ed25519: null }).toString("utf8"), b, "the signature field is never covered");
  assert.notEqual(signedBytes(s, { ...record, max_spend_micros: 2500001 }).toString("utf8"), b, "every other field is");
});

test("only integers are signed: a fraction, an unsafe integer or a non-JSON value is refused", () => {
  const s = load("model_route_policy.v1.json");
  for (const v of [0.25, 2 ** 53, -(2 ** 53), NaN, Infinity, undefined, () => 1]) {
    assert.throws(() => signedBytes(s, { circuit_breaker_fail_rate_ppm: v }), /NOT_CANONICAL/, String(v));
  }
  assert.equal(canonical({ b: [1, -1, 0], a: "x\n " }), '{"a":"x\\n ","b":[1,-1,0]}');
});

test("a signature binds one record type: the same fields signed as a mandate do not verify as any other record", () => {
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const fields = { mandate_id: "m-1", seq_no: 1 };
  const signedAs = f => ({ ...fields, [SIGNED[f]]: sign(null, signedBytes(load(f), fields), privateKey).toString("hex") });
  const m = signedAs("mandate_envelope.v1.json");
  assert.ok(verify(null, signedBytes(load("mandate_envelope.v1.json"), m), publicKey, Buffer.from(m.originator_sig_ed25519, "hex")));
  for (const other of Object.keys(SIGNED).filter(f => f !== "mandate_envelope.v1.json")) {
    assert.equal(verify(null, signedBytes(load(other), m), publicKey, Buffer.from(m.originator_sig_ed25519, "hex")), false, other);
  }
  // Nor do the bare canonical bytes (the rule before EYE-D-SIGBYTES B).
  assert.equal(verify(null, Buffer.from(canonical(fields)), publicKey, Buffer.from(m.originator_sig_ed25519, "hex")), false);
});

const PY = spawnSync("python3", ["-I", "--version"], { encoding: "utf8" });
test("a second, Python construction of the bytes agrees on every case", { skip: PY.status !== 0 ? "python3 is not installed" : false }, () => {
  const cases = [];
  for (const [f, field] of Object.entries(SIGNED)) {
    const s = load(f);
    for (const [n, r] of Object.entries({
      plain: { ...record, [field]: "ab".repeat(64) }, unsigned: { ...record, [field]: null },
      nested: { a: { z: [1, { y: null, b: true }], a: "é ✓ \u0085 \"q\" \\ \t" }, [field]: "x" },
      edges: { max: 2 ** 53 - 1, min: -(2 ** 53 - 1), zero: 0, empty: "", list: [], obj: {} },
      fraction: { r: 0.5 },
    })) cases.push({ name: `${f} ${n}`, schema_id: s.$id, sig_field: field, record: r, node: n === "fraction" ? "REFUSED" : sha(signedBytes(s, r)) });
  }
  const run = spawnSync("python3", ["-I", join(ROOT, "tests/cross/jcs_bytes.py")], { input: JSON.stringify(cases), encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  const py = JSON.parse(run.stdout);
  for (const c of cases) assert.equal(py[c.name], c.node, c.name);
});

test("canonical() throws on lone surrogates and serializes valid surrogate pairs", () => {
  assert.throws(() => canonical("\ud800"), /NOT_CANONICAL/);
  assert.throws(() => canonical("\udc00"), /NOT_CANONICAL/);
  assert.throws(() => canonical("prefix\ud800suffix"), /NOT_CANONICAL/);
  assert.throws(() => canonical("prefix\udc00suffix"), /NOT_CANONICAL/);
  assert.throws(() => canonical({ a: "\ud800" }), /NOT_CANONICAL/);
  assert.throws(() => canonical({ ["\ud800"]: "v" }), /NOT_CANONICAL/);
  assert.throws(() => canonical(["\udc00"]), /NOT_CANONICAL/);

  // Valid surrogate pair (e.g. U+1F600 😀: \uD83D\uDE00)
  const pair = "\ud83d\ude00";
  assert.equal(canonical(pair), JSON.stringify(pair));
  assert.equal(canonical({ emoji: pair }), `{"emoji":${JSON.stringify(pair)}}`);
});

test("a record holding a lone surrogate cannot be signed or verified through signed-bytes.mjs", () => {
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const s = load("mandate_envelope.v1.json");

  for (const bad of ["\ud800", "\udc00", "bad\ud800str"]) {
    const badRecord = { ...record, mandate_id: bad };
    assert.throws(() => signedBytes(s, badRecord), /NOT_CANONICAL/);
    assert.throws(() => sign(null, signedBytes(s, badRecord), privateKey));
    assert.throws(() => verify(null, signedBytes(s, badRecord), publicKey, Buffer.from(record.originator_sig_ed25519, "hex")));

    const badKeyRecord = { ...record, [bad]: "value" };
    assert.throws(() => signedBytes(s, badKeyRecord), /NOT_CANONICAL/);
    assert.throws(() => sign(null, signedBytes(s, badKeyRecord), privateKey));
    assert.throws(() => verify(null, signedBytes(s, badKeyRecord), publicKey, Buffer.from(record.originator_sig_ed25519, "hex")));

    const badSigRecord = { ...record, originator_sig_ed25519: bad };
    assert.throws(() => signedBytes(s, badSigRecord), /NOT_CANONICAL/);
  }
});
