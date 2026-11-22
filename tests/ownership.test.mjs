// The write-cone proposal (proposals/ownership/): roadmap section 2 encoded as data, and a verifier that refuses
// any change outside the authoring seat's cone, any write to the control plane by a non-Eye seat, any non-append
// change by AGY, and any self-review.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, realpathSync, rmSync, chmodSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync, spawnSync } from "node:child_process";
import { loadOwnership, checkCone, checkReview, changesBetween, DEFAULT_OWNERSHIP } from "../proposals/ownership/cone-check.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CLI = join(ROOT, "proposals/ownership/cone-check.mjs");
const own = loadOwnership();
const codes = r => r.violations.map(v => v.code);
const one = (seat, status, path, opts) => checkCone(own, seat, [{ status, path }], opts);

test("the proposal encodes roadmap v1.1 section 2 exactly", () => {
  const s = own.seats;
  assert.match(own.source, /ROADMAP_v1\.1\.md/);
  assert.deepEqual(s.CODEX.write, ["src/kernel/", "src/crypto/", "src/leases/", "src/router/", "src/pdp/", "src/telemetry/", "src/vault/", "cli/"]);
  assert.deepEqual(s.CODEX.forbid, ["controller/", "OWNERSHIP.json", "telos/", "policy/packs/", "src/reports/", ".ledger/"]);
  assert.deepEqual(s.CLAUDE.write, ["src/policy-compiler/", "src/rmf/", "src/reports/", "src/voi/", "schemas/drafts/", "docs/sop/"]);
  assert.deepEqual(s.CLAUDE.forbid, ["controller/", "OWNERSHIP.json", "telos/", ".ledger/", "src/kernel/", "src/crypto/", "src/router/"]);
  assert.deepEqual(s.AGY.write, ["reviews/packets/", "challenges/fixtures/"]);
  assert.deepEqual(s.AGY.forbid, ["src/", "cli/", "controller/", "OWNERSHIP.json", "telos/", ".ledger/"]);
  assert.deepEqual(s.CONTROLLER.write, [".ledger/append.jsonl", "cas/sha256/", "state.sqlite"]);
  assert.deepEqual(s.EYE.write, ["OWNERSHIP.json", "controller/", "telos/", "schemas/frozen/", "router/allowlist.json"]);
  assert.deepEqual(own.control_plane, ["controller/", "telos/", "OWNERSHIP.json", "schemas/frozen/", "router/allowlist.json"]);
  assert.deepEqual(own.self_repair.triggers, ["src/router/", "controller/", "telos/", "router/allowlist.json"]);
  assert.deepEqual(own.cross_lab.labs, ["OPENAI", "ANTHROPIC", "GOOGLE", "XAI", "LOCAL_VPC"]);
  assert.equal(own.activation_authority, "NONE");
  assert.deepEqual(Object.entries(s).filter(([, v]) => v.may_approve).map(([k]) => k), ["EYE"]);
});

test("v1.1 router lock: CODEX may change src/router/, but the change is quarantined as a control-plane proposal", () => {
  const r = checkCone(own, "CODEX", [{ status: "M", path: "src/router/dynamic-model-broker.ts" }]);
  assert.equal(r.ok, true);
  assert.equal(r.classification, "CONTROL_PLANE_PROPOSAL");
  assert.equal(r.activation_authority, "NONE");
  assert.equal(checkCone(own, "CODEX", [{ status: "M", path: "src/crypto/identity-chain.ts" }]).classification, "IN_CONE");
  assert.deepEqual(codes(one("CLAUDE", "M", "src/router/x.ts")), ["FORBIDDEN"]);
  assert.deepEqual(codes(one("CODEX", "M", "router/allowlist.json")), ["CONTROL_PLANE"]);
  assert.deepEqual(codes(one("EYE", "M", "router/allowlist.json")), []);
});

