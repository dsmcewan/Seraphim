// The Horizon dashboard is built from the knowledge graph and proved complete against the board before it is written.
import { test } from "node:test";
import assert from "node:assert/strict";
import { collect, render, embedded, boardItems } from "../scripts/build-dashboard.mjs";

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
