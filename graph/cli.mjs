#!/usr/bin/env node
// Seraphim's knowledge graph from the command line. Seraphim-authored.
//
//   node graph/cli.mjs stats [--commit C]            each source's state, version and fact count, the board's included
//   node graph/cli.mjs tickets [--state S] [--roadmap R]   the board's tickets as the graph holds them
//   node graph/cli.mjs dependents KEY                what depends on a ticket (the copied graph's `dependents` query)
//   node graph/cli.mjs unknown KEY                   what is unknown or unresolved about a ticket
//
// The copied graph's own CLI (ophanim/graph/cli.mjs) answers questions about the repository without the board. Each
// run builds the graph afresh in a temporary directory with synthetic keys and writes nothing else. Exit 0 with an
// answer, 1 when it cannot be answered, 2 on a usage error.
import { seraphimGraph } from "./seraphim-graph.mjs";
import { ticketId, SERAPHIM_BOARD_SOURCE } from "./seraphim-board.mjs";
import { answer } from "../ophanim/graph/impact.mjs";

const TICKET_PREFIX = ticketId("x").slice(0, -1);
const usage = () => { console.error("usage: node graph/cli.mjs (stats [--commit C] | tickets [--state S] [--roadmap R] | dependents KEY | unknown KEY)"); return 2; };

export function main(argv = process.argv.slice(2), out = console.log) {
  const [cmd, ...rest] = argv;
  const flags = new Map();
  const pos = [];
  for (let i = 0; i < rest.length; i++) rest[i].startsWith("--") ? flags.set(rest[i], rest[++i]) : pos.push(rest[i]);
  if (!["stats", "tickets", "dependents", "unknown"].includes(cmd)) return usage();
  if ((cmd === "dependents" || cmd === "unknown") && pos.length !== 1) return usage();
  const g = seraphimGraph({ commit: flags.get("--commit") });
  try {
    if (cmd === "stats") {
      out(JSON.stringify({ commit: g.commit, sources: g.observed }, null, 2));
      return g.observed[SERAPHIM_BOARD_SOURCE]?.state === "current" ? 0 : 1;
    }
    if (cmd === "tickets") {
      const view = g.graph.view();
      const rows = view.subjects().filter(id => id.startsWith(TICKET_PREFIX))
        .map(id => view.node(id)).filter(n => n.attributes?.key && n.attributes?.state !== undefined)
        .map(n => n.attributes)
        .filter(a => (!flags.get("--state") || a.state === flags.get("--state")) && (!flags.get("--roadmap") || a.roadmap === flags.get("--roadmap")))
        .sort((a, b) => (a.key < b.key ? -1 : 1));
      out(JSON.stringify(rows, null, 2));
      return 0;
    }
    const a = answer(g.graph, cmd, ticketId(pos[0]));
    out(JSON.stringify(a, null, 2));
    return a.error ? 1 : 0;
  } finally { g.close(); }
}

import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(main());