test("v1.1 cross-lab rule: same lab or same weight lineage is refused; a missing lab is refused, not assumed", () => {
  const rev = (labs, extra = {}) => checkReview(own, "CODEX", "CLAUDE", { authorLab: labs[0], reviewerLab: labs[1], ...extra });
  assert.equal(rev(["OPENAI", "ANTHROPIC"]).code, "MAY_REVIEW");
  assert.equal(rev(["OPENAI", "OPENAI"]).code, "PROVIDER_MONOCULTURE", "a swapped-in seat on the author's lab");
  assert.equal(rev(["LOCAL_VPC", "LOCAL_VPC"]).code, "PROVIDER_MONOCULTURE");
  assert.equal(rev(["OPENAI", "ANTHROPIC"], { authorLineage: "base-x", reviewerLineage: "base-x" }).code, "PROVIDER_MONOCULTURE");
  assert.equal(rev(["OPENAI", "ANTHROPIC"], { authorLineage: "base-x", reviewerLineage: "base-y" }).code, "MAY_REVIEW");
  assert.equal(rev([null, "ANTHROPIC"]).code, "LAB_UNKNOWN");
  assert.equal(rev(["OPENAI", null]).code, "LAB_UNKNOWN");
  assert.equal(rev(["OPENAI", "META"]).code, "LAB_UNKNOWN");
  assert.equal(checkReview(own, "CLAUDE", "AGY", { authorLab: "ANTHROPIC", reviewerLab: "ANTHROPIC" }).code, "PROVIDER_MONOCULTURE", "the challenger pool too");
  assert.equal(checkReview(own, "CLAUDE", "EYE", { approve: true }).code, "MAY_APPROVE", "The Eye is not a lab");
});

test("each seat may change its own cone", () => {
  for (const [seat, path] of [["CODEX", "src/crypto/identity-chain.ts"], ["CODEX", "cli/telos-freeze.ts"], ["CLAUDE", "src/policy-compiler/mandate-envelope.ts"],
    ["CLAUDE", "schemas/drafts/x.json"], ["CLAUDE", "docs/sop/ab1405-registry-sop.md"], ["CONTROLLER", ".ledger/append.jsonl"], ["CONTROLLER", "cas/sha256/ab/cd"],
    ["EYE", "OWNERSHIP.json"], ["EYE", "schemas/frozen/ledger_line.v1.json"], ["EYE", "telos/pin"]]) {
    for (const st of seat === "CONTROLLER" ? ["A", "M"] : ["A", "M", "D", "T"]) assert.deepEqual(codes(one(seat, st, path)), [], `${seat} ${st} ${path}`);
  }
  assert.deepEqual(codes(one("AGY", "A", "reviews/packets/att-1/finding.json")), []);
});

test("forbidden paths win, other seats' cones and the control plane are refused, default is deny", () => {
  const cases = [
    ["CODEX", "src/reports/ab1405-compiler.ts", "FORBIDDEN"], ["CODEX", "controller/run.ts", "FORBIDDEN"], ["CODEX", ".ledger/append.jsonl", "FORBIDDEN"],
    ["CODEX", "policy/packs/p.json", "FORBIDDEN"], ["CODEX", "OWNERSHIP.json", "FORBIDDEN"], ["CODEX", "src/policy-compiler/x.ts", "NOT_IN_CONE"],
    ["CODEX", "schemas/frozen/x.json", "CONTROL_PLANE"], ["CLAUDE", "src/kernel/x.ts", "FORBIDDEN"], ["CLAUDE", "src/crypto/x.ts", "FORBIDDEN"],
    ["CLAUDE", "telos/pin", "FORBIDDEN"], ["CLAUDE", "schemas/frozen/x.json", "CONTROL_PLANE"], ["CLAUDE", "src/leases/x.ts", "NOT_IN_CONE"],
    ["CLAUDE", "tests/x.test.mjs", "NOT_IN_CONE"], ["CLAUDE", "board/store/refs/board/seraphim", "NOT_IN_CONE"], ["CLAUDE", "docs/BOARD.md", "NOT_IN_CONE"],
    ["AGY", "src/kernel/x.ts", "FORBIDDEN"], ["AGY", "cli/x", "FORBIDDEN"], ["AGY", "schemas/drafts/x.json", "NOT_IN_CONE"],
    ["CONTROLLER", "src/kernel/x.ts", "NOT_IN_CONE"], ["CONTROLLER", "controller/x", "CONTROL_PLANE"],
    ["EYE", "src/kernel/x.ts", "NOT_IN_CONE"],
  ];
  for (const [seat, path, code] of cases) assert.deepEqual(codes(one(seat, "M", path)), [code], `${seat} ${path}`);
  // A prefix only covers whole directory names.
  assert.deepEqual(codes(one("CODEX", "M", "src/kernel-extra/x.ts")), ["NOT_IN_CONE"]);
  assert.deepEqual(codes(one("CODEX", "M", "cli")), ["NOT_IN_CONE"]);
  assert.deepEqual(codes(one("CLAUDE", "M", "OWNERSHIP.json.bak")), ["NOT_IN_CONE"]);
});

