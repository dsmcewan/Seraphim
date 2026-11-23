// RESEARCH OPTIMIZATION (owner direction 2026-11-23). Three rules for the Carbon research team, built at its edges: the
// team itself (pantheon/src/antigravity/research.mjs) is a byte-identical copy and is not edited. activation_authority: NONE.
//
//   1. THE EFFORT RULE   How many specialists a question deserves, decided from the question's declared kind BEFORE the
//                        team runs: a fact needs none, a comparison one per subject, an investigation up to the ceiling.
//                        The coordinator model's ceiling stays a ceiling; this rule only ever lowers it.
//   2. NO OVERLAP        A specialist whose question and scope repeat one already admitted is refused before its session
//                        starts: no request is sent, nothing is billed. Questions naming different subjects of the
//                        comparison are never duplicates.
//   3. YIELD             Distinct pieces of evidence per billed request, per round and in total, from the team's own node
//                        records. A piece is one claim from one source at one version, as the team counts knowledge.
//
// Rules 1 and 2 are enforced by guardRunNode, which wraps the `runNode` the caller gives runResearchTeam. A refused
// specialist is a failed node with code EFFORT_RULE or DUPLICATE_DELEGATION; the coordinator is shown that and decides.
//
// Must never: raise a limit; refuse the coordinator; count a refused or failed node's claims; or report a yield when
// no request was billed.
import { createHash } from "node:crypto";

export const KINDS = Object.freeze(["fact", "comparison", "investigation"]);
export const OVERLAP_THRESHOLD = 0.8;
const STOP = new Set("a an and are as at be by do does each for from has have how in is it its of on or that the their this to what when where which who why with".split(" "));
const str = v => typeof v === "string" && v.trim() !== "";

/** The effort a question deserves. `subjects` are the things a comparison compares (e.g. the four labs). */
export function planEffort({ kind, subjects = [], ceiling }) {
  if (!KINDS.includes(kind)) throw Error(`EFFORT_INPUT: kind is one of ${KINDS.join(", ")}`);
  if (!Number.isInteger(ceiling) || ceiling < 0) throw Error("EFFORT_INPUT: ceiling is the coordinator model's subagent ceiling");
  if (!Array.isArray(subjects) || !subjects.every(s => str(s)) || new Set(subjects).size !== subjects.length) throw Error("EFFORT_INPUT: subjects are distinct names");
  if (kind === "comparison" && subjects.length < 2) throw Error("EFFORT_INPUT: a comparison names at least two subjects");
  const want = kind === "fact" ? 0 : kind === "comparison" ? subjects.length : ceiling;
  const max_specialists = Math.min(want, ceiling);
  const brief = kind === "fact"
    ? "EFFORT: this is a single-fact question. Answer it yourself. Delegate nothing."
    : kind === "comparison"
      ? `EFFORT: this compares ${subjects.join(", ")}. Delegate at most one specialist per subject (${max_specialists} in all), each with a question and scope that belong to that subject only.`
      : `EFFORT: open a specialist only for a named evidence gap, at most ${max_specialists} in all. Two specialists never share a question and scope.`;
  return { kind, subjects, max_specialists, capped_by_ceiling: want > ceiling, brief };
}

const words = q => new Set(String(q).toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 1 && !STOP.has(w)));
const jaccard = (a, b) => { const i = [...a].filter(x => b.has(x)).length, u = new Set([...a, ...b]).size; return u ? i / u : 0; };
const norm = p => String(p).replace(/\/+$/, "");
const covers = (a, b) => a === b || b.startsWith(a + "/");
/** Do two scopes share any path? A directory covers what is under it. */
export const scopesOverlap = (a, b) => a.some(x => b.some(y => covers(norm(x), norm(y)) || covers(norm(y), norm(x))));

const named = (question, subjects) => subjects.filter(s => words(question).has(s.toLowerCase()) || String(question).toLowerCase().includes(s.toLowerCase())).sort().join("|");

/** Why delegation `d` ({question, scope}) repeats one of `earlier`, or null. Two questions that name different
 *  `subjects` (the things a comparison compares) are never duplicates, however alike their wording. */
export function overlapRefusal(d, earlier, { threshold = OVERLAP_THRESHOLD, subjects = [] } = {}) {
  const w = words(d.question), mine = named(d.question, subjects);
  for (const e of earlier) {
    if (!scopesOverlap(d.scope ?? [], e.scope ?? [])) continue;
    if (named(e.question, subjects) !== mine) continue;
    const score = jaccard(w, words(e.question));
    if (score >= threshold) return { code: "DUPLICATE_DELEGATION", of: e.id ?? null, score: Math.round(score * 100) / 100, why: `repeats ${e.id ?? "an admitted specialist"}: same scope, ${Math.round(score * 100)}% of the same question` };
  }
  return null;
}

/** Wrap a team's runNode so rules 1 and 2 hold. `plan` is planEffort's result. */
export function guardRunNode(runNode, plan) {
  const admitted = [], refused = [];
  const guarded = async args => {
    const n = args.node;
    if (n?.kind === "coordinator") return runNode(args);
    const again = admitted.find(a => a.id === n.id);   // a resumed or retried node keeps its place
    if (!again) {
      const stop = admitted.length >= plan.max_specialists
        ? { code: "EFFORT_RULE", why: `a ${plan.kind} question gets at most ${plan.max_specialists} specialist(s); ${admitted.length} admitted` }
        : overlapRefusal(n, admitted, { subjects: plan.subjects ?? [] });
      if (stop) { refused.push({ id: n.id, ...stop }); throw Object.assign(Error(`${stop.code}: ${stop.why}`), { code: stop.code }); }
      admitted.push({ id: n.id, question: n.question, scope: n.scope ?? [] });
    }
    return runNode(args);
  };
  return { runNode: guarded, admitted, refused };
}

const claimKey = t => createHash("sha256").update(String(t).toLowerCase().replace(/\s+/g, " ").trim()).digest("hex");

/** Yield from a team's node records: distinct evidence pieces per billed request. */
export function yieldOf(nodes) {
  const pieces = new Set(), rounds = new Map();
  let requests = 0;
  const seenRound = n => (n.kind === "coordinator" ? n.round : n.round ?? null) ?? 0;
  // A team records a node more than once (admitted, then settled): each member counts once, by its last record.
  const last = new Map();
  for (const n of nodes) last.set(n.kind === "coordinator" ? `${n.id}#${n.round}` : n.id, n);
  for (const n of last.values()) {
    const r = seenRound(n), row = rounds.get(r) ?? { round: r, requests: 0, new_pieces: 0 };
    const billed = Number.isInteger(n.usage?.requests) ? n.usage.requests : 0;
    requests += billed; row.requests += billed;
    if (n.state === "finished" && n.report) {
      const version = new Map((n.report.sources ?? []).map(s => [s.ref, s.absent ? "ABSENT" : s.version ?? null]));
      for (const o of n.report.observations ?? []) for (const ref of o.sources ?? []) {
        const k = `${claimKey(o.text)}|${ref}|${version.get(ref)}`;
        if (!pieces.has(k)) { pieces.add(k); row.new_pieces += 1; }
      }
    }
    rounds.set(r, row);
  }
  const per = (p, q) => (q > 0 ? Math.round((p / q) * 1000) / 1000 : null);
  const by_round = [...rounds.values()].sort((a, b) => a.round - b.round).map(r => ({ ...r, pieces_per_request: per(r.new_pieces, r.requests) }));
  return { requests, pieces: pieces.size, pieces_per_request: per(pieces.size, requests), by_round };
}
