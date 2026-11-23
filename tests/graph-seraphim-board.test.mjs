// Seraphim's board as a knowledge-graph source (graph/seraphim-board.mjs), on scratch boards: tickets become work/ticket
// nodes, depends_on becomes depends-on edges, a missing dependency is an unresolved node, `detail` never enters the
// graph, every earlier board commit stays readable, and reading changes nothing on the board.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readdirSync, readFileSync, statSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { openBoard } from "../pantheon/src/board/index.mjs";
import { publish } from "../pantheon/src/board/dag.mjs";
import { seraphimBoardSource, boardFacts, ticketId, BOARD_REF } from "../graph/seraphim-board.mjs";
import { seraphimGraph } from "../graph/seraphim-graph.mjs";
import { tickets, reach } from "../graph/cli.mjs";

const BOARD_CLI = resolve(dirname(fileURLToPath(import.meta.url)), "../scripts/board.mjs");

function scratch() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "graph-board-")));
  const roadmap = join(dir, "roadmap.json");
  writeFileSync(roadmap, JSON.stringify({ schema_version: 1, categories: [{ id: "core", title: "Core" }, { id: "infra", title: "Infra" }] }));
  const root = join(dir, "store");
  const env = { ...process.env, SERAPHIM_BOARD_ROOT: root, SERAPHIM_ROADMAP: roadmap };
  const ok = (...a) => { const r = spawnSync(process.execPath, [BOARD_CLI, ...a], { env, encoding: "utf8" }); assert.equal(r.status, 0, r.stderr); return r.stdout; };
  ok("init");
  ok("add", "--key", "A-1", "--title", "First", "--roadmap", "core", "--detail", "SECRET free text");
  ok("add", "--key", "B-1", "--title", "Second", "--roadmap", "infra", "--depends", "A-1");
  ok("add", "--key", "C-1", "--title", "Third", "--roadmap", "infra", "--depends", "B-1");
  return { dir, root, ok };
}
const head = root => seraphimBoardSource({ root }).current().version;
const facts = (root, v) => seraphimBoardSource({ root }).readAt(v);
const treeDigest = dir => {
  const h = createHash("sha256");
  const walk = d => { for (const n of readdirSync(d).sort()) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else h.update(p).update(readFileSync(p)); } };
  walk(dir); return h.digest("hex");
};

test("tickets are work/ticket nodes with their fields; depends_on are depends-on edges; detail is never carried", () => {
  const { root } = scratch();
  const v = head(root);
  assert.match(v, /^[0-9a-f]{64}$/);
  const f = facts(root, v);
  const nodes = f.filter(d => d.entity), edges = f.filter(d => d.type);
  assert.deepEqual(nodes.map(n => n.entity), ["A-1", "B-1", "C-1"].map(ticketId));
  const b = nodes[1].attributes;
  assert.deepEqual([b.key, b.title, b.state, b.roadmap, b.depends_on, b.block_reason], ["B-1", "Second", "blocked", "infra", ["A-1"], "waits on A-1"]);
  assert.deepEqual(edges.map(e => [e.from, e.to, e.type]), [[ticketId("B-1"), ticketId("A-1"), "depends-on"], [ticketId("C-1"), ticketId("B-1"), "depends-on"]]);
  assert.equal(JSON.stringify(f).includes("SECRET"), false, "the free-text detail stays off the graph");
  assert.equal(nodes.every(n => n.ref.startsWith(`${BOARD_REF}#entry:`)), true);
});

test("a dependency the board does not hold is an unresolved node, never an invented ticket", async () => {
  const { root } = scratch();
  const board = openBoard(root);
  const r = await publish({ ...board, ref: BOARD_REF, author: { vendor: "human" }, msg: "dangling", entries: [
    { kind: "work_item", payload: { key: "D-1", title: "Dangling", roadmap: "core", state: "blocked", depends_on: ["GHOST-9"], artifact_slots: [], block: { reason: "waits on GHOST-9" } } }] });
  assert.equal(r.ok, true, r.why);
  const f = facts(root, head(root));
  const ghost = f.find(d => d.entity === ticketId("GHOST-9"));
  assert.deepEqual(ghost.attributes, { key: "GHOST-9", unresolved: true, why: "named as a dependency, but the board holds no such ticket" });
  assert.ok(f.some(d => d.type === "depends-on" && d.from === ticketId("D-1") && d.to === ticketId("GHOST-9")));
});

test("every earlier board commit stays readable as it was; a malformed version is refused", () => {
  const { root, ok } = scratch();
  const v1 = head(root);
  const before = JSON.stringify(facts(root, v1));
  ok("update", "--key", "A-1", "--state", "done");
  const v2 = head(root);
  assert.notEqual(v2, v1);
  assert.equal(JSON.stringify(facts(root, v1)), before);
  assert.equal(facts(root, v2).find(d => d.entity === ticketId("A-1")).attributes.state, "done");
  assert.throws(() => facts(root, "commit:" + v1), /not a board commit version/);
});

test("reading the board leaves every file of the store exactly as it was", () => {
  const { root } = scratch();
  const before = treeDigest(root);
  const s = seraphimBoardSource({ root });
  s.readAt(s.current().version);
  boardFacts({ store: openBoard(root).store }, `commit:${s.current().version}`);
  assert.equal(treeDigest(root), before);
});

test("in the composed graph: the board's tickets, their state, and bounded closures both ways", () => {
  const { root } = scratch();
  const g = seraphimGraph({ boardRoot: root, deps: false, lessons: false });
  try {
    assert.equal(g.observed["seraphim.board"].state, "current");
    assert.equal(g.observed["seraphim.board"].version, head(root));
    const view = g.graph.view();
    assert.deepEqual(tickets(view).map(t => [t.key, t.state]), [["A-1", "ready"], ["B-1", "blocked"], ["C-1", "blocked"]]);
    assert.deepEqual(tickets(view, { roadmap: "infra" }).map(t => t.key), ["B-1", "C-1"]);
    const dependents = reach(view, "A-1", { direction: "reverse", depth: 4 });
    assert.deepEqual(dependents.nodes.map(n => [n.key, n.depth]), [["B-1", 1], ["C-1", 2]]);
    assert.deepEqual(reach(view, "C-1", { direction: "forward", depth: 1 }).nodes.map(n => n.key), ["B-1"]);
    // A list the depth cut short says so: C-1 is two steps from A-1, so at depth 1 the answer is incomplete.
    assert.equal(dependents.complete, true, "depth 4 reaches everything downstream of A-1");
    const cut = reach(view, "A-1", { direction: "reverse", depth: 1 });
    assert.deepEqual([cut.nodes.map(n => n.key), cut.complete], [["B-1"], false]);
    assert.equal(reach(view, "NOPE", { direction: "reverse" }).ok, false);
  } finally { g.close(); }
});
