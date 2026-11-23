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
