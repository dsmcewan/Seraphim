// The roster amendment that adds xAI (The Eye's Final Decision EYE-D-THIRD-LAB, 2026-11-23; board ticket ROSTER-XAI).
// The entry is a proposal: xAI pending The Eye's attestation, with no model ids or retention agreement chosen for The
// Eye. amend.mjs builds the next version from an Eye-signed previous version only, chained by its full digest, and
// signs nothing. Every key here is a test key; The Eye's key comes from the key ceremony (EYE-03).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { generateKeyPairSync, sign } from "node:crypto";
import { signedBytes } from "../schemas/drafts/signed-bytes.mjs";
import { SCHEMA, verifyAllowlist, blockersToSign, verifySignature, verifyAmendment, digest, approvedUnits, urlRefusal } from "../proposals/router-allowlist/allowlist.mjs";
import { amend } from "../proposals/router-allowlist/amend.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "proposals/router-allowlist");
const PROPOSED = JSON.parse(readFileSync(join(DIR, "allowlist.proposed.json"), "utf8"));
const XAI = JSON.parse(readFileSync(join(DIR, "amendments/xai.lab.json"), "utf8"));
const clone = v => JSON.parse(JSON.stringify(v));
const keys = () => { const k = generateKeyPairSync("ed25519"); return { ...k, hex: k.publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex") }; };
const signed = (d, k) => ({ ...d, eye_sig_ed25519: sign(null, signedBytes(SCHEMA, d), k.privateKey).toString("hex") });
const attest = (l, model) => { l.status = "APPROVED"; l.zero_retention.agreement_ref = `example zero-retention agreement for ${l.provider_lab}, test only`; l.endpoints[0].model_ids = [model]; return l; };
// A version 1 as The Eye might sign it: the proposed roster with every lab attested (example values, test key).
const signedV1 = k => { const d = clone(PROPOSED); for (const l of d.labs) attest(l, `example-${l.provider_lab.toLowerCase()}-model`); return signed(d, k); };
const LATER = PROPOSED.issued_ts_epoch + 86400;

test("the xAI entry: lab XAI at xAI's documented API, pending The Eye, with no model or agreement chosen for The Eye", () => {
  assert.deepEqual(Object.keys(XAI).sort(), ["endpoints", "provider_lab", "status", "vpc_checkpoints", "zero_retention"]);
  assert.equal(XAI.provider_lab, "XAI");
  assert.equal(XAI.status, "PENDING_ATTESTATION", "only The Eye approves a lab");
  assert.deepEqual(XAI.endpoints, [{ endpoint_id: "xai-api", base_url: "https://api.x.ai/v1", model_ids: [] }]);
  assert.equal(urlRefusal(XAI.endpoints[0].base_url), null);
  assert.deepEqual(XAI.vpc_checkpoints, []);
  assert.deepEqual(XAI.zero_retention, { required: true, agreement_ref: null, attested_by: "THE_EYE" }, "no seat attests a contract");
  assert.equal(PROPOSED.labs.some(l => l.provider_lab === "XAI"), false, "version 1 stays EYE-02 A: xAI comes by amendment");
});

test("amend builds version 2 from a signed version 1: the three labs unchanged, xAI added, chained by full digest, unsigned and valid", () => {
  const k = keys(), v1 = signedV1(k);
  assert.equal(verifySignature(v1, k.hex), true);
  const v2 = amend(v1, { add: [XAI], issuedTsEpoch: LATER, publicKeyHex: k.hex });
  assert.equal(v2.version, 2);
  assert.equal(v2.supersedes_sha256, digest(v1), "the digest of the signed version, signature included");
  assert.equal(v2.eye_sig_ed25519, null, "amend signs nothing");
  assert.deepEqual(v2.labs.slice(0, 3), v1.labs, "the labs already approved are carried unchanged");
  assert.deepEqual(v2.labs[3], XAI);
  assert.deepEqual([v2.allowlist_id, v2.quorum, v2.task_domains, v2.issued_ts_epoch], [v1.allowlist_id, v1.quorum, v1.task_domains, LATER]);
  assert.deepEqual(verifyAllowlist(v2), []);
  assert.deepEqual(verifyAmendment(v1, v2), []);
  assert.ok(blockersToSign(v2).includes("XAI: PENDING_ATTESTATION, needs zero-retention agreement reference and approved model ids; The Eye sets APPROVED"));
  assert.equal(approvedUnits(v2).includes("lab:XAI"), false, "pending: xAI counts toward no quorum yet");
});

test("once The Eye attests xAI and signs version 2, xAI counts as a third lab and the chain verifies", () => {
  const k = keys(), v1 = signedV1(k);
  const draft = amend(v1, { add: [XAI], issuedTsEpoch: LATER, publicKeyHex: k.hex });
  attest(draft.labs.find(l => l.provider_lab === "XAI"), "example-xai-model");
  const v2 = signed(draft, k);
  assert.equal(verifySignature(v2, k.hex), true);
  assert.deepEqual(verifyAllowlist(v2), []);
  assert.deepEqual(verifyAmendment(v1, v2), []);
  assert.deepEqual(approvedUnits(v2), ["lab:ANTHROPIC", "lab:GOOGLE", "lab:OPENAI", "lab:XAI"]);
  // Re-signing or editing version 1 afterwards breaks the chain (AL1).
  const edited = signed({ ...clone(v1), eye_sig_ed25519: null, task_domains: ["code.review"] }, k);
  assert.match(verifyAmendment(edited, v2).join(" "), /supersedes_sha256 is not the digest/);
});

test("amend refuses: an unsigned or wrongly signed previous version, a lab already listed, an invalid entry, an issue time not after", () => {
  const k = keys(), v1 = signedV1(k), opts = { add: [XAI], issuedTsEpoch: LATER, publicKeyHex: k.hex };
  assert.throws(() => amend({ ...v1, eye_sig_ed25519: null }, opts), /AMEND_PREVIOUS_UNSIGNED/);
  assert.throws(() => amend(v1, { ...opts, publicKeyHex: keys().hex }), /AMEND_PREVIOUS_SIGNATURE/);
  assert.throws(() => amend(v1, { ...opts, publicKeyHex: "not hex" }), /AMEND_PREVIOUS_SIGNATURE/);
  const withXai = signed({ ...clone(v1), eye_sig_ed25519: null, labs: [...clone(v1).labs, attest(clone(XAI), "example-xai-model")] }, k);
  assert.throws(() => amend(withXai, opts), /AMEND_LAB_PRESENT: XAI/);
  assert.throws(() => amend(v1, { ...opts, add: [] }), /AMEND_NOTHING/);
  assert.throws(() => amend(v1, { ...opts, add: [{ ...XAI, endpoints: [{ ...XAI.endpoints[0], base_url: "https://127.1/v1" }] }] }), /AMEND_INVALID/);
  assert.throws(() => amend(v1, { ...opts, issuedTsEpoch: v1.issued_ts_epoch }), /AMEND_INVALID.*issued_ts_epoch/);
  assert.throws(() => amend(v1, { ...opts, issuedTsEpoch: undefined }), /AMEND_ISSUED/);
});

test("the CLI writes version 2 that allowlist.mjs check accepts against the previous version", () => {
  const k = keys(), dir = mkdtempSync(join(tmpdir(), "seraphim-amend-"));
  const v1File = join(dir, "v1.json"), v2File = join(dir, "v2.json");
  writeFileSync(v1File, JSON.stringify(signedV1(k), null, 2));
  const run = spawnSync(process.execPath, [join(DIR, "amend.mjs"), v1File, "--add", join(DIR, "amendments/xai.lab.json"), "--issued", String(LATER), "--pubkey", k.hex, "--out", v2File], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  const chk = spawnSync(process.execPath, [join(DIR, "allowlist.mjs"), "check", v2File, "--previous", v1File], { encoding: "utf8" });
  const out = JSON.parse(chk.stdout);
  assert.deepEqual([chk.status, out.valid, out.signed, out.errors], [0, true, false, []]);
  assert.ok(out.blockers_to_sign.some(b => b.startsWith("XAI: PENDING_ATTESTATION")));
  const bad = spawnSync(process.execPath, [join(DIR, "amend.mjs"), v1File, "--add", join(DIR, "amendments/xai.lab.json"), "--issued", String(LATER), "--pubkey", keys().hex], { encoding: "utf8" });
  assert.equal(bad.status, 1); assert.match(bad.stderr, /AMEND_PREVIOUS_SIGNATURE/);
});
