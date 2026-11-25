Read [AGENTS.md](../../../AGENTS.md) first.

Base commit `68106067bd103ee20ca8783e3266d30ae217c354`.

# EYE-SIGN-BYTES

Codex dispatches Google's implementer seat for ticket 6 of 10 under EYE-D-BATCH11.

## Ground rules

- Stay inside the write cone.
- Never touch `controller/`, `telos/`, `src/router/`, `router/allowlist.json`, `OWNERSHIP.json`, or `schemas/frozen/`.
- Nobody validates their own work. Leave validation and acceptance to the independent seats.
- No secrets in any file.
- No model identifier in a commit message.
- Flag the validation briefs that pin `allowlist.mjs` and `gate.mjs` (VAL-ALLOWLIST, VAL-GATE) for re-pinning after the fix commit. Their brief edits are outside the write cone.

## SEAT PLAN

You are seated as the builder for this one ticket, through the SDK's file tools. This is not a fact-check. Do not verify the ticket, the decisions it quotes, the history of these files or the board. Everything you need is in this brief, and the facts it states are given. Do not run `git log`, `git show`, `grep -r`, `find` or any search over the repository or its history: each one costs a model call, and a seat in the previous batch spent 25 of them searching and wrote nothing. Your first tool call is the edit, made with the file tools, that creates the test file (step 1). If something looks missing, say so in your final response; do not go looking for it. Your first request may think for several minutes; that is allowed, but decide quickly after it.

Write with the file tools (create a file, edit a file). Use `run_command` only to run the tests named below and to commit. If a file tool fails twice on the same change, write the same change with one `run_command` that runs a small python3 script, and say in your final response that you did. Never write a test that starts itself, clones the repository into itself, or runs the file it lives in.

Budget at most 16 tool calls.

Do not run npm test. Do not start a background process. For each `node --test` call, set `WaitMsBeforeAsync` to 300000 in the `run_command` arguments so the call returns when the command finishes. Never poll with `ps` or `sleep`. The host runs the full suites. Every tool call and every wait costs one of 40 model calls.

If a step fails twice, stop and say what failed; do not try other approaches.

What to build: a `bytes` command in `proposals/router-allowlist/allowlist.mjs` and one in `proposals/acceptance-gate/gate.mjs` (for a decision and for a checkpoint) that write to a file the exact bytes The Eye signs for a record: `signedBytes(schema, record)` from `schemas/drafts/signed-bytes.mjs` (the domain line `seraphim-sig-v1`, the schema id and the canonical JSON), so the file can be carried to the ceremony machine and signed with `openssl pkeyutl -rawin`. The command validates the record against its schema first and, if it does not match, writes nothing and exits nonzero. Follow how each file already dispatches its CLI commands (both files are in this brief). Tests use throwaway keys.

