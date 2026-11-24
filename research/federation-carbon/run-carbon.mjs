// The owner, 2026-11-24: "Research it. Have Carbon do a deep search on the pile then split into 4 domains and what
// they have in common." The pile is the survey of 43 projects (docs/research/federation-study/source-list.md).
// Carbon (gemini-4-carbon) coordinates; four Hydrogen specialists (gemini-4-hydrogen) search one domain each; Carbon
// then writes what the domains have in common. Both use Google Search grounding. The research team's rules
// (research/optimize.mjs) govern it: planEffort for the ceiling, guardRunNode for overlap, yieldOf for evidence per
// request, servedModelMismatches for which model answered. Only the public survey text and these instructions are
// sent to Google. The key is never read here: the network proxy adds it.
// Run: NODE_USE_ENV_PROXY=1 node research/federation-carbon/run-carbon.mjs <path to source-list.md>
import { planEffort, guardRunNode, yieldOf, servedModelMismatches } from "../optimize.mjs";
import { stripPile } from "./strip-pile.mjs";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url)), OUT = join(HERE, "run");
mkdirSync(OUT, { recursive: true });
// Only project names and one-line ambitions go to Google (RES-PILE condition 2). The first run, before this condition
// was given, sent the whole source list; see google-sends.md.
const PILE = stripPile(readFileSync(process.argv[2], "utf8"));
const BUDGET = 6;   // requests, stated to the board's writer before the run (RES-PILE condition 1); no retries
const COORD = "gemini-4-carbon", SPEC = "gemini-4-hydrogen";
const sha = s => createHash("sha256").update(s, "utf8").digest("hex");
const nodes = [];

async function gemini(id, model, prompt) {
  const cache = join(OUT, `${id}.json`);
  if (existsSync(cache)) return JSON.parse(readFileSync(cache, "utf8"));
  const t0 = Date.now();
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`, {
    method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": "placeholder" },
    body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], tools: [{ google_search: {} }],
      generationConfig: { thinkingConfig: { includeThoughts: true } } }) });
  if (!r.ok) throw Error(`${id}: HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`);
  let text = "", served = null, usage = {}, buf = ""; const chunks = new Map(), queries = new Set();
  for await (const c of r.body) {
    buf += Buffer.from(c).toString("utf8"); let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      if (!l.startsWith("data:")) continue;
      const ev = JSON.parse(l.slice(5)); served = ev.modelVersion ?? served; usage = ev.usageMetadata ?? usage;
      for (const cand of ev.candidates ?? []) {
        for (const p of cand.content?.parts ?? []) if (!p.thought) text += p.text ?? "";
        const gm = cand.groundingMetadata;
        for (const q of gm?.webSearchQueries ?? []) queries.add(q);
        for (const g of gm?.groundingChunks ?? []) if (g.web?.uri) chunks.set(g.web.uri, g.web.title ?? null);
      }
    }
  }
  const rec = { id, asked: model, served, seconds: Math.round((Date.now() - t0) / 1000), request_sha256: sha(prompt), prompt_chars: prompt.length,
    usage, search_queries: [...queries], grounding: [...chunks].map(([uri, title]) => ({ uri, title })), text };
  writeFileSync(cache, JSON.stringify(rec, null, 1) + "\n");
  writeFileSync(join(OUT, `${id}.request.txt`), prompt);
  return rec;
}
const json = t => { const m = t.match(/```json\s*([\s\S]*?)```/) ?? t.match(/(\{[\s\S]*\})/); return JSON.parse(m[1]); };
const node = (rec, kind, extra) => ({ id: rec.id, kind, round: kind === "coordinator" ? extra.round : 1, state: "finished",
  seat: { model: rec.asked }, served_model: rec.served, usage: { requests: 1, tokens: rec.usage.totalTokenCount ?? 0 }, ...extra });

const plan = planEffort({ kind: "investigation", ceiling: 8 });
const RULES = `${plan.brief}\nSearch the web. Cite every claim to a page you found. Mark anything taken only from the survey below as "survey only".`;

// 1. Carbon reads and searches the pile, and proposes four domains
const c1 = await gemini("1-carbon-domains", COORD, `${RULES}

You coordinate a research team. Below is "the pile": an unverified survey of 43 AI projects that a person pasted. Search the web for the projects, then split the whole pile into exactly 4 domains: groups of projects that do the same kind of thing. Every project goes in exactly one domain. For each domain, write one research question for a specialist who will search it in depth: what the domain's projects actually do, how they are governed or checked, and what evidence exists for their claims. The four questions must not overlap.

Return ONLY a JSON object in a \`\`\`json block:
{"domains":[{"id":"d1","name":"...","definition":"one sentence","projects":["exact project names from the pile"],"question":"the specialist's question"}],"unplaced":["any project you could not place, with why"],"notes":"anything the survey gets wrong that your search showed"}

THE PILE:
${PILE}`);
const domains = json(c1.text);
nodes.push(node(c1, "coordinator", { round: 1, report: { sources: c1.grounding.map(g => ({ ref: g.uri })), observations: [] } }));
if (!Array.isArray(domains.domains) || domains.domains.length !== 4) throw Error(`Carbon gave ${domains.domains?.length} domains, not 4`);

