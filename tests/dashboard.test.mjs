// The Horizon dashboard is built from the knowledge graph and proved complete against the board before it is written.
import { test } from "node:test";
import assert from "node:assert/strict";
import { collect, render, embedded, boardItems, forecast } from "../scripts/build-dashboard.mjs";

test("the build holds exactly the board's tickets, and refuses to write when the graph and the board disagree", () => {
  const items = boardItems();
  const r = collect({ boardItems: items });
  assert.equal(r.data.tickets.length, items.length);
  assert.deepEqual(r.data.tickets.map(t => t.k), items.map(i => i.key).sort());
  for (const i of items) assert.equal(r.data.tickets.find(t => t.k === i.key).s, i.state, i.key);
  assert.equal(r.checks.closures, items.length, "every ticket's downstream count was checked against the graph");
  assert.match(r.data.commit, /^commit:[0-9a-f]{64}$/);
  const freeze = r.data.tickets.find(t => t.k === "SCH-FREEZE");
  assert.ok(freeze.d.includes("VAL-SCH-V11") && freeze.why.length > 0, "dependencies and the blocked reason come through");
  // A page round-trips its data, and a "<" in a title cannot close the script.
  const html = render({ ...r.data, tickets: [{ ...r.data.tickets[0], t: "a </script> b" }, ...r.data.tickets.slice(1)] }, "now");
  assert.equal(html.includes("</script> b"), false);
  assert.equal(embedded(html).tickets[0].t, "a </script> b");
  assert.equal(embedded(html).built, "now");
  // The graph and the board disagreeing is a refusal, not a page.
  const cases = { "a ticket the graph lacks": [...items, { key: "GHOST-1", state: "ready" }], "a ticket the board lacks": items.slice(1), "a different state": [{ ...items[0], state: items[0].state === "done" ? "ready" : "done" }, ...items.slice(1)] };
  for (const [n, bad] of Object.entries(cases)) assert.throws(() => collect({ boardItems: bad }), /COMPLETENESS/, n);
});

test("the forecast: what blocks now, what will block next, what waits on something outside the board, and what is next in line", () => {
  const T = (k, s, d = []) => ({ k, s, d, t: k, r: "wave-1", seat: "", why: "" });
  // gate <- build <- freeze <- {decide (ready), review (blocked, nothing before it)}; done and cancelled work is not in the way.
  const f = forecast([T("gate", "blocked", ["build", "old"]), T("build", "blocked", ["freeze"]), T("freeze", "blocked", ["decide", "review", "shipped"]), T("decide", "ready"), T("review", "blocked"),
    T("shipped", "done"), T("old", "cancelled"), T("lonely", "ready"), T("ghost-waiter", "blocked", ["decide", "nowhere"]), T("after-done", "blocked", ["shipped", "old"])], ["nowhere"]);
  const by = Object.fromEntries(f.tickets.map(t => [t.k, t]));
  assert.deepEqual(by.gate.nw, ["decide"]); assert.deepEqual(by.gate.nx, ["review", "freeze", "build"], "every blocked ticket upstream; the one with most behind it first");
  assert.deepEqual(by.freeze.nw, ["decide"]); assert.deepEqual(by.freeze.nx, ["review"]);
  assert.deepEqual([by.decide.nw, by.decide.nx, by.lonely.nw], [[], [], []]);
  assert.deepEqual(f.outside, ["review", "after-done"], "blocked with nothing unfinished before it: no ticket clears it, even when all it waited on is finished");
  assert.deepEqual(f.next, [], "freeze also waits on review, which nobody can act on; ghost-waiter waits on a ticket the board lacks");
  assert.equal(by.review.dn, 3); assert.equal(by.decide.dn, 4);
  const g = forecast([T("a", "ready"), T("b", "active"), T("c", "blocked", ["a", "b"]), T("d", "blocked", ["c"])]);
  assert.deepEqual(g.next, ["c"], "blocked only by work that can be done now"); assert.deepEqual(g.outside, []);
  // On the real board, the freeze's forecast is consistent with its dependencies.
  const r = collect({ boardItems: boardItems() }), real = Object.fromEntries(r.data.tickets.map(t => [t.k, t])), fr = real["SCH-FREEZE"];
  for (const k of [...fr.nw, ...fr.nx]) assert.notEqual(real[k].s, "done", k);
  for (const k of fr.nw) assert.ok(["ready", "active", "offered_review"].includes(real[k].s), k);
  for (const k of fr.nx) assert.equal(real[k].s, "blocked", k);
  for (const k of r.data.outside) assert.equal(real[k].d.filter(d => real[d] && !["done", "cancelled"].includes(real[d].s)).length, 0, k);
});
