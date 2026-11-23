// A/B testing models in seats (owner direction 2026-11-23): the incumbent is retained unless the challenger's lead is
// shown on matched live runs, judged by another lab, with a confidence interval that excludes zero.
import { test } from "node:test";
import assert from "node:assert/strict";
import { decide, trialRefusal, signTest, firstArm, DEFAULTS } from "../seats/ab.mjs";

const A = { lab: "ANTHROPIC", model: "incumbent-model" }, B = { lab: "OPENAI", model: "challenger-model" };
const trial = (task, arm, gate, more = {}) => ({ task_id: task, arm, seat: "BUILDER_POLICY", ...(arm === "A" ? A : B), served_model: (arm === "A" ? A : B).model, live: true, validator_lab: "GOOGLE", gate, cost_micros: arm === "A" ? 900000 : 400000, requests: 6, ...more });
// n tasks: `both` both pass, `onlyA` only the incumbent passes, `onlyB` only the challenger, the rest both fail.
const run = ({ n, both = 0, onlyA = 0, onlyB = 0 }, more = {}) => {
  const ts = [];
  for (let i = 0; i < n; i++) { const a = i < both + onlyA, b = i < both || (i >= both + onlyA && i < both + onlyA + onlyB); ts.push(trial(`t${i}`, "A", a ? "passed" : "failed"), trial(`t${i}`, "B", b ? "passed" : "failed")); }
  return decide({ seat: "BUILDER_POLICY", incumbent: A, challenger: B, trials: ts, ...more });
};

test("the sign test is exact", () => {
  assert.equal(signTest(0, 0), 1);
  assert.equal(signTest(5, 5), 1);
  assert.ok(Math.abs(signTest(0, 5) - 0.0625) < 1e-12);
  assert.ok(Math.abs(signTest(1, 9) - 22 / 1024) < 1e-12);
  assert.ok(Math.abs(signTest(9, 1) - 22 / 1024) < 1e-12, "two-sided");
  assert.ok(Math.abs(signTest(0, 6) - 0.03125) < 1e-12);
  assert.ok(signTest(40, 60) > 0.05 && signTest(35, 65) < 0.01);
});

test("a challenger is promoted only on an established lead; everything else keeps the incumbent", () => {
  const win = run({ n: 30, both: 14, onlyA: 1, onlyB: 11 });
  assert.equal(win.verdict, "promote_challenger"); assert.match(win.reason, /^LEAD_ESTABLISHED/);
  assert.equal(win.pairs, 30); assert.equal(win.incumbent_only, 1); assert.equal(win.challenger_only, 11); assert.equal(win.lead, 0.3333);
  assert.ok(win.interval[0] > 0 && win.p_value < 0.05);
  // The exact test is stricter than the reported interval: 5 against 13 has an interval above zero and is not promoted.
  const near = run({ n: 30, both: 10, onlyA: 5, onlyB: 13 });
  assert.ok(near.interval[0] > 0 && near.p_value > 0.05); assert.equal(near.verdict, "keep_incumbent"); assert.match(near.reason, /^LEAD_NOT_ESTABLISHED/);
  assert.equal(win.arms.A.pass_rate, 0.5); assert.equal(win.arms.B.pass_rate, 0.8333);
  const cases = {
    INSUFFICIENT_PAIRS: run({ n: 19, both: 5, onlyB: 14 }),
    NO_DIFFERENCE: run({ n: 30, both: 10, onlyA: 6, onlyB: 6 }),
    INCUMBENT_AHEAD: run({ n: 30, both: 10, onlyA: 9, onlyB: 2 }),
    LEAD_NOT_ESTABLISHED: run({ n: 30, both: 12, onlyA: 5, onlyB: 9 }),
  };
  for (const [code, r] of Object.entries(cases)) { assert.equal(r.verdict, "keep_incumbent", code); assert.ok(r.reason.startsWith(code), `${code}: ${r.reason}`); }
  assert.equal(run({ n: 30, both: 30 }).verdict, "keep_incumbent", "identical results keep the incumbent");
  assert.equal(run({ n: 19, both: 5, onlyB: 14 }, { min_pairs: 19 }).verdict, "promote_challenger", "the minimum is the caller's to set");
  assert.equal(run({ n: 30, both: 14, onlyA: 1, onlyB: 11 }, { alpha: 0.001 }).verdict, "keep_incumbent", "a stricter alpha");
  assert.equal(DEFAULTS.min_pairs, 20);
});

test("cost never promotes: a far cheaper challenger with no lead stays the challenger", () => {
  const ts = [];
  for (let i = 0; i < 40; i++) ts.push(trial(`t${i}`, "A", "passed", { cost_micros: 5000000 }), trial(`t${i}`, "B", "passed", { cost_micros: 1000 }));
  const r = decide({ seat: "BUILDER_POLICY", incumbent: A, challenger: B, trials: ts });
  assert.equal(r.verdict, "keep_incumbent"); assert.equal(r.arms.B.median_cost_micros, 1000); assert.equal(r.arms.A.median_cost_micros_per_pass, 5000000);
});

