// EYE-SIGN-BYTES: tests for `bytes` commands in allowlist.mjs and gate.mjs.
// Acceptance tests:
//   (a) the bytes the command writes equal signedBytes(schema, record) exactly;
//   (b) a signature made over those bytes with a throwaway Ed25519 key (use openssl
//       pkeyutl -rawin -sign when openssl is on the PATH, and Node's crypto.sign otherwise)
//       passes allowlist.mjs check and gate.mjs verifyDecision; a signature over any
//       other bytes (the same record without the domain line) fails;
//   (c) a record that does not match its schema is refused and no file is written.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync, execFileSync } from "node:child_process";
import { generateKeyPairSync, sign } from "node:crypto";
import { signedBytes, canonical } from "../schemas/drafts/signed-bytes.mjs";
import { SCHEMA as ALLOWLIST_SCHEMA } from "../proposals/router-allowlist/allowlist.mjs";
import { DECISION_SCHEMA, CHECKPOINT_SCHEMA, signedBytes as decisionSignedBytes, checkpointSignedBytes, verifyDecision, keyIdOf } from "../proposals/acceptance-gate/gate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ALLOWLIST_CLI = join(ROOT, "proposals/router-allowlist/allowlist.mjs");
const GATE_CLI = join(ROOT, "proposals/acceptance-gate/gate.mjs");

function hasOpenSSL() {
  try {
    const r = spawnSync("openssl", ["version"], { encoding: "utf8" });
    return r.status === 0;
  } catch {
    return false;
  }
}

export const OPENSSL_AVAILABLE = hasOpenSSL();
export const SIGNER_NAME = OPENSSL_AVAILABLE ? "openssl pkeyutl -rawin -sign" : "node:crypto.sign";

function signBytes(bytes, keyPair, tmpDir) {
  if (OPENSSL_AVAILABLE) {
    const keyPath = join(tmpDir, `key-${Math.random().toString(36).slice(2)}.pem`);
    const inPath = join(tmpDir, `in-${Math.random().toString(36).slice(2)}.bin`);
    const sigPath = join(tmpDir, `sig-${Math.random().toString(36).slice(2)}.sig`);
    writeFileSync(keyPath, keyPair.privateKey.export({ format: "pem", type: "pkcs8" }));
    writeFileSync(inPath, bytes);
    execFileSync("openssl", ["pkeyutl", "-rawin", "-sign", "-inkey", keyPath, "-in", inPath, "-out", sigPath]);
    return readFileSync(sigPath).toString("hex");
  }
  return sign(null, bytes, keyPair.privateKey).toString("hex");
}

function makeKeys() {
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  const hex = publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex");
  return { publicKey, privateKey, hex, id: keyIdOf(hex) };
}

function sampleAllowlist() {
  const p = join(ROOT, "proposals/router-allowlist/allowlist.proposed.json");
  const d = JSON.parse(readFileSync(p, "utf8"));
  d.task_domains = ["code.build", "policy.build", "review.challenge"];
  for (const l of d.labs) {
    l.status = "APPROVED";
    l.zero_retention.agreement_ref = `example agreement for ${l.provider_lab}`;
    l.endpoints[0].model_ids = [`example-${l.provider_lab.toLowerCase()}-model`];
  }
  return d;
}

function sampleDecision(k) {
  return {
    schema: DECISION_SCHEMA,
    subject: "SCH-1",
    decision: "ACCEPT",
    decided_ts_epoch: 1795373295,
    key_id: k.id,
    tree_sha256: "0".repeat(64),
  };
}

function sampleCheckpoint(k) {
  return {
    schema: CHECKPOINT_SCHEMA,
    lines: 3,
    head_sha256: "a".repeat(64),
    issued_ts_epoch: 1795373500,
    key_id: k.id,
  };
}

