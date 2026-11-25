// scripts/candidate-gate.mjs: a host pushes a candidate only when its changes stay in the write cone and the suite passes.
import test from "node:test";
import assert from "node:assert/strict";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, cpSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { outsideCone, gateVerdict } from "../scripts/candidate-gate.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

test("a path is in the cone only by exact file or by a directory entry ending in a slash", () => {
  assert.deepEqual(outsideCone(["scripts/board.mjs", "tests/a.test.mjs"], ["scripts/board.mjs", "tests/"]), []);
  assert.deepEqual(outsideCone(["scripts/board.mjs.bak", "scripts/x.mjs", "testsx/a"], ["scripts/board.mjs", "tests/"]), ["scripts/board.mjs.bak", "scripts/x.mjs", "testsx/a"]);
  assert.deepEqual(outsideCone(["tests"], ["tests/"]), ["tests"]);
});

test("the verdict: in the cone with a green suite passes; each failure is named", () => {
  assert.deepEqual(gateVerdict({ changed: ["a.mjs"], cone: ["a.mjs"], suite: { ran: true, exit: 0 } }), { ok: true, reasons: [] });
  assert.deepEqual(gateVerdict({ changed: ["a.mjs"], cone: ["a.mjs"], suite: null }), { ok: true, reasons: [] });
  const red = gateVerdict({ changed: ["a.mjs"], cone: ["a.mjs"], suite: { ran: true, exit: 1 } });
  assert.equal(red.ok, false); assert.deepEqual(red.reasons, ["npm test failed (exit 1)"]);
  const out = gateVerdict({ changed: ["a.mjs", "PROVENANCE.json"], cone: ["a.mjs"], suite: { ran: true, exit: 0 } });
  assert.deepEqual(out.reasons, ["changed outside the write cone: PROVENANCE.json"]);
  assert.deepEqual(gateVerdict({ changed: [], cone: ["a.mjs"], suite: null }).reasons, ["the candidate changes no file"]);
  assert.deepEqual(gateVerdict({ changed: ["a.mjs"], cone: [], suite: null }).reasons, ["no write cone was given", "changed outside the write cone: a.mjs"]);
});

test("the command refuses bad usage and an unknown base without running the suite", () => {
  const run = (...a) => spawnSync(process.execPath, [join(ROOT, "scripts", "candidate-gate.mjs"), ...a], { encoding: "utf8" });
  assert.equal(run().status, 2);
  assert.equal(run("--base", "HEAD").status, 2);
  const bad = run("--base", "no-such-rev-xyz", "--cone", "a.mjs", "--skip-suite");
  assert.equal(bad.status, 1);
  assert.match(JSON.parse(bad.stdout).reasons[0], /git cannot compare with no-such-rev-xyz/);
});

// A real throwaway repository holding a copy of the gate, so the command's own git calls are exercised.
function repoWithGate() {
  const d = mkdtempSync(join(tmpdir(), "gate-")), g = (...a) => spawnSync("git", ["-C", d, ...a], { encoding: "utf8" });
  for (const a of [["init", "-q"], ["config", "user.email", "t@example.invalid"], ["config", "user.name", "t"]]) g(...a);
  mkdirSync(join(d, "scripts")); cpSync(join(ROOT, "scripts", "candidate-gate.mjs"), join(d, "scripts", "candidate-gate.mjs"));
  writeFileSync(join(d, "protected.txt"), "a file outside the cone\n".repeat(20)); writeFileSync(join(d, "cone.txt"), "in the cone\n");
  g("add", "."); g("commit", "-qm", "base");
  const base = g("rev-parse", "HEAD").stdout.trim();
  const gate = (...a) => spawnSync(process.execPath, [join(d, "scripts", "candidate-gate.mjs"), "--base", base, "--skip-suite", ...a], { encoding: "utf8" });
  return { d, g, gate };
}

test("on a real repository: a change inside the cone passes, and one outside is named", () => {
  const { d, g, gate } = repoWithGate();
  writeFileSync(join(d, "cone.txt"), "changed\n"); g("commit", "-qam", "candidate");
  const ok = gate("--cone", "cone.txt");
  assert.equal(ok.status, 0, ok.stdout); assert.deepEqual(JSON.parse(ok.stdout).changed, ["cone.txt"]);
  writeFileSync(join(d, "protected.txt"), "edited\n"); g("commit", "-qam", "outside");
  const out = gate("--cone", "cone.txt");
  assert.equal(out.status, 1); assert.deepEqual(JSON.parse(out.stdout).reasons, ["changed outside the write cone: protected.txt"]);
});

test("a file moved from outside the cone into it is refused: the removal outside is not hidden by rename detection", () => {
  const { g, gate } = repoWithGate();
  g("mv", "protected.txt", "cone2.txt"); g("commit", "-qm", "move a protected file into the cone");
  const r = gate("--cone", "cone2.txt");
  assert.equal(r.status, 1, r.stdout);
  const v = JSON.parse(r.stdout);
  assert.deepEqual(v.changed.sort(), ["cone2.txt", "protected.txt"]);
  assert.deepEqual(v.reasons, ["changed outside the write cone: protected.txt"]);
});

test("an uncommitted change to a tracked file is refused, and a suite that fails or does not end is named", () => {
  const { d, g, gate } = repoWithGate();
  writeFileSync(join(d, "cone.txt"), "changed\n"); g("commit", "-qam", "candidate"); writeFileSync(join(d, "cone.txt"), "left uncommitted\n");
  const r = gate("--cone", "cone.txt");
  assert.equal(r.status, 1); assert.deepEqual(JSON.parse(r.stdout).reasons, ["uncommitted changes to tracked files: cone.txt"]);
  assert.deepEqual(gateVerdict({ changed: ["a"], cone: ["a"], suite: { ran: true, exit: -1, timed_out: true, limit_s: 5 } }).reasons, ["npm test did not finish within 5 s"]);
  assert.equal(spawnSync(process.execPath, [join(ROOT, "scripts", "candidate-gate.mjs"), "--base", "HEAD", "--cone", "a", "--suite-timeout", "x"], { encoding: "utf8" }).status, 2);
});
