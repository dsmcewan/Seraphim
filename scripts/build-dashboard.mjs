#!/usr/bin/env node
// Build the Seraphim Horizon dashboard from the knowledge graph (Seraphim's own code).
//
//   node scripts/build-dashboard.mjs [--out FILE] [--check]
//
// ONE graph build answers everything: the tickets as the graph holds them (the board is one of its sources), their
// dependencies, and which dependencies the board does not hold. Before writing, the build proves the page is COMPLETE:
//   1. every ticket the board holds is in the graph, with the same state, and nothing else is;
//   2. every dependency is a ticket or is listed as unresolved;
//   3. for every ticket, the downstream count the page will show equals the graph's own transitive closure.
// It also forecasts what WILL block (forecast, below), so the page shows the next blockers as well as today's.
// A failed check writes nothing and exits 1. --check builds nothing new: it says whether FILE is current.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { seraphimGraph } from "../graph/seraphim-graph.mjs";
import { ticketId, SERAPHIM_BOARD_SOURCE } from "../graph/seraphim-board.mjs";
import { closure, CEILINGS } from "../packages/graph/traverse.mjs";
import { openBoard } from "../pantheon/src/board/index.mjs";
import { boardState } from "../pantheon/src/board/controller.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const TEMPLATE = join(ROOT, "docs/dashboard/template.html");
export const DEFAULT_OUT = join(ROOT, "docs/dashboard/seraphim-horizon.html");

/** Every node downstream of `id` along depends-on, however deep. One closure stops at `depth` (at most the graph's
 *  ceiling, 16) and reports it as coverage.limit "depth"; the walk then continues from the nodes it stopped at, until
 *  nothing is cut off. A node or edge limit is not continued here: it throws, so the page never shows a short count. */
export function downstream(view, id, depth = CEILINGS.depth) {
  const found = new Set(), expanded = new Set();
  let seeds = [id];
  while (seeds.length) {
    for (const s of seeds) expanded.add(s);
    const r = closure(view, seeds, { direction: "reverse", depth, types: ["depends-on"], maxNodes: CEILINGS.maxNodes, maxEdges: CEILINGS.maxEdges });
    if (r.coverage.limit === "nodes" || r.coverage.limit === "edges") throw Error(`DOWNSTREAM: ${id}: the graph stopped at its ${r.coverage.limit} limit`);
    const frontier = [];
    for (const n of r.nodes) {
      if (n.id !== id) found.add(n.id);
      if (n.depth < depth) expanded.add(n.id); else if (!expanded.has(n.id)) frontier.push(n.id);
    }
    seeds = r.coverage.limit === "depth" ? [...new Set(frontier)].sort() : [];
  }
  return found;
}

/** The dashboard's data, from one graph. Throws COMPLETENESS when the graph and the board disagree. */
export function collect({ boardItems }) {
  const t0 = performance.now();
  const g = seraphimGraph();
  try {
    const view = g.graph.view(), tickets = [], unresolved = [];
    for (const id of view.subjects()) {
      if (!id.startsWith("ophanim/work/ticket/")) continue;
      const n = view.node(id);
      if (!n?.assertions?.some(x => x.source?.id === SERAPHIM_BOARD_SOURCE)) continue;
      const a = n.attributes ?? {};
      if (a.unresolved) { unresolved.push(a.key); continue; }
      tickets.push({ k: a.key, t: a.title ?? "", s: a.state, r: a.roadmap, seat: a.seat ?? "", d: a.depends_on ?? [], why: a.block_reason ?? "" });
    }
    tickets.sort((x, y) => (x.k < y.k ? -1 : 1)); unresolved.sort();
    const problems = [], by = new Map(tickets.map(t => [t.k, t]));
    // 1. The graph holds exactly the board's tickets, in the board's states.
    for (const i of boardItems) { const t = by.get(i.key); if (!t) problems.push(`${i.key} is on the board but not in the graph`); else if (t.s !== i.state) problems.push(`${i.key} is ${i.state} on the board and ${t.s} in the graph`); }
    const onBoard = new Set(boardItems.map(i => i.key));
    for (const t of tickets) if (!onBoard.has(t.k)) problems.push(`${t.k} is in the graph but not on the board`);
    // 2. Every dependency is a ticket or is listed as unresolved.
    for (const t of tickets) for (const d of t.d) if (!by.has(d) && !unresolved.includes(d)) problems.push(`${t.k} waits on ${d}, which is neither a ticket nor listed as unresolved`);
    // 3. The page's downstream counts equal the graph's closure, for every ticket.
    const rev = new Map(); for (const t of tickets) for (const d of t.d) rev.set(d, [...(rev.get(d) ?? []), t.k]);
    const pageCount = k => { const s = new Set(), q = [k]; while (q.length) for (const n of rev.get(q.pop()) ?? []) if (!s.has(n)) { s.add(n); q.push(n); } return s.size; };
    for (const t of tickets) {
      let graphCount;
      try { graphCount = downstream(view, ticketId(t.k)).size; } catch (e) { problems.push(`${t.k}: ${e.message}`); continue; }
      if (graphCount !== pageCount(t.k)) problems.push(`${t.k}: the page would show ${pageCount(t.k)} downstream, the graph says ${graphCount}`);
    }
    if (problems.length) throw Object.assign(Error(`COMPLETENESS: ${problems.length} problem(s)\n  ${problems.slice(0, 20).join("\n  ")}`), { problems });
    const version = g.observed?.[SERAPHIM_BOARD_SOURCE]?.version ?? null;
    const f = forecast(tickets, unresolved);
    return { data: { commit: `commit:${version}`, tickets: f.tickets, unresolved, outside: f.outside, next: f.next }, ms: Math.round(performance.now() - t0), checks: { tickets: tickets.length, dependencies: tickets.reduce((a, t) => a + t.d.length, 0), closures: tickets.length, unresolved: unresolved.length, outside: f.outside.length, next_in_line: f.next.length } };
  } finally { g.close(); }
}

