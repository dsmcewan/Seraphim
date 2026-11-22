// The Seraphim board as a knowledge-graph source (graph/seraphim-board.mjs) and the composed graph (graph/seraphim-graph.mjs).
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readdirSync, statSync, existsSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { factsOf, boardFacts, seraphimBoardSource, ticketId, SERAPHIM_BOARD_SOURCE } from "../graph/seraphim-board.mjs";
import { seraphimGraph } from "../graph/seraphim-graph.mjs";
import { main as cli } from "../graph/cli.mjs";
import { answer } from "../ophanim/graph/impact.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BOARD_CLI = join(REPO, "scripts", "board.mjs");

function scratch() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "seraphim-graph-")));
  const roadmap = join(dir, "roadmap.json");
  writeFileSync(roadmap, JSON.stringify({ schema_version: 1, categories: [{ id: "core", title: "Core" }, { id: "infra", title: "Infra" }] }));
  const root = join(dir, "store");
  const env = { ...process.env, SERAPHIM_BOARD_ROOT: root, SERAPHIM_ROADMAP: roadmap };
  const run = (...args) => { const r = spawnSync(process.execPath, [BOARD_CLI, ...args], { env, encoding: "utf8" }); assert.equal(r.status, 0, r.stderr); return r.stdout; };
  run("init");
  return { dir, root, run, head: () => JSON.parse(run("status", "--json")).commit.split(":")[1] };
}
const tree = root => { const out = []; const walk = d => { for (const n of readdirSync(d).sort()) { const f = join(d, n); const s = statSync(f); out.push(`${f.slice(root.length)} ${s.isDirectory() ? "d" : s.size} ${s.mtimeMs}`); if (s.isDirectory()) walk(f); } }; walk(root); return out; };

test("facts: a ticket's attributes are exactly its stated fields, dependencies are sorted keys, and free text is not copied", () => {
  const facts = factsOf([{ key: "B", title: "Second", state: "blocked", roadmap: "core", seat: "Claude", source: "docs/x.md", exit_check: "done when", block: { reason: "waits on A" },
    write_cone: ["z/", "a/"], standards: ["S2", "S1"], depends_on: ["A"], detail: "free text that must not be copied" }]);
  const ticket = facts.find(f => f.entity === ticketId("B"));
  assert.deepEqual(ticket, { entity: "ophanim/work/ticket/B", ref: "refs/board/seraphim#B", attributes: {
    key: "B", title: "Second", state: "blocked", roadmap: "core", seat: "Claude", source: "docs/x.md", exit_check: "done when",
    blocked_reason: "waits on A", write_cone: ["a/", "z/"], standards: ["S1", "S2"], depends_on: ["A"] } });
  assert.ok(!JSON.stringify(facts).includes("must not be copied"));
});

test("facts: absent fields are null, and a ticket with none has no write cone or standards", () => {
  const [t] = factsOf([{ key: "A" }]);
  assert.deepEqual(t.attributes, { key: "A", title: null, state: null, roadmap: null, seat: null, source: null, exit_check: null,
    blocked_reason: null, write_cone: null, standards: null, depends_on: [] });
});

test("facts: depends-on runs from the ticket to what it names, and a missing dependency is an unresolved ticket, never invented", () => {
  const facts = factsOf([{ key: "B", depends_on: ["A", "GHOST"] }, { key: "A" }, { key: "C", depends_on: ["GHOST"] }]);
  const edges = facts.filter(f => f.type).map(f => `${f.from.split("/").pop()}->${f.to.split("/").pop()}`);
  assert.deepEqual(edges, ["B->A", "B->GHOST", "C->GHOST"]);
  const ghost = facts.find(f => f.status === "unresolved");
  assert.equal(ghost.entity, ticketId("GHOST"));
  assert.deepEqual(ghost.attributes, { key: "GHOST", named_by: ["B", "C"] });
  assert.match(ghost.missing_evidence[0], /not a ticket of the board/);
  assert.equal(facts.filter(f => f.status === "unresolved").length, 1);
});

test("facts: the same tickets in any order give the same drafts", () => {
  const items = [{ key: "C", depends_on: ["A"] }, { key: "A" }, { key: "B", depends_on: ["A", "C"] }];
  const expected = JSON.stringify(factsOf(items));
  for (const order of [[0, 1, 2], [2, 1, 0], [1, 2, 0], [1, 0, 2]]) assert.equal(JSON.stringify(factsOf(order.map(i => items[i]))), expected);
});

test("the source reads a real board at its head, and at an earlier commit as the board was then", () => {
  const b = scratch();
  b.run("add", "--key", "A", "--title", "First", "--roadmap", "core");
  const first = b.head();
  b.run("add", "--key", "B", "--title", "Second", "--roadmap", "infra", "--depends", "A");
  const second = b.head();
  assert.notEqual(first, second);
  const src = seraphimBoardSource({ boardRoot: b.root });
  assert.equal(src.current().version, second);
  assert.equal(src.id, SERAPHIM_BOARD_SOURCE);
  const keys = facts => facts.filter(f => f.entity && !f.status).map(f => f.attributes.key);
  assert.deepEqual(keys(src.readAt(second)), ["A", "B"]);
  assert.deepEqual(keys(src.readAt(first)), ["A"]);
  assert.equal(src.readAt(second).find(f => f.type).attributes.basis, "the ticket's depends_on names it");
});

