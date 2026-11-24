// The cycle check: are reflection, coaching and evaluation keeping up with the work?
//
// The owner, 2026-11-24: "Implement on going coaching and evaluation, and reflection for Ophanim and Seraphim."
// reflect/reflect.mjs and coach/coach.mjs are tested and nothing calls them (loop evaluation, gap S7). This is the one
// place that calls both, and it turns "ongoing" into three numbers a seat or a workflow can read after any commit:
//
//   reflection  every file in docs/reflections/ is a valid reflection, and how many commits have landed since the
//               newest one. Over the limit, a reflection is DUE.
//   coaching    every coach log in the tree verifies (coach.mjs verifyLog: a hash chain), and how many commits have
//               landed since the newest one that holds a coach round (a packet the module accepted; the module
//               admits only a coach from another lab). None, or over the limit, a coach round is DUE.
//   evaluation  every VAL ticket the board calls done has a recorded result in docs/validation-results/, every
//               recorded result names a ticket on the board, and how many tickets are offered for review.
//
// It reports. It decides nothing, changes nothing and calls no model: a DUE line is advice to whoever reads it, and
// only a record that is broken (an invalid reflection, a coach log whose chain does not verify, a result for a ticket
// that does not exist) makes the command fail. `--strict` also fails on DUE, for a caller that wants that.
//
// Inputs: the repository at --root (default: this one). Outputs: a JSON report on stdout (`check --json`) or a table.
// Must never: write a file, call a provider, or read anything outside --root.
// Run: node scripts/cycle.mjs check [--json] [--strict] [--reflect-every N] [--coach-every N] [--root DIR]
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { resolve, join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { reflectionRefusal } from "../reflect/reflect.mjs";
import { verifyLog } from "../coach/coach.mjs";

export const CYCLE_SCHEMA = "seraphim.cycle-report/v1";
export const DEFAULTS = Object.freeze({ reflect_every: 40, coach_every: 80 });
const SKIP = new Set([".git", "node_modules"]);

/** The ticket a validation-result directory is for: `VAL-GATE-round-1` and `X-gate-round-2` name VAL-GATE and X. */
export const ticketOfResult = dir => dir.replace(/-gate-round-\d+$/, "").replace(/-round-\d+$/, "");

/**
 * The report, from facts already gathered (so it can be tested without a repository):
 *   reflections: [{path, docs: [parsed reflection, ...] | null (not JSON)}], newest first by `commits_since`
 *   coach_logs:  [{path, text, commits_since}]
 *   tickets:     [{key, state}]      results: [directory names under docs/validation-results/]
 *   commits_since_reflection: commits on HEAD after the newest reflection file was last changed (null: unknown)
 */
export function cycleReport({ reflections = [], coach_logs = [], tickets = [], results = [], commits_since_reflection = null,
  reflect_every = DEFAULTS.reflect_every, coach_every = DEFAULTS.coach_every } = {}) {
  const broken = [], due = [];
  // reflection
  let valid = 0;
  for (const f of reflections) {
    if (!Array.isArray(f.docs)) { broken.push(`reflection ${f.path}: not a JSON reflection or a list of them`); continue; }
    for (const r of f.docs) {
      const errors = reflectionRefusal(r);
      if (errors.length) broken.push(`reflection ${f.path}: ${errors[0]}${errors.length > 1 ? ` (and ${errors.length - 1} more)` : ""}`); else valid += 1;
    }
  }
  if (!reflections.length) due.push("reflection: none recorded");
  else if (commits_since_reflection === null) due.push("reflection: commits since the newest one could not be counted");
  else if (commits_since_reflection > reflect_every) due.push(`reflection: ${commits_since_reflection} commits since the newest one (limit ${reflect_every})`);
  // coaching
  const logs = [];
  for (const l of coach_logs) {
    try {
      const v = verifyLog(l.text);
      const events = l.text === "" ? [] : l.text.slice(0, -1).split("\n").map(x => JSON.parse(x).event ?? null);
      // A ROUND IS A PACKET THE MODULE ACCEPTED: a log that holds only a refusal (same lab, a malformed seat) or a refused
      // packet verifies as a chain and records no coaching.
      logs.push({ path: l.path, ok: true, lines: v.lines, head: v.head, rounds: events.filter(e => e === "packet").length, last_event: events.at(-1) ?? null, commits_since: l.commits_since ?? null });
    } catch (e) { logs.push({ path: l.path, ok: false, why: e.message }); broken.push(`coach log ${l.path}: ${e.message}`); }
  }
  const held = logs.filter(l => l.ok && l.rounds > 0);
  const since = held.filter(l => l.commits_since !== null).map(l => l.commits_since);
  const coachSince = since.length ? Math.min(...since) : null;
  if (!held.length) due.push("coaching: no verified coach log with a coach round in this tree");
  else if (coachSince !== null && coachSince > coach_every) due.push(`coaching: ${coachSince} commits since the newest coach log (limit ${coach_every})`);
  // evaluation
  const keys = new Set(tickets.map(t => t.key)), resultFor = new Set(results.map(ticketOfResult));
  const orphan = results.filter(d => !keys.has(ticketOfResult(d)) && !keys.has(`VAL-${ticketOfResult(d)}`));
  for (const d of orphan) broken.push(`validation result ${d}: no ticket ${ticketOfResult(d)} on the board`);
  const val = tickets.filter(t => t.key.startsWith("VAL-"));
  const doneNoResult = val.filter(t => t.state === "done" && !resultFor.has(t.key)).map(t => t.key);
  for (const k of doneNoResult) due.push(`evaluation: ${k} is done on the board with no recorded result`);
  const offered = tickets.filter(t => t.state === "offered_review").map(t => t.key);
  const count = s => tickets.filter(t => t.state === s).length;
  return {
    schema: CYCLE_SCHEMA,
    reflection: { files: reflections.length, valid, commits_since_newest: commits_since_reflection, limit: reflect_every },
    coaching: { logs, commits_since_newest: coachSince, limit: coach_every },
    evaluation: { offered_for_review: offered.length, offered, validation_tickets: val.length, validation_done: val.filter(t => t.state === "done").length,
      validation_open: val.filter(t => !["done", "cancelled"].includes(t.state)).length, results_recorded: results.length, done_without_result: doneNoResult,
      board: { tickets: tickets.length, blocked: count("blocked"), done: count("done") } },
    due, broken, ok: broken.length === 0,
  };
}

const git = (root, ...args) => { const r = spawnSync("git", ["-C", root, ...args], { encoding: "utf8" }); return r.status === 0 ? r.stdout.trim() : null; };
/** Commits on HEAD after the last commit that changed `path` (null when git cannot say, as in an export or a shallow clone). */
function commitsSince(root, path) {
  const c = git(root, "log", "-1", "--format=%H", "--", path); if (!c) return null;
  const n = git(root, "rev-list", "--count", `${c}..HEAD`); return n === null ? null : Number(n);
}
function walk(dir, hit, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, hit, out); else if (e.isFile() && hit(e.name)) out.push(p);
  }
  return out;
}

