// A cross-lab coach on this study, through coach/coach.mjs's runCoach. The coach is Gemini (seat AGY, lab GOOGLE);
// the builder is Claude (seat CLAUDE, lab ANTHROPIC). Each coach turn is cached in turns/round-N.json and replayed on
// a later run, so the log is rebuilt the same way each time; the builder's answer to round N is read from
// answers/round-N.json, and the run stops at the first missing one so the builder can answer and change the work.
// The key is never read here: the network proxy adds it. Run with NODE_USE_ENV_PROXY=1:
//   NODE_USE_ENV_PROXY=1 node research/metr-3b1/coaching/run-coach.mjs
import { runCoach, verifyLog, PACKET_SCHEMA, ASSESSMENTS, SEVERITIES } from "../../../coach/coach.mjs";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url)), STUDY = dirname(HERE);
const MODEL = process.env.COACH_MODEL ?? "gemini-4-carbon";
const FILES = ["README.md", "build_tasks.py", "attempt.py", "score_answers.py", "lifecycle.py", "analyse.py", "remeasure.py", "notes-for-xai-seat.md"];
const sha = s => createHash("sha256").update(s, "utf8").digest("hex");
const bundle = () => FILES.map(f => `<file path="research/metr-3b1/${f}">\n${readFileSync(join(STUDY, f), "utf8")}\n</file>`).join("\n");
for (const d of ["turns", "answers"]) mkdirSync(join(HERE, d), { recursive: true });

const ROLE = `You are an adversarial coach from another lab (Google), reviewing a Claude-built research study before anyone else reviews it.
The study re-measures METR's Q4 2026 capability update, section 3.B.1 (models do worse on tasks costlier to turn into RL environments,
at a given task length), and takes the same measurement on this repository's own tasks. Try to break it: wrong statistics, a claim the
code or data does not support, a measurement that does not measure what it says, a leak between answer and reference, a bug in scoring.
You never approve. Return ONLY one JSON object, no prose, exactly:
{"schema":"${PACKET_SCHEMA}","assessment":"proceed|revise|escalate","findings":[{"id":"short-kebab-id","severity":"blocking|advisory",
"claim":"what is wrong","evidence":"file and line, or the text, that shows it","correction":"what to change"}],"unverified":["what you could not check"]}
Rules: assessment is one of ${ASSESSMENTS.join(", ")}; "proceed" means you have no blocking finding, never acceptance; "revise" needs at least one
blocking finding. severity is one of ${SEVERITIES.join(", ")}. A blocking finding must give evidence and a correction; an advisory one may use null
for either. Finding ids: lower case, digits and hyphens, at most 32 characters, unique. At most 12 findings. Be concrete; do not pad.`;

async function askGemini(prompt) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:streamGenerateContent?alt=sse`, {
    method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": "placeholder" },
    body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json", thinkingConfig: { includeThoughts: true } } }) });
  if (!r.ok) throw Error(`HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`);
  let text = "", served = null, buf = "";
  for await (const chunk of r.body) {
    buf += Buffer.from(chunk).toString("utf8");
    let i; while ((i = buf.indexOf("\n")) >= 0) {
      const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      if (!l.startsWith("data:")) continue;
      const ev = JSON.parse(l.slice(5)); served = ev.modelVersion ?? served;
      for (const c of ev.candidates ?? []) for (const p of c.content?.parts ?? []) if (!p.thought) text += p.text ?? "";
    }
  }
  return { text, served };
}

const coachTurn = async ({ round, work_sha256, open, disputed }) => {
  const f = join(HERE, "turns", `round-${round}.json`);
  if (existsSync(f)) return JSON.parse(readFileSync(f, "utf8")).turn;
  const work = bundle();
  if (sha(work) !== work_sha256) throw Error(`round ${round}: the files on disk are not the work being coached`);
  const prior = round === 1 ? "" : `\n\nThis is round ${round}. The builder answered your blocking findings; still open: ${JSON.stringify(open.map(x => x.id))}; disputed: ${JSON.stringify(disputed)}. ` +
    `Answers so far: ${JSON.stringify(JSON.parse(readFileSync(join(HERE, "answers", `round-${round - 1}.json`), "utf8")).answers)}. Coach the changed work: restate a finding only if it still holds.`;
  const t0 = Date.now(); const { text, served } = await askGemini(`${ROLE}${prior}\n\nThe work (SHA-256 ${work_sha256}):\n${work}`);
  let packet; try { packet = JSON.parse(text); } catch { packet = { unparseable: text.slice(0, 2000) }; }
  const turn = { model: served, packet };
  writeFileSync(f, JSON.stringify({ round, asked: MODEL, seconds: Math.round((Date.now() - t0) / 1000), ts_epoch: Math.floor(t0 / 1000), turn }, null, 1) + "\n");
  return turn;
};

class AwaitingBuilder extends Error {}
const builderTurn = async ({ round, findings }) => {
  const f = join(HERE, "answers", `round-${round}.json`);
  if (!existsSync(f)) {
    writeFileSync(join(HERE, "answers", `round-${round}.open.json`), JSON.stringify(findings, null, 1) + "\n");
    throw new AwaitingBuilder(`round ${round}: ${findings.length} blocking finding(s) await the builder's answer in answers/round-${round}.json`);
  }
  return JSON.parse(readFileSync(f, "utf8"));
};

// timestamps come from the cached turns, so a rebuilt log is identical
let clock = Math.floor(Date.now() / 1000);
const now = () => clock;
const lines = [];
const work = { id: "research/metr-3b1@ccr-2d71b5c6-kl00ey", sha256: sha(bundle()) };
const first = join(HERE, "turns", "round-1.json");
if (existsSync(first)) { work.sha256 = JSON.parse(readFileSync(first, "utf8")).work_sha256 ?? work.sha256; clock = JSON.parse(readFileSync(first, "utf8")).ts_epoch; }
try {
  const out = await runCoach({ work, builder: { seat: "CLAUDE", lab: "ANTHROPIC", model: "claude-opus-5-5" },
    coach: { seat: "AGY", lab: "GOOGLE", model: MODEL }, coachTurn: async a => { const t = await coachTurn(a); const f = join(HERE, "turns", `round-${a.round}.json`);
      const c = JSON.parse(readFileSync(f, "utf8")); if (!c.work_sha256) { c.work_sha256 = a.work_sha256; writeFileSync(f, JSON.stringify(c, null, 1) + "\n"); } clock = c.ts_epoch; return t; },
    builderTurn, record: l => lines.push(l), now });
  console.log(JSON.stringify({ outcome: out.outcome, rounds: out.rounds, open: out.open.map(f => f.id), disputed: out.disputed.map(d => d.id) }));
} catch (e) {
  if (!(e instanceof AwaitingBuilder)) throw e;
  console.log(e.message);
}
const log = lines.map(l => l + "\n").join("");
writeFileSync(join(HERE, "coach-log.jsonl"), log);
console.log("log:", JSON.stringify(verifyLog(log)));
