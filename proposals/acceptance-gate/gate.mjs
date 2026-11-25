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
  existsSync, ftruncateSync, unlinkSync, statSync, writeFileSync } from "node:fs";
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

export function validateDecisionRecord(decision) {
  if (!decision || typeof decision !== "object" || Array.isArray(decision)) refuse("DECISION_MALFORMED", "a decision is a JSON object");
  const keys = Object.keys(decision).filter(k => k !== "sig_ed25519").sort();
  const expectedKeys = DECISION_KEYS.filter(k => k !== "sig_ed25519").sort();
  if (keys.join(",") !== expectedKeys.join(",")) refuse("DECISION_MALFORMED", `a decision has exactly the fields ${DECISION_KEYS.join(", ")}; got ${Object.keys(decision).sort().join(", ")}`);
  const d = decision;
  if (d.schema !== DECISION_SCHEMA) refuse("DECISION_MALFORMED", `schema must be ${DECISION_SCHEMA}`);
  if (typeof d.subject !== "string" || !SUBJECT.test(d.subject)) refuse("DECISION_MALFORMED", "subject must be an id");
  if (typeof d.tree_sha256 !== "string" || !HEX64.test(d.tree_sha256)) refuse("DECISION_MALFORMED", "tree_sha256 must be 64 lower-case hex characters");
  if (d.decision !== "ACCEPT" && d.decision !== "REFUSE") refuse("DECISION_MALFORMED", "decision must be ACCEPT or REFUSE");
  if (!Number.isSafeInteger(d.decided_ts_epoch) || d.decided_ts_epoch < 0) refuse("DECISION_MALFORMED", "decided_ts_epoch must be a non-negative integer");
  if (typeof d.key_id !== "string" || !HEX64.test(d.key_id)) refuse("DECISION_MALFORMED", "key_id must be 64 lower-case hex characters");
  if (d.sig_ed25519 !== undefined && d.sig_ed25519 !== null && (typeof d.sig_ed25519 !== "string" || !HEX128.test(d.sig_ed25519))) refuse("DECISION_MALFORMED", "sig_ed25519 must be 128 lower-case hex characters");
  return d;
}

export function validateCheckpointRecord(cp) {
  if (!cp || typeof cp !== "object" || Array.isArray(cp)) refuse("CHECKPOINT_MALFORMED", "a checkpoint is a JSON object");
  const keys = Object.keys(cp).filter(k => k !== "sig_ed25519").sort();
  const expectedKeys = CHECKPOINT_KEYS.filter(k => k !== "sig_ed25519").sort();
  if (keys.join(",") !== expectedKeys.join(",")) refuse("CHECKPOINT_MALFORMED", `a checkpoint has exactly the fields ${CHECKPOINT_KEYS.join(", ")}; got ${Object.keys(cp).sort().join(", ")}`);
  if (cp.schema !== CHECKPOINT_SCHEMA) refuse("CHECKPOINT_MALFORMED", `schema must be ${CHECKPOINT_SCHEMA}`);
  if (!Number.isSafeInteger(cp.lines) || cp.lines < 1 || !HEX64.test(cp.head_sha256 ?? "") || !Number.isSafeInteger(cp.issued_ts_epoch) || cp.issued_ts_epoch < 0 || typeof cp.key_id !== "string" || !HEX64.test(cp.key_id)) refuse("CHECKPOINT_MALFORMED", "lines, head_sha256, issued_ts_epoch or key_id is malformed");
  if (cp.sig_ed25519 !== undefined && cp.sig_ed25519 !== null && (typeof cp.sig_ed25519 !== "string" || !/^[0-9a-f]{128}$/.test(cp.sig_ed25519))) refuse("CHECKPOINT_MALFORMED", "sig_ed25519 is malformed");
  return cp;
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
    if (cmd === "bytes") {
      let inFile = a.decision ?? a.checkpoint;
      let outFile = a.out;
      let kind = a.decision ? "decision" : (a.checkpoint ? "checkpoint" : null);
      if (a._?.length) {
        if (a._[0] === "decision" || a._[0] === "checkpoint") {
          kind ??= a._[0];
          inFile ??= a._[1];
          outFile ??= a.out ?? a._[2];
        } else {
          inFile ??= a._[0];
          outFile ??= a.out ?? a._[1];
        }
      }
      if (!inFile || !outFile) {
        process.stderr.write("usage: gate.mjs bytes (--decision FILE | --checkpoint FILE) --out OUTFILE\n");
        return 2;
      }
      let raw;
      try { raw = readFileSync(resolve(inFile), "utf8"); } catch (e) { refuse("NO_FILE", `cannot read ${inFile}: ${e.message}`); }
      let rec;
      try { rec = JSON.parse(raw); } catch (e) {
        if (kind === "checkpoint") refuse("CHECKPOINT_MALFORMED", `the checkpoint is not JSON: ${e.message}`);
        refuse("DECISION_MALFORMED", `the decision is not JSON: ${e.message}`);
      }
      if (!kind) {
        if (rec?.schema === CHECKPOINT_SCHEMA) kind = "checkpoint";
        else kind = "decision";
      }
      let bytes;
      if (kind === "checkpoint") {
        validateCheckpointRecord(rec);
        bytes = checkpointSignedBytes(rec);
      } else {
        validateDecisionRecord(rec);
        bytes = signedBytes(rec);
      }
      writeFileSync(resolve(outFile), bytes);
      out({ ok: true, bytes: bytes.length, out: outFile });
      return 0;
    }
  } catch (e) {
    if (e instanceof Refusal) { out({ ok: false, code: e.code, why: e.why }); return 1; }
    throw e;
  }
  process.stderr.write(`usage: gate.mjs tree DIR
       gate.mjs accept --candidate DIR --decision FILE --key KEYFILE --pin KEY_ID --log LOG
       gate.mjs replay --log LOG --key KEYFILE --pin KEY_ID [--archive DIR] [--checkpoint FILE]   (DIR/<tree_sha256>/ per accepted tree)
       gate.mjs checkpoint --log LOG --key KEYFILE --pin KEY_ID   (prints the unsigned checkpoint for The Eye to sign)
       gate.mjs recover --log LOG
       gate.mjs bytes (--decision FILE | --checkpoint FILE) --out OUTFILE
exit 0: done / accepted; exit 1: refused (typed code on stdout); exit 2: usage\n`);
  return 2;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