const ACTIONABLE = new Set(["ready", "active", "offered_review"]);
/** WHAT WILL BLOCK, not only what does. For every ticket: `nw`, the unfinished tickets upstream of it that someone can
 *  act on now, and `nx`, the ones upstream that are themselves blocked, so they become the blocker once today's are
 *  cleared. A ticket is `outside` when it is blocked and nothing unfinished on the board stands before it: what it
 *  waits for (a key, a third lab, a budget) is not a ticket, so no amount of board work clears it. It is `next` when
 *  it is blocked only by tickets that can be acted on now: it is the next thing to land on someone. */
export function forecast(tickets, unresolved = []) {
  const by = new Map(tickets.map(t => [t.k, t])), open = t => t && t.s !== "done" && t.s !== "cancelled";
  const unmet = t => t.d.filter(d => open(by.get(d)));
  const missing = t => t.d.filter(d => !by.has(d) && unresolved.includes(d));
  const rev = new Map(); for (const t of tickets) for (const d of t.d) rev.set(d, [...(rev.get(d) ?? []), t.k]);
  const down = k => { const s = new Set(), q = [k]; while (q.length) for (const n of rev.get(q.pop()) ?? []) if (!s.has(n)) { s.add(n); q.push(n); } return s.size; };
  const out = tickets.map(t => {
    const up = new Set(), q = [t]; while (q.length) for (const d of unmet(q.pop())) if (!up.has(d)) { up.add(d); q.push(by.get(d)); }
    const ks = [...up].sort((a, b) => down(b) - down(a) || (a < b ? -1 : 1));
    const u = unmet(t), blocked = t.s === "blocked";
    return { ...t, nw: ks.filter(k => ACTIONABLE.has(by.get(k).s)), nx: ks.filter(k => by.get(k).s === "blocked"),
      o: blocked && u.length === 0 ? 1 : 0, n: blocked && u.length > 0 && u.every(k => ACTIONABLE.has(by.get(k).s)) && !missing(t).length ? 1 : 0, dn: down(t.k) };
  });
  const rank = xs => xs.sort((a, b) => b.dn - a.dn || (a.k < b.k ? -1 : 1)).map(t => t.k);
  return { tickets: out, outside: rank(out.filter(t => t.o)), next: rank(out.filter(t => t.n)) };
}

export const render = (data, built) => readFileSync(TEMPLATE, "utf8").replace("__BOARD__", () => JSON.stringify({ ...data, built }).replace(/</g, "\\u003c"));
/** The data embedded in a built page, or null. */
export function embedded(html) { const m = /^const BOARD = (\{.*\});$/m.exec(html); return m ? JSON.parse(m[1]) : null; }

export function boardItems() {
  const board = openBoard(join(ROOT, "board/store"));
  return boardState({ ...board, ref: "refs/board/seraphim" }).items.map(i => ({ key: i.key, state: i.state }));
}

function main(argv) {
  const out = argv.includes("--out") ? resolve(argv[argv.indexOf("--out") + 1]) : DEFAULT_OUT;
  let r; try { r = collect({ boardItems: boardItems() }); } catch (e) { console.error(e.message); return 1; }
  if (argv.includes("--check")) {
    const have = existsSync(out) ? embedded(readFileSync(out, "utf8")) : null;
    const { built, ...rest } = have ?? {};
    const current = have !== null && JSON.stringify(rest) === JSON.stringify(r.data);
    console.log(JSON.stringify({ current, file: out, board: r.data.commit, page: have?.commit ?? null, tickets: r.checks.tickets, page_tickets: have?.tickets?.length ?? null }));
    return current ? 0 : 1;
  }
  writeFileSync(out, render(r.data, new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC"));
  console.log(JSON.stringify({ written: out, board: r.data.commit, ...r.checks, complete: true, ms: r.ms }));
  return 0;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
