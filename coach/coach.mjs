#!/usr/bin/env node
// THE COACH (owner direction 2026-11-23: "that Codex coach built into Ophanim as well"). activation_authority: NONE.
//
// A coach is a seat from a lab other than the builder's that reads a piece of work BEFORE review and validation and
// returns corrections. It sits between the lifecycle's implement and review stages (ophanim/operate/stages.mjs), as its
// own module: the copied OPHANIM files stay byte-identical (PROVENANCE.json). This module calls no provider: the
// caller gives `coachTurn` and `builderTurn`, as the research team is given `runNode`.
//
//   WHO MAY COACH     The cross-lab rule of proposals/ownership (checkReview): never the builder's own seat, never its
//                     lab or its stated base-weight lineage, and a lab that is not stated is refused, not assumed.
//   WHAT A COACH SAYS A packet (seraphim.coach-packet/v1): an assessment (proceed | revise | escalate), findings, and
//                     what it could not verify. A blocking finding names its evidence and a correction. A coach never
//                     approves: `proceed` means "I have no blocking finding", and is not acceptance of anything.
//   THE LOOP          At most `rounds` (default 3). On `revise` the builder answers EVERY blocking finding: addressed
//                     (with the new work's digest) or disputed (with a reason). A dispute is carried, not overruled: it
//                     goes to the reviewers and The Eye. The loop ends on proceed, on escalate, or at the round bound
//                     (outcome `unresolved`, never `proceed`).
//   THE RECORD        Every admitted, refused and answered turn is one line of a hash-chained log, in the canonical
//                     form the signed records use. verifyLog re-derives the chain.
//   INDEPENDENCE      A coach has shaped the work, so it is a recorded contribution (`contributions`). OPHANIM's review
//                     and validation are independent of every recorded contribution, so the seat or lab that coached a
//                     piece of work never validates it (validatorRefusal; EYE-D-COACH C1, decided: rotate).
//
// Must never: let a coach approve; take `proceed` from a packet that was refused; drop a blocking finding the builder
// did not answer; or record the model asked for as the model that answered.
import { createHash } from "node:crypto";
import { readFileSync, appendFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { canonical } from "../schemas/drafts/signed-bytes.mjs";
import { checkReview, loadOwnership } from "../proposals/ownership/cone-check.mjs";

export const PACKET_SCHEMA = "seraphim.coach-packet/v1";
export const LOG_SCHEMA = "seraphim.coach-log/v1";
export const ASSESSMENTS = Object.freeze(["proceed", "revise", "escalate"]);
export const SEVERITIES = Object.freeze(["blocking", "advisory"]);
export const MAX_ROUNDS = 3;
const HEX64 = /^[0-9a-f]{64}$/;
const str = (v, max = 4000) => typeof v === "string" && v.trim() !== "" && v.length <= max;
const plain = v => v !== null && typeof v === "object" && !Array.isArray(v);
const sha = s => createHash("sha256").update(s, "utf8").digest("hex");
const refusal = (code, why) => ({ ok: false, code, why });

/** May `coach` coach `builder`'s work? Each is {seat, lab, lineage?, model}. */
export function admitCoach({ builder, coach, ownership = loadOwnership() }) {
  for (const [side, s] of [["builder", builder], ["coach", coach]]) {
    if (!plain(s) || !str(s.seat, 64) || !str(s.model, 128)) return refusal("SEAT_MALFORMED", `the ${side} needs a seat and the model that will answer`);
  }
  const r = checkReview(ownership, builder.seat, coach.seat, { authorLab: builder.lab ?? null, reviewerLab: coach.lab ?? null, authorLineage: builder.lineage ?? null, reviewerLineage: coach.lineage ?? null });
  return r.ok ? { ok: true, code: null, why: `${coach.seat} on ${coach.lab} may coach ${builder.seat} on ${builder.lab}` } : refusal(r.code, r.why);
}

/** Why a coach packet is refused, or null. A coach withdraws an earlier finding by not restating it. */
export function packetRefusal(p) {
  if (!plain(p)) return "the packet is not a JSON object";
  const keys = Object.keys(p).sort().join(",");
  if (keys !== "assessment,findings,schema,unverified") return `a packet has exactly schema, assessment, findings and unverified (got ${keys})`;
  if (p.schema !== PACKET_SCHEMA) return `schema must be ${PACKET_SCHEMA}`;
  if (!ASSESSMENTS.includes(p.assessment)) return `assessment must be one of ${ASSESSMENTS.join(", ")}: a coach never approves or accepts`;
  if (!Array.isArray(p.findings) || p.findings.length > 64) return "findings is a list of at most 64";
  if (!Array.isArray(p.unverified) || p.unverified.length > 64 || !p.unverified.every(u => str(u))) return "unverified is a list of non-empty strings: what the coach could not check";
  const ids = new Set();
  for (const f of p.findings) {
    if (!plain(f) || Object.keys(f).sort().join(",") !== "claim,correction,evidence,id,severity") return "a finding has exactly id, severity, claim, evidence and correction";
    if (!/^[a-z0-9][a-z0-9-]{0,31}$/.test(f.id ?? "") || ids.has(f.id)) return `finding ids are short, lower case and unique (${f.id})`;
    ids.add(f.id);
    if (!SEVERITIES.includes(f.severity)) return `finding ${f.id}: severity must be one of ${SEVERITIES.join(", ")}`;
    if (!str(f.claim)) return `finding ${f.id}: no claim`;
    if (f.severity === "blocking" && (!str(f.evidence) || !str(f.correction))) return `finding ${f.id}: a blocking finding names its evidence and a correction`;
    if (f.severity === "advisory" && ![f.evidence, f.correction].every(v => v === null || str(v))) return `finding ${f.id}: evidence and correction are text or null`;
  }
  const blocking = p.findings.filter(f => f.severity === "blocking").length;
  if (p.assessment === "proceed" && blocking) return "proceed with a blocking finding: a coach that has one says revise or escalate";
  if (p.assessment === "revise" && !blocking) return "revise without a blocking finding: say what must change";
  return null;
}

/** Why the builder's answer to `findings` (the blocking ones) is refused, or null. */
export function answerRefusal(a, findings) {
  if (!plain(a) || Object.keys(a).sort().join(",") !== "answers,work_sha256") return "an answer has exactly work_sha256 and answers";
  if (!HEX64.test(a.work_sha256 ?? "")) return "work_sha256 is the SHA-256 of the work as it now stands";
  if (!Array.isArray(a.answers)) return "answers is a list";
  const want = findings.map(f => f.id).sort().join(","), got = a.answers.map(x => x?.id).sort().join(",");
  if (want !== got) return `every blocking finding is answered exactly once (asked ${want || "none"}; answered ${got || "none"})`;
  for (const x of a.answers) {
    if (!plain(x) || Object.keys(x).sort().join(",") !== "id,reason,response") return "an answer entry has exactly id, response and reason";
    if (!["addressed", "disputed"].includes(x.response)) return `${x.id}: response is addressed or disputed`;
    if (!str(x.reason)) return `${x.id}: say what changed, or why the finding is disputed`;
  }
  return null;
}

const line = (prev, seq, body) => canonical({ schema: LOG_SCHEMA, seq, prev_sha256: prev, ...body });

/** Run the coaching loop. Returns {outcome, rounds, open, disputed, contributions, lines}. */
export async function runCoach({ work, builder, coach, coachTurn, builderTurn, rounds = MAX_ROUNDS, ownership = loadOwnership(), record = () => {}, now = () => Math.floor(Date.now() / 1000) }) {
  if (!plain(work) || !str(work.id, 128) || !HEX64.test(work.sha256 ?? "")) throw Error("COACH_INPUT: work needs an id and the SHA-256 of what is coached");
  if (!Number.isInteger(rounds) || rounds < 1 || rounds > MAX_ROUNDS) throw Error(`COACH_INPUT: rounds is 1 to ${MAX_ROUNDS}`);
  const lines = []; let prev = null;
  const emit = async body => { const l = line(prev, lines.length, { work_id: work.id, ts_epoch: now(), ...body }); prev = sha(l); lines.push(l); await record(l); };
  const done = (outcome, more) => ({ outcome, rounds: more.round, open: more.open ?? [], disputed: more.disputed ?? [], lines,
    contributions: more.round > 0 || outcome !== "refused" ? [{ purpose: "coach", seat: coach.seat, lab: coach.lab ?? null, model: coach.model }] : [] });

  const admitted = admitCoach({ builder, coach, ownership });
  if (!admitted.ok) { await emit({ event: "refused", code: admitted.code, why: admitted.why, builder: builder?.seat ?? null, coach: coach?.seat ?? null }); return { ...done("refused", { round: 0 }), contributions: [], code: admitted.code }; }
  await emit({ event: "admitted", builder: { seat: builder.seat, lab: builder.lab, model: builder.model }, coach: { seat: coach.seat, lab: coach.lab, model: coach.model } });

  let workSha = work.sha256, open = [], disputed = [];
  for (let round = 1; round <= rounds; round++) {
    const turn = await coachTurn({ round, work_id: work.id, work_sha256: workSha, open, disputed });
    const answered = turn?.model ?? null;
    if (answered !== coach.model) { await emit({ event: "packet_refused", round, why: `asked ${coach.model}, answered by ${answered}` }); return done("unresolved", { round, open, disputed }); }
    const why = packetRefusal(turn.packet);
    if (why) { await emit({ event: "packet_refused", round, why }); return done("unresolved", { round, open, disputed }); }
    const p = turn.packet;
    await emit({ event: "packet", round, work_sha256: workSha, model: answered, packet: p });
    open = p.findings.filter(f => f.severity === "blocking");
    if (p.assessment === "proceed") return done("proceed", { round, open: [], disputed });
    if (p.assessment === "escalate") return done("escalate", { round, open, disputed });
    if (round === rounds) break;
    const a = await builderTurn({ round, findings: open });
    const bad = answerRefusal(a, open);
    if (bad) { await emit({ event: "answer_refused", round, why: bad }); return done("unresolved", { round, open, disputed }); }
    await emit({ event: "answer", round, answer: a });
    for (const x of a.answers) if (x.response === "disputed") disputed.push({ id: x.id, round, reason: x.reason, claim: open.find(f => f.id === x.id).claim });
    workSha = a.work_sha256;
  }
  return done("unresolved", { round: rounds, open, disputed });
}

/** May `validator` ({seat, lab}) validate work with these recorded `contributions`? Decided by The Eye (EYE-D-COACH C1,
 *  2026-11-23: rotate): the seat or lab that coached a piece of work never validates that same work. */
export function validatorRefusal({ validator, contributions = [] }) {
  if (!plain(validator) || !str(validator.seat, 64) || !str(validator.lab, 64)) return refusal("SEAT_MALFORMED", "the validator needs a seat and a stated lab");
  for (const c of contributions.filter(c => c?.purpose === "coach")) {
    if (c.seat === validator.seat) return refusal("COACH_VALIDATES", `${validator.seat} coached this work, so it does not validate it`);
    if (!c.lab) return refusal("LAB_UNKNOWN", "a coach contribution states no lab; independence cannot be shown");
    if (c.lab === validator.lab) return refusal("COACH_VALIDATES", `${validator.seat} is on ${validator.lab}, the lab that coached this work`);
  }
  return { ok: true, code: null, why: `${validator.seat} did not coach this work` };
}

/** Re-derive a coach log's chain. Returns {lines, head} or throws. */
export function verifyLog(text) {
  if (text !== "" && !text.endsWith("\n")) throw Error("COACH_LOG: torn final line");
  let prev = null; const rows = text === "" ? [] : text.slice(0, -1).split("\n");
  rows.forEach((l, i) => {
    let e; try { e = JSON.parse(l); } catch { throw Error(`COACH_LOG: line ${i} is not JSON`); }
    if (canonical(e) !== l) throw Error(`COACH_LOG: line ${i} is not in canonical form`);
    if (e.schema !== LOG_SCHEMA || e.seq !== i || e.prev_sha256 !== prev) throw Error(`COACH_LOG: line ${i} breaks the chain`);
    prev = sha(l);
  });
  return { lines: rows.length, head: prev };
}

export const appendTo = path => l => appendFileSync(path, l + "\n", { flag: "a" });

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, file] = process.argv.slice(2);
  if (cmd !== "verify" || !file || !existsSync(file)) { console.error("usage: coach.mjs verify LOG"); process.exitCode = 2; }
  else try { console.log(JSON.stringify({ ok: true, ...verifyLog(readFileSync(file, "utf8")) })); } catch (e) { console.log(JSON.stringify({ ok: false, why: e.message })); process.exitCode = 1; }
}
