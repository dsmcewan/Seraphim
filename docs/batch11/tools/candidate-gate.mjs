// The candidate gate: may a host push this candidate?
//
// Batch 10 ticket 9's candidate passed its own four tests, was pushed, and broke the suite (299 of 300). A host now
// runs this after the seat ends and pushes only on exit 0. It checks two things a seat cannot be trusted to have
// checked: every path the candidate changed is inside the ticket's write cone, and `npm test` passes on the candidate.
// It decides nothing about acceptance: a candidate that passes here is still validated by another seat, and accepted
// only by The Eye.
//
// Inputs: --base REV (the commit the seat started from), --cone PATH (repeatable; a file, or a directory ending in /),
// --skip-suite (cone only; for a caller that runs the suite itself), --suite-timeout SECONDS (default 900; the suite is
// killed and the candidate refused past it). A host should still start this through scripts/run-detached.sh, which
// adds the process cap and the disk floor. Outputs: one JSON line on stdout.
// Exit: 0 pass, 1 refused, 2 usage. Must never: change a file, push, or call a model.
// Run: node scripts/candidate-gate.mjs --base f4f5c7b --cone scripts/board.mjs --cone tests/board-decision-clash.test.mjs
import { spawnSync } from "node:child_process";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** The changed paths that are outside the cone. A cone entry ending in "/" covers everything under it. */
export function outsideCone(changed, cone) {
  const inCone = p => cone.some(c => (c.endsWith("/") ? p.startsWith(c) : p === c));
  return changed.filter(p => !inCone(p));
}
/** The verdict from the facts: {ok, reasons}. `suite` is {ran, exit} or null when skipped. */
export function gateVerdict({ changed, cone, suite }) {
  const reasons = [];
  if (!cone.length) reasons.push("no write cone was given");
  if (!changed.length) reasons.push("the candidate changes no file");
  const out = outsideCone(changed, cone);
  if (out.length) reasons.push(`changed outside the write cone: ${out.join(", ")}`);
  if (suite && suite.timed_out) reasons.push(`npm test did not finish within ${suite.limit_s} s`);
  else if (suite && suite.exit !== 0) reasons.push(`npm test failed (exit ${suite.exit})`);
  return { ok: reasons.length === 0, reasons };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2), all = n => argv.flatMap((a, i) => (a === n && argv[i + 1] !== undefined ? [argv[i + 1]] : []));
  const base = all("--base")[0], cone = all("--cone"), root = resolve(join(dirname(fileURLToPath(import.meta.url)), ".."));
  const limit = Number(all("--suite-timeout")[0] ?? 900);
  if (!Number.isInteger(limit) || limit < 1) { console.error("--suite-timeout takes whole seconds"); process.exit(2); }
  if (!base || !cone.length) { console.error("usage: candidate-gate.mjs --base REV --cone PATH [--cone PATH ...] [--skip-suite] [--suite-timeout SECONDS]"); process.exit(2); }
  const git = (...a) => spawnSync("git", ["-C", root, ...a], { encoding: "utf8" });
  // --no-renames: with rename detection git names only the NEW path of a moved file, so a file moved from outside the
  // cone into it would show as one in-cone path and its removal outside the cone would be hidden.
  const diff = git("diff", "--no-renames", "--name-only", `${base}...HEAD`), dirty = git("status", "--porcelain");
  if (diff.status !== 0) { console.log(JSON.stringify({ ok: false, reasons: [`git cannot compare with ${base}: ${diff.stderr.trim().slice(0, 200)}`] })); process.exit(1); }
  const changed = diff.stdout.split("\n").filter(Boolean);
  const uncommitted = dirty.stdout.split("\n").filter(l => l && !l.startsWith("??")).map(l => l.slice(3));
  let suite = null;
  if (!argv.includes("--skip-suite")) {
    // The suite runs without the caller's NODE_PATH (a global module path can satisfy an import the repository does not
    // declare) and under a time limit, so a candidate whose tests never end is refused instead of holding the host.
    const env = { ...process.env }; delete env.NODE_PATH;
    const r = spawnSync("npm", ["test"], { cwd: root, encoding: "utf8", env, timeout: limit * 1000, killSignal: "SIGKILL", maxBuffer: 256 * 1024 * 1024 });
    suite = { ran: true, exit: r.status ?? -1, timed_out: r.error?.code === "ETIMEDOUT" || r.signal === "SIGKILL", limit_s: limit };
  }
  const v = gateVerdict({ changed, cone, suite });
  if (uncommitted.length) { v.ok = false; v.reasons.push(`uncommitted changes to tracked files: ${uncommitted.join(", ")}`); }
  console.log(JSON.stringify({ ...v, base, changed, cone, suite }));
  process.exit(v.ok ? 0 : 1);
}