/** Gather the facts from a repository on disk. The board is read through scripts/board.mjs, the way a seat reads it. */
export function gather(root) {
  const rdir = join(root, "docs", "reflections");
  const rfiles = existsSync(rdir) ? readdirSync(rdir).filter(f => f.endsWith(".json")).sort() : [];
  const reflections = rfiles.map(f => {
    let docs = null; try { const d = JSON.parse(readFileSync(join(rdir, f), "utf8")); docs = Array.isArray(d) ? d : [d]; } catch { docs = null; }
    return { path: `docs/reflections/${f}`, docs };
  });
  const sinceEach = reflections.map(r => commitsSince(root, r.path)).filter(n => n !== null);
  const coach_logs = walk(root, n => /^coach-log.*\.jsonl$/.test(n)).map(p => { const path = relative(root, p); return { path, text: readFileSync(p, "utf8"), commits_since: commitsSince(root, path) }; });
  const vdir = join(root, "docs", "validation-results");
  const results = existsSync(vdir) ? readdirSync(vdir).filter(d => statSync(join(vdir, d)).isDirectory()).sort() : [];
  let tickets = [], board_error = null;
  const b = spawnSync(process.execPath, [join(root, "scripts", "board.mjs"), "status", "--json"], { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (b.status === 0) { try { tickets = Object.values(JSON.parse(b.stdout).groups ?? {}).flat().map(t => ({ key: t.key, state: t.state })); } catch (e) { board_error = `board status is not JSON: ${e.message}`; } }
  else board_error = `scripts/board.mjs status failed (exit ${b.status})`;
  return { reflections, coach_logs, tickets, results, commits_since_reflection: sinceEach.length ? Math.min(...sinceEach) : null, board_error };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2), flag = n => argv.includes(n), val = n => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : undefined);
  const num = (n, d) => { const v = val(n); if (v === undefined) return d; if (!/^\d+$/.test(v)) { console.error(`${n} takes a whole number`); process.exit(2); } return Number(v); };
  if (argv[0] !== "check") { console.error("usage: cycle.mjs check [--json] [--strict] [--reflect-every N] [--coach-every N] [--root DIR]"); process.exit(2); }
  const root = resolve(val("--root") ?? join(dirname(fileURLToPath(import.meta.url)), ".."));
  const facts = gather(root);
  const rep = cycleReport({ ...facts, reflect_every: num("--reflect-every", DEFAULTS.reflect_every), coach_every: num("--coach-every", DEFAULTS.coach_every) });
  if (facts.board_error) { rep.broken.push(`board: ${facts.board_error}`); rep.ok = false; }
  if (flag("--json")) console.log(JSON.stringify(rep, null, 2));
  else {
    const r = rep.reflection, c = rep.coaching, e = rep.evaluation;
    console.log(`reflection  ${r.valid} valid in ${r.files} file(s); ${r.commits_since_newest ?? "?"} commit(s) since the newest (limit ${r.limit})`);
    console.log(`coaching    ${c.logs.filter(l => l.ok && l.rounds > 0).length} verified log(s) with a coach round${c.commits_since_newest === null ? "" : `; ${c.commits_since_newest} commit(s) since the newest (limit ${c.limit})`}`);
    console.log(`evaluation  ${e.offered_for_review} ticket(s) offered for review; ${e.validation_done} of ${e.validation_tickets} validation ticket(s) done, ${e.validation_open} open; ${e.results_recorded} result(s) recorded`);
    console.log(`board       ${e.board.tickets} ticket(s): ${e.board.done} done, ${e.board.blocked} blocked`);
    for (const d of rep.due) console.log(`DUE     ${d}`);
    for (const b of rep.broken) console.log(`BROKEN  ${b}`);
    if (!rep.due.length && !rep.broken.length) console.log("nothing due, nothing broken");
  }
  process.exitCode = !rep.ok ? 1 : flag("--strict") && rep.due.length ? 1 : 0;
}
