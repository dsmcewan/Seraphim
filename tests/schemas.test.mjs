// The schema drafts (roadmap section 4) carry exactly the roadmap's fields and refuse records that break them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { check } from "./lib/mini-schema.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const load = f => JSON.parse(readFileSync(join(ROOT, "schemas/drafts", f), "utf8"));

// A pattern's end anchor must mean the same thing in every Draft 2020-12 validator. ECMA-262 `$` matches only at
// the end of the string; Python's `re` (used by jsonschema) also matches `$` before a final "\n", so "x\n" passed
// in Python and failed here (Codex validation of SCH-1 at 8d69c55). `(?![\s\S])` -- not followed by any character --
// is a true end of string in both.
const END = "(?![\\s\\S])";
const LINE_ENDINGS = { LF: "\n", CRLF: "\r\n", CR: "\r", LS: " ", PS: " ", NEL: "\u0085" };
const patternsOf = (schema, at = "$") => Object.entries(schema.properties ?? {}).flatMap(([k, s]) =>
  [...(s.pattern ? [[`${at}.${k}`, s.pattern]] : []), ...patternsOf(s, `${at}.${k}`)]);

// Roadmap section 4, item 1, in the roadmap's order.
const IDENTITY_FIELDS = ["agent_uid", "seat_role", "model_digest", "sandbox_profile_sha256",
  "ephemeral_pubkey_ed25519", "issued_ts_epoch", "expires_ts_epoch", "parent_key_epoch_id"];

const identity = load("agent_identity_chain.v1.json");
const good = () => ({
  agent_uid: "6f1c2a9e-3b4d-4e5f-8a6b-7c8d9e0f1a2b",
  seat_role: "CLAUDE",
  model_digest: "anthropic/example-model-1",
  sandbox_profile_sha256: "a".repeat(64),
  ephemeral_pubkey_ed25519: "0123456789abcdef".repeat(4),
  issued_ts_epoch: 1795373295,
  expires_ts_epoch: 1795376895,
  parent_key_epoch_id: null,
});
// What JSON Schema cannot say (draft choice D5); the verifier must add it.
const verify = r => [...check(identity, r), ...(r.expires_ts_epoch > r.issued_ts_epoch ? [] : ["$: expires_ts_epoch must be after issued_ts_epoch"])];

test("AgentIdentityChain: exactly the roadmap's fields, all required, nothing else admitted", () => {
  assert.deepEqual(Object.keys(identity.properties), IDENTITY_FIELDS);
  assert.deepEqual(identity.required, IDENTITY_FIELDS);
  assert.equal(identity.additionalProperties, false);
  assert.match(identity.title, /DRAFT, not frozen/);
});

test("AgentIdentityChain: a well-formed first-epoch record and a rotated record pass", () => {
  assert.deepEqual(verify(good()), []);
  assert.deepEqual(verify({ ...good(), parent_key_epoch_id: "epoch-0001" }), []);
  for (const role of ["CODEX", "CLAUDE", "AGY", "INSPECTOR"]) assert.deepEqual(verify({ ...good(), seat_role: role }), []);
});

test("AgentIdentityChain: each malformed field is refused by name", () => {
  const cases = {
    agent_uid: ["not-a-uuid", "6F1C2A9E-3B4D-4E5F-8A6B-7C8D9E0F1A2B", 42],
    seat_role: ["claude", "EYE", "CONTROLLER"],
    model_digest: ["no-provider", "/model", "Anthropic/model", ""],
    sandbox_profile_sha256: ["a".repeat(63), "A".repeat(64), "g".repeat(64)],
    ephemeral_pubkey_ed25519: ["ab".repeat(31), "ab".repeat(33), "AB".repeat(32)],
    issued_ts_epoch: [-1, 1.5, "1795373295"],
    expires_ts_epoch: [0, 2.5, null],
    parent_key_epoch_id: ["", " epoch", 7],
  };
  for (const [field, values] of Object.entries(cases)) {
    for (const v of values) {
      const errs = verify({ ...good(), [field]: v });
      assert.ok(errs.some(e => e.includes(field)), `${field}=${JSON.stringify(v)} should be refused, got ${JSON.stringify(errs)}`);
    }
  }
});

