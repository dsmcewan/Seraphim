// Self-reflection and specialized builder teams (owner direction 2026-11-23): a team answers what it could improve,
// with evidence from the work, and what alternatives it could try, each with a test. A reflection activates nothing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync, execFileSync } from "node:child_process";
import { TEAMS, teamOf, teamsFor, reflectionRefusal, mergeReflections, experimentsFrom, reflectionDigest, REFLECTION_SCHEMA, BOUNDS, QUESTIONS } from "../reflect/reflect.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const imp = (id, more = {}) => ({ id, observation: `The ${id} check ran only after the README was written.`, evidence: "commit feb006b", change: "Run it first.", ...more });
const alt = (id, more = {}) => ({ id, kind: "approach", approach: `Try ${id}.`, why: "It may find faults sooner.", test: "Faults found per 10,000 inputs.", cost: "hours", paths: ["tests/"], ...more });
const refl = (more = {}) => ({ schema: REFLECTION_SCHEMA, team: "schemas", work: { id: "SCH-REV-2", commit: "28b2837" }, went_well: ["Every break was caught."], improvements: [imp("i1")], alternatives: [alt("a1")], unverified: ["Not validated by another seat."], ...more });

test("every repository path that was built tonight belongs to exactly one specialist team", () => {
  assert.deepEqual(Object.keys(TEAMS), ["schemas", "gate", "ownership", "graph", "research", "seats"]);
  const cases = { "schemas/drafts/ledger_line.v1.json": "schemas", "tests/signed-bytes.test.mjs": "schemas", "proposals/acceptance-gate/gate.mjs": "gate", "proposals/router-allowlist/allowlist.mjs": "ownership", "proposals/roadmap-v1.2/CROSSWALK.md": "schemas",
    "graph/cli.mjs": "graph", "scripts/build-dashboard.mjs": "graph", "tests/dashboard.test.mjs": "graph", "research/optimize.mjs": "research", "coach/coach.mjs": "seats", "seats/ab.mjs": "seats", "reflect/reflect.mjs": "seats", "tests/reflect.test.mjs": "seats" };
  for (const [p, t] of Object.entries(cases)) assert.equal(teamOf(p), t, p);
  assert.equal(teamOf("README.md"), null); assert.equal(teamOf("pantheon/src/board/dag.mjs"), null, "the copied OPHANIM code is no team's to rebuild");
  assert.deepEqual(teamsFor(["seats/ab.mjs", "coach/coach.mjs", "schemas/drafts/README.md", "LICENSE"]), { teams: { seats: ["seats/ab.mjs", "coach/coach.mjs"], schemas: ["schemas/drafts/README.md"] }, unowned: ["LICENSE"] });
  // Every Seraphim-own source file tracked in these directories has a team.
  const own = execFileSync("git", ["ls-files", "schemas", "proposals", "graph", "research", "coach", "seats", "reflect", "scripts"], { cwd: ROOT, encoding: "utf8" }).trim().split("\n").filter(p => !p.startsWith("scripts/test-gates/"));
  for (const p of own) assert.notEqual(teamOf(p), null, p);
  for (const t of Object.values(TEAMS)) assert.ok(t.specialty.length > 20);
  assert.equal(QUESTIONS.length, 2);
});

test("an improvement needs evidence from the work, and an alternative needs a test: a mood is refused", () => {
  assert.deepEqual(reflectionRefusal(refl()), []);
  assert.deepEqual(reflectionRefusal(refl({ alternatives: [] })), [], "improvements alone");
  assert.deepEqual(reflectionRefusal(refl({ improvements: [], went_well: [] })), [], "alternatives alone");
  const bad = {
    "no evidence": refl({ improvements: [imp("i1", { evidence: "" })] }),
    "a resolution to be more careful": refl({ improvements: [imp("i1", { observation: "We should be more careful." })] }),
    "a change that is only 'improve'": refl({ improvements: [imp("i1", { change: "improve" })] }),
    "no change": refl({ improvements: [imp("i1", { change: "" })] }),
    "an alternative with no test": refl({ alternatives: [alt("a1", { test: "" })] }),
    "an alternative with no reason": refl({ alternatives: [alt("a1", { why: "" })] }),
    "an unknown kind": refl({ alternatives: [alt("a1", { kind: "rewrite" })] }),
    "an unbounded cost": refl({ alternatives: [alt("a1", { cost: "a quarter" })] }),
    "a path outside the repository": refl({ alternatives: [alt("a1", { paths: ["../other"] })] }),
    "answers neither question": refl({ improvements: [], alternatives: [] }),
    "too many improvements": refl({ improvements: Array.from({ length: BOUNDS.improvements + 1 }, (_, i) => imp(`i${i}`)) }),
    "too many alternatives": refl({ alternatives: Array.from({ length: BOUNDS.alternatives + 1 }, (_, i) => alt(`a${i}`)) }),
    "a repeated id": refl({ improvements: [imp("x")], alternatives: [alt("x")] }),
    "an unknown team": refl({ team: "everything" }),
    "no commit": refl({ work: { id: "SCH-REV-2", commit: "" } }),
    "an extra field": { ...refl(), approved: true },
    "an extra improvement field": refl({ improvements: [{ ...imp("i1"), activate: true }] }),
    "another schema": refl({ schema: "x" }),
    "unverified missing": (({ unverified, ...r }) => r)(refl()),
  };
  for (const [n, r] of Object.entries(bad)) assert.ok(reflectionRefusal(r).length > 0, n);
});