test("only matched, live, honestly served, independently judged trials count", () => {
  const refused = { NOT_LIVE: { live: false }, MODEL_MISMATCH: { served_model: "a-cheaper-model" }, PROVIDER_MONOCULTURE: { validator_lab: "OPENAI" }, LAB_UNKNOWN: { validator_lab: null },
    MALFORMED: { gate: "accepted" } };
  for (const [why, more] of Object.entries(refused)) assert.equal(trialRefusal(trial("t", "B", "passed", more)), why, why);
  for (const more of [{ cost_micros: -1 }, { cost_micros: 1.5 }, { requests: null }, { task_id: "" }, { arm: "C" }, { lab: "META" }]) assert.notEqual(trialRefusal(trial("t", "B", "passed", more)), null, JSON.stringify(more));
  assert.equal(trialRefusal(trial("t", "A", "not_established")), null);
  // 30 clean pairs that would promote, then every kind of trial that must not count.
  const base = []; for (let i = 0; i < 30; i++) base.push(trial(`t${i}`, "A", i < 15 ? "passed" : "failed"), trial(`t${i}`, "B", i < 27 ? "passed" : "failed"));
  const d = more => decide({ seat: "BUILDER_POLICY", incumbent: A, challenger: B, trials: [...base, ...more] });
  assert.equal(d([]).verdict, "promote_challenger");
  const extra = d([trial("u1", "B", "passed"), trial("x1", "A", "failed", { live: false }), trial("x1", "B", "passed", { live: false }), trial("t0", "B", "passed"),
    trial("x2", "A", "failed"), trial("x2", "B", "passed", { validator_lab: "XAI" }), trial("x3", "A", "failed", { seat: "CHALLENGER" }), trial("x4", "B", "passed", { model: "another", served_model: "another" })]);
  assert.equal(extra.pairs, 30, "none of them became a pair");
  assert.deepEqual(extra.unmatched, [{ task_id: "u1", only: "B" }]);
  assert.deepEqual(extra.excluded.map(e => e.why).sort(), ["DUPLICATE", "NOT_LIVE", "NOT_LIVE", "NOT_THIS_ARM", "OTHER_SEAT", "VALIDATOR_DIFFERS"]);
  // Non-live results alone decide nothing, however one-sided.
  const local = []; for (let i = 0; i < 50; i++) local.push(trial(`t${i}`, "A", "failed", { live: false }), trial(`t${i}`, "B", "passed", { live: false }));
  const r = decide({ seat: "BUILDER_POLICY", incumbent: A, challenger: B, trials: local });
  assert.equal(r.verdict, "keep_incumbent"); assert.match(r.reason, /^INSUFFICIENT_PAIRS: 0 matched live/);
  // A challenger judged by its own lab does not count.
  const self = []; for (let i = 0; i < 30; i++) self.push(trial(`t${i}`, "A", "failed", { validator_lab: "OPENAI" }), trial(`t${i}`, "B", "passed", { validator_lab: "OPENAI" }));
  assert.equal(decide({ seat: "BUILDER_POLICY", incumbent: A, challenger: B, trials: self }).pairs, 0);
});

test("not_established is not a pass, and is counted on its own", () => {
  const ts = []; for (let i = 0; i < 30; i++) ts.push(trial(`t${i}`, "A", "failed"), trial(`t${i}`, "B", "not_established"));
  const r = decide({ seat: "BUILDER_POLICY", incumbent: A, challenger: B, trials: ts });
  assert.equal(r.verdict, "keep_incumbent"); assert.equal(r.challenger_only, 0); assert.equal(r.arms.B.not_established, 30); assert.equal(r.arms.B.pass_rate, 0);
});

test("inputs and run order", () => {
  for (const bad of [{ seat: "" }, { challenger: A }, { challenger: { lab: "META", model: "m" } }, { trials: "none" }, { min_pairs: 0 }, { alpha: 1 }]) {
    assert.throws(() => decide({ seat: "BUILDER_POLICY", incumbent: A, challenger: B, trials: [], ...bad }), /AB_INPUT/, JSON.stringify(bad));
  }
  const order = Array.from({ length: 200 }, (_, i) => firstArm(`task-${i}`, "seed-1"));
  assert.deepEqual(order, Array.from({ length: 200 }, (_, i) => firstArm(`task-${i}`, "seed-1")), "the same seed gives the same order");
  const firstA = order.filter(x => x === "A").length;
  assert.ok(firstA > 70 && firstA < 130, `neither arm always goes first (${firstA} of 200)`);
  assert.notDeepEqual(order, Array.from({ length: 200 }, (_, i) => firstArm(`task-${i}`, "seed-2")));
});
