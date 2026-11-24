Read [AGENTS.md](../../../AGENTS.md) first.

Base commit `f4f5c7bb4e687959a90413a90afb7795e360bb43`.

# BUG-REPLAY-BASE

Codex dispatches Google's implementer seat for the first dispatch under EYE-D-BATCH10.

## Ground rules

- Stay inside the write cone.
- Never touch `controller/`, `telos/`, `src/router/`, `router/allowlist.json`, `OWNERSHIP.json`, or `schemas/frozen/`.
- Nobody validates their own work. Leave validation and acceptance to the independent seats.
- No secrets in any file.
- No model identifier in a commit message.
- Flag VAL-REFLECT-2 for re-pinning after the fix commit. Its brief edits are outside the write cone.

## SEAT PLAN

You are launched through a verification role, but this task is not a fact-check. Do not verify the ticket, the decisions it quotes, the history of these files or the board. Everything you need is in this brief, and the facts it states are given. Do not run `git log`, `git show`, `grep -r`, `find` or any search over the repository or its history: each one costs a model call and the previous seat spent 25 of them searching and wrote nothing. Your first tool call is the single edit that writes the four ticket tests (step 2 below). If something looks missing, say so in your final response; do not go looking for it. Keep your reasoning short: a request that produces no output for 300 seconds is cut by the network and still costs a call.

Budget at most 12 tool calls.

Do not run npm test. Do not start a background process. For the focused `node --test` call in step 3, set `WaitMsBeforeAsync` to 300000 in the `run_command` arguments so the call returns when the command finishes. For the full replay in step 5, set it to 400000. Never poll with `ps` or `sleep`. The host runs the full suites. Every tool call and every wait costs one of 40 model calls.

If a step fails twice, stop and say what failed; do not try other approaches.

1. Read nothing else. The sources are in this brief. Do not run `cat` on these files again. If one more file is needed, use one call to `run_command` with `sed -n` for the needed lines. Use `run_command` with `cat` or `sed -n` for any necessary file read. Never use the view or search tools.
2. Write the ticket tests in one edit to `tests/board-replay.test.mjs`. Start each new quick test name with `base:`. Use that prefix only for tests that do not replay the whole board.
3. Run `node --test --test-name-pattern='^base:' tests/board-replay.test.mjs` once. Confirm every new regression test selected is red for a reason in the code under test. A new test that passes before the fix, or only asks a reference, proves nothing about the fix. Keep the planned passing cases as compatibility assertions. Leave the full replay measure for step 5.
4. Make the fixes in `tests/board-replay.test.mjs`. Make at most three edits in this step.
5. Run `node --test tests/board-replay.test.mjs` once. Expect green and confirm the measure ran with the real base and reported zero problems and differences. The full replay measure takes about two minutes on its own. Run the full file only here, with `WaitMsBeforeAsync` set to 400000.
6. Run `git checkout -b batch10/BUG-REPLAY-BASE`, `git add -- tests/board-replay.test.mjs`, then `git -c user.name='Seraphim batch10 seat' -c user.email='seat@batch10.invalid' commit -m 'Resolve the board replay base in tests'`. The jail has no Git identity, so the `-c` flags are required. Do not push.
7. Run `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets BUG-REPLAY-BASE --files tests/board-replay.test.mjs --lab GOOGLE` and return its JSON. Read the script header first if the arguments fail.
8. In your final response, include a result note listing what changed and what remains NOT_ESTABLISHED. Flag VAL-REFLECT-2 for re-pinning to the fix commit.

If you cannot finish within the cap, say which cases are unfinished. Do not ask for more calls.

## Title

The board replay test names one base commit by hash; it fails on any clone that lacks that commit

## Detail

