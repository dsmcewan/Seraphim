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
// From the seven sources (docs/research/research-on-research.md) it also carries: tool-call tiers and the practice lines
// of the coordinator's brief, yield per token, marginalStop, servedModelMismatches and citationIntegrity.
//
// Must never: raise a limit; refuse the coordinator; count a refused or failed node's claims; or report a yield when
// no request was billed.
import { createHash } from "node:crypto";

export const KINDS = Object.freeze(["fact", "comparison", "investigation"]);
export const OVERLAP_THRESHOLD = 0.8;
export const TOOL_CALLS = Object.freeze({ fact: 10, comparison: 15 });
// What the coordinator is told, from the sources (docs/research/research-on-research.md).
export const PRACTICE = Object.freeze([
  "DELEGATION: each delegation states its objective, the evidence expected, the scope to read and its boundary: what is NOT its job. A short instruction is misread and duplicated.",
  "SEARCH: start broad (list and search the scope), see what is there, then narrow to the files that answer the question.",
  "STOP: when the question is answered, say satisfied. Do not repeat a step already done, and do not continue once the evidence is sufficient.",
  "UNCLEAR: when a question or a source is unclear, record it in `unresolved`. Do not guess.",
]);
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
  // Tool-call tiers (source 1: a fact "3-10 tool calls"; a comparison "10-15 calls each"). An investigation keeps the
  // team's own bound.
  const tool_calls = { coordinator: kind === "fact" ? TOOL_CALLS.fact : null, specialist: kind === "comparison" ? TOOL_CALLS.comparison : null };
  const effort = kind === "fact"
    ? `EFFORT: this is a single-fact question. Answer it yourself in at most ${TOOL_CALLS.fact} tool calls. Delegate nothing.`
    : kind === "comparison"
      ? `EFFORT: this compares ${subjects.join(", ")}. Delegate at most one specialist per subject (${max_specialists} in all), each with a question and scope that belong to that subject only, and at most ${TOOL_CALLS.comparison} tool calls each.`
      : `EFFORT: open a specialist only for a named evidence gap, at most ${max_specialists} in all. Two specialists never share a question and scope.`;
  return { kind, subjects, max_specialists, capped_by_ceiling: want > ceiling, tool_calls, brief: [effort, ...PRACTICE].join("\n") };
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
    const lower = cap => (cap === null ? args : { ...args, bounds: { ...args.bounds, tool_calls: Math.min(args.bounds?.tool_calls ?? cap, cap) } });
    if (n?.kind === "coordinator") return runNode(lower(plan.tool_calls?.coordinator ?? null));
    const again = admitted.find(a => a.id === n.id);   // a resumed or retried node keeps its place
    if (!again) {
      const stop = admitted.length >= plan.max_specialists
        ? { code: "EFFORT_RULE", why: `a ${plan.kind} question gets at most ${plan.max_specialists} specialist(s); ${admitted.length} admitted` }
        : overlapRefusal(n, admitted, { subjects: plan.subjects ?? [] });
      if (stop) { refused.push({ id: n.id, ...stop }); throw Object.assign(Error(`${stop.code}: ${stop.why}`), { code: stop.code }); }
      admitted.push({ id: n.id, question: n.question, scope: n.scope ?? [] });
    }
    return runNode(lower(plan.tool_calls?.specialist ?? null));
  };
  return { runNode: guarded, admitted, refused };
}

const claimKey = t => createHash("sha256").update(String(t).toLowerCase().replace(/\s+/g, " ").trim()).digest("hex");

