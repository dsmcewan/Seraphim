// Research optimization (owner direction 2026-11-23): the effort rule, no overlapping specialists, and yield per
// billed request, around the copied Carbon research team. The last test runs the real team code with scripted sessions.
import { test } from "node:test";
import assert from "node:assert/strict";
import { planEffort, overlapRefusal, scopesOverlap, guardRunNode, yieldOf, KINDS, marginalStop, servedModelMismatches, citationIntegrity, TOOL_CALLS, PRACTICE } from "../research/optimize.mjs";
import { runResearchTeam } from "../pantheon/src/antigravity/research.mjs";
import { researchLimits } from "../pantheon/src/route/fit-matrix.mjs";

const LABS = ["OpenAI", "Anthropic", "Google", "xAI"];

test("the effort rule: a fact gets none, a comparison one per subject, an investigation the ceiling; never above the ceiling", () => {
  assert.deepEqual(KINDS, ["fact", "comparison", "investigation"]);
  assert.equal(planEffort({ kind: "fact", ceiling: 8 }).max_specialists, 0);
  const c = planEffort({ kind: "comparison", subjects: LABS, ceiling: 8 });
  assert.equal(c.max_specialists, 4); assert.equal(c.capped_by_ceiling, false); assert.match(c.brief, /one specialist per subject \(4 in all\)/);
  assert.equal(planEffort({ kind: "investigation", ceiling: 8 }).max_specialists, 8);
  const capped = planEffort({ kind: "comparison", subjects: ["a", "b", "c", "d", "e"], ceiling: 4 });
  assert.equal(capped.max_specialists, 4); assert.equal(capped.capped_by_ceiling, true);
  assert.equal(planEffort({ kind: "comparison", subjects: LABS, ceiling: 0 }).max_specialists, 0, "a Hydrogen coordinator delegates to none");
  for (const bad of [{ kind: "survey", ceiling: 8 }, { kind: "comparison", subjects: ["one"], ceiling: 8 }, { kind: "comparison", subjects: ["a", "a"], ceiling: 8 }, { kind: "fact", ceiling: -1 }, { kind: "fact", ceiling: 2.5 }]) {
    assert.throws(() => planEffort(bad), /EFFORT_INPUT/, JSON.stringify(bad));
  }
});

test("overlap: the same question over the same scope is a duplicate; another scope or another question is not", () => {
  const a = { id: "rn-a", question: "Which OpenAI models does the registry record, and on what basis?", scope: ["packages/model-client"] };
  assert.equal(overlapRefusal({ question: "Which OpenAI models does the registry record and what is the basis?", scope: ["packages/model-client/models.json"] }, [a]).code, "DUPLICATE_DELEGATION");
  const anthropic = { question: "Which Anthropic models does the registry record, and on what basis?", scope: ["packages/model-client"] };
  assert.equal(overlapRefusal(anthropic, [a], { subjects: LABS }), null, "another lab is another question");
  assert.equal(overlapRefusal(anthropic, [a], { threshold: 0.6 }).code, "DUPLICATE_DELEGATION", "without subjects, only wording tells them apart");
  assert.equal(overlapRefusal({ ...a, id: "rn-b" }, [a], { subjects: LABS }).code, "DUPLICATE_DELEGATION", "the same lab twice");
  const long = lab => ({ id: lab, question: `For ${lab}: list every model id, context window, thinking level, tool support and stated basis that the registry, lanes and capability facts record`, scope: ["pantheon/src/config"] });
  assert.equal(overlapRefusal(long("Google"), [long("xAI")], { subjects: LABS }), null, "92% the same words, but another lab");
  assert.equal(overlapRefusal(long("Google"), [long("xAI")]).code, "DUPLICATE_DELEGATION", "the same pair with no subjects declared");
  assert.equal(overlapRefusal({ question: a.question, scope: ["pantheon/src/config"] }, [a]), null, "another scope");
  assert.equal(overlapRefusal({ question: "How do lanes map thinking levels to context windows?", scope: ["packages/model-client"] }, [a]), null);
  assert.equal(overlapRefusal(a, []), null);
  assert.equal(scopesOverlap(["src/a/"], ["src/a/b.js"]), true);
  assert.equal(scopesOverlap(["src/a"], ["src/ab"]), false, "a prefix covers whole path segments only");
  assert.equal(scopesOverlap([], ["src"]), false);
});

