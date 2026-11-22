// Seraphim's knowledge graph: the graph copied from OPHANIM, composed with Seraphim's own board source.
// Seraphim-authored. It composes over the copied modules through their public entry points and edits none of them.
//
// Purpose   One call that builds the systems and evidence graph of THIS repository at a commit (the copied graph's own
//           sources: repository, records, lessons, dependencies, status) and adds the Seraphim board's tickets and
//           their dependencies (graph/seraphim-board.mjs), observed together over one graph ledger.
// Notes     Keys are the copied graph's SYNTHETIC per-process keys; key custody for a real graph is the owner's decision
//           (docs/knowledge-graph/architecture.md section 16), and nothing here persists or names one.
import { fileURLToPath } from "node:url";
import { sourcesOf, openSystemsGraph, observeAll, extractorVersionOf, ROOT } from "../ophanim/graph/extract/index.mjs";
import { seraphimBoardSource, SERAPHIM_BOARD_EXTRACTOR, SERAPHIM_BOARD_ORIGIN } from "./seraphim-board.mjs";

const BOARD_MODULE = fileURLToPath(new URL("./seraphim-board.mjs", import.meta.url));

/** The copied graph's sources for `repo` at `commit`, plus the Seraphim board's. */
export function seraphimSources({ repo = ROOT, commit, boardRoot, ...rest } = {}) {
  const { commit: pinned, sources } = sourcesOf({ repo, commit, ...rest });
  const board = { ...seraphimBoardSource({ boardRoot }), extractorVersion: extractorVersionOf(BOARD_MODULE, { root: ROOT }) };
  return { commit: pinned, sources: [...sources, board] };
}

/** Build and observe the graph. Close it with `close()`. Returns {graph, commit, observed, ...}. */
export function seraphimGraph({ dir = null, observed_at, extraOrigins = {}, ...options } = {}) {
  const { commit, sources } = seraphimSources(options);
  const origins = { [SERAPHIM_BOARD_EXTRACTOR]: { ...SERAPHIM_BOARD_ORIGIN, keys: ["graph-extractor"] }, ...extraOrigins };
  const g = openSystemsGraph({ dir, sources, extraOrigins: origins });
  const observed = observeAll(g.graph, g.by, { observed_at });
  return { ...g, commit, observed };
}
