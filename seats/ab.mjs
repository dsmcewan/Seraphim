// A/B TESTING MODELS IN SEATS (owner direction 2026-11-23). activation_authority: NONE.
//
// Should model B replace model A, the incumbent, in a seat? The board already states the rule (COORD-102, COORD-115,
// COORD-141): the incumbent is retained unless the challenger's lead is shown on MATCHED LIVE runs, with a confidence
// interval that excludes zero. This module decides that from trial records. It runs no model and calls no provider:
// trials come from whatever ran the seats (the ledger, once it exists).
//
//   A TRIAL        one arm's attempt at one task: {task_id, arm: "A" | "B", seat, lab, model, served_model, live,
//                  validator_lab, gate: "passed" | "failed" | "not_established", cost_micros, requests}.
//   MATCHED PAIRS  only a task BOTH arms attempted counts, once. An unmatched task is reported, never scored.
//   WHAT IS KEPT   A trial is excluded, with its reason, when: it was not live (a local or synthetic result decides
//                  nothing); the model that answered is not the model asked for; its validator shares a lab with the
//                  model it judged (PROVIDER_MONOCULTURE) or states none; or it is malformed. A pair needs the same
//                  seat on both arms and ONE validator lab for both, so both are judged the same way.
//   THE MEASURE    first-pass gate survival. `not_established` is not a pass. Cost is reported and never decides.
//   THE DECISION   promote_challenger only when there are at least `min_pairs` kept pairs, the challenger leads, and
//                  the exact two-sided sign test on the discordant pairs gives p <= alpha. Anything else is
//                  keep_incumbent, with the reason. A tie keeps the incumbent. The 95% interval of B's lead is reported
//                  for the reader; the exact test is the stricter of the two, so the interval never decides.
//   ORDER          firstArm(task, seed) fixes, per task, which arm runs first, so neither arm always goes first.
//
// Must never: promote on unmatched, non-live or self-judged trials; count a task twice; let cost promote; or report
// the model asked for as the model that answered.
import { createHash } from "node:crypto";

export const GATES = Object.freeze(["passed", "failed", "not_established"]);
export const LABS = Object.freeze(["OPENAI", "ANTHROPIC", "GOOGLE", "XAI", "LOCAL_VPC"]);
export const DEFAULTS = Object.freeze({ min_pairs: 20, alpha: 0.05 });
const str = v => typeof v === "string" && v.trim() !== "";
const round = (x, p = 4) => Math.round(x * 10 ** p) / 10 ** p;

/** Which arm attempts `taskId` first: a fixed function of the task and the experiment's seed. */
export const firstArm = (taskId, seed) => (createHash("sha256").update(`${seed}\n${taskId}`).digest()[0] & 1 ? "B" : "A");

/** Why a trial is excluded, or null. */
export function trialRefusal(t) {
  if (!t || typeof t !== "object" || !str(t.task_id) || !["A", "B"].includes(t.arm) || !str(t.seat) || !str(t.model)) return "MALFORMED";
  if (!GATES.includes(t.gate)) return "MALFORMED";
  if (!Number.isSafeInteger(t.cost_micros) || t.cost_micros < 0 || !Number.isSafeInteger(t.requests) || t.requests < 0) return "MALFORMED";
  if (t.live !== true) return "NOT_LIVE";
  if (t.served_model !== t.model) return "MODEL_MISMATCH";
  if (!LABS.includes(t.lab) || !LABS.includes(t.validator_lab)) return "LAB_UNKNOWN";
  if (t.lab === t.validator_lab) return "PROVIDER_MONOCULTURE";
  return null;
}

/** log of n choose k, by summing logs: exact enough for the sample sizes a seat test has. */
const logChoose = (n, k) => { let s = 0; for (let i = 1; i <= k; i++) s += Math.log(n - k + i) - Math.log(i); return s; };
/** The exact two-sided sign test: the chance of a split at least this uneven among `n` discordant pairs, if the arms were equal. */
export function signTest(b, c) {
  const n = b + c; if (n === 0) return 1;
  const k = Math.min(b, c); let tail = 0;
  for (let i = 0; i <= k; i++) tail += Math.exp(logChoose(n, i) - n * Math.LN2);
  return Math.min(1, 2 * tail);
}

