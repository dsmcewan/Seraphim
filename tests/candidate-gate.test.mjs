// scripts/candidate-gate.mjs: a host pushes a candidate only when its changes stay in the write cone and the suite passes.
import test from "node:test";
import assert from "node:assert/strict";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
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