test("alternatives become experiment proposals: cheapest first, routed by kind, never activated, control-plane ones marked", () => {
  const r = refl({ alternatives: [alt("big", { cost: "days", kind: "research" }), alt("model", { kind: "model", cost: "a day", paths: [] }), alt("cone", { paths: ["OWNERSHIP.json", "tests/x"] })] });
  const ex = experimentsFrom(r);
  assert.deepEqual(ex.map(e => e.id), ["schemas/cone", "schemas/model", "schemas/big"]);
  for (const e of ex) { assert.equal(e.activation_authority, "NONE"); assert.equal(e.measure, "Faults found per 10,000 inputs."); assert.equal(e.work, "SCH-REV-2"); }
  assert.equal(ex[0].classification, "CONTROL_PLANE_PROPOSAL"); assert.deepEqual(ex[0].control_plane_paths, ["OWNERSHIP.json"]); assert.match(ex[0].needs, /The Eye/);
  assert.equal(ex[1].classification, "PROPOSAL"); assert.match(ex[1].runs_as, /seat A\/B test/);
  assert.match(ex[2].runs_as, /research team/); assert.deepEqual(ex[2].effort, { kind: "investigation", max_specialists: 8 });
  assert.match(experimentsFrom(refl())[0].runs_as, /^spike/);
  for (const p of ["controller/x.mjs", "telos/gate.mjs", "src/router/broker.ts", "router/allowlist.json", "schemas/frozen/a.json"]) assert.equal(experimentsFrom(refl({ alternatives: [alt("a1", { paths: [p] })] }))[0].classification, "CONTROL_PLANE_PROPOSAL", p);
  assert.equal(experimentsFrom(refl({ alternatives: [alt("a1", { paths: ["schemas/drafts/x.json", "src/routerx/y"] })] }))[0].classification, "PROPOSAL");
  assert.throws(() => experimentsFrom(refl({ alternatives: [alt("a1", { test: "" })] })), /REFLECTION_REFUSED/);
});

test("several members' reflections merge: the same point counts once and names who raised it", () => {
  const a = refl(), b = refl({ improvements: [imp("other", { observation: "  the I1 check ran only after the README was written " }), imp("i2")], alternatives: [alt("z", { approach: "try a1" }), alt("m", { kind: "model", approach: "try a1" })] });
  const m = mergeReflections([{ by: "CLAUDE", reflection: a }, { by: "CODEX", reflection: b }]);
  assert.equal(m.improvements.length, 2); assert.deepEqual(m.improvements[0].raised_by, ["CLAUDE", "CODEX"]); assert.deepEqual(m.improvements[1].raised_by, ["CODEX"]);
  assert.equal(m.alternatives.length, 2, "the same approach as another kind is a different alternative");
  assert.deepEqual(m.alternatives[0].raised_by, ["CLAUDE", "CODEX"]);
  assert.throws(() => mergeReflections([{ by: "AGY", reflection: refl({ team: "nobody" }) }]), /REFLECTION_REFUSED \(AGY\)/);
});

test("tonight's recorded reflections are valid, one per team, and the CLI agrees", () => {
  const file = join(ROOT, "docs/reflections/2026-11-23.json"), doc = JSON.parse(readFileSync(file, "utf8"));
  assert.deepEqual(doc.map(r => r.team), Object.keys(TEAMS));
  for (const r of doc) { assert.deepEqual(reflectionRefusal(r), [], r.team); assert.ok(r.improvements.length >= 1 && r.alternatives.length >= 1 && r.unverified.length >= 1, `${r.team} answers both questions and says what it could not verify`); }
  assert.match(reflectionDigest(doc[0]), /^[0-9a-f]{64}$/);
  assert.notEqual(reflectionDigest(doc[0]), reflectionDigest({ ...doc[0], unverified: [] }));
  const cp = doc.flatMap(r => experimentsFrom(r)).filter(e => e.classification === "CONTROL_PLANE_PROPOSAL");
  assert.deepEqual(cp.map(e => e.id), ["ownership/shared-cone"]);
  const cli = spawnSync(process.execPath, [join(ROOT, "reflect/reflect.mjs"), "check", file], { encoding: "utf8" });
  assert.equal(cli.status, 0); assert.equal(JSON.parse(cli.stdout).length, 6);
  assert.equal(spawnSync(process.execPath, [join(ROOT, "reflect/reflect.mjs"), "nonsense"], { encoding: "utf8" }).status, 2);
});

