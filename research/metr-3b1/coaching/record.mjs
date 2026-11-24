// Write a coaching record for this study in the coach module's own packet and answer forms, checked by its
// validators. Claude subagents raised these findings, and the module refuses them as coaching (SELF_REVIEW), so
// this is a findings record, not a coach log. Usage: node research/metr-3b1/coaching/record.mjs
import { packetRefusal, answerRefusal, admitCoach, PACKET_SCHEMA } from "../../../coach/coach.mjs";
import { createHash } from "node:crypto";
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const sha = s => createHash("sha256").update(s, "utf8").digest("hex");
const at = (c, f) => execSync(`git show ${c}:${f}`).toString();
const files = ["research/metr-3b1/attempt.py", "research/metr-3b1/build_tasks.py"];
const v1 = "4a0bd5b", v2 = "4d3cb49";   // the task builder before and after the answers
const workOf = c => sha(files.map(f => at(c, f)).join(""));
const builder = { seat: "CLAUDE", lab: "anthropic", model: "claude-opus-5-5" };

const items = [
  ["provenance-output", "blocking", "PROVENANCE.json is a file the model must write, so two tasks demand a full provenance file with hashes.",
    "eca43094 and 12bbc090 list PROVENANCE.json under impl; the Fable pilot agent rebuilt hashes by script.",
    "Exclude PROVENANCE.json from the files to write and keep the commit copy in the scorer.", "claude-fable-5-2",
    "build_tasks.py excludes PROVENANCE.json (commit 4d3cb49)."],
  ["missing-context", "blocking", "Prompts leave out files the tests read, so some tasks cannot be solved from the prompt.",
    "5b147234 needs the committed schema; 9f58fc8e the board and graph modules; 09bf4016 its fixture (Haiku and Fable pilot agents).",
    "Give the commit test helpers, and read-only at the parent every file the tests, helpers or code import or name by path.",
    "claude-haiku-4-5-20251001, claude-fable-5-2",
    "attempt.py context_files adds them (4d3cb49); all 20 tasks still pass with the reference and fail from the start."],
  ["cross-task-leak", "blocking", "Batching tasks in one agent lets one prompt carry another task's finished solution.",
    "The 309b85b5 prompt includes the finished research/optimize.mjs, the 7215cf31 answer (Sonnet pilot agent).",
    "Run one task per agent.", "claude-sonnet-5", "The v2 run used one agent per task; the batched round was discarded."],
  ["batch-room", "blocking", "Five large tasks per agent leave too little room to write the answers.",
    "Haiku pilot batch 3 wrote 1 of 5 for lack of room, not knowledge.",
    "Run one task per agent.", "claude-haiku-4-5-20251001", "The v2 run used one agent per task."],
  ["web-only-task", "blocking", "10d6a911 cannot be done offline: its tests check a kept record of live xAI pages.",
    "Its tests compare the README URL set, SHA-256 digests and quoted passages; Haiku and Opus declined, Sonnet guessed and failed.",
    "Exclude 10d6a911 from offline attempts and say so.", "claude-haiku-4-5-20251001, claude-opus-5",
    "Excluded in analyse.py (--exclude-tasks) and in the README."],
  ["stray-tools", "advisory", "Several attempt agents called session tools the brief did not ask for.",
    "Create, archive and interrupt session, send_message and list_sessions calls, mostly with placeholder ids; the permission check blocked those shown.",
    "Limit the brief to file reads and writes.", "claude-haiku-4-5-20251001", null],
];

const findings = items.map(([id, severity, claim, evidence, correction]) => ({ id, severity, claim, evidence, correction }));
const blocking = findings.filter(f => f.severity === "blocking");
const packet = { schema: PACKET_SCHEMA, assessment: "revise", findings,
  unverified: ["Whether the v2 prompts are complete for every task: checked by the reference pass and a leak scan, not by a coach."] };
const answer = { work_sha256: workOf(v2),
  answers: items.filter(x => x[1] === "blocking").map(x => ({ id: x[0], response: "addressed", reason: x[6] })) };

const record = {
  schema: "seraphim.coach-findings-record/v1",
  note: "Findings raised by Claude subagents and answered by the builder. The coach module refuses these as coaching (see admission): this is a record in the packet and answer forms, not a coach log. A cross-lab coach can take it up with runCoach.",
  builder, work_sha256: workOf(v1),
  admission: Object.fromEntries(["claude-fable-5-2", "claude-haiku-4-5-20251001", "claude-sonnet-5", "claude-opus-5"]
    .map(m => [m, admitCoach({ builder, coach: { seat: "CLAUDE", lab: "anthropic", model: m } })])),
  found_by: Object.fromEntries(items.map(x => [x[0], x[5]])),
  packet, packet_refusal: packetRefusal(packet),
  answer, answer_refusal: answerRefusal(answer, blocking),
};
writeFileSync(new URL("./2026-11-23-task-construction.json", import.meta.url), JSON.stringify(record, null, 1) + "\n");
console.log("packet_refusal:", record.packet_refusal, "| answer_refusal:", record.answer_refusal,
  "| admission:", Object.values(record.admission).map(a => a.code).join(","));
