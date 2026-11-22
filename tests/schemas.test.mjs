// The schema drafts (roadmap section 4) carry exactly the roadmap's fields and refuse records that break them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { check } from "./lib/mini-schema.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const load = f => JSON.parse(readFileSync(join(ROOT, "schemas/drafts", f), "utf8"));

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

test("mini-schema refuses a keyword it does not implement", () => {
  assert.throws(() => check({ type: "string", format: "uuid" }, "x"), /does not implement "format"/);
});
