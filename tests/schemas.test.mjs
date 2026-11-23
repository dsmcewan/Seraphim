// SCH-1, AgentIdentityChain (roadmap v1.1 section 4, item 1): exactly the roadmap's fields, malformed values refused by
// name, and the same verdict from the Node checker and Python jsonschema. The anchor regression first found by Codex at
// 8d69c55 (Python's `$` admits a trailing "\n") is kept for every patterned field.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { check } from "./lib/mini-schema.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const load = f => JSON.parse(readFileSync(join(ROOT, "schemas/drafts", f), "utf8"));

const END = "(?![\\s\\S])";
const LINE_ENDINGS = { LF: "\n", CRLF: "\r\n", CR: "\r", LS: " ", PS: " ", NEL: "\u0085" };
const patternsOf = (schema, at = "$") => Object.entries(schema.properties ?? {}).flatMap(([k, s]) =>
  [...(s.pattern ? [[`${at}.${k}`, s.pattern]] : []), ...patternsOf(s, `${at}.${k}`)]);

// Roadmap v1.1 section 4, item 1, in the roadmap's order, plus base_weight_lineage after provider_lab (EYE-D-SCH5 A,
// decided by The Eye 2026-11-23: inside LOCAL_VPC, a distinct base-weight lineage counts as distinct).
const IDENTITY_FIELDS = ["agent_uid", "seat_role", "provider_lab", "base_weight_lineage", "model_id", "model_config_sha256", "sandbox_profile_sha256",
  "ephemeral_pubkey_ed25519", "issued_ts_epoch", "expires_ts_epoch", "parent_key_epoch_id"];
const WIRE_FIELDS = ["agent_uid", "base_weight_lineage", "model_id", "model_config_sha256", "sandbox_profile_sha256", "ephemeral_pubkey_ed25519", "parent_key_epoch_id"];

const identity = load("agent_identity_chain.v1.json");
const good = () => ({
  agent_uid: "6f1c2a9e-3b4d-4e5f-8a6b-7c8d9e0f1a2b", seat_role: "BUILDER_POLICY", provider_lab: "ANTHROPIC", base_weight_lineage: null,
  model_id: "example-model-1", model_config_sha256: "c".repeat(64), sandbox_profile_sha256: "a".repeat(64),
  ephemeral_pubkey_ed25519: "0123456789abcdef".repeat(4), issued_ts_epoch: 1795373295, expires_ts_epoch: 1795376895, parent_key_epoch_id: null,
});
const rotated = () => ({ ...good(), provider_lab: "LOCAL_VPC", base_weight_lineage: "example-base-a", parent_key_epoch_id: "epoch-0001" });
// What JSON Schema cannot say; the verifier adds it: expiry after issue (D5 A) and at most 24 hours after it (D6 B,
// decided by The Eye 2026-11-23, EYE-D-SCH1).
const KEY_LIFETIME_MAX = 86400;
const verify = r => [...check(identity, r),
  ...(r.expires_ts_epoch > r.issued_ts_epoch ? [] : ["$: expires_ts_epoch must be after issued_ts_epoch"]),
  ...(Number.isInteger(r.expires_ts_epoch) && Number.isInteger(r.issued_ts_epoch) && r.expires_ts_epoch - r.issued_ts_epoch > KEY_LIFETIME_MAX
    ? [`$: expires_ts_epoch must be at most ${KEY_LIFETIME_MAX} s after issued_ts_epoch`] : [])];

test("AgentIdentityChain: exactly the v1.1 fields, all required, nothing else admitted", () => {
  assert.deepEqual(Object.keys(identity.properties), IDENTITY_FIELDS);
  assert.deepEqual(identity.required, IDENTITY_FIELDS);
  assert.equal(identity.additionalProperties, false);
  assert.match(identity.title, /DRAFT, not frozen; roadmap v1\.1/);
  assert.deepEqual(identity.properties.seat_role.enum, ["BUILDER_CODE", "BUILDER_POLICY", "CHALLENGER", "INSPECTOR"]);
  assert.deepEqual(identity.properties.provider_lab.enum, ["OPENAI", "ANTHROPIC", "GOOGLE", "XAI", "LOCAL_VPC"]);
});

