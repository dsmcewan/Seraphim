// Seraphim's board as a knowledge-graph source (Seraphim's own code; not a copy from OPHANIM).
//
// Reads refs/board/seraphim READ ONLY through the board engine and projects, at any board commit:
//   - each ticket (a board work_item) as a work/ticket node: key, title, state, roadmap category, seat, source, exit check,
//     blocked reason, write cone, standards and dependency keys; never the free-text `detail`;
//   - each depends_on as a depends-on edge from the ticket to the ticket it waits on;
//   - a dependency the board does not hold as an unresolved ticket node, never an invented one.
// The version is the board commit; every earlier version stays readable because board objects are content-addressed
// and immutable.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openStore } from '../pantheon/src/board/cas.mjs';
import { openRefs } from '../pantheon/src/board/refs.mjs';
import { treeSlots } from '../pantheon/src/board/dag.mjs';
import { entityId } from '../packages/graph/identity.mjs';

export const SERAPHIM_BOARD_SOURCE = 'seraphim.board';
export const SERAPHIM_BOARD_EXTRACTOR = 'seraphim.board.extractor';
export const SERAPHIM_BOARD_ORIGIN = Object.freeze({kind: 'extractor', basis: 'declared', sources: [SERAPHIM_BOARD_SOURCE], keys: ['graph-extractor']});
export const SERAPHIM_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const BOARD_REF = 'refs/board/seraphim';

export const ticketId = key => entityId({domain: 'work', type: 'ticket', key});

// The ticket fields the graph carries, each a string, a list of strings, or null. `detail` is deliberately absent.
const SCALARS = ['title', 'state', 'roadmap', 'seat', 'source', 'exit_check'];
const LISTS = ['write_cone', 'standards'];
const text = (v, max) => typeof v === 'string' ? v.slice(0, max) : null;
const strings = v => Array.isArray(v) ? v.filter(x => typeof x === 'string').map(x => x.slice(0, 512)) : [];

function openReadOnly(root) {
  const store = openStore(root, {readOnly: true});
  const refs = openRefs(root, {store, readOnly: true});
  return {store, refs};
}

/** The board's facts at `commit` (a board commit cid): ticket nodes, dependency edges, unresolved dependency nodes. */
export function boardFacts({store}, commit) {
  const slots = treeSlots(store, commit);
  const tickets = new Map();
  for (const [slot, cid] of Object.entries(slots)) {
    if (!slot.startsWith('item:')) continue;
    const e = store.get(cid);
    if (e?.kind !== 'work_item' || typeof e.payload?.key !== 'string') continue;
    tickets.set(e.payload.key, {cid, p: e.payload});
  }
  const drafts = [];
  const unresolved = new Set();
  for (const key of [...tickets.keys()].sort()) {
    const {cid, p} = tickets.get(key);
    const ref = `${BOARD_REF}#${cid}`;
    const attributes = {key, block_reason: text(p.block?.reason, 1024), depends_on: strings(p.depends_on)};
    for (const f of SCALARS) attributes[f] = text(p[f], f === 'title' || f === 'exit_check' ? 1024 : 256);
    for (const f of LISTS) attributes[f] = strings(p[f]);
    drafts.push({entity: ticketId(key), ref, attributes});
    for (const dep of strings(p.depends_on)) {
      drafts.push({type: 'depends-on', from: ticketId(key), to: ticketId(dep), ref, attributes: {basis: 'the ticket lists it in depends_on'}});
      if (!tickets.has(dep)) unresolved.add(dep);
    }
  }
  for (const dep of [...unresolved].sort()) {
    drafts.push({entity: ticketId(dep), ref: BOARD_REF, attributes: {key: dep, unresolved: true, why: 'named as a dependency, but the board holds no such ticket'}});
  }
  return drafts;
}

/** The graph source adapter: {id, extractor, ref, authority, current(), readAt(version)}. */
export function seraphimBoardSource({root = path.join(SERAPHIM_ROOT, 'board', 'store'), ref = BOARD_REF, extractor = SERAPHIM_BOARD_EXTRACTOR} = {}) {
  return {
    id: SERAPHIM_BOARD_SOURCE, extractor, ref,
    authority: "Seraphim's roadmap board (pantheon/src/board engine; compare-and-swap commits; read only here)",
    // The version is the board commit's 64 hex (a graph version is a bare digest); readAt restores the cid prefix.
    current: () => {
      const head = openReadOnly(root).refs.resolve(ref);
      if (!head) throw new Error(`the board has no commit at ${ref}`);
      const m = /^commit:([0-9a-f]{64})$/.exec(head);
      if (!m) throw new Error(`the board ref ${ref} does not name a commit: ${head}`);
      return {version: m[1]};
    },
    readAt: version => {
      if (!/^[0-9a-f]{64}$/.test(version)) throw new Error(`not a board commit version: ${version}`);
      return boardFacts(openReadOnly(root), `commit:${version}`);
    },
  };
}