1. Create `tests/eye-sign-bytes.test.mjs` with the three acceptance tests under "Tests to write first", for both files: (a) the bytes the command writes equal `signedBytes(schema, record)` exactly; (b) a signature made over those bytes with a throwaway Ed25519 key (use `openssl pkeyutl -rawin -sign` when `openssl` is on the PATH, and Node's `crypto.sign` otherwise, and name which one ran) passes `allowlist.mjs`'s check and the gate's `verifyDecision`, while a signature over any other bytes (the same record without the domain line) fails; (c) a record that does not match its schema is refused and no file is written. Use the helper patterns of `tests/router-allowlist.test.mjs` and `tests/acceptance-gate.test.mjs`, which are in this brief; do not edit those two files.
2. Run `node --test tests/eye-sign-bytes.test.mjs` once. Expect red because the commands do not exist yet.
3. Add the `bytes` command to `proposals/router-allowlist/allowlist.mjs` and to `proposals/acceptance-gate/gate.mjs` with the edit-file tool (at most four calls in all).
4. Run `node --test tests/eye-sign-bytes.test.mjs` once. Expect green. If a case fails, fix it with at most two edit calls and run it once more.
5. Run `node --test tests/router-allowlist.test.mjs tests/acceptance-gate.test.mjs tests/eye-sign-bytes.test.mjs` once. Expect green: the first two are the files you edited the code of. Do not run the mutation of the second acceptance test yourself; the board writer does.
6. Run `git checkout -b batch11/EYE-SIGN-BYTES`, `git add -- proposals/router-allowlist/allowlist.mjs proposals/acceptance-gate/gate.mjs tests/eye-sign-bytes.test.mjs`, then `git -c user.name='Seraphim batch11 seat' -c user.email='seat@batch11.invalid' commit -m 'Add a bytes command that writes the exact bytes The Eye signs'`. The jail has no Git identity, so the `-c` flags are required. Do not push. Leave nothing uncommitted. After the commit run `node --test tests/eye-sign-bytes.test.mjs` once more (the repository is now on a named branch).
7. Run `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets EYE-SIGN-BYTES --files proposals/router-allowlist/allowlist.mjs,proposals/acceptance-gate/gate.mjs,tests/eye-sign-bytes.test.mjs --lab GOOGLE` and return its JSON. Read the script header first if the arguments fail.
8. In your final response, include a result note listing what changed, each command you ran with its exit code, which signer the signature test used, and what remains NOT_ESTABLISHED. Flag that VAL-ALLOWLIST's and the gate validation brief's pins of the two source files need re-pinning to the fix commit.

If you cannot finish within the cap, say which steps are unfinished. Do not ask for more calls.

## Title

Print the exact bytes The Eye signs, for the allowlist and the gate's decisions

## Board note

its tests use throwaway keys, so it can be built and validated before the ceremony

## Goal

a command that writes, to a file, the exact bytes The Eye signs for a record: seraphim-sig-v1, the schema id and the canonical JSON (schemas/drafts/signed-bytes.mjs), so the file can be carried to the ceremony machine and signed with openssl pkeyutl -rawin

## Files

- proposals/router-allowlist/allowlist.mjs (a bytes command)
- proposals/acceptance-gate/gate.mjs (a bytes command for a decision and a checkpoint)
- tests for both

## Tests to write first

- the bytes the command writes for a record equal signedBytes(schema, record) exactly
- a signature made by OpenSSL over those bytes, given as hex, passes allowlist.mjs check and the gate's verifyDecision; a signature over any other bytes fails
- the command refuses a record that does not match its schema, writing nothing

## Write cone

- proposals/router-allowlist/allowlist.mjs
- proposals/acceptance-gate/gate.mjs
- tests/eye-sign-bytes.test.mjs

The board gives this ticket's write cone as the sentence "the files above only" and its tests as "tests for both" without a path. The board writer's reading, recorded as B11-3: the two source files the ticket names, plus one new test file, `tests/eye-sign-bytes.test.mjs`, which covers both; the two existing test files are sources in this brief and are not edited.

## Measure

the tests pass, and writing the bytes without the domain line turns the second one red

## Send back

a completion packet naming EYE-SIGN-BYTES

## NOT_ESTABLISHED

- nothing about The Eye's device; the command runs on a networked machine and only its output file travels

## proposals/router-allowlist/allowlist.mjs (c44cb60075c22428d1803e67216dbef94e0c31ab)

```mjs
#!/usr/bin/env node
// The router allowlist verifier (ALLOWLIST-DRAFT; EYE-02 option A). activation_authority: NONE.
//
// verifyAllowlist(doc)       the schema, then what JSON Schema cannot say: each lab once, each base_url agreeing with
//                            the platform's URL parser, endpoint and checkpoint ids unique, version 1 exactly when nothing is superseded, and a signed roster meeting its quorum.
// blockersToSign(doc)        what still stands between this document and The Eye's signature.
// verifySignature(doc, hex)  the Ed25519 signature against a raw 32-byte public key (hex), over the EYE-D-SIGBYTES B bytes.
// verifyAmendment(prev, next) next replaces prev: same roster id, version + 1, and supersedes_sha256 = digest(prev).
// digest(doc)                SHA-256 of the full canonical bytes, signature included: what an amendment chains to.
//
// CLI: node proposals/router-allowlist/allowlist.mjs check FILE [--pubkey HEX] [--previous FILE]
import { readFileSync } from "node:fs";
import { createHash, createPublicKey, verify } from "node:crypto";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { check } from "../../tests/lib/mini-schema.mjs";
import { signedBytes, canonical } from "../../schemas/drafts/signed-bytes.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
export const SCHEMA = JSON.parse(readFileSync(join(HERE, "router_allowlist.v1.json"), "utf8"));
const FRONTIER = new Set(["OPENAI", "ANTHROPIC", "GOOGLE", "XAI"]);

export const digest = doc => createHash("sha256").update(canonical(doc), "utf8").digest("hex");

const dupes = xs => [...new Set(xs.filter((x, i) => xs.indexOf(x) !== i))];

/** The distinct units a quorum counts among APPROVED labs: each frontier lab once, and each distinct lineage of an
 *  approved LOCAL_VPC checkpoint once (EYE-D-SCH5 A). */
export function approvedUnits(doc) {
  const units = new Set();
  for (const l of doc.labs ?? []) {
    if (l?.status !== "APPROVED") continue;
    if (FRONTIER.has(l.provider_lab)) units.add(`lab:${l.provider_lab}`);
    else for (const c of l.vpc_checkpoints ?? []) units.add(`lineage:${c.base_weight_lineage}`);
  }
  return [...units].sort();
}

/** Why a base_url is refused beyond the schema's pattern, or null. The pattern is one reading of a URL; the platform's
 *  parser is the one a proxy will use. They must agree: the URL must parse, and its parsed form must be its own text.
 *  Kept from the reflection experiment ownership/parsed-url (2026-11-23), which found the pattern admits hosts such as
 *  0x7f.0.0.1 and 127.1 (parsed as 127.0.0.1), 010.010.010.010 (parsed as 8.8.8.8) and ports that cannot exist. */
export function urlRefusal(u) {
  if (typeof u !== "string") return null;   // the schema reports a wrong type
  let x; try { x = new URL(u); } catch { return "does not parse as a URL"; }
  if (x.protocol !== "https:" || x.username || x.password || x.search || x.hash) return "is not a plain https URL";
  const parsed = x.origin + (x.pathname === "/" && !u.endsWith("/") ? "" : x.pathname);
  if (parsed !== u) return `parses as ${parsed}, not as written`;
  if (/^[0-9]+$/.test(x.hostname.split(".").at(-1))) return "names an IP address, not a DNS name (AL9)";
  return null;
}

export function verifyAllowlist(doc) {
  const errors = check(SCHEMA, doc);
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) return errors;
  const labs = Array.isArray(doc.labs) ? doc.labs.filter(l => l && typeof l === "object") : [];
  for (const d of dupes(labs.map(l => l.provider_lab))) errors.push(`$.labs: ${d} is listed more than once`);
  for (const l of labs) for (const e of Array.isArray(l.endpoints) ? l.endpoints : []) { const why = urlRefusal(e?.base_url); if (why) errors.push(`$.labs: base_url ${e.base_url} ${why}`); }
  for (const d of dupes(labs.flatMap(l => (Array.isArray(l.endpoints) ? l.endpoints : []).map(e => e?.endpoint_id)))) errors.push(`$.labs: endpoint_id ${d} is used more than once`);
  for (const d of dupes(labs.flatMap(l => (Array.isArray(l.vpc_checkpoints) ? l.vpc_checkpoints : []).map(c => c?.checkpoint_id)))) errors.push(`$.labs: checkpoint_id ${d} is used more than once`);
  for (const d of dupes(labs.flatMap(l => (Array.isArray(l.vpc_checkpoints) ? l.vpc_checkpoints : []).map(c => c?.weights_sha256)))) errors.push(`$.labs: weights_sha256 ${d} is pinned more than once`);
  if (Number.isInteger(doc.version) && "supersedes_sha256" in doc && ((doc.version === 1) !== (doc.supersedes_sha256 === null))) {
    errors.push("$: supersedes_sha256 is null exactly on version 1");
  }
  if (typeof doc.eye_sig_ed25519 === "string" && Number.isInteger(doc.quorum?.min_distinct_labs_build_review)) {
    const n = approvedUnits(doc).length;
    if (n < doc.quorum.min_distinct_labs_build_review) errors.push(`$: a signed roster needs ${doc.quorum.min_distinct_labs_build_review} distinct approved labs or lineages, has ${n}`);
  }
  return errors;
}

export function blockersToSign(doc) {
  const out = verifyAllowlist({ ...doc, eye_sig_ed25519: null });
  for (const l of doc.labs ?? []) {
    if (l?.status !== "PENDING_ATTESTATION") continue;
    const missing = [
      ...(l.zero_retention?.agreement_ref == null ? ["zero-retention agreement reference"] : []),
      ...((l.endpoints ?? []).some(e => !e.model_ids?.length) ? ["approved model ids"] : []),
      ...(l.provider_lab === "LOCAL_VPC" && !(l.vpc_checkpoints ?? []).length ? ["pinned checkpoints"] : []),
    ];
    out.push(`${l.provider_lab}: PENDING_ATTESTATION${missing.length ? `, needs ${missing.join(" and ")}` : ""}; The Eye sets APPROVED`);
  }
  if (Array.isArray(doc.task_domains) && doc.task_domains.length === 0) out.push("task_domains: none listed, so no route policy can name a domain; The Eye lists the domains in use");
  const n = approvedUnits(doc).length, min = doc.quorum?.min_distinct_labs_build_review ?? 2;
  if (n < min) out.push(`quorum: ${n} distinct approved labs or lineages, ${min} needed`);
  return out;
}

const SPKI_ED25519 = Buffer.from("302a300506032b6570032100", "hex");
export function verifySignature(doc, publicKeyHex) {
  if (typeof doc?.eye_sig_ed25519 !== "string" || !/^[0-9a-f]{64}$/.test(publicKeyHex)) return false;
  const key = createPublicKey({ key: Buffer.concat([SPKI_ED25519, Buffer.from(publicKeyHex, "hex")]), format: "der", type: "spki" });
  return verify(null, signedBytes(SCHEMA, doc), key, Buffer.from(doc.eye_sig_ed25519, "hex"));
}

export function verifyAmendment(prev, next) {
  const errors = [];
  if (next.allowlist_id !== prev.allowlist_id) errors.push("amendment: allowlist_id changed");
  if (next.version !== prev.version + 1) errors.push(`amendment: version must be ${prev.version + 1}`);
  if (next.supersedes_sha256 !== digest(prev)) errors.push("amendment: supersedes_sha256 is not the digest of the version it replaces");
  if (Number.isInteger(next.issued_ts_epoch) && Number.isInteger(prev.issued_ts_epoch) && next.issued_ts_epoch <= prev.issued_ts_epoch) errors.push("amendment: issued_ts_epoch must be after the version it replaces");
  return errors;
}

function main(argv) {
  const [cmd, file, ...rest] = argv;
  const opt = k => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : undefined; };
  if (cmd !== "check" || !file) { console.error("usage: allowlist.mjs check FILE [--pubkey HEX] [--previous FILE]"); return 2; }
  const doc = JSON.parse(readFileSync(resolve(file), "utf8"));
  const errors = verifyAllowlist(doc);
  const pub = opt("--pubkey"), prevFile = opt("--previous");
  if (prevFile) errors.push(...verifyAmendment(JSON.parse(readFileSync(resolve(prevFile), "utf8")), doc));
  const signed = typeof doc.eye_sig_ed25519 === "string";
  if (signed && !pub) errors.push("$: signed, but no --pubkey to verify it against");
  if (signed && pub && !verifySignature(doc, pub)) errors.push("$: eye_sig_ed25519 does not verify");
  const out = { valid: errors.length === 0, signed, sha256: digest(doc), approved_units: approvedUnits(doc), errors, blockers_to_sign: blockersToSign(doc) };
  console.log(JSON.stringify(out, null, 2));
  return errors.length ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
```

## proposals/acceptance-gate/gate.mjs (f095eabc7eb7278da3f8e4f2c285a4c1887e7f44)

```mjs
#!/usr/bin/env node
// Seraphim acceptance gate -- PROPOSAL, activation_authority: NONE (see README.md beside this file).
//
// A candidate is accepted only when all of these hold, checked here and again on every replay:
//   1. the candidate's tree hash is re-derived from the bytes on disk (never taken from a seat's report);
//   2. a decision record names exactly that tree hash and says ACCEPT;
//   3. the decision is signed with Ed25519 by the one trusted, pinned public key;
//   4. the acceptance log it would extend verifies end to end (chain, signatures, no torn tail).
// Anything missing, malformed or mismatched is a typed refusal and nothing is recorded as accepted.
//
// Tree hash: Git's tree object id in a SHA-256 repository (git init --object-format=sha256; git add -A;
// git write-tree) over the directory as it is on disk, excluding .git entries. Regular files are 100644 or
// 100755 (owner execute bit), symlinks 120000 (the link text), directories 40000; empty directories are
// omitted, as Git omits them. Any other file type is refused.
import { createHash, createPublicKey, verify as edVerify } from "node:crypto";
import { lstatSync, readdirSync, readFileSync, readlinkSync, openSync, writeSync, fsyncSync, closeSync,
  existsSync, ftruncateSync, unlinkSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const DECISION_SCHEMA = "seraphim.acceptance.decision/v1";
export const LOG_SCHEMA = "seraphim.acceptance.log/v1";
export const KEY_SCHEMA = "seraphim.trusted-key/v1";
export const CHECKPOINT_SCHEMA = "seraphim.acceptance.checkpoint/v1";
const HEX64 = /^[0-9a-f]{64}(?![\s\S])/;
const HEX128 = /^[0-9a-f]{128}(?![\s\S])/;
const SUBJECT = /^[A-Za-z0-9][A-Za-z0-9._:/@-]{0,127}(?![\s\S])/;
const sha256 = b => createHash("sha256").update(b).digest();
const sha256hex = b => createHash("sha256").update(b).digest("hex");

export class Refusal extends Error {
  constructor(code, why, extra = {}) { super(`${code}: ${why}`); this.code = code; this.why = why; Object.assign(this, extra); }
}
const refuse = (code, why, extra) => { throw new Refusal(code, why, extra); };

// ---------------------------------------------------------------- tree hash (Git, SHA-256 object format)

function gitObject(type, body) { return sha256(Buffer.concat([Buffer.from(`${type} ${body.length}\0`), body])); }

function treeOf(dir) {
  const entries = [];
  for (const name of readdirSync(dir, { encoding: "buffer" })) {
    if (name.equals(Buffer.from(".git"))) continue;
    const p = Buffer.concat([Buffer.from(dir), Buffer.from("/"), name]);
    const st = lstatSync(p);
    if (st.isFile()) {
      entries.push({ name, mode: st.mode & 0o100 ? "100755" : "100644", id: gitObject("blob", readFileSync(p)) });
    } else if (st.isSymbolicLink()) {
      entries.push({ name, mode: "120000", id: gitObject("blob", readlinkSync(p, { encoding: "buffer" })) });
    } else if (st.isDirectory()) {
      const sub = treeOf(p);  // a Buffer path, so names that are not valid UTF-8 survive exactly
      if (sub) entries.push({ name, mode: "40000", id: sub, dir: true });
    } else {
      refuse("UNSUPPORTED_FILE", `${p.toString()} is neither a regular file, a symlink nor a directory`);
    }
  }
  if (entries.length === 0) return null;
  // Git orders entries by name bytes, comparing a directory's name as if it ended in "/".
  const key = e => e.dir ? Buffer.concat([e.name, Buffer.from("/")]) : e.name;
  entries.sort((a, b) => Buffer.compare(key(a), key(b)));
  return gitObject("tree", Buffer.concat(entries.map(e => Buffer.concat([Buffer.from(`${e.mode} `), e.name, Buffer.from([0]), e.id]))));
}

/** The candidate's tree hash, re-derived from disk: Git's SHA-256 tree id, lower-case hex. */
export function treeHash(dir) {
  const st = (() => { try { return statSync(dir); } catch { return null; } })();
  if (!st?.isDirectory()) refuse("NO_CANDIDATE", `${dir} is not a directory`);
  return (treeOf(resolve(dir)) ?? gitObject("tree", Buffer.alloc(0))).toString("hex");
}

// ---------------------------------------------------------------- canonical bytes and signatures

/** RFC 8785 (JCS) for the subset decisions use: strings, safe integers, booleans, null, arrays, objects. */
export function canonical(v) {
  if (v === null || typeof v === "boolean" || typeof v === "string") return JSON.stringify(v);
  if (typeof v === "number") {
    if (!Number.isSafeInteger(v)) refuse("NOT_CANONICAL", `only safe integers are canonical here, got ${v}`);
    return String(v);
  }
  if (Array.isArray(v)) return `[${v.map(canonical).join(",")}]`;
  if (typeof v === "object") return `{${Object.keys(v).sort().map(k => `${JSON.stringify(k)}:${canonical(v[k])}`).join(",")}}`;
  refuse("NOT_CANONICAL", `${typeof v} has no canonical form`);
}

/** The signature domain The Eye chose for every Seraphim record (EYE-D-SIGBYTES B, 2026-11-23). */
export const SIG_DOMAIN = "seraphim-sig-v1";

/** The bytes an Eye signature covers: the domain prefix, the decision schema, then the canonical decision without its
 *  signature field. The prefix binds the signature to this record type, so no other signed Seraphim record verifies as
 *  a decision. */
export function signedBytes(decision) {
  const { sig_ed25519, ...rest } = decision;
  return Buffer.from(`${SIG_DOMAIN}\n${DECISION_SCHEMA}\n${canonical(rest)}`, "utf8");
}

const SPKI_ED25519 = Buffer.from("302a300506032b6570032100", "hex");
const publicKeyOf = hex => createPublicKey({ key: Buffer.concat([SPKI_ED25519, Buffer.from(hex, "hex")]), format: "der", type: "spki" });
export const keyIdOf = hex => sha256hex(Buffer.from(hex, "hex"));

/**
 * The trusted key, from a key file, pinned by the key id the gate was configured with. A key file whose key
 * does not hash to the pinned id is refused: replacing the file does not replace the trust.
 */
export function loadTrustedKey(path, pinnedKeyId) {
  if (!pinnedKeyId) refuse("NO_TRUSTED_KEY", "no trusted key id is pinned; nothing can be accepted");
  if (!HEX64.test(pinnedKeyId)) refuse("NO_TRUSTED_KEY", "the pinned key id is not 64 lower-case hex characters");
  let k;
  try { k = JSON.parse(readFileSync(path, "utf8")); } catch (e) { refuse("NO_TRUSTED_KEY", `cannot read the trusted key file ${path}: ${e.message}`); }
  const keys = Object.keys(k ?? {}).sort().join(",");
  if (keys !== "alg,key_id,public_key_hex,schema" || k.schema !== KEY_SCHEMA || k.alg !== "ed25519" || !HEX64.test(k.public_key_hex ?? "")) {
    refuse("NO_TRUSTED_KEY", `${path} is not a ${KEY_SCHEMA} Ed25519 key file`);
  }
  const id = keyIdOf(k.public_key_hex);
  if (id !== k.key_id) refuse("KEY_PIN_MISMATCH", "the key file's key_id is not the hash of its key");
  if (id !== pinnedKeyId) refuse("KEY_PIN_MISMATCH", `the key file holds ${id}, not the pinned ${pinnedKeyId}`);
  return { keyId: id, publicKey: publicKeyOf(k.public_key_hex) };
}

const DECISION_KEYS = ["decided_ts_epoch", "decision", "key_id", "schema", "sig_ed25519", "subject", "tree_sha256"];

/** Parse and check a decision's shape and signature against the trusted key. Returns the decision. */
export function verifyDecision(decision, trusted) {
  if (!decision || typeof decision !== "object" || Array.isArray(decision)) refuse("DECISION_MALFORMED", "a decision is a JSON object");
  const keys = Object.keys(decision).sort();
  if (keys.join(",") !== DECISION_KEYS.join(",")) refuse("DECISION_MALFORMED", `a decision has exactly the fields ${DECISION_KEYS.join(", ")}; got ${keys.join(", ")}`);
  const d = decision;
  if (d.schema !== DECISION_SCHEMA) refuse("DECISION_MALFORMED", `schema must be ${DECISION_SCHEMA}`);
  if (typeof d.subject !== "string" || !SUBJECT.test(d.subject)) refuse("DECISION_MALFORMED", "subject must be an id");
  if (typeof d.tree_sha256 !== "string" || !HEX64.test(d.tree_sha256)) refuse("DECISION_MALFORMED", "tree_sha256 must be 64 lower-case hex characters");
  if (d.decision !== "ACCEPT" && d.decision !== "REFUSE") refuse("DECISION_MALFORMED", "decision must be ACCEPT or REFUSE");
  if (!Number.isSafeInteger(d.decided_ts_epoch) || d.decided_ts_epoch < 0) refuse("DECISION_MALFORMED", "decided_ts_epoch must be a non-negative integer");
  if (typeof d.key_id !== "string" || !HEX64.test(d.key_id)) refuse("DECISION_MALFORMED", "key_id must be 64 lower-case hex characters");
  if (typeof d.sig_ed25519 !== "string" || !HEX128.test(d.sig_ed25519)) refuse("DECISION_MALFORMED", "sig_ed25519 must be 128 lower-case hex characters");
  if (d.key_id !== trusted.keyId) refuse("UNTRUSTED_KEY", `the decision names key ${d.key_id}, not the pinned ${trusted.keyId}`);
  if (!edVerify(null, signedBytes(d), trusted.publicKey, Buffer.from(d.sig_ed25519, "hex"))) refuse("BAD_SIGNATURE", "the signature does not verify with the pinned key");
  return d;
}

export function readDecision(path) {
  let raw;
  try { raw = readFileSync(path, "utf8"); } catch (e) { refuse("NO_DECISION", `cannot read the decision ${path}: ${e.message}`); }
  try { return JSON.parse(raw); } catch (e) { refuse("DECISION_MALFORMED", `the decision is not JSON: ${e.message}`); }
}

// ---------------------------------------------------------------- the acceptance log

const LINE_KEYS = ["accepted_ts_epoch", "decision", "prev_sha256", "schema", "seq", "tree_sha256_rederived"];

/**
 * Verify the whole log: every line parses, chains to the one before, carries a decision that verifies with the
 * pinned key and says ACCEPT, and records a re-derived tree hash equal to the decision's. With resolveTree, each
 * accepted tree is re-derived again from its archived copy; a tree that cannot be found is a failure, not a pass.
 */
export function verifyLog(logPath, trusted, { resolveTree = null, checkpoint = null } = {}) {
  if (checkpoint) verifyCheckpoint(checkpoint, trusted);
  if (!existsSync(logPath)) { if (checkpoint) refuse("LOG_BEHIND_CHECKPOINT", `there is no log; the checkpoint records ${checkpoint.lines} line(s)`); return { ok: true, lines: 0, head: null, entries: [] }; }
  const buf = readFileSync(logPath);
  if (buf.length && buf[buf.length - 1] !== 0x0a) refuse("TORN_TAIL", "the log ends in an incomplete line (an interrupted append); nothing after the last complete line counts. Run `recover` to drop it.");
  const lines = buf.length ? buf.toString("utf8").slice(0, -1).split("\n") : [];
  if (checkpoint && lines.length < checkpoint.lines) refuse("LOG_BEHIND_CHECKPOINT", `the log has ${lines.length} line(s); the checkpoint records ${checkpoint.lines}: lines were removed from the end`);
  let prev = null;
  const entries = [];
  lines.forEach((text, i) => {
    let e;
    try { e = JSON.parse(text); } catch { refuse("LOG_INVALID", `line ${i} is not JSON`, { line: i }); }
    if (Object.keys(e ?? {}).sort().join(",") !== LINE_KEYS.join(",") || e.schema !== LOG_SCHEMA) refuse("LOG_INVALID", `line ${i} is not a ${LOG_SCHEMA} line`, { line: i });
    if (canonical(e) !== text) refuse("LOG_INVALID", `line ${i} is not in canonical form`, { line: i });
    if (e.seq !== i) refuse("LOG_INVALID", `line ${i} has seq ${e.seq}`, { line: i });
    if (e.prev_sha256 !== prev) refuse("LOG_INVALID", `line ${i} does not chain to line ${i - 1}`, { line: i });
    try { verifyDecision(e.decision, trusted); } catch (err) { refuse("LOG_INVALID", `line ${i}: ${err.message}`, { line: i }); }
    if (e.decision.decision !== "ACCEPT") refuse("LOG_INVALID", `line ${i} records a decision that is not ACCEPT`, { line: i });
    if (e.tree_sha256_rederived !== e.decision.tree_sha256) refuse("LOG_INVALID", `line ${i} records a tree that is not the decision's`, { line: i });
    if (resolveTree) {
      const dir = resolveTree(e.decision.tree_sha256);
      if (!dir) refuse("TREE_NOT_ARCHIVED", `line ${i}: tree ${e.decision.tree_sha256} is not in the archive`, { line: i });
      const again = treeHash(dir);
      if (again !== e.decision.tree_sha256) refuse("TREE_MISMATCH", `line ${i}: the archived tree re-derives to ${again}`, { line: i });
    }
    prev = sha256hex(Buffer.from(text, "utf8"));
    if (checkpoint && i === checkpoint.lines - 1 && prev !== checkpoint.head_sha256) refuse("CHECKPOINT_MISMATCH", `line ${i} is not the line the checkpoint recorded: the log was replaced or rewritten before that point`, { line: i });
    entries.push(e);
  });
  return { ok: true, lines: lines.length, head: prev, entries, checkpointed: checkpoint ? checkpoint.lines : null };
}

