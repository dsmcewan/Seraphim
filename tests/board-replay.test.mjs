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
const hasBase = () => { try { execFileSync("git", ["-C", REPO, "cat-file", "-e", `${BASE}^{commit}`]); return true; } catch { return false; } };

test("the plan: every board write since the base's ref, in the board's own order, matched to exactly one import file", () => {
  assert.ok(hasBase(), `this test needs the repository's history back to ${BASE}`);
  const plan = replayPlan({ repo: REPO, from: BASE });
  assert.deepEqual(plan.problems, []);
  assert.ok(plan.steps.length >= 23, `${plan.steps.length} writes`);
  assert.ok(plan.steps.some(s => s.file === "board/bug-report-2026-11-23.json"), "the write whose file was committed on the base, not the branch, is in the plan");
  assert.equal(new Set(plan.steps.map(s => s.file)).size, plan.steps.length, "no file is applied twice");
});

test("the measure: the board rebuilt from the base's ref and the plan equals the committed board, ticket for ticket", () => {
  const dir = mkdtempSync(join(tmpdir(), "board-replay-"));
  try {
    const plan = replayPlan({ repo: REPO, from: BASE });
    const r = rebuild({ repo: REPO, plan, dir });
    assert.deepEqual(r.failures, [], "every file replays");
    const committed = boardItems(join(REPO, "board/store")), rebuilt = boardItems(r.root);
    assert.ok(committed.length >= 150);
    assert.deepEqual(compareBoards(committed, rebuilt), []);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("a difference is reported, naming the ticket and the field; a write with no import file is a problem in the plan", () => {
  const a = [{ key: "A", state: "ready", cid: "x" }, { key: "B", state: "done", cid: "y" }];
  assert.deepEqual(compareBoards(a, [{ key: "A", state: "active", cid: "z" }, { key: "C", state: "done", cid: "w" }]), [
    { key: "A", kind: "differs", fields: ["cid", "state"] }, { key: "B", kind: "missing" }, { key: "C", kind: "extra" }]);
  const dir = mkdtempSync(join(tmpdir(), "board-replay-cli-"));
  try {
    // A real write with no import file: the CLI's update, on a copy of the store.
    const copy = join(dir, "copy");
    execFileSync("cp", ["-r", join(REPO, "board/store"), copy]);
    execFileSync(process.execPath, [join(REPO, "scripts/board.mjs"), "update", "--key", "EYE-D-REPLAY", "--detail", "changed with the CLI"],
      { env: { ...process.env, SERAPHIM_BOARD_ROOT: copy, SERAPHIM_NO_DASHBOARD: "1" }, stdio: "ignore" });
    const writes = replayPlan({ repo: REPO, from: BASE, store: copy });
    assert.match(JSON.stringify(writes.problems), /no import file/);
    assert.match(JSON.stringify(writes.problems), /update EYE-D-REPLAY/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