test("the second cycle of 2026-11-23 (the afternoon's work) is recorded, valid, and the CLI agrees", () => {
  const file = join(ROOT, "docs/reflections/2026-11-23-cycle-2.json"), doc = JSON.parse(readFileSync(file, "utf8"));
  assert.deepEqual(doc.map(r => r.team), ["schemas", "ownership", "research", "graph"], "one reflection per team whose work ended since the first cycle");
  for (const r of doc) {
    assert.deepEqual(reflectionRefusal(r), [], r.team);
    assert.ok(r.improvements.length >= 1 && r.alternatives.length >= 1 && r.unverified.length >= 1, `${r.team} answers both questions and says what it could not verify`);
    assert.ok(r.improvements.every(i => /[0-9a-f]{7}|\.(mjs|json|md)\b|line \d+|HTTP \d{3}/.test(i.evidence)), `${r.team}: each improvement cites a commit, a file or a line`);
  }
  assert.deepEqual(doc.flatMap(r => experimentsFrom(r)).filter(e => e.classification === "CONTROL_PLANE_PROPOSAL"), [], "no alternative touches the control plane");
  const cli = spawnSync(process.execPath, [join(ROOT, "reflect/reflect.mjs"), "check", file], { encoding: "utf8" });
  assert.equal(cli.status, 0); assert.equal(JSON.parse(cli.stdout).length, 4);
});

test("the third cycle of 2026-11-23 (EYE-D-REFLECT-2's delivery, reflected before review under RF1) is recorded and valid", () => {
  const file = join(ROOT, "docs/reflections/2026-11-23-cycle-3.json"), doc = JSON.parse(readFileSync(file, "utf8"));
  assert.deepEqual(doc.map(r => r.team), ["schemas", "ownership", "research", "graph"]);
  for (const r of doc) {
    assert.deepEqual(reflectionRefusal(r), [], r.team);
    assert.ok(r.improvements.length >= 1 && r.alternatives.length >= 1 && r.unverified.length >= 1, r.team);
    assert.ok(r.improvements.every(i => /[0-9a-f]{7}|\.(mjs|json|md)\b|line \d+|HTTP \d{3}/.test(i.evidence)), `${r.team}: each improvement cites a commit, a file or a line`);
  }
  assert.deepEqual(doc.flatMap(r => experimentsFrom(r)).filter(e => e.classification === "CONTROL_PLANE_PROPOSAL"), []);
  const cli = spawnSync(process.execPath, [join(ROOT, "reflect/reflect.mjs"), "check", file], { encoding: "utf8" });
  assert.equal(cli.status, 0); assert.equal(JSON.parse(cli.stdout).length, 4);
});

test("the fourth cycle of 2026-11-23 (SCH-DATE-REAL and EXP-PYTHON-GRAMMAR, before review under RF1) is recorded and valid", () => {
  const file = join(ROOT, "docs/reflections/2026-11-23-cycle-4.json"), doc = JSON.parse(readFileSync(file, "utf8"));
  assert.deepEqual(doc.map(r => r.team), ["schemas"]);
  for (const r of doc) {
    assert.deepEqual(reflectionRefusal(r), [], r.team);
    assert.ok(r.improvements.length >= 1 && r.alternatives.length >= 1 && r.unverified.length >= 1, r.team);
    assert.ok(r.improvements.every(i => /[0-9a-f]{7}|\.(mjs|json|md)\b|line \d+|HTTP \d{3}/.test(i.evidence)), `${r.team}: each improvement cites a commit, a file or a line`);
  }
  const cli = spawnSync(process.execPath, [join(ROOT, "reflect/reflect.mjs"), "check", file], { encoding: "utf8" });
  assert.equal(cli.status, 0); assert.equal(JSON.parse(cli.stdout).length, 1);
});

test("the fifth cycle of 2026-11-23 (EXP-REPLAY-TEST, before review under RF1) is recorded and valid", () => {
  const file = join(ROOT, "docs/reflections/2026-11-23-cycle-5.json"), doc = JSON.parse(readFileSync(file, "utf8"));
  assert.deepEqual(doc.map(r => r.team), ["graph"]);
  for (const r of doc) {
    assert.deepEqual(reflectionRefusal(r), [], r.team);
    assert.ok(r.improvements.length >= 1 && r.alternatives.length >= 1 && r.unverified.length >= 1, r.team);
    assert.ok(r.improvements.every(i => /[0-9a-f]{7}|\.(mjs|json|md)\b|line \d+|HTTP \d{3}/.test(i.evidence)), `${r.team}: each improvement cites a commit, a file or a line`);
  }
  const cli = spawnSync(process.execPath, [join(ROOT, "reflect/reflect.mjs"), "check", file], { encoding: "utf8" });
  assert.equal(cli.status, 0); assert.equal(JSON.parse(cli.stdout).length, 1);
});
