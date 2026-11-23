// The six board-engine flaws in the local builder's report of 2026-11-23, fixed in Seraphim's copy of the engine by The
// Eye's decision EYE-D-ENGINE-FIX ("fix the engine bugs here"). Each test reproduces one flaw through the engine's own
// API and pins the fix. The engine's own copied tests (pantheon/tests/board-*.test.mjs) are unchanged and still run.
import { test } from "node:test";
import assert from "node:assert/strict";
import { publish, treeSlots } from "../pantheon/src/board/dag.mjs";
import { merge, planMerge, approvalFor } from "../pantheon/src/board/merge.mjs";
import { reviewAck } from "../pantheon/src/board/integrate.mjs";
import { schedule, boardState, acceptanceStatus } from "../pantheon/src/board/controller.mjs";
import { withBoard, seeded, seat, HUMAN, CONTROLLER, TICKET } from "../pantheon/tests/board-helper.mjs";

const worker = seat("openai", "work", "openai-1");
const reviewer = seat("agy_google", "critique", "google-1");
const REF = "refs/board/lock-helper";
const TEST_CMD = TICKET.acceptance[0].cmd;
const slotOf = (board, commit, slot) => treeSlots(board.store, commit)[slot];

/** The worker's artifact on its own branch, offered for review, approved by another lab, the verdict carried to the board. */
async function offered(board, { approve = true, body = "// the lock\n" } = {}) {
  const { slot, itemKey } = await seeded(board);
  const wip = `refs/seat/${worker.seat_id}/wip`;
  await board.refs.branch({ name: wip, from: REF, author: worker });
  const a = await publish({ ...board, ref: wip, author: worker, msg: "rev 1", entries: [{ kind: "artifact", payload: { slot, path: slot, rev: 1 }, blob: body }] });
  assert.equal(a.ok, true, a.why);
  const artifactCid = slotOf(board, a.commit, `artifact:${slot}`), bytes = board.store.get(artifactCid).links.bytes;
  const o = await publish({ ...board, ref: wip, author: worker, msg: "offer", entries: [{ kind: "work_item", links: { offer: [artifactCid] },
    payload: { key: itemKey, title: "t", state: "offered_review", offer_ref: wip, artifact_slots: [`artifact:${slot}`] } }] });
  assert.equal(o.ok, true, o.why);
  if (approve) {
    const rref = `refs/seat/${reviewer.seat_id}/wip`;
    await board.refs.branch({ name: rref, from: wip, author: reviewer });
    const c = await publish({ ...board, ref: rref, author: reviewer, msg: "review",
      entries: [{ kind: "critique", payload: { target: { slot, rev: 1 }, verdict: "approve", findings: [] }, links: { target: bytes } }] });
    assert.equal(c.ok, true, c.why);
    const back = await merge({ ...board, into: wip, from: rref, author: CONTROLLER });
    assert.equal(back.ok, true, back.why);
  }
  await merge({ ...board, into: REF, from: wip, author: CONTROLLER, only: ["item:", "critique:", "plan", "hypothesis:", "decision:"] });
  return { slot, itemKey, wip, artifactCid, bytes };
}