THE NAMED TROUBLE (loop principle, EYE-D-LOOP-PRINCIPLE): on 2026-11-24 a host session ran the suite at a commit that passes in this container and failed exactly one test, the board replay test (tests/board-replay.test.mjs:29; tests 296, pass 295, fail 1). The host did not investigate; this is almost certainly S10 of docs/loop-evaluations/seraphim-2026-11-24.md ('the replay test names one base by hash'), which that evaluation listed with no trouble from it. Source: reflection cycle 7, board writer's record, docs/reflections/2026-11-24-cycle-7-board.json. NOT ESTABLISHED: the host's exact failure message, and whether the cause is a missing base object or a different one. THE FIX (the evaluation's own line 75: 'the test can derive the base from git merge-base instead of a constant'): take the base from git merge-base HEAD <the default branch's remote ref> when that ref is reachable, take it from an environment variable when set, and when neither works print one plain sentence naming the missing base and how to fetch it, then skip the replay measure with a clear message rather than fail on an unrelated error. The test's other assertions stay. Do not change scripts/board-replay.mjs's command-line contract (--from <base commit>). Write cone: tests/board-replay.test.mjs only, plus a note in docs/loop-evaluations/open-list.md moving S10 off the list when it lands (planning session's file, not edited here). Until it lands, a session that runs the suite on a clone must fetch the base first or expect this one failure.

## Exit check

On a clone where the old base object is absent, npm test passes (or skips the replay measure with the plain sentence); on this clone it still gives 0 problems and 0 differences; the test fails if the board is changed without its import.

## Board note

no Google implementer route exists yet (the launcher has no implementer role; EYE-D-QUORUM Q5 and the Eye's choice between A, B and C). The fix is small and waits for that route.

The owner's EYE-D-BATCH10 authorization dispatches this ticket through the fact-checker fallback route; the board's block is recorded, not lifted

## Goal

tests/board-replay.test.mjs takes its base from git merge-base against the default branch's remote ref (or an environment override), and says plainly when the base is missing instead of failing on an unrelated error.

## Tests to write first

- A clone made with --depth 1 reports the missing base in one sentence and does not fail the suite for an unrelated reason
- The environment override names a commit that exists and the replay measure runs against it
- With the real base present, the replay gives 0 problems and 0 differences
- Deleting an import file from the branch makes the replay measure fail

## Write cone

- tests/board-replay.test.mjs

## Send back

a completion packet built with node scripts/completion-packet.mjs build, then Codex validates

## Planned by

Claude (board writer)

## Planned on

2026-11-24

## NOT_ESTABLISHED

The host's exact failure message and whether a missing base object caused the failure remain unconfirmed.

## Dispatch notes

Keep the replay CLI contract `--from <base commit>` and the existing replay assertions. The write cone covers the test file only. The planning seat handles the open-list note after the fix lands.

## tests/board-replay.test.mjs (2958b32556283d7838aad21029e924025d48a009)

````mjs
// EXP-REPLAY-TEST (reflection cycle 3, graph/replay-test; The Eye's decision EYE-D-REPLAY). The check-in rebuilds the
// board after the base moves: it starts from the base's board ref and re-runs this branch's board writes. Nothing had
// shown that this gives the board back. scripts/board-replay.mjs takes the board's own history from the base's ref to
// the head, matches each write to the import file that made it (by the write's message), replays the files in that
// order on a copy of the store, and compares the result with the committed board, ticket by ticket.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { replayPlan, rebuild, compareBoards, boardItems } from "../scripts/board-replay.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// The base this branch merged (ccr-731cf5c5-fu8h7g at 0676e71). Its board ref is where this branch's writes start.
const BASE = "0676e717a9adc0ead6244fc090a642cc7ff84f0b";
const hasBase = () => { try { execFileSync("git", ["-C", REPO, "cat-file", "-e", `${BASE}^{commit}`]); return true; } catch { return false; } };

test("the plan: every board write since the base's ref, in the board's own order, matched to exactly one import file", () => {
  assert.ok(hasBase(), `this test needs the repository's history back to ${BASE}`);
  const plan = replayPlan({ repo: REPO, from: BASE });
  assert.deepEqual(plan.problems, []);
  assert.ok(plan.steps.length >= 23, `${plan.steps.length} writes`);
  assert.ok(plan.steps.some(s => s.file === "board/bug-report-2026-11-23.json"), "the write whose file was committed on the base, not the branch, is in the plan");
  assert.equal(new Set(plan.steps.map(s => s.file)).size, plan.steps.length, "no file is applied twice");
});

test("the measure: the board rebuilt from the base's ref and the plan equals the committed board, ticket for ticket", () => {
  const dir = mkdtempSync(join(tmpdir(), "board-replay-"));
  try {
    const plan = replayPlan({ repo: REPO, from: BASE });
    const r = rebuild({ repo: REPO, plan, dir });
    assert.deepEqual(r.failures, [], "every file replays");
    const committed = boardItems(join(REPO, "board/store")), rebuilt = boardItems(r.root);
    assert.ok(committed.length >= 150);
    assert.deepEqual(compareBoards(committed, rebuilt), []);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("a difference is reported, naming the ticket and the field; a write with no import file is a problem in the plan", () => {
  const a = [{ key: "A", state: "ready", cid: "x" }, { key: "B", state: "done", cid: "y" }];
  assert.deepEqual(compareBoards(a, [{ key: "A", state: "active", cid: "z" }, { key: "C", state: "done", cid: "w" }]), [
    { key: "A", kind: "differs", fields: ["cid", "state"] }, { key: "B", kind: "missing" }, { key: "C", kind: "extra" }]);
  const dir = mkdtempSync(join(tmpdir(), "board-replay-cli-"));
  try {
    // A real write with no import file: the CLI's update, on a copy of the store.
    const copy = join(dir, "copy");
    execFileSync("cp", ["-r", join(REPO, "board/store"), copy]);
    execFileSync(process.execPath, [join(REPO, "scripts/board.mjs"), "update", "--key", "EYE-D-REPLAY", "--detail", "changed with the CLI"],
      { env: { ...process.env, SERAPHIM_BOARD_ROOT: copy, SERAPHIM_NO_DASHBOARD: "1" }, stdio: "ignore" });
    const writes = replayPlan({ repo: REPO, from: BASE, store: copy });
    assert.match(JSON.stringify(writes.problems), /no import file/);
    assert.match(JSON.stringify(writes.problems), /update EYE-D-REPLAY/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
````

## scripts/board-replay.mjs (fe448e2c881584594313675bc2fa7fa5404596bd)

````mjs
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
````