// ---------------------------------------------------------------- checkpoints
//
// The chain shows an edit, a deletion in the middle or a reordering. It cannot show lines cut off the END: a shorter
// log is still a valid chain. A checkpoint is The Eye's signed statement "the log had `lines` lines and its last line
// hashed to `head_sha256`", kept somewhere the log's writer cannot rewrite. A log that is shorter than a checkpoint, or
// whose line at that position is another line, is refused. (The reflection experiment gate/anchored-log, 2026-11-23.)
const CHECKPOINT_KEYS = ["head_sha256", "issued_ts_epoch", "key_id", "lines", "schema", "sig_ed25519"];

/** The bytes a checkpoint's signature covers: the same domain rule as a decision, under the checkpoint schema. */
export function checkpointSignedBytes(cp) {
  const { sig_ed25519, ...rest } = cp;
  return Buffer.from(`${SIG_DOMAIN}\n${CHECKPOINT_SCHEMA}\n${canonical(rest)}`, "utf8");
}

/** The unsigned checkpoint of a verified log, for The Eye to sign. An empty log has none. */
export function checkpointOf(log, { key_id, now = () => Math.floor(Date.now() / 1000) }) {
  if (!log.lines) refuse("CHECKPOINT_EMPTY", "an empty log has nothing to checkpoint");
  return { schema: CHECKPOINT_SCHEMA, lines: log.lines, head_sha256: log.head, issued_ts_epoch: now(), key_id };
}

/** Check a checkpoint's shape and signature with the pinned key. */
export function verifyCheckpoint(cp, trusted) {
  if (!cp || typeof cp !== "object" || Array.isArray(cp) || Object.keys(cp).sort().join(",") !== CHECKPOINT_KEYS.join(",") || cp.schema !== CHECKPOINT_SCHEMA) refuse("CHECKPOINT_MALFORMED", `a checkpoint has exactly ${CHECKPOINT_KEYS.join(", ")}`);
  if (!Number.isSafeInteger(cp.lines) || cp.lines < 1 || !HEX64.test(cp.head_sha256 ?? "") || !Number.isSafeInteger(cp.issued_ts_epoch) || cp.issued_ts_epoch < 0 || !/^[0-9a-f]{128}$/.test(cp.sig_ed25519 ?? "")) refuse("CHECKPOINT_MALFORMED", "lines, head_sha256, issued_ts_epoch or sig_ed25519 is malformed");
  if (cp.key_id !== trusted.keyId) refuse("UNTRUSTED_KEY", "the checkpoint names a key that is not the pinned key");
  if (!edVerify(null, checkpointSignedBytes(cp), trusted.publicKey, Buffer.from(cp.sig_ed25519, "hex"))) refuse("BAD_SIGNATURE", "the checkpoint's signature does not verify with the pinned key");
  return cp;
}

/** Drop an incomplete final line left by an interrupted append. Complete lines are never touched. */
export function recover(logPath) {
  if (!existsSync(logPath)) return { removed_bytes: 0 };
  const buf = readFileSync(logPath);
  if (!buf.length || buf[buf.length - 1] === 0x0a) return { removed_bytes: 0 };
  const keep = buf.lastIndexOf(0x0a) + 1;
  const fd = openSync(logPath, "r+");
  try { ftruncateSync(fd, keep); fsyncSync(fd); } finally { closeSync(fd); }
  return { removed_bytes: buf.length - keep };
}

