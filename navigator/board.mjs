import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openStore } from '../pantheon/src/board/cas.mjs';
import { openRefs } from '../pantheon/src/board/refs.mjs';
import { treeSlots } from '../pantheon/src/board/dag.mjs';

export const SERAPHIM_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const BOARD_REF = 'refs/board/seraphim';

function openReadOnly(root) {
  const store = openStore(root, { readOnly: true });
  const refs = openRefs(root, { store, readOnly: true });
  return { store, refs };
}

export function readBoard({ root, ref = BOARD_REF } = {}) {
  const storeRoot = root || process.env.SERAPHIM_BOARD_ROOT || path.join(SERAPHIM_ROOT, 'board', 'store');
  let store, refs, head;
  try {
    const opened = openReadOnly(storeRoot);
    store = opened.store;
    refs = opened.refs;
    head = refs.resolve(ref);
  } catch (err) {
    const error = new Error(`Board not found at ${storeRoot}: ${err.message}`);
    error.code = 'NO_BOARD';
    throw error;
  }
  if (!head) {
    const error = new Error(`Board ref ${ref} not found at ${storeRoot}`);
    error.code = 'NO_BOARD';
    throw error;
  }
  const slots = treeSlots(store, head);
  const tickets = new Map();
  for (const [slot, cid] of Object.entries(slots)) {
    if (!slot.startsWith('item:')) continue;
    const e = store.get(cid);
    if (e?.kind !== 'work_item' || typeof e.payload?.key !== 'string') continue;
    tickets.set(e.payload.key, { ...e.payload, cid, slot });
  }
  return { commit: head, tickets };
}

function toMap(tickets) {
  if (tickets instanceof Map) return tickets;
  if (tickets && typeof tickets === 'object') {
    return new Map(Object.entries(tickets));
  }
  return new Map();
}

export function downstream(tickets, key) {
  const map = toMap(tickets);
  const dependents = new Map();
  for (const [k, t] of map) {
    const deps = Array.isArray(t?.depends_on) ? t.depends_on : [];
    for (const d of deps) {
      if (!dependents.has(d)) dependents.set(d, []);
      dependents.get(d).push(k);
    }
  }
  const result = new Set();
  const queue = [...(dependents.get(key) || [])];
  while (queue.length > 0) {
    const curr = queue.shift();
    if (!result.has(curr)) {
      result.add(curr);
      const next = dependents.get(curr);
      if (next) {
        for (const n of next) {
          if (!result.has(n)) queue.push(n);
        }
      }
    }
  }
  return result;
}

export function upstream(tickets, key) {
  const map = toMap(tickets);
  const result = new Set();
  const t = map.get(key);
  const queue = [...(Array.isArray(t?.depends_on) ? t.depends_on : [])];
  while (queue.length > 0) {
    const curr = queue.shift();
    if (!result.has(curr)) {
      result.add(curr);
      const parent = map.get(curr);
      const deps = Array.isArray(parent?.depends_on) ? parent.depends_on : [];
      for (const d of deps) {
        if (!result.has(d)) queue.push(d);
      }
    }
  }
  return result;
}

export function isOpen(t) {
  if (!t || typeof t !== 'object') return false;
  return t.state !== 'done' && t.state !== 'cancelled';
}
