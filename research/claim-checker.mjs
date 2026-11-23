// THE CLAIM CHECKER (RO3; board ticket RESEARCH-CHECKER; The Eye's Final Decision EYE-D-EXPERIMENTS, 2026-11-23).
// activation_authority: NONE.
//
// A second seat checks each key research finding against the source it cites. The team's controller already rules out
// a source that was never read; what it cannot rule out is a source that was read but does not support the claim, the
// sources' largest gap (docs/research/research-on-research.md). This module wraps the checker's turn, which the caller
// supplies, as research/optimize.mjs wraps runNode: it calls no provider itself.
//
//   WHO MAY CHECK   The cross-lab rule of proposals/ownership (checkReview): never the researcher's seat, lab or stated
//                   base-weight lineage; an unstated lab is refused, not assumed. A refused checker is never called.
//   WHAT IS SENT    One request per cited source a claim names, with that source's text as the team read it. An uncited
//                   claim is not sent (cited: false). A source that cannot be read is unverifiable, and nothing is sent.
//   SUPPORT NEEDS   A verdict that rests on the source (supported, partially_supported, contradicted) needs a quote that
//   A QUOTE         occurs verbatim in that source: the same bytes, never normalized. Anything else is downgraded to
//                   unverifiable, so the checker cannot invent support. A thrown, refused or malformed answer is
//                   unverifiable too: never support.
//   ONE CLAIM,      A contradiction from any cited source makes the claim contradicted; otherwise the strongest support
//   SOURCES         wins. Support never hides a contradiction.
//
// The records are citationIntegrity's input (research/optimize.mjs). plantedRecall scores the measure: on the evaluation
// set (research/fixtures/claim-check-eval.json), the checker must list all five planted unsupported claims.
import { checkReview, loadOwnership } from "../proposals/ownership/cone-check.mjs";
import { CLAIM_VERDICTS } from "./optimize.mjs";

const plain = v => v !== null && typeof v === "object" && !Array.isArray(v);
const str = (v, max = 8192) => typeof v === "string" && v.length > 0 && v.length <= max;
const fail = why => { throw Error(`CHECK_INPUT: ${why}`); };
const GROUNDED = new Set(["supported", "partially_supported", "contradicted"]);
export const MAX_QUOTE = 2000;

/** May `checker` check `researcher`'s findings? Each is {seat, lab, lineage?, model}. */
export function admitChecker({ researcher, checker, ownership = loadOwnership() }) {
  for (const [side, s] of [["researcher", researcher], ["checker", checker]]) {
    if (!plain(s) || !str(s.seat, 64) || !str(s.model, 128)) return { ok: false, code: "SEAT_MALFORMED", why: `the ${side} needs a seat and the model that answers` };
  }
  const r = checkReview(ownership, researcher.seat, checker.seat, { authorLab: researcher.lab ?? null, reviewerLab: checker.lab ?? null, authorLineage: researcher.lineage ?? null, reviewerLineage: checker.lineage ?? null });
  return r.ok ? { ok: true, code: null, why: `${checker.seat} on ${checker.lab} may check ${researcher.seat} on ${researcher.lab}` } : { ok: false, code: r.code, why: r.why };
}

/** A claim's verdict from its sources' verdicts: any contradiction, else the strongest support. */
export function claimVerdict(verdicts) {
  if (!Array.isArray(verdicts) || !verdicts.length || verdicts.some(v => !CLAIM_VERDICTS.includes(v))) fail("claimVerdict takes one or more verdicts");
  if (verdicts.includes("contradicted")) return "contradicted";
  for (const v of ["supported", "partially_supported", "neutral"]) if (verdicts.includes(v)) return v;
  return "unverifiable";
}