test("yield: distinct evidence pieces per billed request, per round; failed nodes and repeats add nothing", () => {
  const node = (id, round, requests, obs, more = {}) => ({ id, kind: "specialist", round, state: "finished", usage: { requests },
    report: { sources: [{ ref: "a.json", version: "v1" }, { ref: "b.json", version: "v1" }], observations: obs.map(([text, ...sources]) => ({ id: "o", text, sources })) }, ...more });
  const y = yieldOf([
    { id: "c", kind: "coordinator", round: 1, state: "finished", usage: { requests: 2 }, report: { sources: [], observations: [] } },
    node("s1", 1, 4, [["The registry lists four OpenAI models", "a.json"], ["Carbon is the hard lane", "a.json", "b.json"]]),
    node("s2", 1, 4, [["the registry  lists four openai MODELS", "a.json"]]),
    node("s3", 2, 5, [["A new fact", "b.json"]]),
    node("s4", 2, 3, [["Lost", "a.json"]], { state: "failed" }),
  ]);
  assert.equal(y.requests, 18); assert.equal(y.pieces, 4); assert.equal(y.pieces_per_request, 0.222);
  assert.deepEqual(y.by_round, [{ round: 1, requests: 10, new_pieces: 3, pieces_per_request: 0.3 }, { round: 2, requests: 8, new_pieces: 1, pieces_per_request: 0.125 }]);
  assert.equal(yieldOf([]).pieces_per_request, null, "no request billed, no yield reported");
  const twice = yieldOf([{ ...node("s1", 1, 0, []), state: "admitted", report: undefined }, node("s1", 1, 4, [["One fact", "a.json"]])]);
  assert.equal(twice.requests, 4, "a node recorded as admitted and then as settled counts once");
  const v2 = yieldOf([node("s1", 1, 1, [["Same claim", "a.json"]]), { ...node("s2", 1, 1, [["Same claim", "a.json"]]), report: { sources: [{ ref: "a.json", version: "v2" }], observations: [{ id: "o", text: "Same claim", sources: ["a.json"] }] } }]);
  assert.equal(v2.pieces, 2, "the same claim from another version of the source is a second piece");
});

