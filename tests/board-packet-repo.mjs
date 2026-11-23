// A throwaway git repository with one commit, for the completion-packet tests (EXP-PACKET-ON-OFFER).
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, mkdirSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const GIT_ENV = { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.invalid", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.invalid", GIT_CONFIG_NOSYSTEM: "1", HOME: tmpdir() };
export const git = (cwd, ...a) => execFileSync("git", a, { cwd, env: GIT_ENV, encoding: "utf8" }).trim();
export function repoWithCommit() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "packet-repo-")));
  git(dir, "init", "-q"); mkdirSync(join(dir, "src"));
  writeFileSync(join(dir, "src/a.mjs"), "export const a = 1;\n"); writeFileSync(join(dir, "README.md"), "# t\n");
  git(dir, "add", "-A"); git(dir, "commit", "-q", "-m", "one");
  return { dir, commit: git(dir, "rev-parse", "HEAD") };
}
