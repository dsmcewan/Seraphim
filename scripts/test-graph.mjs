#!/usr/bin/env node
// Runs the knowledge-graph tests copied from OPHANIM (see PROVENANCE.json and graph/test-manifest.json).
//
// The copied test files are byte-identical to OPHANIM's and are never edited. A few of their individual tests
// cannot run here, for reasons that graph/test-manifest.json states per test:
//   ophanim-root  asserts facts about OPHANIM's own repository root; always left out
//   needs-telos   needs OPHANIM_TELOS_ROOT (a checkout at the commit pinned in ophanim/governance.mjs)
//   needs-bwrap   needs bubblewrap and user namespaces
// The last two are left out only when the environment lacks what they need, and the run says so. Everything
// else runs, and its exit status is node's.
//
//   node scripts/test-graph.mjs            run the tests
//   node scripts/test-graph.mjs --list     print the plan as JSON (files, what is left out and why) and exit
import { readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve, dirname, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const MANIFEST = JSON.parse(readFileSync(resolve(REPO, "graph", "test-manifest.json"), "utf8"));

const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function environment(env = process.env, probe = bwrapWorks) {
  const root = env.OPHANIM_TELOS_ROOT;
  return { telos: Boolean(root && isAbsolute(root) && existsSync(root)), bwrap: probe() };
}
function bwrapWorks() {
  const r = spawnSync("bwrap", ["--ro-bind", "/", "/", "true"], { stdio: "ignore" });
  return r.status === 0;
}

/** The plan: the files, and each excluded test with whether it is left out in this environment. */
export function plan(env = environment()) {
  const left = [], kept = [];
  for (const e of MANIFEST.excluded) {
    const out = e.because === "ophanim-root" || (e.because === "needs-telos" && !env.telos) || (e.because === "needs-bwrap" && !env.bwrap);
    (out ? left : kept).push(e);
  }
  return { files: MANIFEST.files, environment: env, left_out: left, run_because_environment_allows: kept };
}

export function skipPattern(left) {
  return left.length ? `^(?:${left.map(e => escape(e.test)).join("|")})$` : null;
}

function main() {
  const p = plan();
  if (process.argv.includes("--list")) { console.log(JSON.stringify(p, null, 2)); return 0; }
  const count = r => p.left_out.filter(e => e.because === r).length;
  console.log(`graph tests: ${p.files.length} files; left out: ${count("ophanim-root")} that assert OPHANIM's own repository root` +
    `, ${count("needs-telos")} needing TELOS (${p.environment.telos ? "available" : "OPHANIM_TELOS_ROOT not set"})` +
    `, ${count("needs-bwrap")} needing bwrap (${p.environment.bwrap ? "available" : "not available"}). See graph/test-manifest.json.`);
  const skip = skipPattern(p.left_out);
  // One file at a time: demonstration 8 (graph-d2-concurrency.test.mjs) races two real processes on one ledger and failed once
  // ("ledger ends mid-line") when another heavy file ran beside it, though it passes alone. The copied test is not edited.
  const args = ["--test", "--test-concurrency=1", ...(skip ? ["--test-skip-pattern", skip] : []), ...p.files];
  return spawnSync(process.execPath, args, { cwd: REPO, stdio: "inherit" }).status ?? 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(main());