test("through the real team: a fifth specialist and a repeated question are refused before any session or billed request", async () => {
  const plan = planEffort({ kind: "comparison", subjects: LABS, ceiling: 8 });
  const q = lab => `Which ${lab} models does the registry record, and on what basis is each one recorded?`;
  const delegation = (u, question, scope = ["packages/model-client"]) => ({ addresses: u, question, specialty: "source-inventory", scope, expected_evidence: "the model ids and their stated basis", why: "the roster names model ids" });
  const sessions = [];
  const inner = async ({ node, admit }) => {
    sessions.push(node.id); await admit({});
    const examined = [{ tool: "view_file", path: "packages/model-client/models.json", kind: "file", sha256: "a".repeat(64), bytes: 10 }];
    const base = { question: node.question, sources: [], observations: [], hypotheses: [], dependencies: [], unresolved: [], next: [] };
    if (node.kind === "coordinator" && node.round === 1) return { examined, served_model: "gemini-4-carbon", text: JSON.stringify({ ...base,
      unresolved: ["u1", "u2", "u3", "u4", "u5", "u6"].map(id => ({ id, question: `what is recorded for ${id}`, why: "not yet read" })),
      delegations: [delegation("u1", q("OpenAI")), delegation("u2", q("OpenAI").replace(", and on", " and on")), delegation("u3", q("Anthropic")), delegation("u4", q("Google")), delegation("u5", q("xAI")),
        delegation("u6", "How do the Antigravity lanes map thinking levels onto context windows?", ["pantheon/src/config"])],
      satisfied: false, material: false, summary: "delegated" }) };
    if (node.kind === "coordinator") return { examined, served_model: "gemini-4-carbon", text: JSON.stringify({ ...base, delegations: [], satisfied: true, material: true, summary: "answered" }) };
    return { examined, served_model: "gemini-4-hydrogen", text: JSON.stringify({ ...base, sources: [{ ref: examined[0].path }], observations: [{ id: "o1", text: `finding for ${node.question}`, sources: [examined[0].path] }] }) };
  };
  const guard = guardRunNode(inner, plan);
  const events = [];
  const r = await runResearchTeam({
    team: { id: "rt-labs", role: "scout", trigger: "intake", question: "What does the knowledge graph record about the four frontier labs' models?", scope: ["packages/model-client", "pantheon/src/config"], context: plan.brief },
    coordinator: { seat: { model: "gemini-4-carbon" } }, subordinate: { model: "gemini-4-hydrogen" }, limits: researchLimits("gemini-4-carbon"),
    runNode: guard.runNode, record: async e => { events.push(e); },
  });
  assert.equal(r.status, "satisfied");
  assert.equal(guard.admitted.length, 4, "one specialist per lab");
  assert.deepEqual(guard.refused.map(x => x.code), ["DUPLICATE_DELEGATION", "EFFORT_RULE"]);
  const nodes = events.filter(e => e.event === "node").map(e => e.node);
  const failed = nodes.filter(n => n.state === "failed");
  assert.deepEqual(failed.map(n => n.error.code).sort(), ["DUPLICATE_DELEGATION", "EFFORT_RULE"]);
  for (const n of failed) { assert.equal(n.usage.requests, 0, "nothing billed for a refused specialist"); assert.equal(sessions.includes(n.id), false, "no session started"); }
  assert.equal(sessions.length, 6, "two coordinator rounds and four specialists");
  const y = yieldOf(nodes);
  assert.equal(y.requests, 6); assert.equal(y.pieces, 4); assert.equal(y.pieces_per_request, 0.667);
  // Without the guard, the same script runs all six specialists.
  sessions.length = 0;
  await runResearchTeam({ team: { id: "rt-labs-2", role: "scout", trigger: "intake", question: "What does the knowledge graph record about the four frontier labs' models?", scope: ["packages/model-client", "pantheon/src/config"] },
    coordinator: { seat: { model: "gemini-4-carbon" } }, subordinate: { model: "gemini-4-hydrogen" }, limits: researchLimits("gemini-4-carbon"), runNode: inner });
  assert.equal(sessions.length, 8);
});

test("tool-call tiers: a fact's coordinator and a comparison's specialists are held to the sources' tiers, never raised", async () => {
  assert.deepEqual(TOOL_CALLS, { fact: 10, comparison: 15 });
  const seen = [];
  const inner = async a => { seen.push([a.node.kind, a.bounds.tool_calls]); return {}; };
  const run = (plan, node, tool_calls) => guardRunNode(inner, plan).runNode({ node, bounds: { model_calls: 24, tool_calls } });
  const spec = { id: "s", kind: "specialist", question: "Which OpenAI models are recorded and why?", scope: ["a"] }, coord = { id: "c", kind: "coordinator" };
  await run(planEffort({ kind: "fact", ceiling: 8 }), coord, 80);
  await run(planEffort({ kind: "comparison", subjects: LABS, ceiling: 8 }), coord, 80);
  await run(planEffort({ kind: "comparison", subjects: LABS, ceiling: 8 }), spec, 80);
  await run(planEffort({ kind: "comparison", subjects: LABS, ceiling: 8 }), spec, 6);
  await run(planEffort({ kind: "investigation", ceiling: 8 }), spec, 80);
  assert.deepEqual(seen, [["coordinator", 10], ["coordinator", 80], ["specialist", 15], ["specialist", 6], ["specialist", 80]]);
  const brief = planEffort({ kind: "comparison", subjects: LABS, ceiling: 8 }).brief;
  for (const line of PRACTICE) assert.ok(brief.includes(line));
  for (const word of ["DELEGATION", "SEARCH", "STOP", "UNCLEAR"]) assert.match(brief, new RegExp(`^${word}:`, "m"));
});