test("the source writes nothing: the board is byte-for-byte as it was, and where no board is, none is created", () => {
  const b = scratch();
  b.run("add", "--key", "A", "--title", "First", "--roadmap", "core");
  const before = tree(b.root);
  const src = seraphimBoardSource({ boardRoot: b.root });
  src.readAt(src.current().version);
  assert.deepEqual(tree(b.root), before);
  const none = join(b.dir, "no-such-board");
  assert.throws(() => seraphimBoardSource({ boardRoot: none }).current(), /no board where one was named/);
  assert.equal(existsSync(none), false);
});

test("a version that is not a board commit is refused", () => {
  const b = scratch();
  assert.throws(() => boardFacts(b.root, "not-hex"), /not a board commit id/);
  assert.throws(() => boardFacts(b.root, "0".repeat(64)), /holds no commit/);
});

test("composed with the copied graph, the real board is a current source and its tickets are nodes with dependencies", () => {
  const g = seraphimGraph();
  try {
    const obs = g.observed[SERAPHIM_BOARD_SOURCE];
    assert.equal(obs.state, "current");
    const facts = boardFacts(join(REPO, "board", "store"), obs.version);
    assert.equal(obs.count, facts.length, "every fact the source derives is in the graph");
    const view = g.graph.view();
    const node = view.node(ticketId("SCH-FREEZE"));
    assert.equal(node.established, true);
    assert.equal(node.attributes.roadmap, "frozen-schemas");
    assert.deepEqual(node.attributes.depends_on, ["SCH-1", "SCH-2", "SCH-3", "SCH-4"]);
    const out = view.edgesOf(ticketId("SCH-FREEZE")).map(e => JSON.stringify(e));
    assert.ok(out.some(e => e.includes("depends-on") && e.includes("SCH-1")), "SCH-FREEZE depends-on SCH-1 is an edge");
    // The copied graph's own question, asked of a Seraphim ticket: what depends on SCH-1?
    // `dependents` is transitive. Compute the closure independently, from the board's own depends_on lists.
    const tickets = facts.filter(f => f.entity && !f.status).map(f => f.attributes);
    const reaches = new Set(), todo = ["SCH-1"];
    while (todo.length) { const k = todo.pop(); for (const t of tickets) if (t.depends_on.includes(k) && !reaches.has(t.key)) { reaches.add(t.key); todo.push(t.key); } }
    assert.ok(reaches.size > 1 && reaches.has("SCH-FREEZE"), "the freeze and what waits on it depend on SCH-1");
    // The graph bounds every answer (default depth 4); at its ceiling (16) it must equal the closure.
    const bounded = answer(g.graph, "dependents", ticketId("SCH-1"));
    assert.ok(bounded.dependents.work.total < reaches.size && Math.max(...bounded.dependents.work.shown.map(w => w.depth)) <= 4);
    const a = answer(g.graph, "dependents", ticketId("SCH-1"), { depth: 16, maxNodes: 500, maxEdges: 2000 });
    assert.equal(a.dependents.work.total, reaches.size, "the graph's transitive answer matches the closure computed from the board");
    const shown = new Map(a.dependents.work.shown.map(w => [w.id, w.depth]));
    for (const id of shown.keys()) assert.ok(reaches.has(id.split("/").pop()), `${id} is not reachable from SCH-1`);
    assert.equal(shown.get(ticketId("SCH-FREEZE")), 1, "the freeze depends on SCH-1 directly");
    assert.ok(!shown.has(ticketId("SCH-1")), "a ticket is not its own dependent");
    // The other sources are still there beside it.
    assert.equal(g.observed["ophanim.repo"].state, "current");
  } finally { g.close(); }
});

test("the command line lists tickets, filters them, and refuses bad usage", () => {
  const lines = [];
  assert.equal(cli(["tickets", "--state", "active"], l => lines.push(l)), 0);
  const active = JSON.parse(lines.join("\n")).map(t => t.key);
  assert.deepEqual(active, ["ACCEPT-GATE", "SCH-1", "SCH-2", "SCH-3", "SCH-4"]);
  const quiet = console.error; console.error = () => {};
  try { assert.equal(cli(["nope"], () => {}), 2); assert.equal(cli(["dependents"], () => {}), 2); } finally { console.error = quiet; }
});

test("these files are Seraphim's own, not copies: none is recorded in PROVENANCE.json", async () => {
  const { readFileSync } = await import("node:fs");
  const prov = JSON.parse(readFileSync(join(REPO, "PROVENANCE.json"), "utf8")).files;
  for (const f of ["graph/seraphim-board.mjs", "graph/seraphim-graph.mjs", "graph/cli.mjs", "scripts/test-graph.mjs"]) assert.ok(!(f in prov), f);
});
