// Research optimization (owner direction 2026-11-23): the effort rule, no overlapping specialists, and yield per
// billed request, around the copied Carbon research team. The last test runs the real team code with scripted sessions.
import { test } from "node:test";
import assert from "node:assert/strict";
import { planEffort, overlapRefusal, scopesOverlap, guardRunNode, yieldOf, KINDS } from "../research/optimize.mjs";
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