test("AgentIdentityChain: a missing field, an extra field, and an expiry not after issue are refused", () => {
  for (const f of IDENTITY_FIELDS) {
    const r = good(); delete r[f];
    assert.ok(verify(r).some(e => e.includes(`missing ${f}`)), f);
  }
  assert.ok(verify({ ...good(), signature: "x" }).some(e => e.includes("unexpected field signature")));
  assert.ok(verify({ ...good(), expires_ts_epoch: 1795373295 }).some(e => e.includes("after issued")));
  assert.ok(verify({ ...good(), expires_ts_epoch: 1795373294 }).some(e => e.includes("after issued")));
});

// The five wire fields Codex found accepted with a trailing LF by Python jsonschema 4.26.0 at 8d69c55.
const WIRE_FIELDS = ["agent_uid", "model_digest", "sandbox_profile_sha256", "ephemeral_pubkey_ed25519", "parent_key_epoch_id"];
const rotated = () => ({ ...good(), parent_key_epoch_id: "epoch-0001" });

test("every draft pattern is anchored at both ends the same way in every validator", () => {
  for (const f of readdirSync(join(ROOT, "schemas/drafts")).filter(f => f.endsWith(".json"))) {
    for (const [at, p] of patternsOf(load(f))) {
      assert.ok(p.startsWith("^"), `${f} ${at}: pattern must start with ^`);
      assert.ok(p.endsWith(END), `${f} ${at}: pattern must end with ${END}, not $`);
      assert.ok(!/(^|[^\\])\$/.test(p), `${f} ${at}: pattern must not use $`);
    }
  }
  assert.deepEqual(patternsOf(identity).map(([at]) => at.slice(2)), WIRE_FIELDS);
});

test("AgentIdentityChain: a trailing line ending on any wire field is refused (regression, 8d69c55)", () => {
  for (const f of WIRE_FIELDS) {
    for (const [name, ending] of Object.entries(LINE_ENDINGS)) {
      const r = { ...rotated(), [f]: rotated()[f] + ending };
      assert.ok(verify(r).some(e => e.includes(f)), `${f} + ${name} should be refused`);
    }
    const lead = { ...rotated(), [f]: "\n" + rotated()[f] };
    assert.ok(verify(lead).some(e => e.includes(f)), `${f} with a leading LF should be refused`);
  }
});

// The same cases through a second, independent Draft 2020-12 implementation, when one is installed. Missing
// tooling is a visible skip, never a pass.
const PY = spawnSync("python3", ["-I", "-c", "import jsonschema"], { encoding: "utf8" });
test("AgentIdentityChain: Python jsonschema agrees on every case (cross-implementation)", { skip: PY.status !== 0 ? "python3 with jsonschema is not installed" : false }, () => {
  const cases = [
    { name: "valid rotated", record: rotated(), expect: true },
    { name: "valid first epoch", record: good(), expect: true },
    { name: "unknown property", record: { ...rotated(), signature: "x" }, expect: false },
    ...IDENTITY_FIELDS.map(f => { const r = rotated(); delete r[f]; return { name: `missing ${f}`, record: r, expect: false }; }),
    ...WIRE_FIELDS.flatMap(f => Object.entries(LINE_ENDINGS).map(([n, e]) =>
      ({ name: `${f} + ${n}`, record: { ...rotated(), [f]: rotated()[f] + e }, expect: false }))),
  ];
  const run = spawnSync("python3", ["-I", join(ROOT, "tests/cross/jsonschema_check.py"),
    join(ROOT, "schemas/drafts/agent_identity_chain.v1.json")], { input: JSON.stringify(cases), encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  const out = JSON.parse(run.stdout);
  for (const c of cases) {
    assert.equal(out[c.name], c.expect, `python jsonschema: ${c.name}`);
    assert.equal(verify(c.record).length === 0, c.expect, `node: ${c.name}`);
  }
});

test("mini-schema refuses a keyword it does not implement", () => {
  assert.throws(() => check({ type: "string", format: "uuid" }, "x"), /does not implement "format"/);
});
