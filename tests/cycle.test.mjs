// scripts/cycle.mjs: the cycle check reports whether reflection, coaching and evaluation are keeping up, fails only on
// a broken record, and never treats an empty or unverifiable record as coverage.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { cycleReport, ticketOfResult, gather, DEFAULTS } from "../scripts/cycle.mjs";
import { runCoach } from "../coach/coach.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const good = JSON.parse(readFileSync(join(ROOT, "docs/reflections/2026-11-24-cycle-9-board.json"), "utf8"));
const base = { reflections: [{ path: "docs/reflections/a.json", docs: good }], commits_since_reflection: 3 };

test("a valid, recent reflection is not due; one past the limit is; none at all is", () => {
  assert.deepEqual(cycleReport({ ...base }).due.filter(d => d.startsWith("reflection")), []);
  const late = cycleReport({ ...base, commits_since_reflection: DEFAULTS.reflect_every + 1 });
  assert.match(late.due.find(d => d.startsWith("reflection")), /41 commits since the newest one \(limit 40\)/);
  assert.equal(late.ok, true);
  assert.match(cycleReport({}).due[0], /reflection: none recorded/);
  assert.match(cycleReport({ ...base, commits_since_reflection: null }).due[0], /could not be counted/);
});

test("an invalid reflection, or a file that is not one, is BROKEN and names the file", () => {
  const bad = structuredClone(good[0]); delete bad.improvements;
  const r = cycleReport({ reflections: [{ path: "docs/reflections/bad.json", docs: [bad] }, { path: "docs/reflections/junk.json", docs: null }], commits_since_reflection: 0 });
  assert.equal(r.ok, false);
  assert.equal(r.reflection.valid, 0);
  assert.ok(r.broken.some(b => b.startsWith("reflection docs/reflections/bad.json: ")));
  assert.ok(r.broken.some(b => b.startsWith("reflection docs/reflections/junk.json: not a JSON reflection")));
});

test("coaching: no log, an empty log and a refusal-only log are not coverage; a torn log is BROKEN; a real round counts and ages", async () => {
  const none = "coaching: no verified coach log with a coach round in this tree";
  assert.ok(cycleReport({ ...base }).due.includes(none));
  assert.ok(cycleReport({ ...base, coach_logs: [{ path: "x/coach-log.jsonl", text: "", commits_since: 0 }] }).due.includes(none));
  const torn = cycleReport({ ...base, coach_logs: [{ path: "x/coach-log.jsonl", text: "{\"a\":1}", commits_since: 0 }] });
  assert.equal(torn.ok, false);
  assert.match(torn.broken[0], /^coach log x\/coach-log\.jsonl: COACH_LOG/);
  // logs written by the coach module itself: one it refused (the same lab on both sides), one with a round that says proceed
  const work = { id: "T", commit: "0".repeat(40), sha256: "0".repeat(64) }, packet = { schema: "seraphim.coach-packet/v1", assessment: "proceed", findings: [], unverified: ["nothing was run"] };
  const log = async (builder, coach) => { const lines = []; const out = await runCoach({ work, builder, coach, coachTurn: async () => ({ model: coach.model, packet }), builderTurn: async () => ({ answers: [] }), record: l => lines.push(l), now: () => 1 }); return { out, text: lines.join("\n") + "\n" }; };
  const refused = await log({ seat: "CLAUDE", lab: "ANTHROPIC", model: "a" }, { seat: "CLAUDE", lab: "ANTHROPIC", model: "b" });
  assert.equal(refused.out.outcome, "refused");
  const r = cycleReport({ ...base, coach_logs: [{ path: "x/coach-log.jsonl", text: refused.text, commits_since: 0 }] });
  assert.equal(r.ok, true); assert.equal(r.coaching.logs[0].rounds, 0); assert.ok(r.due.includes(none));
  const real = await log({ seat: "CODEX", lab: "OPENAI", model: "m" }, { seat: "AGY", lab: "GOOGLE", model: "g" });
  assert.equal(real.out.outcome, "proceed");
  const fresh = cycleReport({ ...base, coach_logs: [{ path: "x/coach-log.jsonl", text: real.text, commits_since: 2 }] });
  assert.deepEqual(fresh.due.filter(d => d.startsWith("coaching")), []);
  assert.equal(fresh.coaching.logs[0].rounds, 1);
  assert.equal(fresh.coaching.commits_since_newest, 2);
  const stale = cycleReport({ ...base, coach_logs: [{ path: "x/coach-log.jsonl", text: real.text, commits_since: DEFAULTS.coach_every + 5 }] });
  assert.match(stale.due.find(d => d.startsWith("coaching")), /85 commits since the newest coach log \(limit 80\)/);
});