/** Yield from a team's node records: distinct evidence pieces per billed request. */
export function yieldOf(nodes) {
  const pieces = new Set(), rounds = new Map();
  let requests = 0, tokens = 0;
  const seenRound = n => (n.kind === "coordinator" ? n.round : n.round ?? null) ?? 0;
  // A team records a node more than once (admitted, then settled): each member counts once, by its last record.
  const last = new Map();
  for (const n of nodes) last.set(n.kind === "coordinator" ? `${n.id}#${n.round}` : n.id, n);
  for (const n of last.values()) {
    const r = seenRound(n), row = rounds.get(r) ?? { round: r, requests: 0, new_pieces: 0 };
    const billed = Number.isInteger(n.usage?.requests) ? n.usage.requests : 0;
    requests += billed; row.requests += billed;
    tokens += Number.isInteger(n.usage?.tokens) ? n.usage.tokens : 0;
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
  // Tokens as well as requests (source 1: token use explains most of the variance in results; source 4: Contribution/Token).
  return { requests, tokens, pieces: pieces.size, pieces_per_request: per(pieces.size, requests), pieces_per_1k_tokens: per(pieces.size * 1000, tokens), by_round };
}

/** MARGINAL VALUE (source 6): is another round worth its cost? Early rounds surface the core facts; later ones add less.
 *  Stop when the last round that billed anything added fewer than `min_new_pieces` new pieces of evidence. This is
 *  advice to the caller, who stops the team; it is never a finding. */
export function marginalStop(y, { min_new_pieces = 1 } = {}) {
  if (!Number.isInteger(min_new_pieces) || min_new_pieces < 1) throw Error("MARGINAL_INPUT: min_new_pieces is a whole number of at least 1");
  const billed = (y?.by_round ?? []).filter(r => r.requests > 0);
  if (billed.length < 2) return { stop: false, why: "fewer than two billed rounds: nothing to compare" };
  const last = billed.at(-1);
  return last.new_pieces < min_new_pieces
    ? { stop: true, round: last.round, why: `round ${last.round} billed ${last.requests} request(s) and added ${last.new_pieces} new piece(s) of evidence` }
    : { stop: false, round: last.round, why: `round ${last.round} added ${last.new_pieces} new piece(s)` };
}

/** WHICH MODEL ANSWERED (source 7: "Always verify which model sub-agents actually run"). The nodes whose serving model
 *  is not the model their seat asked for, or is not known. */
export const servedModelMismatches = nodes => nodes.filter(n => n.state === "finished" && n.served_model !== n.seat?.model)
  .map(n => ({ id: n.id, asked: n.seat?.model ?? null, served: n.served_model ?? null }));

// CITATION INTEGRITY (sources 3 and 5). The team's controller already rules out a source that was never read (source 3's
// E1, an invalid link). What it cannot rule out is a source that was read but does not support the claim (E2, E3). A
// checker (a second seat, not built here) returns one record per claim; these are the measures over those records.
export const CLAIM_VERDICTS = Object.freeze(["supported", "partially_supported", "neutral", "contradicted", "unverifiable"]);
const round3 = x => Math.round(x * 1000) / 1000;
/** records: [{claim, cited: boolean, verdict: one of CLAIM_VERDICTS, or null when not cited}].
 *  Claim Attribution = cited / all; Citation Faithfulness = supported (1) and partially supported (0.5) over cited;
 *  Citation Integrity = their harmonic mean (source 5's CA, CF and CI). */
export function citationIntegrity(records) {
  if (!Array.isArray(records) || !records.length) return { claims: 0, claim_attribution: null, citation_faithfulness: null, citation_integrity: null, unsupported: [] };
  for (const r of records) {
    if (!str(r?.claim) || typeof r.cited !== "boolean") throw Error("CITATION_INPUT: a record is {claim, cited, verdict}");
    if (r.cited ? !CLAIM_VERDICTS.includes(r.verdict) : r.verdict !== null) throw Error(`CITATION_INPUT: a cited claim has a verdict (${CLAIM_VERDICTS.join(", ")}); an uncited claim has none`);
  }
  const cited = records.filter(r => r.cited);
  const ca = cited.length / records.length;
  const cf = cited.length ? cited.reduce((a, r) => a + (r.verdict === "supported" ? 1 : r.verdict === "partially_supported" ? 0.5 : 0), 0) / cited.length : null;
  const ci = cf === null || ca + cf === 0 ? (cf === null ? null : 0) : (2 * ca * cf) / (ca + cf);
  return { claims: records.length, claim_attribution: round3(ca), citation_faithfulness: cf === null ? null : round3(cf), citation_integrity: ci === null ? null : round3(ci),
    unsupported: cited.filter(r => !["supported", "partially_supported"].includes(r.verdict)).map(r => ({ claim: r.claim, verdict: r.verdict })) };
}
