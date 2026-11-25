Read [AGENTS.md](../../../AGENTS.md) first.

Base commit `68106067bd103ee20ca8783e3266d30ae217c354`.

# NAV-1

Codex dispatches Google's implementer seat for ticket 7 of 10 under EYE-D-BATCH11.

## Ground rules

- Stay inside the write cone.
- Never touch `controller/`, `telos/`, `src/router/`, `router/allowlist.json`, `OWNERSHIP.json`, or `schemas/frozen/`.
- Nobody validates their own work. Leave validation and acceptance to the independent seats.
- No secrets in any file.
- No model identifier in a commit message.
- New files only under `navigator/` and `tests/nav-*.test.mjs`; no edit to any file listed in `PROVENANCE.json`, to `graph/*`, `scripts/*` or `package.json`; read only (no verb writes a file or the board).

## SEAT PLAN

You are seated as the builder for this one ticket, through the SDK's file tools. This is not a fact-check. Do not verify the ticket, the decisions it quotes, the history of these files or the board. Everything you need is in this brief, and the facts it states are given. Do not run `git log`, `git show`, `grep -r`, `find` or any search over the repository or its history: each one costs a model call, and a seat in the previous batch spent 25 of them searching and wrote nothing. Your first tool call is the edit, made with the file tools, that creates the test file (step 1). If something looks missing, say so in your final response; do not go looking for it. Your first request may think for several minutes; that is allowed, but decide quickly after it.

Write with the file tools (create a file, edit a file). Use `run_command` only to run the tests named below and to commit. If a file tool fails twice on the same change, write the same change with one `run_command` that runs a small python3 script, and say in your final response that you did. Never write a test that starts itself, clones the repository into itself, or runs the file it lives in.

Budget at most 16 tool calls.

Do not run npm test. Do not start a background process. For each `node --test` call, set `WaitMsBeforeAsync` to 300000 in the `run_command` arguments so the call returns when the command finishes. Never poll with `ps` or `sleep`. The host runs the full suites. Every tool call and every wait costs one of 40 model calls.

If a step fails twice, stop and say what failed; do not try other approaches.

This ticket is Task 1 of the navigator plan: the plan's text for it, its Global Constraints and Review Focus, and the spec's section 6.5 (the seat table) are in this brief, verbatim. `graph/seraphim-board.mjs` and `tests/graph-seraphim-board.test.mjs` are in this brief too: they show how a scratch board is built and how the board is read (`openStore`, `openRefs`, `treeSlots`); `readBoard` does the same but keeps each ticket's whole payload. The write cone is `navigator/board.mjs`, `navigator/seats.json`, `navigator/seats.mjs` and `tests/nav-board.test.mjs` (the plan names the test file in Task 1). Touch no other file. The tests you write must not hardcode ticket counts: the board changes.

1. Create `tests/nav-board.test.mjs` with the five tests of Step 1 of Task 1, using a scratch board built the way `tests/graph-seraphim-board.test.mjs` builds one. For the test about the live board's seat names, use the list "Seat names on the live board at the base commit" in this brief as the known-unmapped list for names the spec's table does not cover.
2. Run `node --test tests/nav-board.test.mjs` once. Expect red: the modules do not exist yet.
3. Create `navigator/board.mjs`, `navigator/seats.json` and `navigator/seats.mjs` as the plan's Interfaces block says (three create-file calls, or fewer).
4. Run `node --test tests/nav-board.test.mjs` once. Expect green. If a case fails, fix it with at most three edit calls and run it once more.
5. Run `env -u NODE_PATH SERAPHIM_NO_DASHBOARD=1 node --test tests/nav-board.test.mjs tests/graph-seraphim-board.test.mjs` once. Expect green.
6. Run `git checkout -b batch11/NAV-1`, `git add -- navigator/board.mjs navigator/seats.json navigator/seats.mjs tests/nav-board.test.mjs`, then `git -c user.name='Seraphim batch11 seat' -c user.email='seat@batch11.invalid' commit -m 'Add the navigator board reader and seat map'`. The jail has no Git identity, so the `-c` flags are required. Do not push. Leave nothing uncommitted. After the commit run `node --test tests/nav-board.test.mjs` once more (the repository is now on a named branch).
7. Run `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets NAV-1 --files navigator/board.mjs,navigator/seats.json,navigator/seats.mjs,tests/nav-board.test.mjs --lab GOOGLE` and return its JSON. Read the script header first if the arguments fail.
8. In your final response, include a result note listing what changed, each command you ran with its exit code, and what remains NOT_ESTABLISHED.