test("evaluation: a done validation ticket with no result is due; a result for no ticket is BROKEN; offers are counted", () => {
  const tickets = [{ key: "VAL-A", state: "done" }, { key: "VAL-B", state: "done" }, { key: "VAL-C", state: "blocked" }, { key: "VAL-D", state: "cancelled" },
    { key: "FIX-X", state: "offered_review" }, { key: "T2", state: "blocked" }];
  const r = cycleReport({ ...base, tickets, results: ["VAL-A-round-1", "VAL-A-round-2", "FIX-X-gate-round-1", "VAL-GONE-round-1"] });
  assert.deepEqual(r.evaluation.done_without_result, ["VAL-B"]);
  assert.ok(r.due.includes("evaluation: VAL-B is done on the board with no recorded result"));
  assert.deepEqual(r.broken, ["validation result VAL-GONE-round-1: no ticket VAL-GONE on the board"]);
  assert.equal(r.ok, false);
  assert.deepEqual(r.evaluation.offered, ["FIX-X"]);
  assert.equal(r.evaluation.validation_open, 1);
  assert.equal(r.evaluation.board.blocked, 2);
  assert.equal(ticketOfResult("SHARED-CHECKER-FIX-gate-round-1"), "SHARED-CHECKER-FIX");
  assert.equal(ticketOfResult("VAL-ENGINE-FIX-round-2"), "VAL-ENGINE-FIX");
});

test("on this repository the check runs, every recorded reflection is valid and nothing is broken", () => {
  const rep = cycleReport(gather(ROOT));
  assert.deepEqual(rep.broken, []);
  assert.ok(rep.reflection.valid >= 1);
  assert.ok(rep.evaluation.board.tickets > 0);
});

test("the command: exit 0 with due items, exit 1 under --strict, exit 2 on bad usage, and it writes nothing", () => {
  const dir = mkdtempSync(join(tmpdir(), "cycle-")); mkdirSync(join(dir, "docs", "reflections"), { recursive: true }); mkdirSync(join(dir, "scripts"));
  writeFileSync(join(dir, "docs", "reflections", "2026-01-01.json"), JSON.stringify(good));
  writeFileSync(join(dir, "scripts", "board.mjs"), "console.log(JSON.stringify({ groups: { g: [{ key: 'T1', state: 'offered_review' }] } }));\n");
  const run = (...a) => spawnSync(process.execPath, [join(ROOT, "scripts", "cycle.mjs"), ...a], { encoding: "utf8" });
  const plain = run("check", "--root", dir);
  assert.equal(plain.status, 0, plain.stderr);
  assert.match(plain.stdout, /DUE {5}coaching: no verified coach log with a coach round/);
  assert.match(plain.stdout, /evaluation {2}1 ticket\(s\) offered for review/);
  assert.equal(run("check", "--root", dir, "--strict").status, 1);
  assert.equal(JSON.parse(run("check", "--root", dir, "--json").stdout).schema, "seraphim.cycle-report/v1");
  assert.equal(run("nope").status, 2);
  assert.equal(run("check", "--reflect-every", "x").status, 2);
});
