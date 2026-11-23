// EXP-PACKET-ON-OFFER (reflection cycle 2, graph/packet-on-offer; EYE-D-REFLECT-2). The roadmap's rule (v1.1 line 186):
// "Seats emit strict JSON completion packets (commit_sha, tree_sha256, provider_lab, model_id, cas_digests,
// quarantined_items)". scripts/completion-packet.mjs builds and verifies one; schemas/proposals/completion_packet.v1.json is
// its shape. Every test runs against a throwaway git repository, so none depends on this repository's history.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, mkdirSync, rmSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { PACKET_FIELDS, packetRefusal, buildPacket, verifyPacket } from "../scripts/completion-packet.mjs";
import { repoWithCommit, git } from "./board-packet-repo.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const base = r => buildPacket({ repo: r.dir, commit: r.commit, files: ["src/a.mjs"], tickets: ["EXP-PACKET-ON-OFFER"], provider_lab: "ANTHROPIC" });

test("a built packet has the roadmap's six fields and its tickets, and verifies against its commit", () => {
  const r = repoWithCommit();
  try {
    const p = base(r);
    assert.deepEqual(Object.keys(p).sort(), [...PACKET_FIELDS].sort());
    assert.deepEqual(PACKET_FIELDS.filter(f => f !== "tickets").sort(), ["cas_digests", "commit_sha", "model_id", "provider_lab", "quarantined_items", "tree_sha256"]);
    assert.equal(p.commit_sha, r.commit);
    assert.equal(p.model_id, null);
    assert.deepEqual(p.quarantined_items.map(q => q.item), ["model_id"], "a null model_id is quarantined, with why");
    assert.match(p.cas_digests["src/a.mjs"], /^sha256:[0-9a-f]{64}$/);
    assert.deepEqual(packetRefusal(p), []);
    assert.deepEqual(verifyPacket(p, { repo: r.dir }), []);
  } finally { rmSync(r.dir, { recursive: true, force: true }); }
});

test("tree_sha256 is Git's own SHA-256 tree id: a SHA-256 repository of the same files gives the same id", () => {
  const r = repoWithCommit(), twin = realpathSync(mkdtempSync(join(tmpdir(), "packet-sha256-")));
  try {
    git(twin, "init", "-q", "--object-format=sha256");
    execFileSync("sh", ["-c", `git -C '${r.dir}' archive ${r.commit} | tar -x -C '${twin}'`]);
    git(twin, "add", "-A");
    assert.equal(base(r).tree_sha256, git(twin, "write-tree"));
  } finally { rmSync(r.dir, { recursive: true, force: true }); rmSync(twin, { recursive: true, force: true }); }
});

test("verification refuses a packet that does not match its commit, and says which part", () => {
  const r = repoWithCommit();
  try {
    const p = base(r), codes = q => verifyPacket(q, { repo: r.dir }).map(x => x.code);
    assert.deepEqual(codes({ ...p, tree_sha256: "0".repeat(64) }), ["TREE_MISMATCH"]);
    assert.deepEqual(codes({ ...p, cas_digests: { "src/a.mjs": `sha256:${"1".repeat(64)}` } }), ["CAS_MISMATCH"]);
    assert.deepEqual(codes({ ...p, cas_digests: { "src/gone.mjs": p.cas_digests["src/a.mjs"] } }), ["CAS_MISMATCH"]);
    assert.deepEqual(codes({ ...p, commit_sha: "f".repeat(40) }), ["NO_COMMIT"]);
  } finally { rmSync(r.dir, { recursive: true, force: true }); }
});

const SHAPES = p => [
  ["valid", p, true],
  ["an extra field", { ...p, note: "x" }, false],
  ["a missing field", (({ tree_sha256, ...q }) => q)(p), false],
  ["a short commit", { ...p, commit_sha: p.commit_sha.slice(0, 7) }, false],
  ["a digest with a trailing newline", { ...p, tree_sha256: `${p.tree_sha256}\n` }, false],
  ["a lab in lower case", { ...p, provider_lab: "anthropic" }, false],
  ["a model id given", { ...p, model_id: "a-model-1", quarantined_items: [] }, true],
  ["no files", { ...p, cas_digests: {} }, false],
  ["an absolute path", { ...p, cas_digests: { "/etc/passwd": p.cas_digests["src/a.mjs"] } }, false],
  ["a path climbing out", { ...p, cas_digests: { "src/../../x": p.cas_digests["src/a.mjs"] } }, false],
  ["a quarantine status not allowed", { ...p, quarantined_items: [{ item: "model_id", status: "MAYBE", why: "w" }] }, false],
  ["no tickets", { ...p, tickets: [] }, false],
];

test("the shape: strict, and the hand-written check agrees with Ajv on every case", () => {
  const r = repoWithCommit();
  try {
    const p = base(r);
    const Ajv = createRequire(import.meta.url)("ajv/dist/2020").default;
    const { $id, ...schema } = JSON.parse(readFileSync(join(ROOT, "schemas/proposals/completion_packet.v1.json"), "utf8"));
    const ajv = new Ajv({ strict: true, strictTypes: false, unicodeRegExp: true }), validate = ajv.compile(schema);
    for (const [name, q, valid] of SHAPES(p)) {
      assert.equal(packetRefusal(q).length === 0, valid, `packetRefusal: ${name}`);
      assert.equal(validate(q), valid, `Ajv: ${name}`);
    }
    assert.ok(packetRefusal({ ...p, quarantined_items: [] }).some(x => /model_id/.test(x.why)), "a null model_id must be quarantined; that rule is the verifier's, beyond the schema");
  } finally { rmSync(r.dir, { recursive: true, force: true }); }
});