function withLock(logPath, fn) {
  const lock = `${logPath}.lock`;
  let fd;
  try { fd = openSync(lock, "wx"); } catch { refuse("LOCKED", `${lock} exists: another acceptance is running, or one was interrupted. Inspect it before removing it.`); }
  try { return fn(); } finally { closeSync(fd); unlinkSync(lock); }
}

/**
 * The acceptance path. Returns { ok:true, code:"ACCEPTED" | "ALREADY_ACCEPTED", ... } or throws a Refusal.
 * `afterFirstHash` and `beforeAppend` are test seams: the first runs between the two tree re-derivations, the
 * second between the final re-derivation and the append. Neither can change what is checked.
 */
export function accept({ candidateDir, decisionPath, keyPath, pinnedKeyId, logPath, now = () => Math.floor(Date.now() / 1000), afterFirstHash = null, beforeAppend = null }) {
  const trusted = loadTrustedKey(keyPath, pinnedKeyId);
  return withLock(logPath, () => {
    const log = verifyLog(logPath, trusted);
    const d = verifyDecision(readDecision(decisionPath), trusted);
    if (d.decision !== "ACCEPT") refuse("DECISION_REFUSES", `the signed decision for ${d.subject} is REFUSE`);
    const first = treeHash(candidateDir);
    if (first !== d.tree_sha256) refuse("TREE_MISMATCH", `the candidate on disk is ${first}; the decision signs ${d.tree_sha256}`, { rederived: first });
    const decisionDigest = sha256hex(Buffer.from(canonical(d)));
    const seen = log.entries.find(e => sha256hex(Buffer.from(canonical(e.decision))) === decisionDigest);
    if (seen) return { ok: true, code: "ALREADY_ACCEPTED", seq: seen.seq, tree_sha256: first };
    // Re-derive once more immediately before recording: a candidate that changed during the check is refused.
    afterFirstHash?.();
    const second = treeHash(candidateDir);
    if (second !== first) refuse("CANDIDATE_CHANGED", `the candidate changed during the check (${first} then ${second})`);
    beforeAppend?.();
    const line = canonical({ schema: LOG_SCHEMA, seq: log.lines, prev_sha256: log.head, decision: d, tree_sha256_rederived: second, accepted_ts_epoch: now() }) + "\n";
    const fd = openSync(logPath, "a");
    try { writeSync(fd, line); fsyncSync(fd); } finally { closeSync(fd); }
    try { const dfd = openSync(dirname(resolve(logPath)), "r"); try { fsyncSync(dfd); } finally { closeSync(dfd); } } catch { /* directory fsync is best effort */ }
    return { ok: true, code: "ACCEPTED", seq: log.lines, tree_sha256: second, line_sha256: sha256hex(Buffer.from(line.slice(0, -1))) };
  });
}

// ---------------------------------------------------------------- CLI