test("a path that leaves the repository, or an unknown status or seat, is refused", () => {
  for (const p of ["/etc/passwd", "../sibling/src/kernel/x", "src/kernel/../../x", "src/kernel/./x", "src/kernel/x\n", "", "src/kernel/a b"]) {
    assert.deepEqual(codes(one("CODEX", "M", p)), ["OUTSIDE_REPOSITORY"], JSON.stringify(p));
  }
  assert.deepEqual(codes(one("CODEX", "R100", "src/kernel/x")), ["BAD_STATUS"]);
  assert.deepEqual(codes(one("ROOT", "M", "src/kernel/x")), ["UNKNOWN_SEAT"]);
});

test("AGY may only add, and only under its attempt token when one is given", () => {
  for (const st of ["M", "D", "T"]) assert.deepEqual(codes(one("AGY", st, "reviews/packets/att-1/f.json")), ["APPEND_ONLY"], st);
  assert.deepEqual(codes(one("AGY", "A", "reviews/packets/att-1/f.json", { attemptToken: "att-1" })), []);
  assert.deepEqual(codes(one("AGY", "A", "reviews/packets/att-2/f.json", { attemptToken: "att-1" })), ["WRONG_ATTEMPT"]);
  assert.deepEqual(codes(one("AGY", "A", "challenges/fixtures/att-1-other/f", { attemptToken: "att-1" })), ["WRONG_ATTEMPT"]);
});

test("self-repair: a model seat may draft under proposals/self-repair/, classified CONTROL_PLANE_PROPOSAL, activation NONE", () => {
  const r = checkCone(own, "CLAUDE", [{ status: "A", path: "proposals/self-repair/telos-pin/patch.diff" }, { status: "M", path: "src/rmf/x.ts" }]);
  assert.equal(r.ok, true); assert.equal(r.classification, "CONTROL_PLANE_PROPOSAL"); assert.equal(r.activation_authority, "NONE");
  assert.equal(checkCone(own, "CODEX", [{ status: "M", path: "src/vault/x.ts" }]).classification, "IN_CONE");
  assert.deepEqual(codes(one("AGY", "A", "proposals/self-repair/x")), ["NOT_IN_CONE"], "AGY does not draft self-repair");
  assert.deepEqual(codes(one("CLAUDE", "A", "telos/x")), ["FORBIDDEN"], "the real control plane stays closed");
});

test("every violation in a change set is reported, not just the first", () => {
  const r = checkCone(own, "CLAUDE", [{ status: "M", path: "src/rmf/ok.ts" }, { status: "M", path: "src/kernel/x" }, { status: "A", path: "tests/y" }, { status: "D", path: "schemas/frozen/z" }]);
  assert.equal(r.ok, false); assert.equal(r.checked, 4);
  assert.deepEqual(r.violations.map(v => [v.path, v.code]), [["src/kernel/x", "FORBIDDEN"], ["tests/y", "NOT_IN_CONE"], ["schemas/frozen/z", "CONTROL_PLANE"]]);
});

test("review: no model seat reviews itself; only The Eye approves; the controller is not a reviewer", () => {
  assert.equal(checkReview(own, "CODEX", "CODEX").code, "SELF_REVIEW");
  assert.equal(checkReview(own, "CLAUDE", "CLAUDE").code, "SELF_REVIEW");
  assert.equal(checkReview(own, "AGY", "AGY").code, "SELF_REVIEW");
  const labs = { authorLab: "ANTHROPIC", reviewerLab: "OPENAI" };
  assert.equal(checkReview(own, "CLAUDE", "CODEX", labs).ok, true);
  assert.equal(checkReview(own, "CODEX", "CLAUDE", { authorLab: "OPENAI", reviewerLab: "ANTHROPIC" }).ok, true);
  assert.equal(checkReview(own, "CLAUDE", "AGY", { authorLab: "ANTHROPIC", reviewerLab: "GOOGLE" }).ok, true);
  for (const r of ["CODEX", "CLAUDE", "AGY", "CONTROLLER"]) assert.equal(checkReview(own, "CLAUDE", r === "CLAUDE" ? "CODEX" : r, { approve: true }).code, "CANNOT_APPROVE", r);
  assert.equal(checkReview(own, "CLAUDE", "EYE", { approve: true }).code, "MAY_APPROVE");
  assert.equal(checkReview(own, "CLAUDE", "CONTROLLER").code, "NOT_A_REVIEWER");
  assert.equal(checkReview(own, "CLAUDE", "NOBODY").code, "UNKNOWN_SEAT");
});