// ---------------------------------------------------------------- Test (a)
test("acceptance (a): the bytes the command writes equal signedBytes(schema, record) exactly", () => {
  const w = mkdtempSync(join(tmpdir(), "eye-bytes-a-"));
  const k = makeKeys();

  // 1. allowlist.mjs bytes
  const alDoc = sampleAllowlist();
  const alIn = join(w, "allowlist.json");
  const alOut = join(w, "allowlist.sigbytes");
  writeFileSync(alIn, JSON.stringify(alDoc));
  const rAl = spawnSync(process.execPath, [ALLOWLIST_CLI, "bytes", alIn, alOut], { encoding: "utf8" });
  assert.equal(rAl.status, 0, `allowlist.mjs bytes failed: ${rAl.stderr}`);
  const actualAlBytes = readFileSync(alOut);
  const expectedAlBytes = signedBytes(ALLOWLIST_SCHEMA, alDoc);
  assert.deepEqual(actualAlBytes, expectedAlBytes, "allowlist signedBytes mismatch");

  // 2. gate.mjs bytes for decision
  const decDoc = sampleDecision(k);
  const decIn = join(w, "decision.json");
  const decOut = join(w, "decision.sigbytes");
  writeFileSync(decIn, JSON.stringify(decDoc));
  const rDec = spawnSync(process.execPath, [GATE_CLI, "bytes", "--decision", decIn, "--out", decOut], { encoding: "utf8" });
  assert.equal(rDec.status, 0, `gate.mjs bytes --decision failed: ${rDec.stderr}`);
  const actualDecBytes = readFileSync(decOut);
  const expectedDecBytes = decisionSignedBytes(decDoc);
  assert.deepEqual(actualDecBytes, expectedDecBytes, "decision signedBytes mismatch");

  // 3. gate.mjs bytes for checkpoint
  const cpDoc = sampleCheckpoint(k);
  const cpIn = join(w, "checkpoint.json");
  const cpOut = join(w, "checkpoint.sigbytes");
  writeFileSync(cpIn, JSON.stringify(cpDoc));
  const rCp = spawnSync(process.execPath, [GATE_CLI, "bytes", "--checkpoint", cpIn, "--out", cpOut], { encoding: "utf8" });
  assert.equal(rCp.status, 0, `gate.mjs bytes --checkpoint failed: ${rCp.stderr}`);
  const actualCpBytes = readFileSync(cpOut);
  const expectedCpBytes = checkpointSignedBytes(cpDoc);
  assert.deepEqual(actualCpBytes, expectedCpBytes, "checkpoint signedBytes mismatch");
});

// ---------------------------------------------------------------- Test (b)
test("acceptance (b): signature over bytes passes allowlist.mjs check and gate.mjs verifyDecision; signature over bytes without domain line fails", () => {
  const w = mkdtempSync(join(tmpdir(), "eye-bytes-b-"));
  const k = makeKeys();

  // --- allowlist.mjs ---
  const alDoc = sampleAllowlist();
  const alIn = join(w, "allowlist.json");
  const alOut = join(w, "allowlist.sigbytes");
  writeFileSync(alIn, JSON.stringify(alDoc));
  const rAl = spawnSync(process.execPath, [ALLOWLIST_CLI, "bytes", alIn, alOut], { encoding: "utf8" });
  assert.equal(rAl.status, 0);
  const alBytes = readFileSync(alOut);

  // Good signature over written bytes
  const alSig = signBytes(alBytes, k, w);
  const alSignedDoc = { ...alDoc, eye_sig_ed25519: alSig };
  const alSignedPath = join(w, "allowlist-signed.json");
  writeFileSync(alSignedPath, JSON.stringify(alSignedDoc));
  const checkGood = spawnSync(process.execPath, [ALLOWLIST_CLI, "check", alSignedPath, "--pubkey", k.hex], { encoding: "utf8" });
  assert.equal(checkGood.status, 0, `allowlist check should succeed: ${checkGood.stdout} ${checkGood.stderr}`);

  // Bad signature over bytes without domain line: schema.$id + "\n" + canonical(rest)
  const { eye_sig_ed25519: _, ...alRest } = alDoc;
  const alBytesNoDomain = Buffer.from(`${ALLOWLIST_SCHEMA.$id}\n${canonical(alRest)}`, "utf8");
  const alBadSig = signBytes(alBytesNoDomain, k, w);
  const alBadSignedDoc = { ...alDoc, eye_sig_ed25519: alBadSig };
  const alBadSignedPath = join(w, "allowlist-bad-signed.json");
  writeFileSync(alBadSignedPath, JSON.stringify(alBadSignedDoc));
  const checkBad = spawnSync(process.execPath, [ALLOWLIST_CLI, "check", alBadSignedPath, "--pubkey", k.hex], { encoding: "utf8" });
  assert.equal(checkBad.status, 1, "allowlist check with signature without domain line must fail");

  // --- gate.mjs verifyDecision ---
  const decDoc = sampleDecision(k);
  const decIn = join(w, "decision.json");
  const decOut = join(w, "decision.sigbytes");
  writeFileSync(decIn, JSON.stringify(decDoc));
  const rDec = spawnSync(process.execPath, [GATE_CLI, "bytes", "--decision", decIn, "--out", decOut], { encoding: "utf8" });
  assert.equal(rDec.status, 0);
  const decBytes = readFileSync(decOut);

  // Good signature over written bytes
  const decSig = signBytes(decBytes, k, w);
  const decSignedDoc = { ...decDoc, sig_ed25519: decSig };
  const trusted = { keyId: k.id, publicKey: k.publicKey };
  const verified = verifyDecision(decSignedDoc, trusted);
  assert.equal(verified.subject, decDoc.subject);

  // Bad signature over bytes without domain line: DECISION_SCHEMA + "\n" + canonical(rest)
  const { sig_ed25519: __, ...decRest } = decDoc;
  const decBytesNoDomain = Buffer.from(`${DECISION_SCHEMA}\n${canonical(decRest)}`, "utf8");
  const decBadSig = signBytes(decBytesNoDomain, k, w);
  const decBadSignedDoc = { ...decDoc, sig_ed25519: decBadSig };
  assert.throws(
    () => verifyDecision(decBadSignedDoc, trusted),
    /BAD_SIGNATURE/,
    "verifyDecision with signature without domain line must fail"
  );
});

