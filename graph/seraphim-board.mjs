// SERAPHIM'S BOARD as a graph source. Seraphim-authored: it is not a copy from OPHANIM, and it edits no copied file.
//
// Purpose   Put Seraphim's tickets in the knowledge graph. The board at refs/board/seraphim (board/store, committed)
//           holds one work_item per ticket, each naming one roadmap category and the tickets it depends on. This
//           source reads that board READ ONLY, through the board engine's own reader, at one pinned board commit.
// Inputs    The board root (default board/store). The version is the board ref's head commit id, 64 hex.
// Facts     work/ticket/<KEY>   key, title, state, roadmap (the category id, null if none), seat, source, exit_check,
//                               the reason it is blocked, its write_cone and standards, and the KEYS of what it
//                               depends on. Never the free-text `detail`.
//           depends-on          a ticket -> each ticket its depends_on names (the work/* -> work/* relationship the
//                               registry defines). A dependency the board does not hold is an unresolved ticket,
//                               never invented.
// Must never  Write the board (no ref moved, no commit made, nothing created where no board is); read a value the
//           facts above do not name; name an absolute path in a fact. The facts are a function of the board commit alone:
//           the roadmap file is not read, so a fact cannot change without the version changing.
import { existsSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { entityId } from "../packages/graph/index.mjs";
import { openBoard } from "../pantheon/src/board/index.mjs";
import { boardState } from "../pantheon/src/board/controller.mjs";

export const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const SERAPHIM_BOARD_SOURCE = "seraphim.board";
export const SERAPHIM_BOARD_EXTRACTOR = "seraphim.board.extractor";
export const SERAPHIM_BOARD_ORIGIN = Object.freeze({ kind: "extractor", basis: "declared", sources: [SERAPHIM_BOARD_SOURCE] });
export const SERAPHIM_BOARD_REF = "refs/board/seraphim";
export const DEFAULT_BOARD_ROOT = join(REPO, "board", "store");
export const ticketId = key => entityId({ domain: "work", type: "ticket", key });

const HEX = /^[0-9a-f]{64}$/;
const byString = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const list = v => (Array.isArray(v) ? v.map(String).sort(byString) : null);

function open(boardRoot) {
  if (!existsSync(boardRoot)) throw new Error("no board where one was named: nothing is created");
  return openBoard(boardRoot);
}

/** The extractor's drafts for a list of board work items: a pure function of the items, whatever order they arrive in. */
export function factsOf(workItems) {
  const items = [...workItems].sort((a, b) => byString(a.key, b.key));
  const keys = new Set(items.map(i => i.key)), drafts = [], ghosts = new Map();
  for (const i of items) {
    drafts.push({
      entity: ticketId(i.key), ref: `${SERAPHIM_BOARD_REF}#${i.key}`,
      attributes: {
        key: i.key, title: i.title ?? null, state: i.state ?? null, roadmap: i.roadmap ?? null, seat: i.seat ?? null,
        source: i.source ?? null, exit_check: i.exit_check ?? null, blocked_reason: i.block?.reason ?? null,
        write_cone: list(i.write_cone), standards: list(i.standards), depends_on: list(i.depends_on) ?? [],
      },
    });
    for (const d of list(i.depends_on) ?? []) {
      if (!keys.has(d)) (ghosts.get(d) ?? ghosts.set(d, []).get(d)).push(i.key);
      drafts.push({ type: "depends-on", from: ticketId(i.key), to: ticketId(d), ref: `${SERAPHIM_BOARD_REF}#${i.key}`,
        attributes: { basis: "the ticket's depends_on names it" } });
    }
  }
  for (const [d, by] of [...ghosts].sort((a, b) => byString(a[0], b[0]))) {
    drafts.push({ entity: ticketId(d), ref: `${SERAPHIM_BOARD_REF}#${d}`, status: "unresolved",
      attributes: { key: d, named_by: by.sort(byString) },
      missing_evidence: ["named in a depends_on, but not a ticket of the board at this commit"] });
  }
  return drafts;
}

/** The tickets of the board at board commit `version` (64 hex), as the extractor's drafts. */
export function boardFacts(boardRoot, version) {
  if (!HEX.test(version ?? "")) throw new Error(`${version} is not a board commit id`);
  const board = open(boardRoot);
  let items;
  try {
    // boardState resolves a ref NAME; a shim that names this one commit reads the board as it was then.
    items = boardState({ store: board.store, refs: { resolve: () => `commit:${version}`, list: () => [] }, runtime: null, ref: SERAPHIM_BOARD_REF }).items;
  } catch (e) {
    throw new Error(`the board holds no commit ${version}: ${e.message}`);
  }
  return factsOf(items);
}

/** The adapter: the board under `boardRoot`, read only; current() is the board ref's head. */
export function seraphimBoardSource({ boardRoot = DEFAULT_BOARD_ROOT, extractor = SERAPHIM_BOARD_EXTRACTOR } = {}) {
  return {
    id: SERAPHIM_BOARD_SOURCE, extractor, ref: SERAPHIM_BOARD_REF,
    authority: "the work items of the board ref refs/board/seraphim, read through the board engine (pantheon/src/board), read only",
    current: () => {
      const head = open(boardRoot).refs.resolve(SERAPHIM_BOARD_REF);
      if (!head) throw new Error(`the board holds no ${SERAPHIM_BOARD_REF}`);
      return { version: head.split(":")[1] };
    },
    readAt: version => boardFacts(boardRoot, version),
  };
}
