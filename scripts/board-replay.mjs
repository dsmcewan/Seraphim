// Rebuild the board from a base and compare it with the committed board (EXP-REPLAY-TEST; reflection cycle 3,
// graph/replay-test; The Eye's decision EYE-D-REPLAY).
//
// After the base moves, the check-in takes the base's board ref and re-runs this branch's board writes. This makes that
// procedure exact:
//   PLAN      the board's own history, from the head back to the base's board ref (read from git at the base commit),
//             one write per board commit, in order; each write matched to the import file whose `message` it carries.
//             A write with no import file (the CLI's add or update), two files with one message, or a history that
//             does not reach the base's ref, is a problem: such a board cannot be rebuilt from files.
//   REBUILD   a copy of the store with the ref set back to the base's board ref, and each file imported in order.
//   COMPARE   ticket by ticket: missing, extra, or which fields differ.
//
//   node scripts/board-replay.mjs --from <base commit>     exit 1 on a problem, a failed import or any difference
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, readdirSync, cpSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { openBoard } from "../pantheon/src/board/index.mjs";
import { boardState } from "../pantheon/src/board/controller.mjs";

const REF = "refs/board/seraphim";
const NOT_IMPORTS = /^(seed|roadmap|pre-packet-imports)\.json$/;
const git = (repo, args) => execFileSync("git", ["-C", repo, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();

/** The writes since the base's board ref, each with its import file: { baseRef, steps: [{boardCommit, msg, file}], problems }. */
export function replayPlan({ repo, from, store = join(repo, "board/store"), ref = REF }) {
  const problems = [];
  const baseRef = git(repo, ["show", `${from}:board/store/${ref}`]);
  const board = openBoard(store);
  const chain = [];
  let c = board.refs.resolve(ref);
  while (c && c !== baseRef) {
    const e = board.store.get(c);
    if (e.parents.length !== 1) { problems.push({ code: "NOT_LINEAR", why: `board commit ${c} has ${e.parents.length} parents; it cannot be replayed file by file` }); break; }
    chain.push({ boardCommit: c, msg: e.msg });
    c = e.parents[0];
  }
  if (c !== baseRef) problems.push({ code: "BASE_NOT_REACHED", why: `the history of ${ref} does not reach the base's board ref ${baseRef}` });
  const byMsg = new Map();
  for (const f of readdirSync(join(repo, "board")).filter(f => f.endsWith(".json") && !NOT_IMPORTS.test(f))) {
    let d; try { d = JSON.parse(readFileSync(join(repo, "board", f), "utf8")); } catch { continue; }
    if (d?.schema_version !== 1 || typeof d.message !== "string") continue;
    byMsg.set(d.message, [...(byMsg.get(d.message) ?? []), `board/${f}`]);
  }
  const steps = [];
  for (const w of chain.reverse()) {
    let files = byMsg.get(w.msg) ?? [];
    // A file without its own message was written as "import N tickets and M updates from PATH".
    if (!files.length && / from (\S+\.json)$/.test(w.msg ?? "")) { const f = `board/${basename(w.msg.match(/ from (\S+\.json)$/)[1])}`; try { readFileSync(join(repo, f)); files = [f]; } catch { /* not here */ } }
    if (files.length === 1) steps.push({ ...w, file: files[0] });
    else problems.push({ code: files.length ? "AMBIGUOUS" : "NO_FILE", why: files.length ? `write ${w.boardCommit} ("${w.msg}") matches ${files.join(", ")}` : `write ${w.boardCommit} ("${w.msg}") has no import file`, msg: w.msg });
  }
  return { baseRef, steps, problems };
}

/** Replay the plan on a copy of the store whose ref is set back to the base's board ref: { root, failures }. */
export function rebuild({ repo, plan, dir }) {
  const root = join(dir, "store");
  cpSync(join(repo, "board/store"), root, { recursive: true, filter: src => !src.split("/").includes("runtime") });
  writeFileSync(join(root, REF), `${plan.baseRef}\n`);
  const failures = [];
  for (const s of plan.steps) {
    const r = spawnSync(process.execPath, [join(repo, "scripts/board.mjs"), "import", "--file", join(repo, s.file)],
      { encoding: "utf8", env: { ...process.env, SERAPHIM_BOARD_ROOT: root, SERAPHIM_NO_DASHBOARD: "1", SERAPHIM_PACKET_REPO: repo } });
    if (r.status !== 0) failures.push({ file: s.file, status: r.status, why: (r.stderr || r.stdout).trim().slice(0, 500) });
  }
  return { root, failures };
}

/** The tickets on a store's board, as the board shows them. */
export function boardItems(storeRoot, ref = REF) {
  const board = openBoard(storeRoot);
  return boardState({ store: board.store, refs: board.refs, ref }).items;
}

const canonical = v => Array.isArray(v) ? `[${v.map(canonical).join(",")}]` : v && typeof v === "object"
  ? `{${Object.keys(v).sort().map(k => `${JSON.stringify(k)}:${canonical(v[k])}`).join(",")}}` : JSON.stringify(v);
/** Ticket by ticket: [{key, kind: "missing"|"extra"|"differs", fields?}], sorted by key; empty when the boards agree. */
export function compareBoards(expected, actual) {
  const a = new Map(expected.map(t => [t.key, t])), b = new Map(actual.map(t => [t.key, t])), out = [];
  for (const key of [...new Set([...a.keys(), ...b.keys()])].sort()) {
    if (!b.has(key)) { out.push({ key, kind: "missing" }); continue; }
    if (!a.has(key)) { out.push({ key, kind: "extra" }); continue; }
    const x = a.get(key), y = b.get(key);
    const fields = [...new Set([...Object.keys(x), ...Object.keys(y)])].filter(f => canonical(x[f]) !== canonical(y[f])).sort();
    if (fields.length) out.push({ key, kind: "differs", fields });
  }
  return out;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf("--from"), from = at > 0 ? process.argv[at + 1] : null;
  if (!from) { console.error("usage: board-replay.mjs --from <base commit>"); process.exit(2); }
  const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const plan = replayPlan({ repo, from });
  const dir = mkdtempSync(join(tmpdir(), "board-replay-"));
  try {
    const r = rebuild({ repo, plan, dir });
    const diff = compareBoards(boardItems(join(repo, "board/store")), boardItems(r.root));
    console.log(JSON.stringify({ from, base_ref: plan.baseRef, writes: plan.steps.length, problems: plan.problems, failures: r.failures, differences: diff }, null, 2));
    process.exitCode = plan.problems.length || r.failures.length || diff.length ? 1 : 0;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
