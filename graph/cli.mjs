#!/usr/bin/env node
// Seraphim's graph commands (Seraphim's own code). Each run builds the graph of this repository with its board as a
// source (graph/seraphim-graph.mjs), answers from it, and removes its temporary ledger.
//   stats                                 every source: state, version and fact count
//   tickets [--state S] [--roadmap C]     the board's tickets as the graph holds them
//   dependents KEY [--depth N]            what depends on a ticket, transitively (bounded; default 4, ceiling 16)
//   unknown KEY [--depth N]               what a ticket waits on, transitively, and which of those are unresolved
// Add --json for machine-readable output. The copied graph's own commands remain: node ophanim/graph/cli.mjs ...
import { seraphimGraph } from './seraphim-graph.mjs';
import { ticketId, SERAPHIM_BOARD_SOURCE } from './seraphim-board.mjs';
import { closure, CEILINGS } from '../packages/graph/traverse.mjs';

const MAX_DEPTH = 16;

function args(argv) {
  const a = {_: []};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--json') a.json = true;
    else if (argv[i].startsWith('--')) a[argv[i].slice(2)] = argv[++i];
    else a._.push(argv[i]);
  }
  return a;
}

const attrsOf = node => node?.assertions?.find(x => x.source?.id === SERAPHIM_BOARD_SOURCE) ? node.attributes ?? {} : null;

export function tickets(view, {state, roadmap} = {}) {
  const out = [];
  for (const id of view.subjects()) {
    if (!id.startsWith('ophanim/work/ticket/')) continue;
    const a = attrsOf(view.node(id));
    if (!a || a.unresolved) continue;
    if (state && a.state !== state) continue;
    if (roadmap && a.roadmap !== roadmap) continue;
    out.push({key: a.key, state: a.state, roadmap: a.roadmap, seat: a.seat, title: a.title, depends_on: a.depends_on});
  }
  return out.sort((x, y) => x.key < y.key ? -1 : 1);
}

/** Transitive closure from a ticket over depends-on: reverse = what depends on it, forward = what it waits on. */
export function reach(view, key, {direction, depth = 4} = {}) {
  const d = Math.min(Number(depth) || 4, MAX_DEPTH);
  const start = ticketId(key);
  if (!attrsOf(view.node(start))) return {ok: false, why: `no ticket ${key} in the graph`};
  const r = closure(view, start, {direction, depth: d, types: ['depends-on']});
  const nodes = r.nodes.filter(n => n.id !== start).map(n => {
    const a = view.node(n.id).attributes ?? {};
    return {key: a.key, depth: n.depth, state: a.state ?? null, unresolved: Boolean(a.unresolved)};
  });
  // complete: nothing was cut off. The closure reports a cut as coverage.limit ('depth', 'nodes' or 'edges').
  return {ok: true, key, direction, depth: d, complete: r.coverage.limit === null, coverage: r.coverage, nodes};
}

function main(argv) {
  const a = args(argv);
  const [cmd, key] = a._;
  if (!['stats', 'tickets', 'dependents', 'unknown'].includes(cmd) || ((cmd === 'dependents' || cmd === 'unknown') && !key)) {
    process.stderr.write('usage: node graph/cli.mjs stats | tickets [--state S] [--roadmap C] | dependents KEY [--depth N] | unknown KEY [--depth N]  [--json]\n');
    return 2;
  }
  const g = seraphimGraph();
  try {
    const view = g.graph.view();
    let out;
    if (cmd === 'stats') out = {commit: g.commit, sources: g.observed};
    else if (cmd === 'tickets') out = tickets(view, {state: a.state, roadmap: a.roadmap});
    else out = reach(view, key, {direction: cmd === 'dependents' ? 'reverse' : 'forward', depth: a.depth});
    if (a.json) { process.stdout.write(JSON.stringify(out, null, 2) + '\n'); return out.ok === false ? 1 : 0; }
    if (cmd === 'stats') {
      process.stdout.write(`repository commit ${out.commit}\n`);
      for (const [id, o] of Object.entries(out.sources)) process.stdout.write(`  ${id.padEnd(24)} ${String(o.state).padEnd(8)} ${String(o.count ?? '-').padStart(6)} facts  ${o.version ? o.version.slice(0, 16) : ''}${o.why ? `  (${String(o.why).slice(0, 90)})` : ''}\n`);
    } else if (cmd === 'tickets') {
      for (const t of out) process.stdout.write(`  ${t.key.padEnd(16)} ${String(t.state).padEnd(17)} ${String(t.roadmap).padEnd(15)} ${t.title}\n`);
      process.stdout.write(`${out.length} tickets\n`);
    } else {
      if (!out.ok) { process.stdout.write(`${out.why}\n`); return 1; }
      process.stdout.write(`${cmd === 'dependents' ? `tickets that depend on ${key}` : `what ${key} waits on`} (depth <= ${out.depth}, ${out.complete ? 'complete' : 'NOT complete: bounded'}):\n`);
      for (const n of out.nodes) process.stdout.write(`  ${'  '.repeat(n.depth - 1)}${n.key}  ${n.unresolved ? 'UNRESOLVED (not on the board)' : n.state}\n`);
    }
    return 0;
  } finally { g.close(); }
}

if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) process.exitCode = main(process.argv.slice(2));