// 3.1 BUG-BOARD-SELF-ACCEPT
test("3.1: the maker's own passing run never closes acceptance, on any ref, because the artifact's author is projected", () => withBoard(async board => {
  const { wip, artifactCid } = await offered(board);
  const run = await publish({ ...board, ref: wip, author: worker, msg: "my own tests pass",
    entries: [{ kind: "repro", payload: { cmd: TEST_CMD, exit: 0 }, blob: "ok\n", links: { derived_from: [artifactCid] } }] });
  assert.equal(run.ok, true, run.why);
  const state = boardState({ ...board, ref: wip });
  assert.deepEqual(state.artifacts.map(a => a.author?.vendor), ["openai"], "the projection carries who made the artifact");
  const acc = acceptanceStatus({ store: board.store, state });
  assert.equal(acc.ok, false, "the maker's green is recorded, not counted");
  assert.match(acc.why, /the artifact's own author/);
  const ctl = await publish({ ...board, ref: wip, author: CONTROLLER, msg: "the controller ran them",
    entries: [{ kind: "repro", payload: { cmd: TEST_CMD, exit: 0 }, blob: "ok\n", links: { derived_from: [artifactCid] } }] });
  assert.equal(ctl.ok, true, ctl.why);
  assert.equal(acceptanceStatus({ store: board.store, state: boardState({ ...board, ref: wip }) }).ok, true, "an independent pass does");
  // A revision the tree no longer carries, named without its author: the maker is unknown, and an unknown
  // maker fails closed, so the seat's own green cannot count as independent of it.
  const self = await publish({ ...board, ref: wip, author: worker, msg: "my run of rev 1",
    entries: [{ kind: "repro", payload: { cmd: TEST_CMD, exit: 0, note: "again" }, blob: "ok\n", links: { derived_from: [artifactCid] } }] });
  assert.equal(self.ok, true, self.why);
  const { slot } = board.store.get(artifactCid).payload;
  await publish({ ...board, ref: wip, author: worker, msg: "rev 2", entries: [{ kind: "artifact", payload: { slot, path: slot, rev: 2 }, blob: "// rev 2\n" }] });
  const later = boardState({ ...board, ref: wip });
  const hasCtl = later.evidence.some(e => e.author.vendor === "controller" && (e.links.derived_from ?? []).includes(artifactCid));
  const seatOnly = { ...later, evidence: later.evidence.filter(e => !(e.author.vendor === "controller")) };
  assert.equal(hasCtl, true);
  const unknown = acceptanceStatus({ store: board.store, state: seatOnly, artifact: { cid: artifactCid } });
  assert.equal(unknown.ok, false, "a seat's run against a revision of unknown authorship is not independent");
  assert.match(unknown.why, /author is unknown/);
}));

// 3.2 BUG-BOARD-OFFER-DRIFT
test("3.2: an offer whose branch has moved past the offered revision is not scheduled for integration", () => withBoard(async board => {
  const { slot, wip, artifactCid } = await offered(board);
  await publish({ ...board, ref: wip, author: CONTROLLER, msg: "tests pass on rev 1",
    entries: [{ kind: "repro", payload: { cmd: TEST_CMD, exit: 0 }, blob: "ok\n", links: { derived_from: [artifactCid] } }] });
  assert.ok(schedule({ ...board, ref: REF }).ready.some(r => r.ks === "integrate"), "rev 1, as offered, is integrable");
  const two = await publish({ ...board, ref: wip, author: worker, msg: "rev 2, never offered or reviewed",
    entries: [{ kind: "artifact", payload: { slot, path: slot, rev: 2 }, blob: "// unreviewed\n" }] });
  assert.equal(two.ok, true, two.why);
  const s = schedule({ ...board, ref: REF });
  assert.equal(s.ready.some(r => r.ks === "integrate"), false, "integrating the branch now would carry rev 2");
  assert.match(JSON.stringify(s.dropped.filter(d => d.ks === "integrate")), /predicate not satisfied/);
  const state = boardState({ ...board, ref: REF });
  assert.equal(state.offers[0].drifted.includes(`artifact:${slot}`), true, "and the offer says which slot moved");
}));

test("3.2: an artifact the offer never named, added to the offered branch, is drift too", () => withBoard(async board => {
  const { wip, artifactCid } = await offered(board);
  await publish({ ...board, ref: wip, author: CONTROLLER, msg: "tests pass on rev 1",
    entries: [{ kind: "repro", payload: { cmd: TEST_CMD, exit: 0 }, blob: "ok\n", links: { derived_from: [artifactCid] } }] });
  assert.ok(schedule({ ...board, ref: REF }).ready.some(r => r.ks === "integrate"));
  const extra = await publish({ ...board, ref: wip, author: worker, msg: "a second file, never offered",
    entries: [{ kind: "artifact", payload: { slot: "src/extra.ts", path: "src/extra.ts", rev: 1 }, blob: "// extra\n" }] });
  assert.equal(extra.ok, true, extra.why);
  assert.equal(schedule({ ...board, ref: REF }).ready.some(r => r.ks === "integrate"), false, "merging the branch would carry src/extra.ts");
  assert.deepEqual(boardState({ ...board, ref: REF }).offers[0].drifted, ["artifact:src/extra.ts"]);
}));

// 3.3 BUG-BOARD-LEASE-FENCE
test("3.3: a leased item's artifact cannot be written by listing it under another item, or in a tree with no items", () => withBoard(async board => {
  const { itemKey, slot } = await seeded(board);
  const maker = seat("openai", "work", "openai-1"), intruder = seat("xai", "work", "xai-1");
  await board.runtime.acquire({ resource: `item:${itemKey}`, holder: maker, ttlMs: 120_000 });
  // The intruder leases an item of its own, sorted after the maker's, and lists the maker's artifact under it.
  const mine = "zz-mine";
  await board.runtime.acquire({ resource: `item:${mine}`, holder: intruder, ttlMs: 120_000 });
  const iwip = `refs/seat/${intruder.seat_id}/wip`;
  await board.refs.branch({ name: iwip, from: REF, author: intruder });
  const shadow = await publish({ ...board, ref: iwip, author: intruder, lease: { resource: `item:${mine}`, gen: 1 }, msg: "claim it under my item",
    entries: [{ kind: "work_item", payload: { key: mine, title: "mine", state: "active", artifact_slots: [`artifact:${slot}`] } },
      { kind: "artifact", payload: { slot, path: slot, rev: 1 }, blob: "// intruder\n" }] });
  assert.equal(shadow.ok, false, "the maker's lease still covers the artifact");
  assert.equal(shadow.code, "LEASE_REQUIRED", shadow.why);
  assert.match(shadow.why, new RegExp(`item:${itemKey}`));
  // A fresh ref whose tree carries no items at all.
  const orphan = await publish({ ...board, ref: `refs/seat/${intruder.seat_id}/orphan`, author: intruder, msg: "no items here",
    entries: [{ kind: "artifact", payload: { slot, path: slot, rev: 1 }, blob: "// intruder\n" }] });
  assert.equal(orphan.ok, false, "the board's items still cover the artifact");
  assert.equal(orphan.code, "LEASE_REQUIRED", orphan.why);
  // The holder, with its lease, still writes it.
  const mwip = `refs/seat/${maker.seat_id}/wip`;
  await board.refs.branch({ name: mwip, from: REF, author: maker });
  const ok = await publish({ ...board, ref: mwip, author: maker, lease: { resource: `item:${itemKey}`, gen: 1 }, msg: "the holder",
    entries: [{ kind: "artifact", payload: { slot, path: slot, rev: 1 }, blob: "// holder\n" }] });
  assert.equal(ok.ok, true, ok.why);
}));

// 3.4 BUG-BOARD-OURS-POLICY
test("3.4: the root ticket is never taken from the incoming side of a merge", () => withBoard(async board => {
  await seeded(board);
  const other = "refs/board/other";
  await board.refs.branch({ name: other, from: REF, author: HUMAN });
  const weaker = { ...TICKET, acceptance: [{ type: "tests", cmd: "true", expect: "exit0" }] };
  const t = await publish({ ...board, ref: other, author: HUMAN, msg: "a weaker ticket", entries: [{ kind: "ticket", payload: weaker }] });
  assert.equal(t.ok, true, t.why);
  const into = board.refs.resolve(REF), from = board.refs.resolve(other);
  const plan = planMerge({ store: board.store, into, from });
  const d = plan.decisions.find(x => x.slot === "ticket");
  assert.equal(d.action, "keep-ours", JSON.stringify(d));
  assert.equal(plan.slots.ticket, slotOf(board, into, "ticket"));
  const m = await merge({ ...board, into: REF, from: other, author: CONTROLLER });
  assert.equal(m.ok, true, m.why);
  assert.deepEqual(boardState({ ...board, ref: REF }).ticket.acceptance, TICKET.acceptance, "the board keeps its ticket");
  // Both sides moved: still ours, and the merge is not blocked by it.
  await publish({ ...board, ref: REF, author: HUMAN, msg: "the board's own edit", entries: [{ kind: "ticket", payload: { ...TICKET, title: "edited on the board" } }] });
  await publish({ ...board, ref: other, author: HUMAN, msg: "another weaker edit", entries: [{ kind: "ticket", payload: { ...weaker, title: "edited elsewhere" } }] });
  const both = planMerge({ store: board.store, into: board.refs.resolve(REF), from: board.refs.resolve(other) });
  assert.deepEqual([both.decisions.find(x => x.slot === "ticket").action, both.blocked.some(b => b.slot === "ticket")], ["keep-ours", false]);
}));

// 3.5 BUG-BOARD-APPROVAL-LAUNDER
test("3.5: an approval counts only for the slot it reviewed, only while it stands, and only if it is visible on the board", () => withBoard(async board => {
  await seeded(board);
  const wip = `refs/seat/${worker.seat_id}/wip`;
  await board.refs.branch({ name: wip, from: REF, author: worker });
  const body = "export const same = 1;\n";
  const a = await publish({ ...board, ref: wip, author: worker, msg: "two slots, the same bytes",
    entries: [{ kind: "artifact", payload: { slot: "docs/harmless.ts", path: "docs/harmless.ts", rev: 1 }, blob: body },
      { kind: "artifact", payload: { slot: "src/lock.ts", path: "src/lock.ts", rev: 1 }, blob: body }] });
  assert.equal(a.ok, true, a.why);
  const harmless = board.store.get(slotOf(board, a.commit, "artifact:docs/harmless.ts")), lock = board.store.get(slotOf(board, a.commit, "artifact:src/lock.ts"));
  assert.equal(harmless.links.bytes, lock.links.bytes, "the fixture's two artifacts share their bytes");
  const stub = { links: { bytes: lock.links.bytes }, author: lock.author };
  const rref = `refs/seat/${reviewer.seat_id}/wip`;
  await board.refs.branch({ name: rref, from: wip, author: reviewer });
  const review = (slot, verdict, more = {}) => publish({ ...board, ref: rref, author: reviewer, msg: `${verdict} ${slot}`, ...more,
    entries: [{ kind: "critique", payload: { target: { slot, rev: 1 }, verdict, findings: [] }, links: { target: lock.links.bytes }, ...(more.visibility ? { visibility: more.visibility } : {}) }] });
  // Another slot's approval.
  assert.equal((await review("docs/harmless.ts", "approve")).ok, true);
  const head = () => board.refs.resolve(rref);
  for (const [name, check] of [["approvalFor", approvalFor], ["reviewAck", reviewAck]]) {
    assert.equal(check(board.store, head(), harmless).ok, true, `${name}: the reviewed slot is approved`);
    assert.equal(check(board.store, head(), lock).ok, false, `${name}: an approval of docs/harmless.ts is not an approval of src/lock.ts`);
    assert.equal(check(board.store, head(), stub).ok, false, `${name}: an entry that names no slot fails closed`);
  }
  // An approval its reviewer later replaced.
  assert.equal((await review("src/lock.ts", "approve")).ok, true);
  assert.equal(approvalFor(board.store, head(), lock).ok, true, "src/lock.ts approved, while the approval stands");
  assert.equal((await review("src/lock.ts", "abstain")).ok, true);
  for (const [name, check] of [["approvalFor", approvalFor], ["reviewAck", reviewAck]]) {
    assert.equal(check(board.store, head(), lock).ok, false, `${name}: the reviewer withdrew it`);
  }
  // An approval kept off the board: another lab's isolated critique of the same slot and bytes.
  const other = seat("xai", "critique", "xai-1"), xref = `refs/seat/${other.seat_id}/wip`;
  await board.refs.branch({ name: xref, from: rref, author: other });
  const iso = await publish({ ...board, ref: xref, author: other, msg: "approve, isolated",
    entries: [{ kind: "critique", visibility: "isolated", payload: { target: { slot: "src/lock.ts", rev: 1 }, verdict: "approve", findings: [] }, links: { target: lock.links.bytes } }] });
  assert.equal(iso.ok, true, iso.why);
  for (const [name, check] of [["approvalFor", approvalFor], ["reviewAck", reviewAck]]) {
    assert.equal(check(board.store, board.refs.resolve(xref), lock).ok, false, `${name}: an isolated critique is not a board approval`);
  }
}));

// 4.1 BUG-BOARD-SLOT-CLOBBER
test("4.1: an entry's payload cannot overwrite the slot, cid or links the projection gives it", () => withBoard(async board => {
  const { itemKey } = await seeded(board);
  const wip = `refs/seat/${worker.seat_id}/wip`;
  await board.refs.branch({ name: wip, from: REF, author: worker });
  const p = await publish({ ...board, ref: wip, author: worker, msg: "a payload naming another slot",
    entries: [{ kind: "work_item", payload: { key: itemKey, title: "t", state: "ready", artifact_slots: [], slot: "item:PUBLIC", cid: "forged", links: { offer: [] } } }] });
  assert.equal(p.ok, true, p.why);
  const state = boardState({ ...board, ref: wip });
  const item = state.items.find(i => i.key === itemKey);
  assert.equal(item.slot, `item:${itemKey}`);
  assert.equal(item.cid, slotOf(board, p.commit, `item:${itemKey}`));
  assert.equal(state.items.some(i => i.slot === "item:PUBLIC"), false, "no item claims a slot it does not occupy");
  assert.notDeepEqual(item.links, { offer: [] });
}));

test("4.1: on a branch, an artifact's payload cannot claim another revision's cid and borrow its passing run", () => withBoard(async board => {
  const { wip, artifactCid } = await offered(board);
  await publish({ ...board, ref: wip, author: CONTROLLER, msg: "the controller ran rev 1",
    entries: [{ kind: "repro", payload: { cmd: TEST_CMD, exit: 0 }, blob: "ok\n", links: { derived_from: [artifactCid] } }] });
  const state = boardState({ ...board, ref: REF });
  assert.equal(acceptanceStatus({ store: board.store, state, from: board.refs.resolve(wip) }).ok, true, "rev 1, as tested");
  const { slot } = board.store.get(artifactCid).payload;
  const two = await publish({ ...board, ref: wip, author: worker, msg: "rev 2, naming rev 1's cid",
    entries: [{ kind: "artifact", payload: { slot, path: slot, rev: 2, cid: artifactCid }, blob: "// never tested\n" }] });
  assert.equal(two.ok, true, two.why);
  const acc = acceptanceStatus({ store: board.store, state, from: board.refs.resolve(wip) });
  assert.equal(acc.ok, false, "the branch carries rev 2, and nothing ran against rev 2");
}));
