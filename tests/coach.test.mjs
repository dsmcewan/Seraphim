// The coach (owner direction 2026-11-23): a seat from another lab coaches a builder's work before review. Who may
// coach follows the cross-lab rule; a coach never approves; every blocking finding is answered; disputes are carried;
// the loop is bounded; the record is a hash chain; the coach is a recorded contribution.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { validatorRefusal, admitCoach, packetRefusal, answerRefusal, runCoach, verifyLog, appendTo, PACKET_SCHEMA, MAX_ROUNDS } from "../coach/coach.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CLAUDE = { seat: "CLAUDE", lab: "ANTHROPIC", model: "example-anthropic-model" };
const CODEX = { seat: "CODEX", lab: "OPENAI", model: "example-openai-model" };
const AGY = { seat: "AGY", lab: "GOOGLE", model: "example-google-model" };
const h = c => c.repeat(64);
const finding = (id, severity = "blocking", more = {}) => ({ id, severity, claim: `claim ${id}`, evidence: "tests/x.test.mjs line 12", correction: "anchor the pattern", ...more });
const packet = (assessment, findings = [], unverified = []) => ({ schema: PACKET_SCHEMA, assessment, findings, unverified });
const answer = (ids, response = "addressed", sha = h("b")) => ({ work_sha256: sha, answers: ids.map(id => ({ id, response, reason: `${response} ${id}` })) });
const WORK = { id: "SCH-5", sha256: h("a") };
const script = (...packets) => { let i = 0; return async () => ({ model: CODEX.model, packet: packets[i++] }); };
const run = (o = {}) => runCoach({ work: WORK, builder: CLAUDE, coach: CODEX, now: () => 1795400000, ...o });

test("who may coach: another lab's model seat, never the builder, its lab, its lineage, or an unstated lab", () => {
  assert.equal(admitCoach({ builder: CLAUDE, coach: CODEX }).ok, true);
  assert.equal(admitCoach({ builder: CODEX, coach: AGY }).ok, true);
  const refused = [
    [{ builder: CLAUDE, coach: CLAUDE }, "SELF_REVIEW"],
    [{ builder: CLAUDE, coach: { ...CODEX, lab: "ANTHROPIC" } }, "PROVIDER_MONOCULTURE"],
    [{ builder: CLAUDE, coach: { ...CODEX, lab: undefined } }, "LAB_UNKNOWN"],
    [{ builder: { ...CLAUDE, lab: null }, coach: CODEX }, "LAB_UNKNOWN"],
    [{ builder: CLAUDE, coach: { ...CODEX, lab: "META" } }, "LAB_UNKNOWN"],
    [{ builder: { ...CLAUDE, lab: "LOCAL_VPC", lineage: "base-a" }, coach: { ...CODEX, lab: "LOCAL_VPC", lineage: "base-a" } }, "PROVIDER_MONOCULTURE"],
    [{ builder: CLAUDE, coach: { seat: "CONTROLLER", lab: "OPENAI", model: "m" } }, "NOT_A_REVIEWER"],
    [{ builder: CLAUDE, coach: { seat: "NOBODY", lab: "OPENAI", model: "m" } }, "UNKNOWN_SEAT"],
    [{ builder: CLAUDE, coach: { seat: "CODEX", lab: "OPENAI" } }, "SEAT_MALFORMED"],
  ];
  for (const [input, code] of refused) assert.equal(admitCoach(input).code, code, code);
});

