// The Seraphim rule on top of the engine: every ticket names a declared roadmap category.
// Each case runs the real CLI against a scratch board and roadmap.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const CLI = resolve(dirname(fileURLToPath(import.meta.url)), "..", "scripts", "board.mjs");

function scratch(categories = [{ id: "core", title: "Core" }, { id: "infra", title: "Infrastructure" }]) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "seraphim-board-")));
  const roadmap = join(dir, "roadmap.json");
  writeFileSync(roadmap, JSON.stringify({ schema_version: 1, categories }));
  const env = { ...process.env, SERAPHIM_BOARD_ROOT: join(dir, "store"), SERAPHIM_ROADMAP: roadmap };
  const run = (...args) => spawnSync(process.execPath, [CLI, ...args], { env, encoding: "utf8" });
  const ok = (...args) => { const r = run(...args); assert.equal(r.status, 0, r.stderr); return r.stdout; };
  const status = () => JSON.parse(ok("status", "--json"));
  return { dir, roadmap, run, ok, status };
}

test("init creates the board once and preserves it after", () => {
  const b = scratch();
  assert.equal(JSON.parse(b.ok("init")).action, "initialized");
  const first = b.status().commit;
  assert.equal(JSON.parse(b.ok("init")).action, "preserved_existing");
  assert.equal(b.status().commit, first);
  assert.equal(b.status().ticket, "Seraphim roadmap board");
});

test("a ticket with a declared category is added under it", () => {
  const b = scratch(); b.ok("init");
  const out = JSON.parse(b.ok("add", "--key", "CORE-1", "--title", "First", "--roadmap", "core"));
  assert.equal(out.state, "ready");
  const s = b.status();
  assert.deepEqual(s.groups.core.map(i => [i.key, i.roadmap, i.state]), [["CORE-1", "core", "ready"]]);
  assert.deepEqual(s.unknown_categories, []);
});

test("an undeclared or missing category is refused and the head does not move", () => {
  const b = scratch(); b.ok("init");
  const head = b.status().commit;
  const r = b.run("add", "--key", "X-1", "--title", "Stray", "--roadmap", "nope");
  assert.equal(r.status, 2);
  assert.match(r.stderr, /"nope" is not declared/);
  const r2 = b.run("add", "--key", "X-2", "--title", "No category");
  assert.equal(r2.status, 2);
  assert.match(r2.stderr, /--roadmap/);
  assert.equal(b.status().commit, head);
});

test("an empty roadmap refuses every ticket", () => {
  const b = scratch([]); b.ok("init");
  const r = b.run("add", "--key", "A-1", "--title", "a", "--roadmap", "core");
  assert.equal(r.status, 2);
  assert.match(r.stderr, /declared: none/);
});

test("dependencies must exist, and a dependent ticket starts blocked", () => {
  const b = scratch(); b.ok("init");
  assert.equal(b.run("add", "--key", "B-1", "--title", "b", "--roadmap", "core", "--depends", "GHOST").status, 2);
  b.ok("add", "--key", "A-1", "--title", "a", "--roadmap", "core");
  const out = JSON.parse(b.ok("add", "--key", "B-1", "--title", "b", "--roadmap", "infra", "--depends", "A-1"));
  assert.equal(out.state, "blocked");
  const item = b.status().groups.infra[0];
  assert.deepEqual(item.depends_on, ["A-1"]);
  assert.match(item.block.reason, /A-1/);
});

test("update supersedes the item; moving to an undeclared category is refused", () => {
  const b = scratch(); b.ok("init");
  b.ok("add", "--key", "A-1", "--title", "a", "--roadmap", "core");
  const head = b.status().commit;
  assert.equal(b.run("update", "--key", "A-1", "--roadmap", "nope").status, 2);
  assert.equal(b.status().commit, head);
  b.ok("update", "--key", "A-1", "--roadmap", "infra", "--state", "active");
  const s = b.status();
  assert.equal(s.groups.core, undefined);
  assert.deepEqual(s.groups.infra.map(i => [i.key, i.state]), [["A-1", "active"]]);
  assert.equal(s.groups.infra[0].links.supersedes.length, 1);
});

