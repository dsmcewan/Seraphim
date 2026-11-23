// The six payload spreads in pantheon/src/board/controller.mjs at 43ce7ac, before EYE-D-ENGINE-FIX (its lines 31, 33,
// 35, 37, 55 and 81), each wrapped so the file parses. Read by tests/board-spread-lint.test.mjs; never run.
export const items = list => list.map(([slot, e]) => ({ slot, cid: e.cid, links: e.links, ...e.payload }));
export const artifacts = list => list.map(([slot, e]) => ({ slot, cid: e.cid, bytes: e.links.bytes, ...e.payload }));
export const decisions = list => list.map(([slot, e]) => ({ slot, cid: e.cid, ...e.payload }));
export const hypotheses = list => list.map(([slot, e]) => ({ slot, cid: e.cid, visibility: e.visibility, author: e.author, ...e.payload }));
export const offers = offered => ({ artifacts: offered.filter(e => e.kind === "artifact").map(e => ({ cid: e.cid, bytes: e.links.bytes, ...e.payload })) });
export const branch = (list, store) => list.map(([slot, cid]) => { const e = store.get(cid); return { slot, cid, ...e.payload, author: e.author }; });
