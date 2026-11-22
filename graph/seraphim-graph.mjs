// The knowledge graph of the Seraphim repository, with Seraphim's board as one of its sources (Seraphim's own code).
//
// Composes the copied graph's sources (ophanim/graph/extract: repository, records, lessons, dependency sources, status
// ledger) with graph/seraphim-board.mjs through openSystemsGraph, registering the board's extractor as an extra origin.
// No copied file is changed. Each run makes SYNTHETIC keys for its own process (openSystemsGraph); key custody for a
// real graph is the owner's decision (docs/knowledge-graph/architecture.md, section 16).
import { sourcesOf, openSystemsGraph, observeAll, extractorVersionOf } from '../ophanim/graph/extract/index.mjs';
import { seraphimBoardSource, SERAPHIM_BOARD_EXTRACTOR, SERAPHIM_BOARD_ORIGIN, SERAPHIM_ROOT } from './seraphim-board.mjs';

const BOARD_MODULE = new URL('./seraphim-board.mjs', import.meta.url).pathname;

/**
 * Open and observe the graph. `board` (default true) adds the board source; `boardRoot` and `boardRef` point it at
 * another board (tests). Other options pass to the copied sourcesOf (commit, lessons, deps, status). Close with close().
 */
export function seraphimGraph({repo = SERAPHIM_ROOT, commit, board = true, boardRoot, boardRef, lessons = true, deps = true, status, dir = null, observed_at} = {}) {
  const {commit: pinned, sources} = sourcesOf({repo, commit, lessons, deps, ...(status !== undefined ? {status} : {})});
  const all = [...sources];
  if (board) {
    const s = seraphimBoardSource({...(boardRoot ? {root: boardRoot} : {}), ...(boardRef ? {ref: boardRef} : {})});
    all.push({...s, extractorVersion: extractorVersionOf(BOARD_MODULE, {root: repo})});
  }
  const g = openSystemsGraph({dir, sources: all, extraOrigins: board ? {[SERAPHIM_BOARD_EXTRACTOR]: SERAPHIM_BOARD_ORIGIN} : {}});
  const observed = observeAll(g.graph, g.by, observed_at ? {observed_at} : {});
  return {...g, commit: pinned, observed};
}