test("yield per token, marginal stop, and which model answered", () => {
  const node = (id, round, requests, tokens, texts, more = {}) => ({ id, kind: "specialist", round, state: "finished", seat: { model: "gemini-4-hydrogen" }, served_model: "gemini-4-hydrogen", usage: { requests, tokens },
    report: { sources: [{ ref: "a.json", version: "v1" }], observations: texts.map(t => ({ id: "o", text: t, sources: ["a.json"] })) }, ...more });
  const two = [node("s1", 1, 4, 20000, ["one", "two", "three"]), node("s2", 2, 5, 30000, ["one", "two"])];
  const y = yieldOf(two);
  assert.equal(y.tokens, 50000); assert.equal(y.pieces_per_1k_tokens, 0.06);
  assert.deepEqual(marginalStop(y), { stop: true, round: 2, why: "round 2 billed 5 request(s) and added 0 new piece(s) of evidence" });
  assert.equal(marginalStop(yieldOf([two[0], node("s2", 2, 5, 1, ["four"])])).stop, false);
  assert.equal(marginalStop(yieldOf([two[0], node("s2", 2, 5, 1, ["four"])]), { min_new_pieces: 2 }).stop, true);
  assert.equal(marginalStop(yieldOf([two[0]])).stop, false, "one round is nothing to compare");
  assert.equal(marginalStop(yieldOf([node("s1", 1, 4, 100, [])])).stop, false, "a first round that found nothing is not a reason to stop: nothing has been tried twice");
  assert.equal(marginalStop(yieldOf([two[0], node("s2", 2, 0, 0, [])])).stop, false, "a round that billed nothing is not evidence of low value");
  assert.throws(() => marginalStop(y, { min_new_pieces: 0 }), /MARGINAL_INPUT/);
  assert.equal(yieldOf([node("s1", 1, 1, 0, ["one"])]).pieces_per_1k_tokens, null);
  assert.deepEqual(servedModelMismatches([two[0], node("s3", 1, 1, 1, [], { served_model: "gemini-3.8-flash" }), node("s4", 1, 1, 1, [], { served_model: null }), node("s5", 1, 1, 1, [], { state: "failed", served_model: null })]),
    [{ id: "s3", asked: "gemini-4-hydrogen", served: "gemini-3.8-flash" }, { id: "s4", asked: "gemini-4-hydrogen", served: null }]);
});

test("citation integrity: attribution, faithfulness and their harmonic mean; a read source that does not support the claim is listed", () => {
  const r = (claim, cited, verdict = null) => ({ claim, cited, verdict });
  const c = citationIntegrity([r("a", true, "supported"), r("b", true, "partially_supported"), r("c", true, "contradicted"), r("d", true, "neutral"), r("e", false)]);
  assert.equal(c.claims, 5); assert.equal(c.claim_attribution, 0.8); assert.equal(c.citation_faithfulness, 0.375); assert.equal(c.citation_integrity, 0.511);
  assert.deepEqual(c.unsupported, [{ claim: "c", verdict: "contradicted" }, { claim: "d", verdict: "neutral" }]);
  assert.equal(citationIntegrity([r("a", true, "supported")]).citation_integrity, 1);
  assert.equal(citationIntegrity([r("a", true, "unverifiable")]).citation_integrity, 0, "cites everything, supports nothing");
  const none = citationIntegrity([r("a", false)]);
  assert.equal(none.claim_attribution, 0); assert.equal(none.citation_faithfulness, null); assert.equal(none.citation_integrity, null);
  assert.equal(citationIntegrity([]).citation_integrity, null);
  for (const bad of [[r("a", true, null)], [r("a", true, "true")], [r("a", false, "supported")], [{ claim: "", cited: true, verdict: "supported" }], [{ claim: "a", cited: "yes", verdict: "supported" }]]) {
    assert.throws(() => citationIntegrity(bad), /CITATION_INPUT/, JSON.stringify(bad));
  }
});