test("AgentIdentityChain: a first-epoch and a rotated record pass, for every role and lab", () => {
  assert.deepEqual(verify(good()), []);
  assert.deepEqual(verify(rotated()), []);
  for (const seat_role of identity.properties.seat_role.enum) assert.deepEqual(verify({ ...good(), seat_role }), []);
  for (const provider_lab of identity.properties.provider_lab.enum) {
    assert.deepEqual(verify({ ...good(), provider_lab, base_weight_lineage: "example-base-a" }), [], `${provider_lab} with a lineage`);
    if (provider_lab !== "LOCAL_VPC") assert.deepEqual(verify({ ...good(), provider_lab }), [], `${provider_lab} without one`);
  }
  assert.deepEqual(verify({ ...good(), model_id: "provider/model-2.5:latest@2026" }), []);
});

test("AgentIdentityChain: each malformed field is refused by name", () => {
  const cases = {
    agent_uid: ["not-a-uuid", "6F1C2A9E-3B4D-4E5F-8A6B-7C8D9E0F1A2B", 42],
    seat_role: ["CLAUDE", "CODEX", "builder_code", "EYE"],
    provider_lab: ["Anthropic", "META", "", null],
    base_weight_lineage: ["Llama", "", "-base", "b".repeat(65), "base a", 7],
    model_id: ["", " model", "-model", "m".repeat(129), 7],
    model_config_sha256: ["c".repeat(63), "C".repeat(64), null],
    sandbox_profile_sha256: ["a".repeat(63), "A".repeat(64), "g".repeat(64)],
    ephemeral_pubkey_ed25519: ["ab".repeat(31), "ab".repeat(33), "AB".repeat(32)],
    issued_ts_epoch: [-1, 1.5, "1795373295"],
    expires_ts_epoch: [0, 2.5, null],
    parent_key_epoch_id: ["", " epoch", 7],
  };
  for (const [field, values] of Object.entries(cases)) for (const v of values) {
    assert.ok(verify({ ...good(), [field]: v }).some(e => e.includes(field)), `${field}=${JSON.stringify(v)} should be refused`);
  }
});

test("AgentIdentityChain: each missing field, an extra field, and an expiry not after issue are refused", () => {
  for (const f of IDENTITY_FIELDS) { const r = good(); delete r[f]; assert.ok(verify(r).some(e => e.includes(`missing ${f}`)), f); }
  assert.ok(verify({ ...good(), model_digest: "x" }).some(e => e.includes("unexpected field model_digest")), "v1's model_digest is gone");
  assert.ok(verify({ ...good(), expires_ts_epoch: 1795373295 }).some(e => e.includes("after issued")));
});

test("AgentIdentityChain: a key lives at most 24 hours, and the router checks model_id against the allowlist (EYE-D-SCH1 D6 B, D3 A)", () => {
  const at = 1795373295;
  assert.deepEqual(verify({ ...good(), issued_ts_epoch: at, expires_ts_epoch: at + 86400 }), [], "exactly 24 hours");
  assert.ok(verify({ ...good(), issued_ts_epoch: at, expires_ts_epoch: at + 86401 }).some(e => e.includes("at most 86400")), "one second over");
  assert.match(identity.properties.expires_ts_epoch.description, /86,400 s/);
  assert.match(identity.properties.expires_ts_epoch.description, /D6 B/);
  assert.match(identity.properties.model_id.description, /allowlist/);
  assert.match(identity.properties.model_id.description, /D3 A/);
});