// 2. Four Hydrogen specialists, admitted under the overlap rule
const guard = guardRunNode(async ({ node: n }) => gemini(`2-hydrogen-${n.id}`, SPEC, `${RULES}

You are a research specialist. Your domain, from a survey of AI projects: "${n.name}": ${n.definition}
Its projects: ${n.projects.join("; ")}.
Your question: ${n.question}
Search the web in depth. For each project, find its own pages (repository, paper, documentation) where they exist. Report what each actually does, how its work is governed or checked, and what evidence backs its claims, and say where the survey's description was wrong or unsupported.

Return ONLY a JSON object in a \`\`\`json block:
{"observations":[{"text":"one claim","project":"name","sources":["url"]}],"survey_errors":[{"project":"name","claim":"what the survey said","finding":"what you found","sources":["url"]}],"unresolved":["what you could not find"]}`), plan);
const reports = {};
for (const d of domains.domains) {
  const rec = await guard.runNode({ node: { id: d.id, kind: "specialist", question: d.question, scope: [`domain/${d.id}`], name: d.name, definition: d.definition, projects: d.projects } });
  const rep = json(rec.text); reports[d.id] = rep;
  nodes.push(node(rec, "specialist", { report: { sources: rec.grounding.map(g => ({ ref: g.uri })), observations: (rep.observations ?? []).map(o => ({ text: o.text, sources: o.sources ?? [] })) } }));
}

// 3. Carbon: what the four domains have in common
const c2 = await gemini("3-carbon-common", COORD, `${RULES}

You coordinate the team. Your four specialists reported on four domains of a survey of AI projects. Write what the four domains have in common: patterns that hold across at least three of the four, each backed by observations from the reports (cite their URLs). Also say where the domains differ most, and what none of them has.

Return ONLY a JSON object in a \`\`\`json block:
{"in_common":[{"pattern":"...","domains":["d1","d2","d3"],"evidence":[{"domain":"d1","observation":"...","sources":["url"]}]}],"differences":[{"point":"...","detail":"..."}],"what_none_has":["..."],"confidence":"how far to trust this, and why"}

THE DOMAINS:
${JSON.stringify(domains.domains, null, 1)}

THE REPORTS:
${JSON.stringify(reports, null, 1)}`);
const common = json(c2.text);
nodes.push(node(c2, "coordinator", { round: 2, report: { sources: c2.grounding.map(g => ({ ref: g.uri })), observations: [] } }));

const result = { schema: "seraphim.federation-carbon/v1",
  status: "RESEARCH, NOT A PLAN. What the four domains have in common is a finding. Nothing here opens a plan, a design or a trial ticket while EYE-D-FED-READING is open (the adviser's stop rule).",
  budget_requests: BUDGET, owner_words: "Research it. Have Carbon do a deep search on the pile then split into 4 domains and what they have in common.",
  pile_sha256: sha(PILE), coordinator: COORD, specialist: SPEC, plan: { kind: plan.kind, max_specialists: plan.max_specialists },
  admitted: guard.admitted.map(a => a.id), refused: guard.refused, domains: domains.domains, unplaced: domains.unplaced ?? [], survey_notes: domains.notes ?? null,
  reports, common, yield: yieldOf(nodes), served_model_mismatches: servedModelMismatches(nodes),
  calls: nodes.map(n => ({ id: n.id, asked: n.seat.model, served: n.served_model, tokens: n.usage.tokens })) };
writeFileSync(join(HERE, "result.json"), JSON.stringify(result, null, 1) + "\n");
console.log(JSON.stringify({ domains: domains.domains.map(d => `${d.name} (${d.projects.length})`), admitted: result.admitted, refused: result.refused,
  yield: { requests: result.yield.requests, pieces: result.yield.pieces, pieces_per_request: result.yield.pieces_per_request }, mismatches: result.served_model_mismatches, patterns: (common.in_common ?? []).length }, null, 1));