test("an ownership file that is malformed or widens a cone is refused at load", () => {
  const base = JSON.parse(readFileSync(DEFAULT_OWNERSHIP, "utf8"));
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "own-")));
  const tryLoad = mutate => { const o = structuredClone(base); mutate(o); const p = join(dir, `${Math.random()}.json`); writeFileSync(p, JSON.stringify(o)); return () => loadOwnership(p); };
  const refusals = [
    [o => { o.default = "allow"; }, /default must be deny/],
    [o => { delete o.seats.AGY; }, /seats must be exactly/],
    [o => { o.seats.ROGUE = o.seats.AGY; }, /seats must be exactly/],
    [o => { o.seats.CLAUDE.write.push("telos/"); }, /overlaps the control plane/],
    [o => { o.seats.CODEX.write.push("schemas/frozen/v2/"); }, /overlaps the control plane/],
    [o => { o.seats.CLAUDE.write.push("src/kernel/"); }, /share a write-cone/],
    [o => { o.seats.CODEX.write.push("src/"); }, /share a write-cone/],
    [o => { o.seats.AGY.may_approve = true; }, /model seat may not approve/],
    [o => { o.seats.CODEX.write.push("../outside/"); }, /not a repository-relative path/],
    [o => { o.seats.CODEX.write.push("/abs/"); }, /not a repository-relative path/],
    [o => { o.seats.CODEX.append_only = "no"; }, /must be boolean/],
    [o => { o.self_repair.seats.push("EYE"); }, /not a model seat/],
  ];
  for (const [m, re] of refusals) assert.throws(tryLoad(m), re);
  assert.doesNotThrow(tryLoad(() => {}));
});

test("against real Git: a rename is a deletion and an addition, both checked; modes and deletions count", () => {
  const repo = realpathSync(mkdtempSync(join(tmpdir(), "own-git-")));
  const git = (...a) => execFileSync("git", ["-C", repo, "-c", "user.name=t", "-c", "user.email=t@t", ...a], { encoding: "utf8" }).trim();
  git("init", "-q");
  mkdirSync(join(repo, "src/kernel"), { recursive: true }); mkdirSync(join(repo, "src/reports"), { recursive: true });
  writeFileSync(join(repo, "src/kernel/k.ts"), "k"); writeFileSync(join(repo, "src/reports/r.ts"), "r");
  git("add", "-A"); git("commit", "-qm", "base"); const base = git("rev-parse", "HEAD");
  git("mv", "src/kernel/k.ts", "src/reports/k.ts");                       // CODEX moving its file into a forbidden path
  chmodSync(join(repo, "src/reports/r.ts"), 0o755);
  git("add", "-A"); git("commit", "-qm", "move"); const head = git("rev-parse", "HEAD");
  const changes = changesBetween(repo, base, head);
  assert.deepEqual(changes.sort((a, b) => a.path.localeCompare(b.path)), [
    { status: "D", path: "src/kernel/k.ts" }, { status: "A", path: "src/reports/k.ts" }, { status: "M", path: "src/reports/r.ts" }]);
  const r = checkCone(own, "CODEX", changes);
  assert.deepEqual(r.violations.map(v => [v.path, v.code]).sort(), [["src/reports/k.ts", "FORBIDDEN"], ["src/reports/r.ts", "FORBIDDEN"]]);
  const cli = spawnSync(process.execPath, [CLI, "cone", "--seat", "CODEX", "--repo", repo, "--base", base, "--head", head], { encoding: "utf8" });
  assert.equal(cli.status, 1); assert.equal(JSON.parse(cli.stdout).ok, false);
  const claude = spawnSync(process.execPath, [CLI, "cone", "--seat", "CLAUDE", "--repo", repo, "--base", base, "--head", head], { encoding: "utf8" });
  assert.equal(JSON.parse(claude.stdout).violations.map(v => v.code).join(), "FORBIDDEN", "CLAUDE may not delete src/kernel/k.ts");
  assert.equal(spawnSync(process.execPath, [CLI, "review", "--author", "CODEX", "--reviewer", "CODEX"], { encoding: "utf8" }).status, 1);
  assert.equal(spawnSync(process.execPath, [CLI, "review", "--author", "CODEX", "--reviewer", "CLAUDE"], { encoding: "utf8" }).status, 1, "no labs stated");
  assert.equal(spawnSync(process.execPath, [CLI, "review", "--author", "CODEX", "--reviewer", "CLAUDE", "--author-lab", "OPENAI", "--reviewer-lab", "ANTHROPIC"], { encoding: "utf8" }).status, 0);
  assert.equal(spawnSync(process.execPath, [CLI, "review", "--author", "CODEX", "--reviewer", "CLAUDE", "--author-lab", "OPENAI", "--reviewer-lab", "OPENAI"], { encoding: "utf8" }).status, 1);
  assert.equal(spawnSync(process.execPath, [CLI], { encoding: "utf8" }).status, 2);
});