const median = xs => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2); };
const armStats = ts => ({ trials: ts.length, passed: ts.filter(t => t.gate === "passed").length, not_established: ts.filter(t => t.gate === "not_established").length,
  pass_rate: ts.length ? round(ts.filter(t => t.gate === "passed").length / ts.length) : null,
  median_cost_micros: median(ts.map(t => t.cost_micros)), median_cost_micros_per_pass: median(ts.filter(t => t.gate === "passed").map(t => t.cost_micros)), requests: ts.reduce((a, t) => a + t.requests, 0) });

/** Decide an A/B test. `incumbent` and `challenger` are {lab, model}; arm A is the incumbent. */
export function decide({ seat, incumbent, challenger, trials, min_pairs = DEFAULTS.min_pairs, alpha = DEFAULTS.alpha }) {
  if (!str(seat) || !str(incumbent?.model) || !str(challenger?.model) || !LABS.includes(incumbent.lab) || !LABS.includes(challenger.lab)) throw Error("AB_INPUT: pass the seat, and the incumbent's and challenger's lab and model");
  if (incumbent.model === challenger.model && incumbent.lab === challenger.lab) throw Error("AB_INPUT: the challenger is the incumbent");
  if (!Array.isArray(trials)) throw Error("AB_INPUT: trials is a list");
  if (!Number.isInteger(min_pairs) || min_pairs < 1 || !(alpha > 0 && alpha < 1)) throw Error("AB_INPUT: min_pairs is a positive whole number and alpha is between 0 and 1");
  const arms = { A: incumbent, B: challenger }, excluded = [], byTask = new Map();
  for (const t of trials) {
    let why = trialRefusal(t);
    if (!why && t.seat !== seat) why = "OTHER_SEAT";
    if (!why && (t.model !== arms[t.arm].model || t.lab !== arms[t.arm].lab)) why = "NOT_THIS_ARM";
    if (!why && byTask.get(t.task_id)?.[t.arm]) why = "DUPLICATE";
    if (why) { excluded.push({ task_id: t?.task_id ?? null, arm: t?.arm ?? null, why }); continue; }
    byTask.set(t.task_id, { ...byTask.get(t.task_id), [t.arm]: t });
  }
  const pairs = [], unmatched = [];
  for (const [task_id, p] of byTask) {
    if (!p.A || !p.B) { unmatched.push({ task_id, only: p.A ? "A" : "B" }); continue; }
    if (p.A.validator_lab !== p.B.validator_lab) { excluded.push({ task_id, arm: null, why: "VALIDATOR_DIFFERS" }); continue; }
    pairs.push(p);
  }
  const pass = t => t.gate === "passed";
  const b = pairs.filter(p => pass(p.A) && !pass(p.B)).length;   // the incumbent alone passed
  const c = pairs.filter(p => !pass(p.A) && pass(p.B)).length;   // the challenger alone passed
  const n = pairs.length, p_value = signTest(b, c);
  // B's lead in pass rate over the matched pairs, with its 95% interval (the paired, Wald form). Reported, not deciding.
  const lead = n ? (c - b) / n : null;
  const half = n ? (1.959964 * Math.sqrt(Math.max(0, (b + c) - (c - b) ** 2 / n))) / n : null;
  const interval = n ? [round(lead - half), round(lead + half)] : null;
  let verdict = "keep_incumbent", reason;
  if (n < min_pairs) reason = `INSUFFICIENT_PAIRS: ${n} matched live pair(s), ${min_pairs} needed`;
  else if (c <= b) reason = c === b ? "NO_DIFFERENCE: the arms split the discordant pairs evenly" : "INCUMBENT_AHEAD: the incumbent passed more of the tasks the arms disagree on";
  else if (p_value > alpha) reason = `LEAD_NOT_ESTABLISHED: the challenger leads by ${round(lead)}, but p = ${round(p_value)} is above ${alpha} (interval ${interval[0]} to ${interval[1]})`;
  else { verdict = "promote_challenger"; reason = `LEAD_ESTABLISHED: the challenger leads by ${round(lead)} on ${n} matched live pairs, p = ${round(p_value)}, interval ${interval[0]} to ${interval[1]}`; }
  return { seat, incumbent, challenger, verdict, reason, pairs: n, both_passed: pairs.filter(p => pass(p.A) && pass(p.B)).length, both_failed: pairs.filter(p => !pass(p.A) && !pass(p.B)).length,
    incumbent_only: b, challenger_only: c, lead: lead === null ? null : round(lead), interval, p_value: round(p_value), min_pairs, alpha,
    arms: { A: armStats(pairs.map(p => p.A)), B: armStats(pairs.map(p => p.B)) }, unmatched, excluded,
    note: "A verdict is advice to The Eye. Changing a seat's model is a signed roster or route-policy change." };
}