If you cannot finish within the cap, say which steps are unfinished. Do not ask for more calls.

## Title

Navigator task 1: Board reader and seat map (a read-only ./nav for sessions arriving cold)

## Detail

Task 1 of the navigator plan, which The Eye approved on 2026-11-23 ('design approved, start file A', typed in the planning session). The plan's task section is the specification: its steps, tests and expected output. Ready tickets go to Codex to dispatch to Google from the owner's machine, where the Gemini key is.

## Goal

Task 1 of the navigator plan: Board reader and seat map.

## Constraints

the plan's Global Constraints: Node 22 built-ins and Git only, read only, no edit to a PROVENANCE.json file or to any file an open validation brief pins, new files only in this task's write-cone, no model identifiers or secrets

## Tests to write first

the tests named in the plan's Task 1, written and seen to fail before the code

## Write cone

- navigator/board.mjs
- navigator/seats.json
- navigator/seats.mjs
- tests/nav-board.test.mjs

The board lists the first three files as this ticket's write cone and its `tests_first` as "the tests named in the plan's Task 1"; Task 1 of the plan names `tests/nav-board.test.mjs`, which the board's cone leaves out. The board writer's reading, recorded as B11-2: the cone is the three files plus that test file.

## Measure

env -u NODE_PATH SERAPHIM_NO_DASHBOARD=1 npm test green, and git status clean apart from this task's files

## Send back

a completion packet built with node scripts/completion-packet.mjs build, then Codex validates

## Planned by

the planning session (plan) and Claude (ticket)

## Planned on

2026-11-23

## Plan: Global Constraints (verbatim from docs/superpowers/plans/2026-11-23-navigator.md)

- Node 22 built-ins and Git only. No new dependency, and no change to `package.json` or `package-lock.json`.
- Read only. No verb writes a file, the board or a cache. Planner: Claude does not implement; the Google seat builds, Codex validates, Claude accepts or rejects, The Eye decides.
- No edit to any file listed in `PROVENANCE.json` `files`, and none to a file an open validation brief pins: `graph/seraphim-board.mjs`, `graph/seraphim-graph.mjs`, `graph/cli.mjs`, `scripts/build-dashboard.mjs`, `scripts/board.mjs`, `reflect/reflect.mjs`, `package.json`, `package-lock.json`, and every file in the tables of `docs/validation-briefs/*.md`. Importing them is allowed.
- New files only under `navigator/`, `tests/nav-*.test.mjs`, the repository-root `nav`, and `docs/superpowers/`. Tests are named `tests/nav-*.test.mjs` so `npm test` runs them.
- A ticket's `detail` never enters the graph. Nothing the links source adds is a sentence from a ticket (6.8).
- Output: plain text, at most 100 columns, no colour, stable order. Every verb takes `--json`. Every answer starts with `repo <sha7>  board <commit:8 hex>`. Exit 0 with an answer, 1 when the subject is not found or a check fails, 2 on a usage error (6.10).
- Seat ids and names come from 6.5. No secrets in any file; name a model only where configuration or a record needs it, never in a commit message (start-file rule 8).
- Every task ends green on `env -u NODE_PATH SERAPHIM_NO_DASHBOARD=1 npm test`, and `git status` clean apart from the task's own files.

## Plan: Review Focus (verbatim; lines 1 and 5 concern this task)

Each line has its test in the named task.

1. **Terminal escapes in a ticket's text.** A recorded sentence containing ESC, CR or other control characters must print with them removed, never moving the cursor or hiding a line (task 2).
2. **A key typed in the wrong case, or a ticket that does not exist.** `ticket coach` and `ticket NOPE` exit 1 and name the nearest keys instead of printing nothing (task 4).
3. **A field or record shape the code has never seen.** It is printed raw under "other fields", never dropped (task 4, and `check` 3 in task 9).
4. **A shallow checkout, or a cited commit this checkout lacks.** Reported as "not in this checkout", and the verb still answers (tasks 4 and 6).
5. **No board, an empty board, or an unknown seat name.** A clear message and exit 1 or 2, and an unmapped name shown as its own group, never folded into another seat (tasks 1 and 3).

## Plan: Task 1, Board reader and seat map (verbatim)