test("a coach packet: three assessments, never approval; a blocking finding carries evidence and a correction", () => {
  assert.equal(packetRefusal(packet("proceed")), null);
  assert.equal(packetRefusal(packet("proceed", [finding("a1", "advisory", { evidence: null, correction: null })], ["did not run the Python cross-check"])), null);
  assert.equal(packetRefusal(packet("revise", [finding("b1")])), null);
  assert.equal(packetRefusal(packet("escalate", [finding("b1")])), null);
  const bad = {
    "accept": packet("accept"), "approve": packet("approve"), "proceed with a blocking finding": packet("proceed", [finding("b1")]),
    "revise with nothing blocking": packet("revise", [finding("a1", "advisory")]), "blocking without evidence": packet("revise", [finding("b1", "blocking", { evidence: null })]),
    "blocking without a correction": packet("revise", [finding("b1", "blocking", { correction: "" })]), "a repeated id": packet("revise", [finding("b1"), finding("b1")]),
    "an unknown severity": packet("revise", [finding("b1", "critical")]), "an extra field": { ...packet("proceed"), approved: true },
    "an extra finding field": packet("revise", [{ ...finding("b1"), approve: true }]), "another schema": { ...packet("proceed"), schema: "x" },
    "unverified not a list": { ...packet("proceed"), unverified: "none" }, "not an object": "proceed",
  };
  for (const [n, p] of Object.entries(bad)) assert.notEqual(packetRefusal(p), null, n);
});

test("the builder answers every blocking finding exactly once, addressed or disputed with a reason", () => {
  const fs = [finding("b1"), finding("b2")];
  assert.equal(answerRefusal(answer(["b1", "b2"]), fs), null);
  assert.equal(answerRefusal(answer(["b2", "b1"], "disputed"), fs), null);
  const bad = { "one unanswered": answer(["b1"]), "one invented": answer(["b1", "b2", "b3"]), "answered twice": answer(["b1", "b1"]),
    "no digest": { ...answer(["b1", "b2"]), work_sha256: "x" }, "ignored": { ...answer(["b1", "b2"]), answers: [{ id: "b1", response: "ignored", reason: "r" }, { id: "b2", response: "addressed", reason: "r" }] },
    "no reason": { ...answer(["b1", "b2"]), answers: [{ id: "b1", response: "disputed", reason: "" }, { id: "b2", response: "addressed", reason: "r" }] } };
  for (const [n, a] of Object.entries(bad)) assert.notEqual(answerRefusal(a, fs), null, n);
});

test("the loop: revise, an answer, then proceed; the coach is a recorded contribution; the log verifies", async () => {
  const dir = mkdtempSync(join(tmpdir(), "coach-")), log = join(dir, "coach.jsonl");
  const seen = [];
  const r = await run({ record: appendTo(log), coachTurn: async t => { seen.push(t); return { model: CODEX.model, packet: seen.length === 1 ? packet("revise", [finding("b1")]) : packet("proceed") }; }, builderTurn: async () => answer(["b1"]) });
  assert.equal(r.outcome, "proceed"); assert.equal(r.rounds, 2); assert.deepEqual(r.open, []); assert.deepEqual(r.disputed, []);
  assert.deepEqual(r.contributions, [{ purpose: "coach", seat: "CODEX", lab: "OPENAI", model: CODEX.model }]);
  assert.equal(seen[0].work_sha256, h("a")); assert.equal(seen[1].work_sha256, h("b"), "round 2 coaches the revised work");
  const text = readFileSync(log, "utf8");
  assert.deepEqual(text.trim().split("\n").map(l => JSON.parse(l).event), ["admitted", "packet", "answer", "packet"]);
  assert.equal(verifyLog(text).lines, 4);
  assert.equal(text, r.lines.join("\n") + "\n");
  const cli = f => spawnSync(process.execPath, [join(ROOT, "coach/coach.mjs"), "verify", f], { encoding: "utf8" });
  assert.equal(cli(log).status, 0);
  for (const [n, t] of Object.entries({ "an edited line": text.replace("claim b1", "claim b9"), "a dropped line": text.split("\n").filter((_, i) => i !== 1).join("\n"), "a torn tail": text.slice(0, -5), "reordered": (l => [l[0], l[2], l[1], l[3], ""].join("\n"))(text.split("\n")) })) {
    assert.throws(() => verifyLog(t), /COACH_LOG/, n);
    writeFileSync(log, t); assert.equal(cli(log).status, 1, n);
  }
});

