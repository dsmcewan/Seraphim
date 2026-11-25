// EXP-REPLAY-TEST (reflection cycle 3, graph/replay-test; The Eye's decision EYE-D-REPLAY). The check-in rebuilds the
// board after the base moves: it starts from the base's board ref and re-runs this branch's board writes. Nothing had
// shown that this gives the board back. scripts/board-replay.mjs takes the board's own history from the base's ref to
// the head, matches each write to the import file that made it (by the write's message), replays the files in that
// order on a copy of the store, and compares the result with the committed board, ticket by ticket.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { replayPlan, rebuild, compareBoards, boardItems } from "../scripts/board-replay.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// The base this branch merged (ccr-731cf5c5-fu8h7g at 0676e71). Its board ref is where this branch's writes start.
const BASE = "0676e717a9adc0ead6244fc090a642cc7ff84f0b";

export function resolveBase(repo = REPO, onMissing = console.log) {
  const env = process.env.BOARD_REPLAY_BASE || process.env.SERAPHIM_BOARD_REPLAY_BASE;
  if (env) {
    try {
      execFileSync("git", ["-C", repo, "cat-file", "-e", `${env}^{commit}`], { stdio: "ignore" });
      return env;
    } catch {}
  }
  for (const ref of [
    "refs/remotes/origin/HEAD", "origin/HEAD",
    "refs/remotes/origin/main", "origin/main",
    "refs/remotes/origin/master", "origin/master"
  ]) {
    try {
      const mb = execFileSync("git", ["-C", repo, "merge-base", "HEAD", ref], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
      if (mb) {
        execFileSync("git", ["-C", repo, "cat-file", "-e", `${mb}^{commit}`], { stdio: "ignore" });
        return mb;
      }
    } catch {}
  }
  try {
    execFileSync("git", ["-C", repo, "cat-file", "-e", `${BASE}^{commit}`], { stdio: "ignore" });
    return BASE;
  } catch {}
  if (typeof onMissing === "function") {
    onMissing(`Board replay base commit ${BASE} is missing; fetch it with 'git fetch origin ${BASE}' to run the replay measure.`);
  }
  return null;
}

const hasBase = () => resolveBase(REPO) !== null;

test("the plan: every board write since the base's ref, in the board's own order, matched to exactly one import file", (t) => {
  const base = resolveBase(REPO);
  if (!base) {
    t.skip(`missing base commit ${BASE}`);
    return;
  }
  const plan = replayPlan({ repo: REPO, from: base });
  assert.deepEqual(plan.problems, []);
  assert.ok(plan.steps.length >= 23, `${plan.steps.length} writes`);
  assert.ok(plan.steps.some(s => s.file === "board/bug-report-2026-11-23.json"), "the write whose file was committed on the base, not the branch, is in the plan");
  assert.equal(new Set(plan.steps.map(s => s.file)).size, plan.steps.length, "no file is applied twice");
});

test("the measure: the board rebuilt from the base's ref and the plan equals the committed board, ticket for ticket", (t) => {
  const base = resolveBase(REPO);
  if (!base) {
    t.skip(`missing base commit ${BASE}`);
    return;
  }
  const dir = mkdtempSync(join(tmpdir(), "board-replay-"));
  try {
    const plan = replayPlan({ repo: REPO, from: base });
    const r = rebuild({ repo: REPO, plan, dir });
    assert.deepEqual(r.failures, [], "every file replays");
    const committed = boardItems(join(REPO, "board/store")), rebuilt = boardItems(r.root);
    assert.ok(committed.length >= 150);
    assert.deepEqual(compareBoards(committed, rebuilt), []);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("a difference is reported, naming the ticket and the field; a write with no import file is a problem in the plan", (t) => {
  const a = [{ key: "A", state: "ready", cid: "x" }, { key: "B", state: "done", cid: "y" }];
  assert.deepEqual(compareBoards(a, [{ key: "A", state: "active", cid: "z" }, { key: "C", state: "done", cid: "w" }]), [
    { key: "A", kind: "differs", fields: ["cid", "state"] }, { key: "B", kind: "missing" }, { key: "C", kind: "extra" }]);
  const dir = mkdtempSync(join(tmpdir(), "board-replay-cli-"));
  try {
    const base = resolveBase(REPO);
    if (!base) {
      t.skip(`missing base commit ${BASE}`);
      return;
    }
    // A real write with no import file: the CLI's update, on a copy of the store.
    const copy = join(dir, "copy");
    execFileSync("cp", ["-r", join(REPO, "board/store"), copy]);
    execFileSync(process.execPath, [join(REPO, "scripts/board.mjs"), "update", "--key", "EYE-D-REPLAY", "--detail", "changed with the CLI"],
      { env: { ...process.env, SERAPHIM_BOARD_ROOT: copy, SERAPHIM_NO_DASHBOARD: "1" }, stdio: "ignore" });
    const writes = replayPlan({ repo: REPO, from: base, store: copy });
    assert.match(JSON.stringify(writes.problems), /no import file/);
    assert.match(JSON.stringify(writes.problems), /update EYE-D-REPLAY/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("base: a clone made with --depth 1 reports the missing base in one sentence and does not fail the suite for an unrelated reason", () => {
  const dir = mkdtempSync(join(tmpdir(), "shallow-clone-"));
  try {
    execFileSync("git", ["clone", "--depth", "1", `file://${REPO}`, dir], { stdio: "ignore" });
    const reported = [];
    const base = resolveBase(dir, (msg) => reported.push(msg));
    assert.equal(base, null, "shallow clone should have no reachable base");
    assert.equal(reported.length, 1, "reports missing base in one sentence");
    assert.match(reported[0], new RegExp(BASE));
    assert.match(reported[0], /git fetch/);
    assert.equal(reported[0].trim().split("\n").length, 1, "exactly one sentence");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("base: the environment override names a commit that exists and the replay measure runs against it", () => {
  const head = execFileSync("git", ["-C", REPO, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  const prevEnv = process.env.BOARD_REPLAY_BASE;
  try {
    process.env.BOARD_REPLAY_BASE = head;
    const base = resolveBase(REPO);
    assert.equal(base, head, "resolveBase should return the environment override");
    const plan = replayPlan({ repo: REPO, from: base });
    assert.ok(plan, "replay plan runs against the override commit");
  } finally {
    if (prevEnv !== undefined) process.env.BOARD_REPLAY_BASE = prevEnv;
    else delete process.env.BOARD_REPLAY_BASE;
  }
});

test("deleting an import file from the branch makes the replay measure fail", () => {
  const dir = mkdtempSync(join(tmpdir(), "board-replay-delete-import-"));
  try {
    execFileSync("git", ["clone", "--shared", REPO, dir], { stdio: "ignore" });
    const target = join(dir, "board/bug-report-2026-11-23.json");
    rmSync(target);
    const base = resolveBase(REPO);
    assert.ok(base, "base commit must be available");
    const plan = replayPlan({ repo: dir, from: base });
    assert.ok(plan.problems.length > 0, "plan must report problems when import file is deleted");
    assert.ok(plan.problems.some(p => p.code === "NO_FILE"), "problem code should be NO_FILE");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
