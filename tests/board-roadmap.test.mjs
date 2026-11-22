// The Seraphim rule on top of the engine: every ticket names a declared roadmap category.
// Each case runs the real CLI against a scratch board and roadmap.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, realpathSync } from "node:fs";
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