**Files:**
- Create: `navigator/board.mjs`, `navigator/seats.json`, `navigator/seats.mjs`
- Test: `tests/nav-board.test.mjs`

**Interfaces:**
- Produces, from `navigator/board.mjs`:
  - `readBoard({ root?: string, ref?: string }): { commit: string, tickets: Map<string, Ticket> }`. `root` defaults to `$SERAPHIM_BOARD_ROOT` then `<repo>/board/store`; `ref` to `refs/board/seraphim`. `commit` is the board commit cid. A `Ticket` is the work item's whole payload plus `cid` and `slot`. It throws an `Error` whose `code` is `NO_BOARD` when the ref is missing.
  - `downstream(tickets, key): Set<string>` and `upstream(tickets, key): Set<string>` over `depends_on`, transitive, any depth.
  - `isOpen(t: Ticket): boolean`, true unless `state` is `done` or `cancelled`.
- Produces, from `navigator/seats.mjs`:
  - `seatOf(boardName: string): { id: string, group: string }`. `id` is a 6.5 seat id (`eye|claude|codex|google|xai`) or `"other"`. `group` is the seat id for a mapped name and the board name itself otherwise.
  - `SEATS`: the 6.5 table, `{ id, lab, does: string[], doesNot: string[] }[]`.
- `seats.json` maps each seat id to the board names that mean it, as 6.5 lists them, including the old names `Agy` and `local builder (LEXI)`.

- [ ] **Step 1: Write the failing tests** in `tests/nav-board.test.mjs`
  - `readBoard reads every ticket's whole payload` on a scratch board: `t.get("B-1").detail === "words"`, `.depends_on` equals `["A-1"]`, `commit` starts `commit:`.
  - `downstream and upstream are transitive past the graph's 16-step ceiling` on a 20-ticket chain: `downstream(m, "T1").size === 19`.
  - `a missing board throws NO_BOARD` with an empty directory as root.
  - `seatOf maps every name in 6.5 and keeps an unknown name as its own group`: `seatOf("Google (implementer)").id === "google"`, `seatOf("Agy").id === "xai"`, `seatOf("local builder (LEXI)").id === "google"`, `seatOf("Zebra").group === "Zebra"`.
  - `every seat name used on the live board is mapped or listed in the test's known-unmapped list` (Controller, Controller + TELOS, TELOS maintainer, assigned elsewhere map to `other`).
- [ ] **Step 2: Run them and see them fail** — `node --test tests/nav-board.test.mjs`; expected: fail on the missing module.
- [ ] **Step 3: Implement** `readBoard` with `openStore`, `openRefs` (both `readOnly: true`) and `treeSlots`, as `boardFacts` in `graph/seraphim-board.mjs` does, keeping the whole payload. Implement `downstream` and `upstream` as a plain breadth-first walk. Write `seats.json` and `seats.mjs`.
- [ ] **Step 4: Run them and see them pass.**
- [ ] **Step 5: Commit** `navigator/board.mjs navigator/seats.json navigator/seats.mjs tests/nav-board.test.mjs`.

## Spec 6.5 Seats (verbatim from docs/superpowers/specs/2026-11-23-navigator-design.md)

`navigator/seats.json` maps each seat to the board names that mean it. The seats and what each does come from EYE-D-SEATS.

| Seat | Lab | Does (EYE-D-SEATS) | Board names today |
|---|---|---|---|
| `eye` | the owner | decides, signs, accepts or rejects | "The Eye" |
| `claude` | Anthropic | plans; accepts or rejects after validation; does not implement | "Claude", "Claude (planner)", "Claude (proposal; The Eye's cone)", "Claude (proposal; controller cone)", "Claude (module; the checker seat is a lab other than the researching seat's)" |
| `codex` | OpenAI | dispatches; validates | "Codex", "Codex (local)" |
| `google` | Google | implements; runs the research team | "Google (implementer)", "Google (research team)", "Google (research team, Carbon)" |
| `xai` | xAI | reviews adversarially | none yet |
| not a model seat | | | "Controller", "Controller + TELOS", "TELOS maintainer", "assigned elsewhere" |
| `xai` (settled on the later board) | | | the six W*-AGY tickets, now seated as "xAI (adversarial review)" |
| `google` (settled on the later board) | | | the eight local-builder tickets, now seated as "Google (implementer)" |

