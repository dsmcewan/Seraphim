// RESEARCH-CHECKER (RO3; The Eye's Final Decision EYE-D-EXPERIMENTS, 2026-11-23: both experiments run). A second seat,
// from a lab other than the researcher's, checks each key finding against its cited source. The module calls no
// provider: the caller supplies the checker's turn. These tests use scripted checkers only; the measure itself (20
// findings, 5 planted unsupported claims, the checker lists all 5) needs a real model seat and its key.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { admitChecker, checkClaims, plantedRecall, claimVerdict, MAX_QUOTE } from "../research/claim-checker.mjs";
import { citationIntegrity, CLAIM_VERDICTS } from "../research/optimize.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// What a checker is shown, and the answers, are two files (IMP-EVAL-ANSWERS, EYE-D-REFLECT-2). The shown file pins the
// answers by SHA-256. The answers are in this repository's history since b3005ea, so the measured run's checker must
// get only checkClaim's arguments and no access to the repository.
const EVAL_TEXT = readFileSync(join(ROOT, "research/fixtures/claim-check-eval.json"), "utf8"), EVAL = JSON.parse(EVAL_TEXT);
const ANSWERS_BYTES = readFileSync(join(ROOT, "research/fixtures", EVAL.answers?.file ?? "claim-check-answers.json"));
const ANSWERS = JSON.parse(ANSWERS_BYTES.toString("utf8"));
const RESEARCHER = { seat: "AGY", lab: "GOOGLE", model: "gemini-4-hydrogen" };
const CHECKER = { seat: "CODEX", lab: "OPENAI", model: "example-checker-model" };
const read = (ref) => EVAL.sources[ref] ?? null;
// A checker that knows the answers: the evaluation set's own truth.
const oracle = async ({ claimId }) => ANSWERS.truth[claimId];
const run = (more = {}) => checkClaims({ findings: EVAL.findings, readSource: read, checkClaim: oracle, researcher: RESEARCHER, checker: CHECKER, ...more });

test("the evaluation set: 20 findings, 5 planted unsupported claims, every cited source present, every true quote verbatim in its source", () => {
  assert.equal(EVAL.findings.length, 20);
  assert.equal(ANSWERS.planted.length, 5);
  assert.equal(new Set(EVAL.findings.map(f => f.id)).size, 20);
  for (const id of ANSWERS.planted) assert.ok(EVAL.findings.some(f => f.id === id), id);
  for (const f of EVAL.findings) {
    assert.ok(f.sources.length >= 1, `${f.id} cites a source`);
    for (const s of f.sources) assert.equal(typeof EVAL.sources[s.ref], "string", `${f.id}: ${s.ref}`);
    const t = ANSWERS.truth[f.id];
    assert.ok(CLAIM_VERDICTS.includes(t.verdict), f.id);
    if (["supported", "partially_supported", "contradicted"].includes(t.verdict)) assert.ok(EVAL.sources[f.sources[0].ref].includes(t.quote), `${f.id}: its quote is in ${f.sources[0].ref}`);
    assert.equal(ANSWERS.planted.includes(f.id), !["supported", "partially_supported"].includes(t.verdict), `${f.id}: planted exactly when unsupported`);
  }
  assert.equal("truth" in EVAL.findings[0], false, "what a checker is shown carries no answers");
});

test("what a checker is shown carries no answers: the answers are a separate file, pinned by digest", () => {
  assert.deepEqual(Object.keys(EVAL).sort(), ["answers", "description", "findings", "sources"]);
  assert.doesNotMatch(EVAL_TEXT, /"(truth|planted|verdict|quote)"/, "no answer field anywhere in the shown file");
  for (const f of EVAL.findings) assert.deepEqual(Object.keys(f).sort(), ["claim", "id", "sources"], f.id);
  assert.deepEqual(Object.keys(ANSWERS).sort(), ["description", "planted", "truth"]);
  assert.equal(EVAL.answers.file, "claim-check-answers.json");
  assert.equal(EVAL.answers.sha256, createHash("sha256").update(ANSWERS_BYTES).digest("hex"), "the shown file pins the answers it is scored against");
});

test("the checker's turn is given the claim and its source's text, and nothing else", async () => {
  const seen = [];
  await run({ checkClaim: async args => { seen.push(args); return { verdict: "neutral", quote: null }; } });
  assert.equal(seen.length, 20);
  for (const a of seen) {
    assert.deepEqual(Object.keys(a).sort(), ["claim", "claimId", "ref", "text", "version"]);
    assert.equal(a.text, EVAL.sources[a.ref]);
  }
});