// ---------------------------------------------------------------- Test (c)
test("acceptance (c): a record that does not match its schema is refused and no file is written", () => {
  const w = mkdtempSync(join(tmpdir(), "eye-bytes-c-"));

  // 1. allowlist.mjs with invalid schema record
  const badAlDoc = {
    allowlist_id: "test",
    version: 1,
    // missing labs, quorum, issued_ts_epoch, supersedes_sha256
    invalid_field: true,
  };
  const badAlIn = join(w, "bad-allowlist.json");
  const badAlOut = join(w, "bad-allowlist.sigbytes");
  writeFileSync(badAlIn, JSON.stringify(badAlDoc));
  const rAl = spawnSync(process.execPath, [ALLOWLIST_CLI, "bytes", badAlIn, badAlOut], { encoding: "utf8" });
  assert.notEqual(rAl.status, 0, "allowlist bytes must exit nonzero on invalid schema");
  assert.equal(existsSync(badAlOut), false, "allowlist bytes must not write file on invalid schema");

  // 2. gate.mjs with invalid decision
  const badDecDoc = {
    schema: DECISION_SCHEMA,
    subject: "SCH-1",
    decision: "MAYBE", // invalid enum
    decided_ts_epoch: -5, // invalid negative epoch
    key_id: "not-a-hex",
    tree_sha256: "bad",
  };
  const badDecIn = join(w, "bad-decision.json");
  const badDecOut = join(w, "bad-decision.sigbytes");
  writeFileSync(badDecIn, JSON.stringify(badDecDoc));
  const rDec = spawnSync(process.execPath, [GATE_CLI, "bytes", "--decision", badDecIn, "--out", badDecOut], { encoding: "utf8" });
  assert.notEqual(rDec.status, 0, "gate.mjs bytes --decision must exit nonzero on invalid schema");
  assert.equal(existsSync(badDecOut), false, "gate.mjs bytes must not write file on invalid decision");

  // 3. gate.mjs with invalid checkpoint
  const badCpDoc = {
    schema: CHECKPOINT_SCHEMA,
    lines: 0, // must be >= 1
    head_sha256: "short",
    issued_ts_epoch: 123,
    key_id: "not-hex",
  };
  const badCpIn = join(w, "bad-checkpoint.json");
  const badCpOut = join(w, "bad-checkpoint.sigbytes");
  writeFileSync(badCpIn, JSON.stringify(badCpDoc));
  const rCp = spawnSync(process.execPath, [GATE_CLI, "bytes", "--checkpoint", badCpIn, "--out", badCpOut], { encoding: "utf8" });
  assert.notEqual(rCp.status, 0, "gate.mjs bytes --checkpoint must exit nonzero on invalid schema");
  assert.equal(existsSync(badCpOut), false, "gate.mjs bytes must not write file on invalid checkpoint");
});
