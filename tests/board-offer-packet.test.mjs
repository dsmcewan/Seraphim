// EXP-PACKET-ON-OFFER: the board tool refuses an offer for review without a completion packet that verifies against
// its commit. An offer is a new ticket in offered_review, or an update that sets offered_review. Import files committed
// before the rule are listed by SHA-256 in board/pre-packet-imports.json and replay unchanged.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync, realpathSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildPacket } from "../scripts/completion-packet.mjs";
import { repoWithCommit } from "./board-packet-repo.mjs";

const CLI = resolve(dirname(fileURLToPath(import.meta.url)), "..", "scripts", "board.mjs");
function scratch(repo) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "seraphim-offer-")));
  writeFileSync(join(dir, "roadmap.json"), JSON.stringify({ schema_version: 1, categories: [{ id: "core", title: "Core" }] }));
  writeFileSync(join(dir, "pre.json"), JSON.stringify({ description: "test", sha256: [] }));
  const env = { ...process.env, SERAPHIM_BOARD_ROOT: join(dir, "store"), SERAPHIM_ROADMAP: join(dir, "roadmap.json"), SERAPHIM_NO_DASHBOARD: "1",
    SERAPHIM_PACKET_REPO: repo, SERAPHIM_PRE_PACKET: join(dir, "pre.json") };
  const run = (...a) => spawnSync(process.execPath, [CLI, ...a], { env, encoding: "utf8" });
  const file = (name, doc) => { const p = join(dir, name); writeFileSync(p, JSON.stringify(doc)); return p; };
  const imp = doc => run("import", "--file", file(`i-${Math.random().toString(36).slice(2)}.json`, { schema_version: 1, message: "t", updates: [], ...doc }));
  const ticket = key => JSON.parse(run("status", "--json").stdout).groups.core?.find(t => t.key === key);
  const ok = (res, what = "") => { assert.equal(res.status, 0, `${what} ${res.stderr}`); return res; };
  return { dir, env, run, file, imp, ticket, ok };
}

test("an offer with no packet, a packet that does not verify, or a packet for other tickets is refused, and nothing is written", () => {
  const r = repoWithCommit(), b = scratch(r.dir);
  try {
    b.ok(b.run("init"), "init");
    const good = buildPacket({ repo: r.dir, commit: r.commit, files: ["src/a.mjs"], tickets: ["T-1"], provider_lab: "ANTHROPIC" });
    const offer = (packet, more = {}) => b.imp({ tickets: [{ key: "T-1", title: "t", roadmap: "core", state: "offered_review", offer_ref: "claude/t", evidence: packet ? { completion_packet: packet } : {}, ...more }] });
    for (const [name, packet, why] of [["no packet", null, /completion_packet/], ["a wrong tree", { ...good, tree_sha256: "0".repeat(64) }, /TREE_MISMATCH/],
      ["another ticket's packet", { ...good, tickets: ["T-2"] }, /T-1/], ["a malformed packet", { ...good, extra: 1 }, /exactly/]]) {
      const res = offer(packet);
      assert.notEqual(res.status, 0, name); assert.match(res.stderr, why, name);
      assert.equal(b.ticket("T-1"), undefined, `${name}: nothing written`);
    }
    const ok = offer(good);
    assert.equal(ok.status, 0, ok.stderr);
    assert.equal(b.ticket("T-1").state, "offered_review");
  } finally { rmSync(r.dir, { recursive: true, force: true }); rmSync(b.dir, { recursive: true, force: true }); }
});

test("an update that offers needs a packet; an update to a ticket already offered does not; the CLI's update cannot offer", () => {
  const r = repoWithCommit(), b = scratch(r.dir);
  try {
    b.ok(b.run("init"), "init");
    assert.equal(b.imp({ tickets: [{ key: "T-1", title: "t", roadmap: "core", state: "active" }] }).status, 0);
    const bare = b.imp({ tickets: [], updates: [{ key: "T-1", merge: { state: "offered_review", offer_ref: "claude/t" } }] });
    assert.notEqual(bare.status, 0); assert.match(bare.stderr, /completion_packet/);
    const packet = buildPacket({ repo: r.dir, commit: r.commit, files: ["src/a.mjs"], tickets: ["T-1"], provider_lab: "ANTHROPIC" });
    assert.equal(b.imp({ tickets: [], updates: [{ key: "T-1", merge: { state: "offered_review", offer_ref: "claude/t", evidence: { completion_packet: packet } } }] }).status, 0);
    const review = b.imp({ tickets: [], updates: [{ key: "T-1", merge: { reviewed_by: "another lab" } }] });
    assert.equal(review.status, 0, review.stderr);
    assert.equal(b.imp({ tickets: [{ key: "T-2", title: "t", roadmap: "core", state: "active" }] }).status, 0);
    const cli = b.run("update", "--key", "T-2", "--state", "offered_review");
    assert.notEqual(cli.status, 0); assert.match(cli.stderr, /import file with a completion packet/);
  } finally { rmSync(r.dir, { recursive: true, force: true }); rmSync(b.dir, { recursive: true, force: true }); }
});

test("an import file listed as committed before the rule replays without packets; any other file does not", () => {
  const r = repoWithCommit(), b = scratch(r.dir);
  try {
    b.ok(b.run("init"), "init");
    const doc = { schema_version: 1, message: "an old offer", tickets: [{ key: "OLD-1", title: "t", roadmap: "core", state: "offered_review", offer_ref: "claude/t" }], updates: [] };
    const path = b.file("old.json", doc), sha = createHash("sha256").update(JSON.stringify(doc)).digest("hex");
    assert.notEqual(b.run("import", "--file", path).status, 0, "not listed: refused");
    writeFileSync(join(b.dir, "pre.json"), JSON.stringify({ description: "test", sha256: [sha] }));
    const res = b.run("import", "--file", path);
    assert.equal(res.status, 0, res.stderr);
    assert.equal(b.ticket("OLD-1").state, "offered_review");
  } finally { rmSync(r.dir, { recursive: true, force: true }); rmSync(b.dir, { recursive: true, force: true }); }
});