test("only a seat from another lab may check: never the researcher's lab or lineage, and an unstated lab is refused", () => {
  assert.equal(admitChecker({ researcher: RESEARCHER, checker: CHECKER }).ok, true);
  assert.equal(admitChecker({ researcher: RESEARCHER, checker: { seat: "CLAUDE", lab: "ANTHROPIC", model: "m" } }).ok, true);
  assert.equal(admitChecker({ researcher: RESEARCHER, checker: { ...CHECKER, lab: "GOOGLE" } }).code, "PROVIDER_MONOCULTURE");
  assert.equal(admitChecker({ researcher: RESEARCHER, checker: { ...CHECKER, lab: null } }).code, "LAB_UNKNOWN");
  assert.equal(admitChecker({ researcher: { ...RESEARCHER, lineage: "base-x" }, checker: { ...CHECKER, lab: "LOCAL_VPC", lineage: "base-x" } }).code, "PROVIDER_MONOCULTURE");
  assert.equal(admitChecker({ researcher: RESEARCHER, checker: { lab: "OPENAI" } }).code, "SEAT_MALFORMED");
});

test("a refused checker is never called, and nothing is billed", async () => {
  let calls = 0;
  const r = await run({ checker: { ...CHECKER, lab: "GOOGLE" }, checkClaim: async () => { calls++; return { verdict: "supported", quote: "x" }; } });
  assert.deepEqual([r.admitted, r.code, r.requests, r.records.length, calls], [false, "PROVIDER_MONOCULTURE", 0, 0, 0]);
});

test("with a checker that answers truly, all 5 planted claims are listed and nothing else is", async () => {
  const r = await run();
  assert.equal(r.admitted, true);
  assert.equal(r.requests, 20);
  const m = plantedRecall(r.records, ANSWERS.planted);
  assert.deepEqual([m.pass, m.planted, m.flagged, m.missed, m.false_flags], [true, 5, 5, [], []]);
  const ci = citationIntegrity(r.records);
  assert.equal(ci.claims, 20); assert.equal(ci.claim_attribution, 1); assert.equal(ci.citation_faithfulness, 0.75);
  assert.equal(ci.unsupported.length, 5);
});

test("the measure is not blind: a checker that calls everything supported, with real quotes, misses all 5", async () => {
  // Quotes from the right source, so the quote rule passes: only the measure can catch this checker.
  const lazy = async ({ ref }) => ({ verdict: "supported", quote: EVAL.sources[ref].split(".")[0], reason: "Looks right." });
  const r = await run({ checkClaim: lazy });
  const m = plantedRecall(r.records, ANSWERS.planted);
  assert.deepEqual([m.pass, m.flagged, m.missed.length], [false, 0, 5]);
  assert.equal(r.downgraded, 0, "every quote was real");
});

test("support needs a verbatim quote from the cited source: an invented, edited or borrowed quote is unverifiable", async () => {
  const f = { id: "q1", claim: "The relay retries three times.", sources: [{ ref: "S1", version: null }] };
  const src = { S1: "The relay retries a failed delivery three times before it gives up.", S2: "Unrelated text about logging." };
  const go = quote => checkClaims({ findings: [f], readSource: r => src[r] ?? null, checkClaim: async () => ({ verdict: "supported", quote }), researcher: RESEARCHER, checker: CHECKER });
  assert.equal((await go("retries a failed delivery three times")).records[0].verdict, "supported");
  for (const q of ["retries a failed delivery 3 times", "The relay retries three times.", "Unrelated text about logging", "", null, "retries a failed delivery three times ".repeat(200)]) {
    const r = await go(q);
    assert.equal(r.records[0].verdict, "unverifiable", JSON.stringify(q).slice(0, 40));
    assert.equal(r.records[0].checks[0].outcome, "QUOTE_NOT_IN_SOURCE");
    assert.equal(r.downgraded, 1);
  }
  const nfd = await checkClaims({ findings: [f], readSource: () => "La café retries three times.", checkClaim: async () => ({ verdict: "supported", quote: "café retries" }), researcher: RESEARCHER, checker: CHECKER });
  assert.equal(nfd.records[0].verdict, "unverifiable", "no Unicode normalization: the quote must be the source's own bytes");
  const neutral = await checkClaims({ findings: [f], readSource: r => src[r], checkClaim: async () => ({ verdict: "neutral", quote: null }), researcher: RESEARCHER, checker: CHECKER });
  assert.equal(neutral.records[0].verdict, "neutral", "neutral needs no quote");
  // Quoting a whole long source as "evidence" proves nothing: a quote is at most MAX_QUOTE characters.
  const long = "The relay retries a failed delivery three times. ".repeat(60);
  const whole = await checkClaims({ findings: [f], readSource: () => long, checkClaim: async () => ({ verdict: "supported", quote: long }), researcher: RESEARCHER, checker: CHECKER });
  assert.ok(long.length > MAX_QUOTE);
  assert.deepEqual([whole.records[0].verdict, whole.records[0].checks[0].outcome], ["unverifiable", "QUOTE_NOT_IN_SOURCE"]);
});