function checkFindings(findings) {
  if (!Array.isArray(findings)) fail("findings is a list");
  const ids = new Set();
  for (const f of findings) {
    if (!plain(f) || !str(f.id, 128) || !str(f.claim) || !Array.isArray(f.sources)) fail("a finding is {id, claim, sources: [{ref, version}]}");
    if (ids.has(f.id)) fail(`finding ${f.id} is listed twice`); ids.add(f.id);
    for (const s of f.sources) if (!plain(s) || !str(s.ref, 512) || !(s.version === null || s.version === undefined || str(s.version, 512))) fail(`${f.id}: a source is {ref, version}`);
  }
}

/** Check every finding. readSource(ref, version) gives the text the team read, or null; checkClaim({claimId, claim, ref,
 *  version, text}) is the checker's turn and gives {verdict, quote, reason}. */
export async function checkClaims({ findings, readSource, checkClaim, researcher, checker, ownership }) {
  checkFindings(findings);
  if (typeof readSource !== "function" || typeof checkClaim !== "function") fail("readSource and checkClaim are functions");
  const admitted = admitChecker({ researcher, checker, ...(ownership ? { ownership } : {}) });
  if (!admitted.ok) return { admitted: false, code: admitted.code, why: admitted.why, records: [], requests: 0, downgraded: 0 };
  let requests = 0, downgraded = 0;
  const records = [];
  for (const f of findings) {
    if (!f.sources.length) { records.push({ id: f.id, claim: f.claim, cited: false, verdict: null, checks: [] }); continue; }
    const checks = [];
    for (const { ref, version = null } of f.sources) {
      const text = await readSource(ref, version);
      if (typeof text !== "string" || !text.length) { checks.push({ ref, version, verdict: "unverifiable", quote: null, reason: "the source could not be read", outcome: "SOURCE_UNREADABLE" }); continue; }
      let answer;
      requests++;
      try { answer = await checkClaim({ claimId: f.id, claim: f.claim, ref, version, text }); }
      catch (e) { checks.push({ ref, version, verdict: "unverifiable", quote: null, reason: `the checker failed: ${String(e?.message ?? e).slice(0, 300)}`, outcome: "CHECKER_FAILED" }); continue; }
      if (!plain(answer) || !CLAIM_VERDICTS.includes(answer.verdict)) { checks.push({ ref, version, verdict: "unverifiable", quote: null, reason: "the checker's verdict is not one of the claim verdicts", outcome: "VERDICT_INVALID" }); continue; }
      const quote = answer.quote ?? null, reason = str(answer.reason) ? answer.reason : null;
      if (GROUNDED.has(answer.verdict) && !(str(quote, MAX_QUOTE) && text.includes(quote))) {
        downgraded++;
        checks.push({ ref, version, verdict: "unverifiable", quote: typeof quote === "string" ? quote.slice(0, 300) : null, reason: `${answer.verdict} without a verbatim quote from the source`, outcome: "QUOTE_NOT_IN_SOURCE" });
        continue;
      }
      checks.push({ ref, version, verdict: answer.verdict, quote: GROUNDED.has(answer.verdict) ? quote : null, reason, outcome: "CHECKED" });
    }
    records.push({ id: f.id, claim: f.claim, cited: true, verdict: claimVerdict(checks.map(c => c.verdict)), checks });
  }
  return { admitted: true, code: null, why: admitted.why, records, requests, downgraded };
}

/** The measure: are all planted unsupported claims listed (verdict neither supported nor partially_supported)? */
export function plantedRecall(records, planted) {
  if (!Array.isArray(records) || !Array.isArray(planted)) fail("plantedRecall takes records and planted ids");
  const by = new Map(records.map(r => [r.id, r]));
  for (const id of planted) if (!by.has(id)) fail(`planted ${id} has no record`);
  const listed = r => r.cited && !["supported", "partially_supported"].includes(r.verdict);
  const missed = planted.filter(id => !listed(by.get(id)));
  const false_flags = records.filter(r => listed(r) && !planted.includes(r.id)).map(r => r.id);
  return { pass: missed.length === 0, planted: planted.length, flagged: planted.length - missed.length, missed, false_flags };
}
