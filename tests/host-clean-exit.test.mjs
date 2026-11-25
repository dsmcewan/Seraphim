// scripts/host-clean-exit.sh: a host ends with a clean tree and loses nothing, so the session's stop hook has nothing
// to ask it to commit.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync, existsSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const SH = join(dirname(fileURLToPath(import.meta.url)), "..", "scripts", "host-clean-exit.sh");
const sh = (cwd, cmd, ...a) => spawnSync(cmd, a, { cwd, encoding: "utf8" });
function repo() {
  const d = mkdtempSync(join(tmpdir(), "hce-"));
  for (const a of [["init", "-q"], ["config", "user.email", "t@example.invalid"], ["config", "user.name", "t"]]) sh(d, "git", ...a);
  writeFileSync(join(d, "a.txt"), "one\n"); writeFileSync(join(d, "b.txt"), "b\n");
  sh(d, "git", "add", "."); sh(d, "git", "commit", "-qm", "base");
  return d;
}

test("tracked edits, staged edits and untracked files are kept outside the repository and the tree is left clean", () => {
  const d = repo(), keep = mkdtempSync(join(tmpdir(), "hce-keep-"));
  writeFileSync(join(d, "a.txt"), "one\ntwo\n"); writeFileSync(join(d, "b.txt"), "staged\n"); sh(d, "git", "add", "b.txt");
  mkdirSync(join(d, "staging", "x"), { recursive: true }); writeFileSync(join(d, "staging", "x", "brief.md"), "brief\n");
  const r = sh(d, "bash", SH, keep);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /clean; kept 2 changed file\(s\) and 1 untracked file\(s\)/);
  assert.equal(sh(d, "git", "status", "--porcelain").stdout, "");
  assert.equal(readFileSync(join(d, "a.txt"), "utf8"), "one\n");
  const diff = readFileSync(join(keep, "uncommitted.diff"), "utf8");
  assert.match(diff, /\+two/); assert.match(diff, /\+staged/);
  assert.equal(readFileSync(join(keep, "untracked", "staging", "x", "brief.md"), "utf8"), "brief\n");
  assert.equal(existsSync(join(d, "staging", "x", "brief.md")), false);
  // what was kept can be put back
  assert.equal(sh(d, "git", "apply", join(keep, "uncommitted.diff")).status, 0);
  assert.equal(readFileSync(join(d, "a.txt"), "utf8"), "one\ntwo\n");
});

test("a clean tree stays clean, and a KEEP inside the repository or missing is refused before anything changes", () => {
  const d = repo(), keep = mkdtempSync(join(tmpdir(), "hce-keep-"));
  assert.equal(sh(d, "bash", SH, keep).status, 0);
  writeFileSync(join(d, "a.txt"), "edited\n");
  assert.equal(sh(d, "bash", SH, join(d, "keep")).status, 2);
  assert.equal(sh(d, "bash", SH).status, 2);
  assert.equal(readFileSync(join(d, "a.txt"), "utf8"), "edited\n", "nothing was restored on a refusal");
  assert.equal(sh(mkdtempSync(join(tmpdir(), "hce-none-")), "bash", SH, keep).status, 2);
});

test("a detached HEAD, every branch and every commit are left exactly as they were", () => {
  const d = repo(), keep = mkdtempSync(join(tmpdir(), "hce-keep-"));
  sh(d, "git", "checkout", "-q", "-b", "batch/candidate"); writeFileSync(join(d, "a.txt"), "candidate\n"); sh(d, "git", "commit", "-qam", "candidate");
  sh(d, "git", "checkout", "-q", "--detach", "HEAD");
  const refs = () => sh(d, "git", "for-each-ref", "--format=%(refname) %(objectname)").stdout, head = () => sh(d, "git", "rev-parse", "HEAD").stdout;
  const before = { refs: refs(), head: head(), sym: sh(d, "git", "symbolic-ref", "-q", "HEAD").status };
  writeFileSync(join(d, "a.txt"), "unfinished\n"); writeFileSync(join(d, "new.txt"), "x\n");
  assert.equal(sh(d, "bash", SH, keep).status, 0);
  assert.deepEqual({ refs: refs(), head: head(), sym: sh(d, "git", "symbolic-ref", "-q", "HEAD").status }, before);
  assert.equal(readFileSync(join(d, "a.txt"), "utf8"), "candidate\n", "the committed candidate is what the tree holds");
});