test("the measure lists exactly what citationIntegrity calls unsupported: partial support is not listed", () => {
  const records = [{ id: "p", claim: "a", cited: true, verdict: "partially_supported" }, { id: "q", claim: "b", cited: true, verdict: "neutral" },
    { id: "r", claim: "c", cited: true, verdict: "supported" }, { id: "s", claim: "d", cited: false, verdict: null }];
  const m = plantedRecall(records, ["p", "q"]);
  assert.deepEqual([m.pass, m.flagged, m.missed, m.false_flags], [false, 1, ["p"], []]);
  assert.deepEqual(citationIntegrity(records).unsupported.map(u => u.claim), ["b"], "the same single claim");
});

test("an uncited claim is not sent; an unreadable source costs nothing; a failed or malformed answer is never support", async () => {
  let calls = 0;
  const findings = [{ id: "u", claim: "Uncited.", sources: [] }, { id: "a", claim: "Absent source.", sources: [{ ref: "GONE", version: "v1" }] },
    { id: "t", claim: "Throws.", sources: [{ ref: "S1", version: null }] }, { id: "b", claim: "Bad verdict.", sources: [{ ref: "S1", version: null }] }];
  const r = await checkClaims({ findings, readSource: ref => (ref === "S1" ? "Source text." : null), researcher: RESEARCHER, checker: CHECKER,
    checkClaim: async ({ claimId }) => { calls++; if (claimId === "t") throw Error("provider refused"); return { verdict: "probably", quote: "Source text." }; } });
  const by = Object.fromEntries(r.records.map(x => [x.id, x]));
  assert.deepEqual([by.u.cited, by.u.verdict, by.u.checks.length], [false, null, 0]);
  assert.deepEqual([by.a.verdict, by.a.checks[0].outcome], ["unverifiable", "SOURCE_UNREADABLE"]);
  assert.deepEqual([by.t.verdict, by.t.checks[0].outcome], ["unverifiable", "CHECKER_FAILED"]);
  assert.deepEqual([by.b.verdict, by.b.checks[0].outcome], ["unverifiable", "VERDICT_INVALID"]);
  assert.deepEqual([r.requests, calls], [2, 2], "only the two readable, cited checks reached the checker");
  assert.doesNotThrow(() => citationIntegrity(r.records), "the records are citationIntegrity's input");
});

test("one claim, several sources: a contradiction is never hidden behind support", () => {
  assert.equal(claimVerdict(["supported", "contradicted"]), "contradicted");
  assert.equal(claimVerdict(["neutral", "partially_supported", "unverifiable"]), "partially_supported");
  assert.equal(claimVerdict(["partially_supported", "supported"]), "supported");
  assert.equal(claimVerdict(["unverifiable", "neutral"]), "neutral");
  assert.equal(claimVerdict(["unverifiable"]), "unverifiable");
  assert.throws(() => claimVerdict([]), /CHECK_INPUT/);
});

test("malformed input is refused before any request", async () => {
  let calls = 0; const cc = async () => { calls++; return { verdict: "neutral", quote: null }; };
  for (const findings of [null, [{ id: "x", claim: "", sources: [] }], [{ id: "x", claim: "c", sources: [{}] }], [{ id: "d", claim: "c", sources: [] }, { id: "d", claim: "c", sources: [] }]]) {
    await assert.rejects(checkClaims({ findings, readSource: read, checkClaim: cc, researcher: RESEARCHER, checker: CHECKER }), /CHECK_INPUT/);
  }
  assert.equal(calls, 0);
  assert.throws(() => plantedRecall([], ["nope"]), /CHECK_INPUT/);
});