// A SEQUENTIAL TEST (the reflection experiment seats/sequential-test, kept 2026-11-23). Looking at a running test and
// stopping at the first win inflates false promotions: in simulation, a look after every 10 pairs promoted an equal
// challenger 5.8% of the time, against 1.9% for one look at the end. So the looks are fixed BEFORE the test starts,
// and the allowed error is split across them: at each planned look the challenger is promoted only if the exact test
// gives p <= alpha / (number of looks). That held false promotions under 1%, and a large lead still ended the test at
// about half the tasks. The price is power: a small lead is detected less often than by one look at the end.
export const SEQUENTIAL_DEFAULTS = Object.freeze({ looks: Object.freeze([20, 40, 60, 80, 100]), alpha: 0.05 });

/** Decide a pre-registered sequential test. `tasks` is the task order fixed before the test; `looks` are the pair
 *  counts at which the result may be read, ascending. Returns decide()'s result for the look reached, plus `status`:
 *  "promote" (stop: the lead is established), "continue" (the next look's tasks are not all in) or "finished"
 *  (every look was read and none promoted: the incumbent is kept). */
export function decideSequential({ seat, incumbent, challenger, trials, tasks, looks = SEQUENTIAL_DEFAULTS.looks, alpha = SEQUENTIAL_DEFAULTS.alpha }) {
  if (!Array.isArray(tasks) || !tasks.every(t => str(t)) || new Set(tasks).size !== tasks.length) throw Error("AB_INPUT: tasks is the pre-registered list of distinct task ids, in order");
  if (!Array.isArray(looks) || !looks.length || !looks.every((l, i) => Number.isInteger(l) && l >= 1 && (i === 0 || l > looks[i - 1]))) throw Error("AB_INPUT: looks are ascending whole numbers of pairs");
  if (looks.at(-1) > tasks.length) throw Error(`AB_INPUT: the last look needs ${looks.at(-1)} tasks; ${tasks.length} were registered`);
  const per_look_alpha = alpha / looks.length;
  let last = null;
  for (let i = 0; i < looks.length; i++) {
    const L = looks[i], first = new Set(tasks.slice(0, L));
    const r = decide({ seat, incumbent, challenger, trials: trials.filter(t => first.has(t?.task_id)), min_pairs: L, alpha: per_look_alpha });
    if (r.pairs < L) return { ...(last ?? r), status: "continue", look: i, looks, per_look_alpha, verdict: "keep_incumbent", reason: `LOOK_NOT_READY: look ${i + 1} needs all of the first ${L} registered tasks as matched live pairs; ${r.pairs} are in` };
    last = r;
    if (r.verdict === "promote_challenger") return { ...r, status: "promote", look: i + 1, looks, per_look_alpha };
  }
  return { ...last, status: "finished", look: looks.length, looks, per_look_alpha, verdict: "keep_incumbent", reason: `NOT_ESTABLISHED_AT_ANY_LOOK: read at ${looks.join(", ")} pairs with p <= ${round(per_look_alpha)} required each time; last look: ${last.reason}` };
}