- A board name in no entry is shown as its own group, under its own name, in `seats` and in every count. It is never folded into another seat and never left out.
- A new board name does not fail the tests. `check` reports it as a warning with its ticket count.
- **"Agy" and "local builder (LEXI)" are resolved on the board's later branch:** the first six tickets went to xAI and the eight to Google. The map keeps both old names, so the navigator reads the board on either side of that merge, and shows any name in no entry as its own group.

`./nav seats` prints this table with live counts by state.

## Seat names on the live board at the base commit

Counted by the board writer from `node scripts/board.mjs status --json` (21 distinct values of the `seat` field over the board's tickets; the board grows, so a test must not hardcode this list's counts, only use the names as the set the test treats as known):

- "Claude"
- "Claude (module); the checker seat is a lab other than the researching seat's"
- "Claude (planner)"
- "Claude (planner), arms run as helper agents; Codex scores"
- "Claude (proposal; The Eye's cone)"
- "Claude (proposal; controller cone)"
- "Codex"
- "Codex (local)"
- "Controller"
- "Controller + TELOS"
- "Google (implementer)"
- "Google (research team)"
- "Google (research team, Carbon)"
- "Google (research team, Carbon), run by the METR session"
- "TELOS maintainer"
- "The Eye"
- "The Eye (routes to OPHANIM)"
- "The quorum (the three Claude sessions)"
- "assigned elsewhere"
- "xAI (adversarial advisor)"
- "xAI (adversarial review)"

## graph/seraphim-board.mjs (295aa95f9b1cf7e19959d093c7131a4b8266eb30)

```mjs
// Seraphim's board as a knowledge-graph source (Seraphim's own code; not a copy from OPHANIM).
//
// Reads refs/board/seraphim READ ONLY through the board engine and projects, at any board commit:
//   - each ticket (a board work_item) as a work/ticket node: key, title, state, roadmap category, seat, source, exit check,
//     blocked reason, write cone, standards and dependency keys; never the free-text `detail`;
//   - each depends_on as a depends-on edge from the ticket to the ticket it waits on;
//   - a dependency the board does not hold as an unresolved ticket node, never an invented one.
// The version is the board commit; every earlier version stays readable because board objects are content-addressed
// and immutable.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openStore } from '../pantheon/src/board/cas.mjs';
import { openRefs } from '../pantheon/src/board/refs.mjs';
import { treeSlots } from '../pantheon/src/board/dag.mjs';
import { entityId } from '../packages/graph/identity.mjs';

export const SERAPHIM_BOARD_SOURCE = 'seraphim.board';
export const SERAPHIM_BOARD_EXTRACTOR = 'seraphim.board.extractor';
export const SERAPHIM_BOARD_ORIGIN = Object.freeze({kind: 'extractor', basis: 'declared', sources: [SERAPHIM_BOARD_SOURCE], keys: ['graph-extractor']});
export const SERAPHIM_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const BOARD_REF = 'refs/board/seraphim';

export const ticketId = key => entityId({domain: 'work', type: 'ticket', key});

// The ticket fields the graph carries, each a string, a list of strings, or null. `detail` is deliberately absent.
const SCALARS = ['title', 'state', 'roadmap', 'seat', 'source', 'exit_check'];
const LISTS = ['write_cone', 'standards'];
const text = (v, max) => typeof v === 'string' ? v.slice(0, max) : null;
const strings = v => Array.isArray(v) ? v.filter(x => typeof x === 'string').map(x => x.slice(0, 512)) : [];

function openReadOnly(root) {
  const store = openStore(root, {readOnly: true});
  const refs = openRefs(root, {store, readOnly: true});
  return {store, refs};
}

/** The board's facts at `commit` (a board commit cid): ticket nodes, dependency edges, unresolved dependency nodes. */
export function boardFacts({store}, commit) {
  const slots = treeSlots(store, commit);
  const tickets = new Map();
  for (const [slot, cid] of Object.entries(slots)) {
    if (!slot.startsWith('item:')) continue;
    const e = store.get(cid);
    if (e?.kind !== 'work_item' || typeof e.payload?.key !== 'string') continue;
    tickets.set(e.payload.key, {cid, p: e.payload});
  }
  const drafts = [];
  const unresolved = new Set();
  for (const key of [...tickets.keys()].sort()) {
    const {cid, p} = tickets.get(key);
    const ref = `${BOARD_REF}#${cid}`;
    const attributes = {key, block_reason: text(p.block?.reason, 1024), depends_on: strings(p.depends_on)};
    for (const f of SCALARS) attributes[f] = text(p[f], f === 'title' || f === 'exit_check' ? 1024 : 256);
    for (const f of LISTS) attributes[f] = strings(p[f]);
    drafts.push({entity: ticketId(key), ref, attributes});
    for (const dep of strings(p.depends_on)) {
      drafts.push({type: 'depends-on', from: ticketId(key), to: ticketId(dep), ref, attributes: {basis: 'the ticket lists it in depends_on'}});
      if (!tickets.has(dep)) unresolved.add(dep);
    }
  }
  for (const dep of [...unresolved].sort()) {
    drafts.push({entity: ticketId(dep), ref: BOARD_REF, attributes: {key: dep, unresolved: true, why: 'named as a dependency, but the board holds no such ticket'}});
  }
  return drafts;
}