test("a dispute is carried, not overruled; escalate and the round bound never become proceed", async () => {
  const d = await run({ coachTurn: script(packet("revise", [finding("b1"), finding("b2")]), packet("proceed")), builderTurn: async () => ({ work_sha256: h("b"), answers: [{ id: "b1", response: "addressed", reason: "fixed" }, { id: "b2", response: "disputed", reason: "the roadmap says otherwise" }] }) });
  assert.equal(d.outcome, "proceed");
  assert.deepEqual(d.disputed, [{ id: "b2", round: 1, reason: "the roadmap says otherwise", claim: "claim b2" }]);
  const e = await run({ coachTurn: script(packet("escalate", [finding("b1")])), builderTurn: async () => assert.fail("no answer after escalate") });
  assert.equal(e.outcome, "escalate"); assert.deepEqual(e.open.map(f => f.id), ["b1"]);
  let asked = 0;
  const u = await run({ coachTurn: async () => ({ model: CODEX.model, packet: packet("revise", [finding("b1")]) }), builderTurn: async () => { asked++; return answer(["b1"]); } });
  assert.equal(u.outcome, "unresolved"); assert.equal(u.rounds, MAX_ROUNDS); assert.equal(asked, MAX_ROUNDS - 1); assert.deepEqual(u.open.map(f => f.id), ["b1"]);
  await assert.rejects(run({ rounds: MAX_ROUNDS + 1, coachTurn: script(), builderTurn: async () => {} }), /COACH_INPUT/);
});

test("nothing is taken from a refused coach, packet, model or answer", async () => {
  const none = async () => assert.fail("no turn for a refused coach");
  const r = await run({ coach: { ...CODEX, lab: "ANTHROPIC" }, coachTurn: none, builderTurn: none });
  assert.equal(r.outcome, "refused"); assert.equal(r.code, "PROVIDER_MONOCULTURE"); assert.deepEqual(r.contributions, []);
  assert.equal(JSON.parse(r.lines[0]).event, "refused");
  const bad = await run({ coachTurn: script({ ...packet("proceed"), approved: true }), builderTurn: none });
  assert.equal(bad.outcome, "unresolved"); assert.equal(JSON.parse(bad.lines.at(-1)).event, "packet_refused");
  const other = await run({ coachTurn: async () => ({ model: "another-model", packet: packet("proceed") }), builderTurn: none });
  assert.equal(other.outcome, "unresolved"); assert.match(JSON.parse(other.lines.at(-1)).why, /answered by another-model/);
  const silent = await run({ coachTurn: script(packet("revise", [finding("b1"), finding("b2")]), packet("proceed")), builderTurn: async () => answer(["b1"]) });
  assert.equal(silent.outcome, "unresolved"); assert.deepEqual(silent.open.map(f => f.id), ["b1", "b2"]);
  await assert.rejects(run({ work: { id: "x", sha256: "nope" }, coachTurn: none, builderTurn: none }), /COACH_INPUT/);
});

test("rotation (EYE-D-COACH C1): the seat or lab that coached a piece of work never validates it", async () => {
  const agyCoached = (await run({ coach: AGY, coachTurn: async () => ({ model: AGY.model, packet: packet("proceed") }), builderTurn: async () => {} })).contributions;
  assert.equal(validatorRefusal({ validator: CODEX, contributions: agyCoached }).ok, true, "Agy coaches what Codex validates");
  assert.equal(validatorRefusal({ validator: AGY, contributions: agyCoached }).code, "COACH_VALIDATES");
  assert.equal(validatorRefusal({ validator: { seat: "AGY", lab: "XAI" }, contributions: agyCoached }).code, "COACH_VALIDATES", "the same seat, swapped to another lab");
  assert.equal(validatorRefusal({ validator: { seat: "CODEX", lab: "GOOGLE" }, contributions: agyCoached }).code, "COACH_VALIDATES", "another seat on the coach's lab");
  assert.equal(validatorRefusal({ validator: CODEX, contributions: [{ purpose: "coach", seat: "AGY", lab: null, model: "m" }] }).code, "LAB_UNKNOWN");
  assert.equal(validatorRefusal({ validator: { seat: "CODEX" }, contributions: [] }).code, "SEAT_MALFORMED");
  assert.equal(validatorRefusal({ validator: CODEX, contributions: [{ purpose: "implement", seat: "CODEX", lab: "OPENAI" }] }).ok, true, "this rule covers coaching only");
  assert.equal(validatorRefusal({ validator: CODEX, contributions: [] }).ok, true);
});