test("a category removed from the roadmap is reported, not hidden", () => {
  const b = scratch(); b.ok("init");
  b.ok("add", "--key", "A-1", "--title", "a", "--roadmap", "infra");
  writeFileSync(b.roadmap, JSON.stringify({ schema_version: 1, categories: [{ id: "core", title: "Core" }] }));
  const s = b.status();
  assert.deepEqual(s.unknown_categories, ["infra"]);
  assert.match(b.ok("status"), /NOT IN board\/roadmap\.json/);
});

test("a malformed roadmap file is refused", () => {
  const b = scratch([{ id: "Bad Id", title: "x" }]); b.ok("init");
  const r = b.run("categories");
  assert.notEqual(r.status, 0);
});

test("import adds every ticket in one commit, or none when any is invalid", () => {
  const b = scratch(); b.ok("init");
  const head = b.status().commit;
  const bad = join(b.dir, "bad.json");
  writeFileSync(bad, JSON.stringify({ schema_version: 1, tickets: [
    { key: "A-1", title: "a", roadmap: "core" },
    { key: "B-1", title: "b", roadmap: "nope" },
  ] }));
  const r = b.run("import", "--file", bad);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /B-1: roadmap category "nope"/);
  assert.equal(b.status().commit, head);

  const forward = join(b.dir, "forward.json");
  writeFileSync(forward, JSON.stringify({ schema_version: 1, tickets: [
    { key: "B-1", title: "b", roadmap: "core", depends: ["A-1"] },
    { key: "A-1", title: "a", roadmap: "core" },
  ] }));
  assert.match(b.run("import", "--file", forward).stderr, /neither on the board nor earlier/);

  const good = join(b.dir, "good.json");
  writeFileSync(good, JSON.stringify({ schema_version: 1, tickets: [
    { key: "A-1", title: "a", roadmap: "core", seat: "Codex" },
    { key: "B-1", title: "b", roadmap: "infra", depends: ["A-1"] },
  ] }));
  assert.equal(JSON.parse(b.ok("import", "--file", good)).added, 2);
  const s = b.status();
  assert.deepEqual(s.groups.core.map(i => [i.key, i.state, i.seat]), [["A-1", "ready", "Codex"]]);
  assert.deepEqual(s.groups.infra.map(i => [i.key, i.state]), [["B-1", "blocked"]]);
  assert.match(b.run("import", "--file", good).stderr, /already exists/);
});

test("import updates existing tickets in the same commit, under the same checks, all or nothing", () => {
  const b = scratch(); b.ok("init");
  b.ok("add", "--key", "A-1", "--title", "a", "--roadmap", "core");
  b.ok("add", "--key", "B-1", "--title", "b", "--roadmap", "core", "--detail", "old");
  const head = b.status().commit;
  const file = (d) => { const p = join(b.dir, `u-${Math.random()}.json`); writeFileSync(p, JSON.stringify({ schema_version: 1, ...d })); return p; };
  const refusals = [
    [{ updates: [{ key: "Z-9", merge: { state: "done" } }] }, /no such ticket/],
    [{ updates: [{ key: "A-1", merge: { roadmap: "nope" } }] }, /not declared/],
    [{ updates: [{ key: "A-1", merge: { depends_on: ["A-1"] } }] }, /itself/],
    [{ updates: [{ key: "A-1", merge: { depends_on: ["GHOST"] } }] }, /not on the board/],
    [{ updates: [{ key: "A-1", merge: { state: "blocked" } }] }, /needs block.reason/],
    [{ updates: [{ key: "A-1", merge: { key: "X" } }] }, /cannot be merged/],
    [{ updates: [{ key: "A-1", merge: { state: "done" } }, { key: "A-1", merge: { state: "ready" } }] }, /listed twice/],
    [{ tickets: [{ key: "C-1", title: "c", roadmap: "core" }], updates: [{ key: "A-1", merge: { state: "bogus" } }] }, /state must be/],
  ];
  for (const [d, re] of refusals) {
    const r = b.run("import", "--file", file(d));
    assert.equal(r.status, 2, JSON.stringify(d)); assert.match(r.stderr, re);
    assert.equal(b.status().commit, head, "nothing written");
  }
  const out = JSON.parse(b.ok("import", "--file", file({
    tickets: [{ key: "C-1", title: "c", roadmap: "infra" }],
    updates: [
      { key: "A-1", merge: { evidence: { receipt: "abc" }, depends_on: ["C-1"], state: "blocked", block: { reason: "waits on C-1" } } },
      { key: "B-1", merge: { detail: null, roadmap: "infra" } },
    ],
  })));
  assert.deepEqual([out.added, out.updated], [1, 2]);
  const s = b.status();
  const a = s.groups.core.find(i => i.key === "A-1");
  assert.deepEqual([a.state, a.depends_on, a.evidence, a.links.supersedes.length], ["blocked", ["C-1"], { receipt: "abc" }, 1]);
  const bb = s.groups.infra.find(i => i.key === "B-1");
  assert.equal("detail" in bb, false);
});