/** The graph source adapter: {id, extractor, ref, authority, current(), readAt(version)}. */
export function seraphimBoardSource({root = path.join(SERAPHIM_ROOT, 'board', 'store'), ref = BOARD_REF, extractor = SERAPHIM_BOARD_EXTRACTOR} = {}) {
  return {
    id: SERAPHIM_BOARD_SOURCE, extractor, ref,
    authority: "Seraphim's roadmap board (pantheon/src/board engine; compare-and-swap commits; read only here)",
    // The version is the board commit's 64 hex (a graph version is a bare digest); readAt restores the cid prefix.
    current: () => {
      const head = openReadOnly(root).refs.resolve(ref);
      if (!head) throw new Error(`the board has no commit at ${ref}`);
      const m = /^commit:([0-9a-f]{64})$/.exec(head);
      if (!m) throw new Error(`the board ref ${ref} does not name a commit: ${head}`);
      return {version: m[1]};
    },
    readAt: version => {
      if (!/^[0-9a-f]{64}$/.test(version)) throw new Error(`not a board commit version: ${version}`);
      return boardFacts(openReadOnly(root), `commit:${version}`);
    },
  };
}
```

## tests/graph-seraphim-board.test.mjs (51b4219a6f7cbb4e0a3badb9095823d06655e57e)

```mjs
// Seraphim's board as a knowledge-graph source (graph/seraphim-board.mjs), on scratch boards: tickets become work/ticket
// nodes, depends_on becomes depends-on edges, a missing dependency is an unresolved node, `detail` never enters the
// graph, every earlier board commit stays readable, and reading changes nothing on the board.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readdirSync, readFileSync, statSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { openBoard } from "../pantheon/src/board/index.mjs";
import { publish } from "../pantheon/src/board/dag.mjs";
import { seraphimBoardSource, boardFacts, ticketId, BOARD_REF } from "../graph/seraphim-board.mjs";
import { seraphimGraph } from "../graph/seraphim-graph.mjs";
import { tickets, reach } from "../graph/cli.mjs";

const BOARD_CLI = resolve(dirname(fileURLToPath(import.meta.url)), "../scripts/board.mjs");

function scratch() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "graph-board-")));
  const roadmap = join(dir, "roadmap.json");
  writeFileSync(roadmap, JSON.stringify({ schema_version: 1, categories: [{ id: "core", title: "Core" }, { id: "infra", title: "Infra" }] }));
  const root = join(dir, "store");
  const env = { ...process.env, SERAPHIM_BOARD_ROOT: root, SERAPHIM_ROADMAP: roadmap };
  const ok = (...a) => { const r = spawnSync(process.execPath, [BOARD_CLI, ...a], { env, encoding: "utf8" }); assert.equal(r.status, 0, r.stderr); return r.stdout; };
  ok("init");
  ok("add", "--key", "A-1", "--title", "First", "--roadmap", "core", "--detail", "SECRET free text");
  ok("add", "--key", "B-1", "--title", "Second", "--roadmap", "infra", "--depends", "A-1");
  ok("add", "--key", "C-1", "--title", "Third", "--roadmap", "infra", "--depends", "B-1");
  return { dir, root, ok };
}
const head = root => seraphimBoardSource({ root }).current().version;
const facts = (root, v) => seraphimBoardSource({ root }).readAt(v);
const treeDigest = dir => {
  const h = createHash("sha256");
  const walk = d => { for (const n of readdirSync(d).sort()) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else h.update(p).update(readFileSync(p)); } };
  walk(dir); return h.digest("hex");
};

