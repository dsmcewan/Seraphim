// A/B testing models in seats (owner direction 2026-11-23): the incumbent is retained unless the challenger's lead is
// shown on matched live runs, judged by another lab, with a confidence interval that excludes zero.
import { test } from "node:test";
import assert from "node:assert/strict";
import { decide, decideSequential, SEQUENTIAL_DEFAULTS, trialRefusal, signTest, firstArm, DEFAULTS } from "../seats/ab.mjs";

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

// Tasks t0..t(n-1) in registered order; `a` and `b` say, per index, whether each arm passes.
const seqTrials = (n, a, b) => Array.from({ length: n }, (_, i) => [trial(`t${i}`, "A", a(i) ? "passed" : "failed"), trial(`t${i}`, "B", b(i) ? "passed" : "failed")]).flat();
const seq = (trials, more = {}) => decideSequential({ seat: "BUILDER_POLICY", incumbent: A, challenger: B, trials, tasks: Array.from({ length: 100 }, (_, i) => `t${i}`), ...more });

test("a sequential test reads only at its planned looks, spends the error across them, and stops on an established lead", () => {
  assert.deepEqual([...SEQUENTIAL_DEFAULTS.looks], [20, 40, 60, 80, 100]);
  const early = seq(seqTrials(40, () => false, () => true));
  assert.equal(early.status, "promote"); assert.equal(early.look, 1); assert.equal(early.pairs, 20, "decided on the first 20, not on all 40 that were in"); assert.equal(early.per_look_alpha, 0.01);
  const wait = seq(seqTrials(19, () => false, () => true));
  assert.equal(wait.status, "continue"); assert.equal(wait.verdict, "keep_incumbent"); assert.match(wait.reason, /^LOOK_NOT_READY: look 1 .* 19 are in/);
  // Between looks nothing is read: 39 pairs with a lead that was not there at 20.
  const between = seq(seqTrials(39, () => false, i => i >= 20));
  assert.equal(between.status, "continue"); assert.equal(between.look, 1); assert.equal(between.pairs, 20);
  assert.equal(seq(seqTrials(40, () => false, i => i >= 20)).look, 2, "the same lead is read at the second look");
  // 5 against 13 in 20 pairs would not pass even one look at 0.05; 2 against 12 passes 0.05 (p = 0.013) but not the split 0.01.
  const strict = i => ({ a: i < 2, b: i >= 2 && i < 14 });
  const t20 = seqTrials(20, i => strict(i).a, i => strict(i).b);
  assert.equal(decide({ seat: "BUILDER_POLICY", incumbent: A, challenger: B, trials: t20 }).verdict, "promote_challenger", "a single unplanned look would promote");
  assert.equal(seq(t20).status, "continue", "the planned first look does not");
  const flat = seq(seqTrials(100, i => i % 2 === 0, i => i % 2 === 1));
  assert.equal(flat.status, "finished"); assert.equal(flat.verdict, "keep_incumbent"); assert.match(flat.reason, /^NOT_ESTABLISHED_AT_ANY_LOOK/); assert.equal(flat.look, 5);
  // A trial for an unregistered task, or a task out of the first L, never enters a look.
  const stray = seq([...seqTrials(20, () => true, () => true), ...Array.from({ length: 30 }, (_, i) => [trial(`x${i}`, "A", "failed"), trial(`x${i}`, "B", "passed")]).flat()]);
  assert.equal(stray.status, "continue"); assert.equal(stray.challenger_only, 0);
  for (const bad of [{ tasks: ["a", "a"] }, { looks: [] }, { looks: [40, 20] }, { looks: [20, 200] }, { looks: [0, 20] }, { tasks: "all" }]) assert.throws(() => seq([], bad), /AB_INPUT/, JSON.stringify(bad));
});

test("in simulation, the planned looks keep false promotions under 5% where peeking does not, and a large lead still stops early", () => {
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const sim = ({ pA, pB, looks, per, runs = 6000 }) => { const r = rng(11); let promoted = 0, used = 0;
    for (let i = 0; i < runs; i++) { let b = 0, c = 0, n = 0, stop = false;
      for (const L of looks) { while (n < L) { const a = r() < pA, x = r() < pB; if (a && !x) b++; if (!a && x) c++; n++; } if (c > b && signTest(b, c) <= per) { promoted++; stop = true; break; } }
      used += n; void stop; }
    return { rate: promoted / runs, pairs: used / runs }; };
  const planned = [...SEQUENTIAL_DEFAULTS.looks], every10 = Array.from({ length: 10 }, (_, i) => (i + 1) * 10);
  const equalPlanned = sim({ pA: 0.6, pB: 0.6, looks: planned, per: 0.05 / planned.length }), equalPeek = sim({ pA: 0.6, pB: 0.6, looks: every10, per: 0.05 });
  assert.ok(equalPlanned.rate < 0.02, `planned looks promoted an equal challenger ${equalPlanned.rate}`);
  assert.ok(equalPeek.rate > 0.045 && equalPeek.rate > 3 * equalPlanned.rate, `peeking promoted an equal challenger ${equalPeek.rate}`);
  const big = sim({ pA: 0.5, pB: 0.8, looks: planned, per: 0.05 / planned.length });
  assert.ok(big.rate > 0.95 && big.pairs < 65, `a large lead: promoted ${big.rate} using ${big.pairs} pairs on average`);
  const small = sim({ pA: 0.6, pB: 0.7, looks: planned, per: 0.05 / planned.length });
  assert.ok(small.rate < 0.25, `a small lead is detected only ${small.rate} of the time in 100 pairs: the stated price`);
});