test("the committed roadmap tickets all name declared categories and existing dependencies", () => {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const declared = new Set(JSON.parse(readFileSync(join(root, "board/roadmap.json"), "utf8")).categories.map(c => c.id));
  const { tickets } = JSON.parse(readFileSync(join(root, "board/roadmap-tickets.json"), "utf8"));
  const keys = new Set();
  for (const t of tickets) {
    assert.ok(declared.has(t.roadmap), `${t.key}: ${t.roadmap}`);
    for (const d of t.depends ?? []) assert.ok(keys.has(d), `${t.key} depends on ${d}`);
    keys.add(t.key);
  }
});

// BUG-BOARD-SLOT-CLOBBER, reached through this tool: a new ticket could carry `slot`, and the engine's projection spreads
// the payload after the slot, so the ticket took another item's slot (found 2026-11-23 on a scratch board). A new ticket
// may not name the engine's own fields (slot, cid, links) or the ones this tool sets from `depends` and `reason`
// (depends_on, block, artifact_slots): before, those last three were silently overwritten.
test("import refuses a new ticket that names a field the engine or this tool sets, and writes nothing", () => {
  const b = scratch(); b.ok("init");
  b.ok("add", "--key", "A-1", "--title", "a", "--roadmap", "core");
  const head = b.status().commit;
  const file = (t) => { const p = join(b.dir, `t-${Math.random()}.json`); writeFileSync(p, JSON.stringify({ schema_version: 1, tickets: [{ key: "C-1", title: "c", roadmap: "core", ...t }] })); return p; };
  for (const [field, value, hint] of [["slot", "item:A-1", /engine sets it/], ["cid", "entry:x", /engine sets it/], ["links", {}, /engine sets it/],
    ["depends_on", ["A-1"], /use depends/], ["block", { reason: "x" }, /use reason/], ["artifact_slots", ["x"], /this tool sets it/]]) {
    const r = b.run("import", "--file", file({ [field]: value }));
    assert.equal(r.status, 2, field); assert.match(r.stderr, new RegExp(`C-1: ${field}`)); assert.match(r.stderr, hint, field);
    assert.equal(b.status().commit, head, `${field}: nothing written`);
  }
  assert.deepEqual(b.status().groups.core.map(i => [i.key, i.slot]), [["A-1", "item:A-1"]], "A-1 keeps its slot, alone");
  const upd = join(b.dir, "u.json"); writeFileSync(upd, JSON.stringify({ schema_version: 1, updates: [{ key: "A-1", merge: { slot: "item:Z-9" } }] }));
  assert.match(b.run("import", "--file", upd).stderr, /cannot be merged/, "an update still cannot move a slot");
});