test("tickets are work/ticket nodes with their fields; depends_on are depends-on edges; detail is never carried", () => {
  const { root } = scratch();
  const v = head(root);
  assert.match(v, /^[0-9a-f]{64}$/);
  const f = facts(root, v);
  const nodes = f.filter(d => d.entity), edges = f.filter(d => d.type);
  assert.deepEqual(nodes.map(n => n.entity), ["A-1", "B-1", "C-1"].map(ticketId));
  const b = nodes[1].attributes;
  assert.deepEqual([b.key, b.title, b.state, b.roadmap, b.depends_on, b.block_reason], ["B-1", "Second", "blocked", "infra", ["A-1"], "waits on A-1"]);
  assert.deepEqual(edges.map(e => [e.from, e.to, e.type]), [[ticketId("B-1"), ticketId("A-1"), "depends-on"], [ticketId("C-1"), ticketId("B-1"), "depends-on"]]);
  assert.equal(JSON.stringify(f).includes("SECRET"), false, "the free-text detail stays off the graph");
  assert.equal(nodes.every(n => n.ref.startsWith(`${BOARD_REF}#entry:`)), true);
});

test("a dependency the board does not hold is an unresolved node, never an invented ticket", async () => {
  const { root } = scratch();
  const board = openBoard(root);
  const r = await publish({ ...board, ref: BOARD_REF, author: { vendor: "human" }, msg: "dangling", entries: [
    { kind: "work_item", payload: { key: "D-1", title: "Dangling", roadmap: "core", state: "blocked", depends_on: ["GHOST-9"], artifact_slots: [], block: { reason: "waits on GHOST-9" } } }] });
  assert.equal(r.ok, true, r.why);
  const f = facts(root, head(root));
  const ghost = f.find(d => d.entity === ticketId("GHOST-9"));
  assert.deepEqual(ghost.attributes, { key: "GHOST-9", unresolved: true, why: "named as a dependency, but the board holds no such ticket" });
  assert.ok(f.some(d => d.type === "depends-on" && d.from === ticketId("D-1") && d.to === ticketId("GHOST-9")));
});

test("every earlier board commit stays readable as it was; a malformed version is refused", () => {
  const { root, ok } = scratch();
  const v1 = head(root);
  const before = JSON.stringify(facts(root, v1));
  ok("update", "--key", "A-1", "--state", "done");
  const v2 = head(root);
  assert.notEqual(v2, v1);
  assert.equal(JSON.stringify(facts(root, v1)), before);
  assert.equal(facts(root, v2).find(d => d.entity === ticketId("A-1")).attributes.state, "done");
  assert.throws(() => facts(root, "commit:" + v1), /not a board commit version/);
});

test("reading the board leaves every file of the store exactly as it was", () => {
  const { root } = scratch();
  const before = treeDigest(root);
  const s = seraphimBoardSource({ root });
  s.readAt(s.current().version);
  boardFacts({ store: openBoard(root).store }, `commit:${s.current().version}`);
  assert.equal(treeDigest(root), before);
});

test("in the composed graph: the board's tickets, their state, and bounded closures both ways", () => {
  const { root } = scratch();
  const g = seraphimGraph({ boardRoot: root, deps: false, lessons: false });
  try {
    assert.equal(g.observed["seraphim.board"].state, "current");
    assert.equal(g.observed["seraphim.board"].version, head(root));
    const view = g.graph.view();
    assert.deepEqual(tickets(view).map(t => [t.key, t.state]), [["A-1", "ready"], ["B-1", "blocked"], ["C-1", "blocked"]]);
    assert.deepEqual(tickets(view, { roadmap: "infra" }).map(t => t.key), ["B-1", "C-1"]);
    const dependents = reach(view, "A-1", { direction: "reverse", depth: 4 });
    assert.deepEqual(dependents.nodes.map(n => [n.key, n.depth]), [["B-1", 1], ["C-1", 2]]);
    assert.deepEqual(reach(view, "C-1", { direction: "forward", depth: 1 }).nodes.map(n => n.key), ["B-1"]);
    // A list the depth cut short says so: C-1 is two steps from A-1, so at depth 1 the answer is incomplete.
    assert.equal(dependents.complete, true, "depth 4 reaches everything downstream of A-1");
    const cut = reach(view, "A-1", { direction: "reverse", depth: 1 });
    assert.deepEqual([cut.nodes.map(n => n.key), cut.complete], [["B-1"], false]);
    assert.equal(reach(view, "NOPE", { direction: "reverse" }).ok, false);
  } finally { g.close(); }
});
```