test("AgentIdentityChain: a LOCAL_VPC identity must state its base-weight lineage (EYE-D-SCH5 A)", () => {
  assert.ok(verify({ ...rotated(), base_weight_lineage: null }).some(e => e.includes("base_weight_lineage")));
  assert.deepEqual(identity.if, { required: ["provider_lab"], properties: { provider_lab: { const: "LOCAL_VPC" } } });
});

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

test("AgentIdentityChain: a leading or trailing line ending on any patterned field is refused (regression, 8d69c55)", () => {
  for (const f of WIRE_FIELDS) {
    for (const [name, ending] of Object.entries(LINE_ENDINGS)) {
      assert.ok(verify({ ...rotated(), [f]: rotated()[f] + ending }).some(e => e.includes(f)), `${f} + ${name}`);
    }
    assert.ok(verify({ ...rotated(), [f]: "\n" + rotated()[f] }).some(e => e.includes(f)), `${f} with a leading LF`);
  }
});

const PY = spawnSync("python3", ["-I", "-c", "import jsonschema"], { encoding: "utf8" });
test("AgentIdentityChain: Python jsonschema agrees on every case (cross-implementation)", { skip: PY.status !== 0 ? "python3 with jsonschema is not installed" : false }, () => {
  const cases = [
    { name: "valid rotated", record: rotated(), expect: true },
    { name: "valid first epoch", record: good(), expect: true },
    { name: "unknown property", record: { ...rotated(), signature: "x" }, expect: false },
    { name: "v1 seat role", record: { ...rotated(), seat_role: "CLAUDE" }, expect: false },
    { name: "unknown lab", record: { ...rotated(), provider_lab: "META" }, expect: false },
    { name: "LOCAL_VPC without a lineage", record: { ...rotated(), base_weight_lineage: null }, expect: false },
    { name: "frontier lab without a lineage", record: { ...rotated(), provider_lab: "GOOGLE", base_weight_lineage: null }, expect: true },
    { name: "upper-case lineage", record: { ...rotated(), base_weight_lineage: "Llama" }, expect: false },
    ...IDENTITY_FIELDS.map(f => { const r = rotated(); delete r[f]; return { name: `missing ${f}`, record: r, expect: false }; }),
    ...WIRE_FIELDS.flatMap(f => Object.entries(LINE_ENDINGS).map(([n, e]) => ({ name: `${f} + ${n}`, record: { ...rotated(), [f]: rotated()[f] + e }, expect: false }))),
  ];
  const run = spawnSync("python3", ["-I", join(ROOT, "tests/cross/jsonschema_check.py"), join(ROOT, "schemas/drafts/agent_identity_chain.v1.json")], { input: JSON.stringify(cases), encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  const out = JSON.parse(run.stdout);
  for (const c of cases) {
    assert.equal(out[c.name], c.expect, `python jsonschema: ${c.name}`);
    assert.equal(verify(c.record).length === 0, c.expect, `node: ${c.name}`);
  }
});

test("mini-schema refuses a keyword it does not implement, and implements allOf, contains and the signature annotation", () => {
  assert.throws(() => check({ type: "string", format: "uuid" }, "x"), /does not implement "format"/);
  assert.throws(() => check({ type: "string", "x-other": 1 }, "x"), /does not implement "x-other"/);
  assert.deepEqual(check({ type: "string", "x-seraphim-signature": { field: "s" } }, "x"), [], "an annotation never changes a verdict");
  const both = { allOf: [{ minimum: 1 }, { maximum: 3 }] };
  assert.deepEqual(check(both, 2), []);
  assert.equal(check(both, 0).length, 1); assert.equal(check(both, 4).length, 1);
  const vpc = { type: "array", contains: { const: "LOCAL_VPC" } };
  assert.deepEqual(check(vpc, ["OPENAI", "LOCAL_VPC"]), []);
  assert.equal(check(vpc, ["OPENAI"]).length, 1); assert.equal(check(vpc, []).length, 1);
  assert.deepEqual(check({ contains: { const: 1 } }, "not an array"), [], "contains applies to arrays only");
});