function main(argv) {
  const [cmd, ...rest] = argv;
  const a = {};
  for (let i = 0; i < rest.length; i++) if (rest[i].startsWith("--")) a[rest[i].slice(2)] = rest[++i]; else (a._ ??= []).push(rest[i]);
  const out = o => process.stdout.write(JSON.stringify(o, null, 2) + "\n");
  try {
    if (cmd === "tree") { out({ tree_sha256: treeHash(a._?.[0] ?? ".") }); return 0; }
    if (cmd === "accept") {
      out(accept({ candidateDir: a.candidate, decisionPath: a.decision, keyPath: a.key, pinnedKeyId: a.pin, logPath: a.log }));
      return 0;
    }
    if (cmd === "replay") {
      const trusted = loadTrustedKey(a.key, a.pin);
      const archive = a.archive;
      let checkpoint = null;
      if (a.checkpoint) { try { checkpoint = JSON.parse(readFileSync(a.checkpoint, "utf8")); } catch (e) { refuse("CHECKPOINT_MALFORMED", `cannot read the checkpoint ${a.checkpoint}: ${e.message}`); } }
      const r = verifyLog(a.log, trusted, { ...(archive ? { resolveTree: h => existsSync(join(archive, h)) ? join(archive, h) : null } : {}), checkpoint });
      out({ ok: true, lines: r.lines, head: r.head, trees_rederived: Boolean(archive), ...(checkpoint ? { checkpointed: r.checkpointed } : {}) });
      return 0;
    }
    if (cmd === "checkpoint") { out(checkpointOf(verifyLog(a.log, loadTrustedKey(a.key, a.pin)), { key_id: a.pin })); return 0; }
    if (cmd === "recover") { out(recover(a.log)); return 0; }
  } catch (e) {
    if (e instanceof Refusal) { out({ ok: false, code: e.code, why: e.why }); return 1; }
    throw e;
  }
  process.stderr.write(`usage: gate.mjs tree DIR
       gate.mjs accept --candidate DIR --decision FILE --key KEYFILE --pin KEY_ID --log LOG
       gate.mjs replay --log LOG --key KEYFILE --pin KEY_ID [--archive DIR] [--checkpoint FILE]   (DIR/<tree_sha256>/ per accepted tree)
       gate.mjs checkpoint --log LOG --key KEYFILE --pin KEY_ID   (prints the unsigned checkpoint for The Eye to sign)
       gate.mjs recover --log LOG
exit 0: done / accepted; exit 1: refused (typed code on stdout); exit 2: usage\n`);
  return 2;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
```

## schemas/drafts/signed-bytes.mjs (ad87bcab86fc11862f48de952cbd65585a175f7a)

```mjs
// The bytes a Seraphim record's Ed25519 signature covers (EYE-D-SIGBYTES, option B, decided by The Eye 2026-11-23):
//
//   UTF-8( "seraphim-sig-v1\n" + <the schema's $id> + "\n" + JCS(record without its signature field) )
//
// JCS is RFC 8785 canonical JSON, restricted here to strings, safe integers, booleans, null, arrays and objects: a
// fractional or unsafe number has no agreed form across implementations, so it is refused, not rounded. The prefix
// binds a signature to one record type and version, so a signed mandate can never verify as a ledger line, nor a v1
// record as a later version. Each signed draft names its signature field in its "x-seraphim-signature" annotation.
export const DOMAIN = "seraphim-sig-v1";

export function canonical(v) {
  if (v === null || typeof v === "boolean" || typeof v === "string") return JSON.stringify(v);
  if (typeof v === "number") {
    if (!Number.isSafeInteger(v)) throw Error(`NOT_CANONICAL: only safe integers are signed, got ${v}`);
    return String(v);
  }
  if (Array.isArray(v)) return `[${v.map(canonical).join(",")}]`;
  // Object keys sort by UTF-16 code units, which is JavaScript's default string order (RFC 8785 section 3.2.3).
  if (typeof v === "object") return `{${Object.keys(v).sort().map(k => `${JSON.stringify(k)}:${canonical(v[k])}`).join(",")}}`;
  throw Error(`NOT_CANONICAL: ${typeof v} has no canonical form`);
}

/** The signed bytes for `record` under `schema` (a parsed draft carrying "x-seraphim-signature"). */
export function signedBytes(schema, record) {
  const a = schema?.["x-seraphim-signature"];
  if (!a || typeof a.field !== "string" || typeof schema.$id !== "string") throw Error("UNSIGNED_SCHEMA: the schema names no signature field");
  if (!record || typeof record !== "object" || Array.isArray(record)) throw Error("NOT_A_RECORD: a record is a JSON object");
  const { [a.field]: _sig, ...rest } = record;
  return Buffer.from(`${DOMAIN}\n${schema.$id}\n${canonical(rest)}`, "utf8");
}
```

## tests/router-allowlist.test.mjs (e1ed757905a236e57e152733c478e33f96a9913f)

```mjs
// ALLOWLIST-DRAFT: the router/allowlist.json schema and the proposed initial roster (EYE-02 option A, decided by The
// Eye 2026-11-23). The proposal is exactly OpenAI, Anthropic and Google, no VPC, all pending The Eye's attestation; the
// schema and verifier refuse anything that could widen dispatch; the signature uses the EYE-D-SIGBYTES B bytes; an
// amendment chains to the version it replaces; Python jsonschema gives the same schema verdicts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { generateKeyPairSync, sign } from "node:crypto";
import { check } from "./lib/mini-schema.mjs";
import { signedBytes } from "../schemas/drafts/signed-bytes.mjs";
import { urlRefusal, SCHEMA, verifyAllowlist, blockersToSign, verifySignature, verifyAmendment, digest, approvedUnits } from "../proposals/router-allowlist/allowlist.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "proposals/router-allowlist");
const PROPOSED = JSON.parse(readFileSync(join(DIR, "allowlist.proposed.json"), "utf8"));
const END = "(?![\\s\\S])";
const LINE_ENDINGS = { LF: "\n", CRLF: "\r\n", CR: "\r", LS: " ", PS: " ", NEL: "\u0085" };
const clone = v => JSON.parse(JSON.stringify(v));

// A completed roster, as The Eye might fill the proposal in. Agreement names and model ids are placeholders.
const approved = () => {
  const d = clone(PROPOSED);
  d.task_domains = ["code.build", "policy.build", "review.challenge"];
  for (const l of d.labs) {
    l.status = "APPROVED";
    l.zero_retention.agreement_ref = `example zero-retention agreement for ${l.provider_lab}, 2026-11-23`;
    l.endpoints[0].model_ids = [`example-${l.provider_lab.toLowerCase()}-model`];
  }
  return d;
};
const vpcLab = (lineages = ["example-base-a", "example-base-b"]) => ({
  provider_lab: "LOCAL_VPC", status: "APPROVED", endpoints: [],
  vpc_checkpoints: lineages.map((g, i) => ({ checkpoint_id: `ckpt-${i}`, base_weight_lineage: g, weights_sha256: String(i + 1).repeat(64), lineage_evidence: "Publisher model card and release digest." })),
  zero_retention: { required: true, agreement_ref: "Runs inside the client perimeter; no egress.", attested_by: "THE_EYE" },
});
const keys = () => { const k = generateKeyPairSync("ed25519"); return { ...k, hex: k.publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex") }; };
const signed = (d, k) => ({ ...d, eye_sig_ed25519: sign(null, signedBytes(SCHEMA, d), k.privateKey).toString("hex") });

const allPatterns = (s, at = "$") => !s || typeof s !== "object" ? [] : [
  ...(typeof s.pattern === "string" ? [[at, s.pattern]] : []),
  ...Object.entries(s.properties ?? {}).flatMap(([k, v]) => allPatterns(v, `${at}.${k}`)),
  ...allPatterns(s.items, `${at}[]`), ...allPatterns(s.if, `${at}<if>`), ...allPatterns(s.then, `${at}<then>`),
  ...(s.allOf ?? []).flatMap((b, i) => allPatterns(b, `${at}<allOf ${i}>`)),
];

test("the schema: anchored patterns at every depth, closed objects, and the EYE-D-SIGBYTES B signature", () => {
  const ps = allPatterns(SCHEMA);
  assert.ok(ps.length >= 9);
  for (const [at, p] of ps) assert.ok(p.startsWith("^") && p.endsWith(END) && !/(^|[^\\])\$/.test(p), `${at}: ${p}`);
  const closed = (s, at) => { if (s?.type === "object") assert.equal(s.additionalProperties, false, at); for (const [k, v] of Object.entries(s?.properties ?? {})) closed(v, `${at}.${k}`); if (s?.items) closed(s.items, `${at}[]`); };
  closed(SCHEMA, "$");
  assert.equal(SCHEMA["x-seraphim-signature"].field, "eye_sig_ed25519");
  assert.ok(SCHEMA["x-seraphim-signature"].signed_bytes.includes(SCHEMA.$id));
  assert.deepEqual(SCHEMA.properties.labs.items.properties.provider_lab.enum, ["OPENAI", "ANTHROPIC", "GOOGLE", "XAI", "LOCAL_VPC"]);
});

test("the proposal is EYE-02 A exactly: OpenAI, Anthropic, Google, no VPC, quorum 2, unsigned, every lab pending The Eye", () => {
  assert.deepEqual(verifyAllowlist(PROPOSED), []);
  assert.deepEqual(PROPOSED.labs.map(l => l.provider_lab), ["OPENAI", "ANTHROPIC", "GOOGLE"]);
  assert.deepEqual(PROPOSED.quorum, { min_distinct_labs_build_review: 2, require_distinct_challenger_lab: true, lineage_distinct_inside_vpc: true });
  assert.equal(PROPOSED.version, 1); assert.equal(PROPOSED.supersedes_sha256, null); assert.equal(PROPOSED.eye_sig_ed25519, null);
  for (const l of PROPOSED.labs) {
    assert.equal(l.status, "PENDING_ATTESTATION", l.provider_lab);
    assert.equal(l.zero_retention.agreement_ref, null, `${l.provider_lab}: no seat attests a contract`);
    assert.deepEqual(l.vpc_checkpoints, []); assert.deepEqual(l.endpoints[0].model_ids, [], `${l.provider_lab}: models are The Eye's to name`);
  }
  assert.deepEqual(PROPOSED.task_domains, [], "the domains in use are The Eye's to list (EYE-D-SCH5 R1 C)");
  assert.deepEqual(approvedUnits(PROPOSED), []);
  const b = blockersToSign(PROPOSED);
  assert.equal(b.length, 5);
  assert.ok(b.some(e => e.startsWith("task_domains: none listed")));
  assert.ok(b.at(-1).startsWith("quorum: 0"));
});

test("a completed roster signed with The Eye's key verifies; any edit, another key or another schema's prefix does not", () => {
  const k = keys(), d = signed(approved(), k);
  assert.deepEqual(verifyAllowlist(d), []);
  assert.deepEqual(blockersToSign(d), []);
  assert.equal(verifySignature(d, k.hex), true);
  assert.equal(verifySignature(d, keys().hex), false, "another key");
  const edited = clone(d); edited.labs[2].endpoints[0].base_url = "https://generativelanguage.googleapis.com/v1beta";
  assert.equal(verifySignature(edited, k.hex), false, "an edited endpoint");
  const added = clone(d); added.labs[0].endpoints[0].model_ids.push("another-model");
  assert.equal(verifySignature(added, k.hex), false, "an added model");
  const asMandate = { ...approved(), eye_sig_ed25519: sign(null, signedBytes(JSON.parse(readFileSync(join(ROOT, "schemas/drafts/mandate_envelope.v1.json"), "utf8")), approved()), k.privateKey).toString("hex") };
  assert.equal(verifySignature(asMandate, k.hex), false, "signed under the mandate schema's prefix");
  assert.equal(verifySignature(approved(), k.hex), false, "unsigned");
});

test("everything that could widen dispatch is refused", () => {
  const cases = {
    "a lab listed twice": d => { const l = clone(d.labs[0]); l.endpoints[0].endpoint_id = "openai-api-2"; d.labs.push(l); },
    "a frontier lab with checkpoints": d => d.labs[0].vpc_checkpoints = vpcLab().vpc_checkpoints,
    "a frontier lab with no endpoint": d => d.labs[0].endpoints = [],
    "LOCAL_VPC with an endpoint": d => d.labs.push({ ...vpcLab(), endpoints: [{ ...clone(d.labs[0].endpoints[0]), endpoint_id: "vpc-endpoint" }] }),
    "APPROVED LOCAL_VPC with no checkpoint": d => d.labs.push({ ...vpcLab(), vpc_checkpoints: [] }),
    "APPROVED without an agreement": d => d.labs[0].zero_retention.agreement_ref = null,
    "APPROVED with no model": d => d.labs[0].endpoints[0].model_ids = [],
    "zero retention not required": d => d.labs[0].zero_retention.required = false,
    "attested by a seat": d => d.labs[0].zero_retention.attested_by = "CLAUDE",
    "an unknown status": d => d.labs[0].status = "TRIAL",
    "an unknown lab": d => d.labs[0].provider_lab = "META",
    "plain http": d => d.labs[0].endpoints[0].base_url = "http://api.openai.com/v1",
    "credentials in the URL": d => d.labs[0].endpoints[0].base_url = "https://user:pw@api.openai.com/v1",
    "a query string": d => d.labs[0].endpoints[0].base_url = "https://api.openai.com/v1?key=x",
    "an upper-case host": d => d.labs[0].endpoints[0].base_url = "https://API.openai.com/v1",
    "a bare host with no dot": d => d.labs[0].endpoints[0].base_url = "https://localhost/v1",
    "a path with ..": d => d.labs[0].endpoints[0].base_url = "https://api.openai.com/../v1",
    "a trailing ..": d => d.labs[0].endpoints[0].base_url = "https://api.openai.com/v1/..",
    "a . segment": d => d.labs[0].endpoints[0].base_url = "https://api.openai.com/./v1",
    "an endpoint id reused": d => d.labs[1].endpoints[0].endpoint_id = d.labs[0].endpoints[0].endpoint_id,
    "a repeated model": d => d.labs[0].endpoints[0].model_ids.push(d.labs[0].endpoints[0].model_ids[0]),
    "quorum of one": d => d.quorum.min_distinct_labs_build_review = 1,
    "challenger rule off": d => d.quorum.require_distinct_challenger_lab = false,
    "lineage rule off": d => d.quorum.lineage_distinct_inside_vpc = false,
    "version 1 superseding something": d => d.supersedes_sha256 = "a".repeat(64),
    "version 2 superseding nothing": d => d.version = 2,
    "an unknown top-level field": d => d.note = "x",
    "an unknown lab field": d => d.labs[0].note = "x",
    "an upper-case lineage": d => d.labs.push(vpcLab(["Example-base-a", "example-base-b"])),
    "a checkpoint id reused": d => { const v = vpcLab(); v.vpc_checkpoints[1].checkpoint_id = v.vpc_checkpoints[0].checkpoint_id; d.labs.push(v); },
    "one weights digest pinned twice": d => { const v = vpcLab(); v.vpc_checkpoints[1].weights_sha256 = v.vpc_checkpoints[0].weights_sha256; d.labs.push(v); },
    "empty lineage evidence": d => { const v = vpcLab(); v.vpc_checkpoints[0].lineage_evidence = ""; d.labs.push(v); },
    "a fractional quorum": d => d.quorum.min_distinct_labs_build_review = 2.5,
    "an upper-case task domain": d => d.task_domains.push("Code.Review"),
    "a one-part task domain": d => d.task_domains.push("code"),
    "a repeated task domain": d => d.task_domains.push(d.task_domains[0]),
    "task_domains missing": d => delete d.task_domains,
  };
  for (const [n, f] of Object.entries(cases)) { const d = approved(); f(d); assert.ok(verifyAllowlist(d).length > 0, n); }
});

test("a signed roster must meet its quorum, counting each approved frontier lab and each distinct VPC lineage once", () => {
  const sig = d => ({ ...d, eye_sig_ed25519: "ab".repeat(64) });
  const one = approved(); one.labs = one.labs.slice(0, 1);
  assert.ok(verifyAllowlist(sig(one)).some(e => e.includes("has 1")), "one lab");
  assert.deepEqual(verifyAllowlist(one), [], "an unsigned draft may be short; blockersToSign says so");
  assert.ok(blockersToSign(one).some(e => e.startsWith("quorum: 1")));
  const pending = approved(); pending.labs[1].status = "PENDING_ATTESTATION"; pending.labs[2].status = "SUSPENDED";
  assert.ok(verifyAllowlist(sig(pending)).some(e => e.includes("has 1")), "pending and suspended labs do not count");
  const vpc = { ...approved(), labs: [vpcLab()] };
  assert.deepEqual(approvedUnits(vpc), ["lineage:example-base-a", "lineage:example-base-b"]);
  assert.deepEqual(verifyAllowlist(sig(vpc)), [], "VPC-only, two lineages");
  const sameLineage = { ...approved(), labs: [vpcLab(["example-base-a", "example-base-a"])] };
  assert.ok(verifyAllowlist(sig(sameLineage)).some(e => e.includes("has 1")), "two checkpoints of one lineage are one");
  const three = approved(); three.quorum.min_distinct_labs_build_review = 4;
  assert.ok(verifyAllowlist(sig(three)).some(e => e.includes("needs 4")));
});

test("an amendment chains to the exact signed version it replaces", () => {
  const k = keys(), v1 = signed(approved(), k);
  const v2 = () => { const d = clone(v1); d.version = 2; d.supersedes_sha256 = digest(v1); d.issued_ts_epoch = v1.issued_ts_epoch + 86400; d.labs.push({ ...vpcLab(), status: "PENDING_ATTESTATION" }); d.eye_sig_ed25519 = null; return signed(d, k); };
  assert.deepEqual(verifyAllowlist(v2()), []);
  assert.deepEqual(verifyAmendment(v1, v2()), []);
  assert.equal(verifySignature(v2(), k.hex), true);
  const resigned = { ...v1, eye_sig_ed25519: signed({ ...approved(), issued_ts_epoch: v1.issued_ts_epoch }, keys()).eye_sig_ed25519 };
  assert.ok(verifyAmendment(resigned, v2()).some(e => e.includes("digest")), "the digest covers v1's signature");
  for (const [n, f, frag] of [["a skipped version", d => d.version = 3, "version"], ["a new roster id", d => d.allowlist_id = "other", "allowlist_id"], ["an earlier issue time", d => d.issued_ts_epoch = v1.issued_ts_epoch, "issued_ts_epoch"]]) {
    const d = v2(); f(d); assert.ok(verifyAmendment(v1, d).some(e => e.includes(frag)), n);
  }
});

const PATCHED = {
  allowlist_id: (d, v) => d.allowlist_id = v, task_domain: (d, v) => d.task_domains = [v], endpoint_id: (d, v) => d.labs[0].endpoints[0].endpoint_id = v, base_url: (d, v) => d.labs[0].endpoints[0].base_url = v,
  model_id: (d, v) => d.labs[0].endpoints[0].model_ids = [v], checkpoint_id: (d, v) => d.labs.push({ ...vpcLab(), vpc_checkpoints: [{ ...vpcLab().vpc_checkpoints[0], checkpoint_id: v }, vpcLab().vpc_checkpoints[1]] }),
  base_weight_lineage: (d, v) => d.labs.push({ ...vpcLab(), vpc_checkpoints: [{ ...vpcLab().vpc_checkpoints[0], base_weight_lineage: v }, vpcLab().vpc_checkpoints[1]] }),
  weights_sha256: (d, v) => d.labs.push({ ...vpcLab(), vpc_checkpoints: [{ ...vpcLab().vpc_checkpoints[0], weights_sha256: v }, vpcLab().vpc_checkpoints[1]] }),
  supersedes_sha256: (d, v) => { d.version = 2; d.supersedes_sha256 = v; }, eye_sig_ed25519: (d, v) => d.eye_sig_ed25519 = v,
};
const SAMPLES = { allowlist_id: "roster", task_domain: "code.build", endpoint_id: "openai-api", base_url: "https://api.openai.com/v1", model_id: "example-model", checkpoint_id: "ckpt-0", base_weight_lineage: "example-base-a", weights_sha256: "1".repeat(64), supersedes_sha256: "a".repeat(64), eye_sig_ed25519: "ab".repeat(64) };

test("a leading or trailing line ending on any patterned value is refused, at every depth", () => {
  for (const [f, patch] of Object.entries(PATCHED)) {
    const ok = approved(); patch(ok, SAMPLES[f]);
    assert.deepEqual(check(SCHEMA, ok), [], `${f} sample`);
    for (const [n, e] of Object.entries(LINE_ENDINGS)) for (const v of [SAMPLES[f] + e, e + SAMPLES[f]]) {
      const d = approved(); patch(d, v); assert.ok(check(SCHEMA, d).length > 0, `${f} with ${n}`);
    }
  }
});

const PY = spawnSync("python3", ["-I", "-c", "import jsonschema"], { encoding: "utf8" });
test("Python jsonschema and the Node checker agree on every schema case", { skip: PY.status !== 0 ? "python3 with jsonschema is not installed" : false }, () => {
  const cases = [{ name: "proposed", record: PROPOSED }, { name: "approved", record: approved() }, { name: "vpc", record: { ...approved(), labs: [vpcLab()] } }];
  const mut = (name, f) => { const d = approved(); f(d); cases.push({ name, record: d }); };
  mut("frontier with checkpoint", d => d.labs[0].vpc_checkpoints = vpcLab().vpc_checkpoints);
  mut("frontier no endpoint", d => d.labs[0].endpoints = []);
  mut("vpc with endpoint", d => d.labs.push({ ...vpcLab(), endpoints: [{ ...clone(d.labs[0].endpoints[0]), endpoint_id: "vpc-endpoint" }] }));
  mut("approved vpc no checkpoint", d => d.labs.push({ ...vpcLab(), vpc_checkpoints: [] }));
  mut("approved no agreement", d => d.labs[0].zero_retention.agreement_ref = null);
  mut("approved no model", d => d.labs[0].endpoints[0].model_ids = []);
  mut("pending no model", d => { d.labs[0].status = "PENDING_ATTESTATION"; d.labs[0].endpoints[0].model_ids = []; d.labs[0].zero_retention.agreement_ref = null; });
  mut("http", d => d.labs[0].endpoints[0].base_url = "http://api.openai.com/v1");
  mut("query", d => d.labs[0].endpoints[0].base_url = "https://api.openai.com/v1?x=1");
  mut("port", d => d.labs[0].endpoints[0].base_url = "https://api.openai.com:8443/v1/");
  mut("dot-dot segment", d => d.labs[0].endpoints[0].base_url = "https://api.openai.com/v1/../x");
  mut("dot-prefixed segment", d => d.labs[0].endpoints[0].base_url = "https://api.openai.com/.well-known");
  mut("quorum 1", d => d.quorum.min_distinct_labs_build_review = 1);
  mut("extra field", d => d.labs[0].note = "x");
  mut("upper-case domain", d => d.task_domains = ["Code.Build"]);
  mut("five-part domain", d => d.task_domains = ["a.b.c.d.e"]);
  for (const [f, patch] of Object.entries(PATCHED)) for (const [n, e] of Object.entries(LINE_ENDINGS)) mut(`${f} + ${n}`, d => patch(d, SAMPLES[f] + e));
  const file = join(mkdtempSync(join(tmpdir(), "allowlist-")), "schema.json");
  writeFileSync(file, JSON.stringify(SCHEMA));
  const run = spawnSync("python3", ["-I", join(ROOT, "tests/cross/jsonschema_check.py"), file], { input: JSON.stringify(cases), encoding: "utf8", maxBuffer: 64 << 20 });
  assert.equal(run.status, 0, run.stderr);
  const py = JSON.parse(run.stdout);
  for (const c of cases) assert.equal(py[c.name], check(SCHEMA, c.record).length === 0, `${c.name}: python=${py[c.name]}`);
});

test("the CLI: 0 for a valid document, 1 for an invalid or unverified one, 2 for bad usage", () => {
  const cli = (...a) => spawnSync(process.execPath, [join(DIR, "allowlist.mjs"), ...a], { encoding: "utf8" });
  const r = cli("check", join(DIR, "allowlist.proposed.json"));
  assert.equal(r.status, 0, r.stdout);
  const out = JSON.parse(r.stdout);
  assert.equal(out.valid, true); assert.equal(out.signed, false); assert.equal(out.sha256, digest(PROPOSED)); assert.equal(out.blockers_to_sign.length, 5);
  const w = mkdtempSync(join(tmpdir(), "allowlist-")), k = keys(), d = signed(approved(), k);
  writeFileSync(join(w, "v1.json"), JSON.stringify(d));
  assert.equal(cli("check", join(w, "v1.json"), "--pubkey", k.hex).status, 0);
  assert.equal(cli("check", join(w, "v1.json"), "--pubkey", keys().hex).status, 1, "wrong key");
  assert.equal(cli("check", join(w, "v1.json")).status, 1, "signed but no key given");
  assert.equal(cli("nonsense").status, 2);
});

test("a base_url must agree with the platform's URL parser: hosts that parse as another address, and impossible ports, are refused", () => {
  const url = u => { const d = approved(); d.labs[0].endpoints[0].base_url = u; return { schema: check(SCHEMA, d).length === 0, verifier: verifyAllowlist(d).length === 0 }; };
  for (const u of ["https://api.openai.com/v1", "https://api.openai.com/v1/", "https://api.openai.com", "https://api.openai.com:8443/v1", "https://aiplatform.googleapis.com/v1", "https://a.b/v1/.well-known"]) {
    assert.deepEqual(url(u), { schema: true, verifier: true }, u);
  }
  // Each of these passes the schema's pattern, and is caught only by parsing.
  const caught = { "https://0x7f.0.0.1/v1": /parses as https:\/\/127\.0\.0\.1/, "https://127.1/v1": /127\.0\.0\.1/, "https://010.010.010.010/v1": /8\.8\.8\.8/, "https://api.openai.com:443/v1": /not as written/,
    "https://a.b:00443/v1": /not as written/, "https://a.b:99999/v1": /does not parse/, "https://1.2.3.256/v1": /does not parse/, "https://1.2.3.4/v1": /IP address/, "https://a.1/v1": /does not parse/ };
  for (const [u, why] of Object.entries(caught)) { assert.deepEqual(url(u), { schema: true, verifier: false }, u); assert.match(urlRefusal(u), why, u); }
  for (const u of ["https://api.openai.com/v1", "https://xn--pple-43d.com/v1"]) assert.equal(urlRefusal(u), null, u);
  assert.equal(urlRefusal(42), null, "a wrong type is the schema's to report");
  // The parser never admits what the pattern refuses: the verifier needs both.
  for (const u of ["http://api.openai.com/v1", "https://user:pw@api.openai.com/v1", "https://api.openai.com/v1?x=1", "https://API.openai.com/v1", "https://api.openai.com/../v1", "https://a-.b/v1"]) assert.equal(url(u).verifier, false, u);
});
```

## tests/acceptance-gate.test.mjs (17413c20176efb82fb157ae5c35cbf2797ef07e0)

```mjs
// The acceptance gate proposal (proposals/acceptance-gate/gate.mjs): the tree hash is Git's SHA-256 tree id
// re-derived from disk; acceptance needs a decision naming that tree, saying ACCEPT, signed by the pinned
// Ed25519 key; every refusal leaves the log byte-identical; replay re-verifies everything, from an archive too;
// an interrupted append is detected, never counted, and recoverable.
import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import { mkdtempSync, writeFileSync, mkdirSync, symlinkSync, chmodSync, readFileSync, existsSync, cpSync,
  appendFileSync, utimesSync, renameSync, rmSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync, execFileSync } from "node:child_process";
import { treeHash, accept, verifyLog, recover, canonical, signedBytes, keyIdOf, DECISION_SCHEMA, Refusal, loadTrustedKey, checkpointOf, checkpointSignedBytes, verifyCheckpoint, CHECKPOINT_SCHEMA }
  from "../proposals/acceptance-gate/gate.mjs";

const GATE = resolve(dirname(fileURLToPath(import.meta.url)), "../proposals/acceptance-gate/gate.mjs");
const tmp = () => realpathSync(mkdtempSync(join(tmpdir(), "seraphim-gate-")));

// Git as the independent reference for the tree hash: a fresh SHA-256 repository, no user or system config.
const GIT_ENV = { ...process.env, GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null", HOME: tmpdir() };
function gitTree(dir) {
  const copy = join(tmp(), "r");
  // cp -a keeps names that are not valid UTF-8 byte for byte (Node's cpSync cannot). .git entries are then removed:
  // Git never tracks them, and a planted one would break the reference repository.
  execFileSync("cp", ["-a", dir, copy]);
  execFileSync("find", [copy, "-mindepth", "1", "-name", ".git", "-prune", "-exec", "rm", "-rf", "{}", "+"]);
  const git = (...a) => execFileSync("git", a, { cwd: copy, env: GIT_ENV, encoding: "utf8" }).trim();
  git("init", "-q", "--object-format=sha256");
  git("-c", "core.excludesFile=/dev/null", "add", "-A");
  return git("write-tree");
}

function sampleTree(dir = join(tmp(), "c")) {
  mkdirSync(join(dir, "src/crypto"), { recursive: true });
  mkdirSync(join(dir, "empty/nested"), { recursive: true });
  writeFileSync(join(dir, "README.md"), "seraphim\n");
  writeFileSync(join(dir, "src/crypto/identity.mjs"), "export const x = 1;\n");
  writeFileSync(join(dir, "run.sh"), "#!/bin/sh\necho ok\n"); chmodSync(join(dir, "run.sh"), 0o755);
  writeFileSync(join(dir, "empty.txt"), "");
  for (const n of ["a", "a.b", "a-b", "a0"]) writeFileSync(join(dir, n === "a" ? "a-file" : n), n);
  mkdirSync(join(dir, "a")); writeFileSync(join(dir, "a/inner"), "dir a sorts as a/");
  writeFileSync(join(dir, "été.txt"), "unicode name\n");
  symlinkSync("src/crypto/identity.mjs", join(dir, "link"));
  return dir;
}

function keys() {
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  const hex = publicKey.export({ format: "der", type: "spki" }).subarray(12).toString("hex");
  return { hex, id: keyIdOf(hex), privateKey };
}
function keyFile(dir, k, name = "eye.pub.json") {
  const p = join(dir, name);
  writeFileSync(p, JSON.stringify({ schema: "seraphim.trusted-key/v1", alg: "ed25519", public_key_hex: k.hex, key_id: k.id }));
  return p;
}
function signDecision(k, fields) {
  const d = { schema: DECISION_SCHEMA, subject: "SCH-1", decision: "ACCEPT", decided_ts_epoch: 1795373295, key_id: k.id, ...fields };
  delete d.sig_ed25519;
  return { ...d, sig_ed25519: sign(null, signedBytes(d), k.privateKey).toString("hex") };
}

// One complete setup: a candidate, the Eye's key pinned, a signed ACCEPT for exactly the candidate's tree.
function world() {
  const w = tmp();
  const candidate = sampleTree(join(w, "candidate"));
  const eye = keys();
  const keyPath = keyFile(w, eye);
  const decisionPath = join(w, "decision.json");
  writeFileSync(decisionPath, JSON.stringify(signDecision(eye, { tree_sha256: treeHash(candidate) })));
  const logPath = join(w, "acceptance.jsonl");
  const args = { candidateDir: candidate, decisionPath, keyPath, pinnedKeyId: eye.id, logPath, now: () => 1795373400 };
  return { w, candidate, eye, keyPath, decisionPath, logPath, args, trusted: () => ({ keyPath, pin: eye.id }) };
}
const logBytes = p => existsSync(p) ? readFileSync(p) : null;
function refused(fn, code) {
  try { fn(); } catch (e) { assert.ok(e instanceof Refusal, `expected a Refusal, got ${e}`); assert.equal(e.code, code, e.message); return e; }
  assert.fail(`expected refusal ${code}, but it was accepted`);
}

test("tree hash equals git write-tree in a SHA-256 repository", () => {
  const dir = sampleTree();
  assert.equal(treeHash(dir), gitTree(dir));
  // .git is excluded, an empty root is Git's empty tree, and a name that is not valid UTF-8 is kept as bytes.
  mkdirSync(join(dir, ".git")); writeFileSync(join(dir, ".git/HEAD"), "x");
  assert.equal(treeHash(dir), gitTree(dir));
  const empty = join(tmp(), "e"); mkdirSync(empty);
  assert.equal(treeHash(empty), gitTree(empty));
  const raw = join(tmp(), "raw"); mkdirSync(raw);
  writeFileSync(Buffer.from(join(raw, "x-\xff.bin"), "latin1"), "bytes");
  assert.equal(treeHash(raw), gitTree(raw));
});

test("tree hash changes with content, mode, name, an added file or a symlink target; not with mtime", () => {
  const base = sampleTree(); const h0 = treeHash(base);
  const variants = {
    content: d => writeFileSync(join(d, "README.md"), "seraphim!\n"),
    mode: d => chmodSync(join(d, "README.md"), 0o755),
    rename: d => renameSync(join(d, "README.md"), join(d, "README.txt")),
    added: d => writeFileSync(join(d, "new"), ""),
    symlink: d => { rmSync(join(d, "link")); symlinkSync("README.md", join(d, "link")); },
    emptyFileInEmptyDir: d => writeFileSync(join(d, "empty/nested/f"), ""),
  };
  for (const [name, change] of Object.entries(variants)) {
    const d = sampleTree(); change(d);
    assert.notEqual(treeHash(d), h0, name);
    assert.equal(treeHash(d), gitTree(d), `${name} still matches git`);
  }
  const d = sampleTree(); utimesSync(join(d, "README.md"), 1, 1); mkdirSync(join(d, "another-empty-dir"));
  assert.equal(treeHash(d), h0, "mtime and empty directories do not count");
});

test("a special file is refused, and a missing candidate is refused", () => {
  const d = sampleTree();
  execFileSync("mkfifo", [join(d, "fifo")]);
  refused(() => treeHash(d), "UNSUPPORTED_FILE");
  refused(() => treeHash(join(tmp(), "nope")), "NO_CANDIDATE");
});

test("accept: a signed ACCEPT for the exact tree is recorded once; replay verifies it, from an archive too", () => {
  const W = world();
  const r = accept(W.args);
  assert.equal(r.code, "ACCEPTED"); assert.equal(r.seq, 0); assert.equal(r.tree_sha256, gitTree(W.candidate));
  const again = accept(W.args);
  assert.equal(again.code, "ALREADY_ACCEPTED");
  const lines = readFileSync(W.logPath, "utf8").trimEnd().split("\n");
  assert.equal(lines.length, 1);
  const e = JSON.parse(lines[0]);
  assert.equal(canonical(e), lines[0]);
  assert.equal(e.prev_sha256, null); assert.equal(e.tree_sha256_rederived, r.tree_sha256);
  const archive = join(W.w, "archive"); cpSync(W.candidate, join(archive, r.tree_sha256), { recursive: true, verbatimSymlinks: true });
  const cli = spawnSync(process.execPath, [GATE, "replay", "--log", W.logPath, "--key", W.keyPath, "--pin", W.eye.id, "--archive", archive], { encoding: "utf8" });
  assert.equal(cli.status, 0, cli.stdout + cli.stderr);
  assert.deepEqual(JSON.parse(cli.stdout), { ok: true, lines: 1, head: JSON.parse(JSON.stringify(verifyLogHead(W))), trees_rederived: true });
});
function verifyLogHead(W) {
  const out = spawnSync(process.execPath, [GATE, "replay", "--log", W.logPath, "--key", W.keyPath, "--pin", W.eye.id], { encoding: "utf8" });
  return JSON.parse(out.stdout).head;
}

test("every refusal stops acceptance and leaves the log byte-identical", () => {
  const W = world();
  accept(W.args);                     // one good line, so "unchanged" is checked against a non-empty log
  const before = logBytes(W.logPath);
  const other = keys();
  const tree = treeHash(W.candidate);
  const write = d => { const p = join(W.w, `d-${Math.random()}.json`); writeFileSync(p, typeof d === "string" ? d : JSON.stringify(d)); return p; };
  const good = signDecision(W.eye, { tree_sha256: tree, subject: "SCH-2" });
  const cases = [
    ["NO_TRUSTED_KEY", { pinnedKeyId: undefined }],
    ["NO_TRUSTED_KEY", { keyPath: join(W.w, "missing.json") }],
    ["KEY_PIN_MISMATCH", { keyPath: keyFile(W.w, other, "other.pub.json") }],
    ["UNTRUSTED_KEY", { decisionPath: write(signDecision(other, { tree_sha256: tree, subject: "SCH-2" })) }],
    ["UNTRUSTED_KEY", { decisionPath: write({ ...good, key_id: other.id }) }],
    ["BAD_SIGNATURE", { decisionPath: write({ ...good, subject: "SCH-3" }) }],
    ["BAD_SIGNATURE", { decisionPath: write({ ...good, decided_ts_epoch: good.decided_ts_epoch + 1 }) }],
    ["BAD_SIGNATURE", { decisionPath: write({ ...good, sig_ed25519: "00".repeat(64) }) }],
    ["BAD_SIGNATURE", { decisionPath: write({ ...good, tree_sha256: "0".repeat(64) }) }],
    ["DECISION_MALFORMED", { decisionPath: write({ ...good, note: "unsigned extra" }) }],
    ["DECISION_MALFORMED", { decisionPath: write((({ sig_ed25519, ...r }) => r)(good)) }],
    ["DECISION_MALFORMED", { decisionPath: write({ ...good, tree_sha256: tree.toUpperCase() }) }],
    ["DECISION_MALFORMED", { decisionPath: write({ ...good, decided_ts_epoch: 1.5 }) }],
    ["DECISION_MALFORMED", { decisionPath: write({ ...good, tree_sha256: tree + "\n" }) }],
    ["DECISION_MALFORMED", { decisionPath: write("{not json") }],
    ["DECISION_MALFORMED", { decisionPath: write("[]") }],
    ["NO_DECISION", { decisionPath: join(W.w, "absent.json") }],
    ["DECISION_REFUSES", { decisionPath: write(signDecision(W.eye, { tree_sha256: tree, decision: "REFUSE" })) }],
    ["TREE_MISMATCH", { decisionPath: write(signDecision(W.eye, { tree_sha256: "a".repeat(64), subject: "SCH-2" })) }],
    ["NO_CANDIDATE", { candidateDir: join(W.w, "absent") }],
  ];
  for (const [code, over] of cases) {
    refused(() => accept({ ...W.args, ...over }), code);
    assert.deepEqual(logBytes(W.logPath), before, `${code} must not touch the log`);
  }
  // The candidate edited after signing.
  writeFileSync(join(W.candidate, "README.md"), "edited after signing\n");
  const e = refused(() => accept({ ...W.args, decisionPath: write(good) }), "TREE_MISMATCH");
  assert.equal(e.rederived, treeHash(W.candidate));
  assert.deepEqual(logBytes(W.logPath), before);
});

test("a candidate that changes during the check is refused", () => {
  const W = world();
  refused(() => accept({ ...W.args, afterFirstHash: () => writeFileSync(join(W.candidate, "late"), "x") }), "CANDIDATE_CHANGED");
  assert.equal(logBytes(W.logPath), null);
});

test("the log chains, and replay refuses any edit, deletion, reordering or foreign decision", () => {
  const W = world();
  accept(W.args);
  const d2 = sampleTree(join(W.w, "candidate2")); writeFileSync(join(d2, "v2"), "2");
  const dp2 = join(W.w, "decision2.json");
  writeFileSync(dp2, JSON.stringify(signDecision(W.eye, { tree_sha256: treeHash(d2), subject: "SCH-2" })));
  assert.equal(accept({ ...W.args, candidateDir: d2, decisionPath: dp2 }).seq, 1);
  const good = readFileSync(W.logPath, "utf8");
  const [l0, l1] = good.trimEnd().split("\n");
  const check = text => { writeFileSync(W.logPath, text); return spawnSync(process.execPath, [GATE, "replay", "--log", W.logPath, "--key", W.keyPath, "--pin", W.eye.id], { encoding: "utf8" }); };
  assert.equal(check(good).status, 0);
  const e0 = JSON.parse(l0);
  const foreign = keys();
  const tampered = {
    "edited timestamp": canonical({ ...e0, accepted_ts_epoch: e0.accepted_ts_epoch + 1 }) + "\n" + l1 + "\n",
    "edited rederived tree": canonical({ ...e0, tree_sha256_rederived: "b".repeat(64) }) + "\n" + l1 + "\n",
    "first line deleted": l1 + "\n",
    "reordered": l1 + "\n" + l0 + "\n",
    "duplicated": l0 + "\n" + l0 + "\n",
    "non-canonical spacing": l0.replace(":", ": ") + "\n" + l1 + "\n",
    "foreign signer": canonical({ ...e0, decision: signDecision(foreign, { tree_sha256: e0.decision.tree_sha256 }) }) + "\n" + l1 + "\n",
    "unsigned edit of the decision": canonical({ ...e0, decision: { ...e0.decision, subject: "SCH-9" } }) + "\n" + l1 + "\n",
  };
  for (const [name, text] of Object.entries(tampered)) {
    const r = check(text);
    assert.equal(r.status, 1, `${name}: ${r.stdout}`);
    assert.equal(JSON.parse(r.stdout).code, "LOG_INVALID", name);
  }
  // A log that fails replay also stops acceptance.
  writeFileSync(W.logPath, tampered["reordered"]);
  const d3 = join(W.w, "decision3.json");
  writeFileSync(d3, JSON.stringify(signDecision(W.eye, { tree_sha256: treeHash(W.candidate), subject: "SCH-4" })));
  refused(() => accept({ ...W.args, decisionPath: d3 }), "LOG_INVALID");
});

test("archive replay re-derives every accepted tree; a missing or altered archive copy fails", () => {
  const W = world();
  const { tree_sha256 } = accept(W.args);
  const archive = join(W.w, "archive");
  const run = () => spawnSync(process.execPath, [GATE, "replay", "--log", W.logPath, "--key", W.keyPath, "--pin", W.eye.id, "--archive", archive], { encoding: "utf8" });
  mkdirSync(archive);
  assert.equal(JSON.parse(run().stdout).code, "TREE_NOT_ARCHIVED");
  cpSync(W.candidate, join(archive, tree_sha256), { recursive: true, verbatimSymlinks: true });
  assert.equal(run().status, 0);
  writeFileSync(join(archive, tree_sha256, "README.md"), "altered in the archive\n");
  assert.equal(JSON.parse(run().stdout).code, "TREE_MISMATCH");
});

test("interruption: a torn append is never counted, blocks acceptance, and recover drops only it", () => {
  const W = world();
  accept(W.args);
  const complete = readFileSync(W.logPath);
  appendFileSync(W.logPath, complete.subarray(0, 40));          // a crash part-way through the next line
  const r = spawnSync(process.execPath, [GATE, "replay", "--log", W.logPath, "--key", W.keyPath, "--pin", W.eye.id], { encoding: "utf8" });
  assert.equal(JSON.parse(r.stdout).code, "TORN_TAIL");
  const d2 = sampleTree(join(W.w, "c2")); writeFileSync(join(d2, "x"), "2");
  const dp2 = join(W.w, "d2.json"); writeFileSync(dp2, JSON.stringify(signDecision(W.eye, { tree_sha256: treeHash(d2), subject: "SCH-2" })));
  const torn = readFileSync(W.logPath);
  refused(() => accept({ ...W.args, candidateDir: d2, decisionPath: dp2 }), "TORN_TAIL");
  assert.deepEqual(readFileSync(W.logPath), torn);
  assert.deepEqual(recover(W.logPath), { removed_bytes: 40 });
  assert.deepEqual(readFileSync(W.logPath), complete, "recover keeps every complete line");
  assert.deepEqual(recover(W.logPath), { removed_bytes: 0 }, "recover on a clean log changes nothing");
  assert.equal(accept({ ...W.args, candidateDir: d2, decisionPath: dp2 }).seq, 1);
});

test("interruption: a failure just before the append records nothing and releases the lock; a held lock refuses", () => {
  const W = world();
  assert.throws(() => accept({ ...W.args, beforeAppend: () => { throw new Error("killed"); } }), /killed/);
  assert.equal(logBytes(W.logPath), null);
  assert.equal(existsSync(`${W.logPath}.lock`), false);
  assert.equal(accept(W.args).code, "ACCEPTED");
  writeFileSync(`${W.logPath}.lock`, "");
  const d2 = join(W.w, "d2.json"); writeFileSync(d2, JSON.stringify(signDecision(W.eye, { tree_sha256: treeHash(W.candidate), subject: "SCH-2" })));
  const before = logBytes(W.logPath);
  refused(() => accept({ ...W.args, decisionPath: d2 }), "LOCKED");
  assert.deepEqual(logBytes(W.logPath), before);
});

test("CLI: exit 0 accepted, 1 refused with a typed code, 2 usage", () => {
  const W = world();
  const run = (...a) => spawnSync(process.execPath, [GATE, ...a], { encoding: "utf8" });
  const base = ["--candidate", W.candidate, "--decision", W.decisionPath, "--key", W.keyPath, "--log", W.logPath];
  const noPin = run("accept", ...base);
  assert.equal(noPin.status, 1); assert.equal(JSON.parse(noPin.stdout).code, "NO_TRUSTED_KEY");
  const ok = run("accept", ...base, "--pin", W.eye.id);
  assert.equal(ok.status, 0, ok.stdout); assert.equal(JSON.parse(ok.stdout).code, "ACCEPTED");
  assert.equal(JSON.parse(run("tree", W.candidate).stdout).tree_sha256, gitTree(W.candidate));
  assert.equal(run("nonsense").status, 2);
});

test("signed bytes: the EYE-D-SIGBYTES B prefix, and a signature over the bare canonical bytes is refused", () => {
  const W = world();
  const d = signDecision(W.eye, { tree_sha256: treeHash(W.candidate), subject: "SCH-2" });
  const { sig_ed25519, ...rest } = d;
  assert.equal(signedBytes(d).toString("utf8"), `seraphim-sig-v1\n${DECISION_SCHEMA}\n${canonical(rest)}`);
  const bare = { ...rest, sig_ed25519: sign(null, Buffer.from(canonical(rest)), W.eye.privateKey).toString("hex") };
  writeFileSync(W.decisionPath, JSON.stringify(bare));
  refused(() => accept(W.args), "BAD_SIGNATURE");
  assert.equal(existsSync(W.logPath) ? readFileSync(W.logPath, "utf8") : "", "", "nothing recorded");
});

test("canonical form: sorted keys, no whitespace, only safe integers", () => {
  assert.equal(canonical({ b: 1, a: [true, null, "x\n"] }), '{"a":[true,null,"x\\n"],"b":1}');
  refused(() => canonical({ a: 1.5 }), "NOT_CANONICAL");
  refused(() => canonical({ a: 2 ** 53 }), "NOT_CANONICAL");
});

test("checkpoint: lines cut off the end pass the chain and are refused against The Eye's signed checkpoint", () => {
  const W = world();
  accept(W.args);
  const d2 = sampleTree(join(W.w, "candidate2")); writeFileSync(join(d2, "v2"), "2");
  const dp2 = join(W.w, "decision2.json"); writeFileSync(dp2, JSON.stringify(signDecision(W.eye, { tree_sha256: treeHash(d2), subject: "SCH-2" })));
  accept({ ...W.args, candidateDir: d2, decisionPath: dp2 });
  const trusted = loadTrustedKey(W.keyPath, W.eye.id), full = readFileSync(W.logPath, "utf8"), [l0] = full.trimEnd().split("\n");
  const signCp = (cp, k = W.eye) => ({ ...cp, sig_ed25519: sign(null, checkpointSignedBytes(cp), k.privateKey).toString("hex") });
  const unsigned = checkpointOf(verifyLog(W.logPath, trusted), { key_id: W.eye.id, now: () => 1795373500 });
  assert.deepEqual(Object.keys(unsigned).sort(), ["head_sha256", "issued_ts_epoch", "key_id", "lines", "schema"]); assert.equal(unsigned.lines, 2); assert.equal(unsigned.schema, CHECKPOINT_SCHEMA);
  const cp = signCp(unsigned);
  assert.equal(verifyLog(W.logPath, trusted, { checkpoint: cp }).checkpointed, 2);
  // The truncated log is a valid chain: without the checkpoint, replay accepts it.
  writeFileSync(W.logPath, l0 + "\n");
  assert.equal(verifyLog(W.logPath, trusted).lines, 1, "the stated limit: the chain alone does not show a cut tail");
  refused(() => verifyLog(W.logPath, trusted, { checkpoint: cp }), "LOG_BEHIND_CHECKPOINT");
  writeFileSync(W.logPath, ""); refused(() => verifyLog(W.logPath, trusted, { checkpoint: cp }), "LOG_BEHIND_CHECKPOINT");
  refused(() => verifyLog(join(W.w, "no-such-log.jsonl"), trusted, { checkpoint: cp }), "LOG_BEHIND_CHECKPOINT");
  // A log that grew past the checkpoint still verifies; one whose checkpointed line is another line does not.
  writeFileSync(W.logPath, full);
  const d3 = sampleTree(join(W.w, "candidate3")); writeFileSync(join(d3, "v3"), "3");
  const dp3 = join(W.w, "decision3.json"); writeFileSync(dp3, JSON.stringify(signDecision(W.eye, { tree_sha256: treeHash(d3), subject: "SCH-3" })));
  accept({ ...W.args, candidateDir: d3, decisionPath: dp3 });
  assert.equal(verifyLog(W.logPath, trusted, { checkpoint: cp }).lines, 3);
  refused(() => verifyLog(W.logPath, trusted, { checkpoint: signCp({ ...unsigned, head_sha256: "c".repeat(64) }) }), "CHECKPOINT_MISMATCH");
  // Only The Eye's checkpoint counts.
  const other = keys();
  refused(() => verifyLog(W.logPath, trusted, { checkpoint: signCp(unsigned, other) }), "BAD_SIGNATURE");
  refused(() => verifyLog(W.logPath, trusted, { checkpoint: { ...cp, lines: 1 } }), "BAD_SIGNATURE");
  refused(() => verifyCheckpoint(signCp({ ...unsigned, key_id: other.id }, other), trusted), "UNTRUSTED_KEY");
  refused(() => verifyCheckpoint(signCp(unsigned, other), trusted), "BAD_SIGNATURE");
  refused(() => verifyCheckpoint({ ...cp, lines: 1 }, trusted), "BAD_SIGNATURE");
  refused(() => verifyCheckpoint({ ...cp, note: "x" }, trusted), "CHECKPOINT_MALFORMED");
  refused(() => verifyCheckpoint({ ...unsigned, sig_ed25519: sign(null, Buffer.from(canonical(unsigned)), W.eye.privateKey).toString("hex") }, trusted), "BAD_SIGNATURE");
  refused(() => verifyCheckpoint(signCp({ ...unsigned, lines: 0 }), trusted), "CHECKPOINT_MALFORMED");
  refused(() => checkpointOf({ lines: 0, head: null }, { key_id: W.eye.id }), "CHECKPOINT_EMPTY");
  // The CLI.
  const cpPath = join(W.w, "checkpoint.json"); writeFileSync(cpPath, JSON.stringify(cp));
  const cli = (...a) => spawnSync(process.execPath, [GATE, ...a, "--key", W.keyPath, "--pin", W.eye.id], { encoding: "utf8" });
  assert.equal(JSON.parse(cli("replay", "--log", W.logPath, "--checkpoint", cpPath).stdout).checkpointed, 2);
  assert.equal(JSON.parse(cli("checkpoint", "--log", W.logPath).stdout).lines, 3);
  writeFileSync(W.logPath, l0 + "\n");
  const cut = cli("replay", "--log", W.logPath, "--checkpoint", cpPath);
  assert.equal(cut.status, 1); assert.equal(JSON.parse(cut.stdout).code, "LOG_BEHIND_CHECKPOINT");
  assert.equal(cli("replay", "--log", W.logPath).status, 0);
});
```
