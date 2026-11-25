Read [AGENTS.md](../../../AGENTS.md) first.

Base commit `68106067bd103ee20ca8783e3266d30ae217c354`.

# DECISION-CLASH-FLAG

Codex dispatches Google's implementer seat for ticket 4 of 10 under EYE-D-BATCH11.

## Ground rules

- Stay inside the write cone.
- Never touch `controller/`, `telos/`, `src/router/`, `router/allowlist.json`, `OWNERSHIP.json`, or `schemas/frozen/`.
- Nobody validates their own work. Leave validation and acceptance to the independent seats.
- No secrets in any file.
- No model identifier in a commit message.
- Flag VAL-BOARD-TOOL-FIELDS and VAL-REFLECT-2 for re-pinning after the fix commit. Their brief edits are outside the write cone.

## SEAT PLAN

You are seated as the builder for this one ticket, through the SDK's file tools. This is not a fact-check. Do not verify the ticket, the decisions it quotes, the history of these files or the board. Everything you need is in this brief, and the facts it states are given. Do not run `git log`, `git show`, `grep -r`, `find` or any search over the repository or its history: each one costs a model call, and a seat in the previous batch spent 25 of them searching and wrote nothing. Your first tool call is the single edit, made with the file tools, that writes the four ticket tests (step 1). If something looks missing, say so in your final response; do not go looking for it. Your first request may think for several minutes; that is allowed, but decide quickly after it.

Write with the file tools (create a file, edit a file). Use `run_command` only to run the tests named below and to commit. If a file tool fails twice on the same change, write the same change with one `run_command` that runs a small python3 script, and say in your final response that you did.

Budget at most 14 tool calls.

Do not run npm test. Do not start a background process. For the focused `node --test` calls, set `WaitMsBeforeAsync` to 300000 in the `run_command` arguments so the call returns when the command finishes; for the board replay in step 5, set it to 900000. Never poll with `ps` or `sleep`. The host runs the full suites. Every tool call and every wait costs one of 40 model calls.

If a step fails twice, stop and say what failed; do not try other approaches.

1. Write the failing clash test and the three compatibility tests in one edit (create the file) `tests/board-decision-clash.test.mjs`. The sources, including a test file to copy the harness pattern from and the shapes of the board's decisions, are in this brief; do not read them again.
2. Run `node --test tests/board-decision-clash.test.mjs` once. Confirm every new regression test selected is red for a reason in the code under test. A new test that passes before the fix, or only asks a reference, proves nothing about the fix. Keep the planned passing cases as compatibility assertions.
3. Make the fix in `scripts/board.mjs` with the edit-file tool, at most three calls. Compare options only where both the recorded decision and the new one carry a string `option` (see "Shapes of the data the check reads"); a missing or non-string `option` is never a clash.
4. Run `node --test tests/board-decision-clash.test.mjs` once. Expect green.
5. Run `node --test tests/board-replay.test.mjs` once, with `WaitMsBeforeAsync` 900000. Expect green: it replays every import file under `board/` through `scripts/board.mjs`, so a check that refuses an existing import fails it. It takes several minutes; do not run it twice. If it is red, fix `scripts/board.mjs` with at most two more edit calls and run it once more; if it is still red, stop and report the failing import file and the refusal text.
6. Run `git checkout -b batch11/DECISION-CLASH-FLAG`, `git add -- scripts/board.mjs tests/board-decision-clash.test.mjs`, then `git -c user.name='Seraphim batch11 seat' -c user.email='seat@batch11.invalid' commit -m 'Flag conflicting board decisions'`. The jail has no Git identity, so the `-c` flags are required. Do not push. Leave nothing uncommitted.
7. Run `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets DECISION-CLASH-FLAG --files scripts/board.mjs,tests/board-decision-clash.test.mjs --lab GOOGLE` and return its JSON. Read the script header first if the arguments fail.
8. In your final response, include a result note listing what changed, each command you ran with its exit code, and what remains NOT_ESTABLISHED. Flag VAL-BOARD-TOOL-FIELDS and VAL-REFLECT-2 for re-pinning to the fix commit.

If you cannot finish within the cap, say which steps are unfinished. Do not ask for more calls.

## Title

The board tool flags a recorded decision that clashes with one already on the ticket

## Detail

The one gap that caused real trouble: on 2026-11-24 a relayed answer (B) clashed with a decision already recorded (C), and only the planner caught it. The Eye triaged this one in, under EYE-D-LOOP-PRINCIPLE.

## Goal

An import that sets a decision on a ticket whose recorded decision has a different option or content is refused, naming what is already recorded, so the clash goes back to The Eye. No friction when there is no clash.

## Tests to write first

- an update setting decision.option B on a ticket whose decision records option C (the EYE-D-AB-NONINF case of 2026-11-24, recorded at ccc8004) is refused, naming the recorded option, its owner_words and its date
- the same option again, or the same decision with added fields such as a confirmation, passes
- a decision carrying decision.supersedes, naming the earlier option and date, with new owner_words, passes
- a ticket with no decision yet takes one with no refusal

## Write cone

- scripts/board.mjs
- tests/board-decision-clash.test.mjs

## Measure

npm test green on Node 22 and 24; removing the check turns the first test red

## Send back

a completion packet built with node scripts/completion-packet.mjs build, then Codex validates

## Planned by

Claude (planner)

## Planned on

2026-11-24

## NOT_ESTABLISHED

- whether a decision recorded in a new ticket, not an update, can clash: new tickets cannot already hold one, so only updates are checked

## Dispatch notes

- scripts/board.mjs is pinned by VAL-BOARD-TOOL-FIELDS's brief, which already has known drift; re-pin it after this lands

## Team

one Neon lead with one agent

## Shapes of the data the check reads

Counted by the board writer on the board as it stands at the base commit (`node scripts/board.mjs status --json`, every ticket with a `decision` object). The check reads these objects, so its comparison must fit all three shapes.

- **44 tickets carry a `decision` object.** 23 of them have `decision.option` as a **string**; 20 have **no top-level `option`**; 1 has `option` as an **object**.
- **String option** (example `EYE-D-AB-NONINF`, the clash of 2026-11-24, recorded at ccc8004): `{"condition": "until it shows it can escalate appropriately", "confirmed": "{\"on\": \"2026-11-24\", \"outcome\": \"C stands. The planning session's B (2026-11-24 00:35 UTC, put with only A and B shown) is not adopted. Its margin pro…", "content": "\"Option C: a smaller, cheaper model may take bounded helper work inside a seat (sweeps, drafts, checks), never the seat's own judgment, until it shows…", "decided_by": "The Eye", "decided_ts": "2026-11-23", "option": "C", "owner_words": "C\nUntil it shows it cam esculate appropriately", "put_as": "Claude's message proposing EXP-PLANNER-AB, which asked A, B or C and recommended C", "recorded_by": "Claude", "starts": ["EXP-PLANNER-AB (as the escala`
- **No top-level option** (example `EYE-D-COACH`, a map of sub-decisions C1 to C5 recorded under `decision`; others, such as `EYE-D-BATCH10`, simply have no option field): keys `['C1', 'C2', 'C3', 'C4', 'C5', 'implemented_in', 'options_offered', 'question']`
- **Object option** (`EYE-D-LOOP-BORED`): `option` is `{"a": "C", "b": "A"}`
- A check that reads `decision.option` without testing its type, or that treats a missing `option` as a different option, refuses the re-statement of 21 recorded decisions. Compare options only where **both** the recorded decision and the new one carry a string `option`; treat any other pair as no clash unless the ticket text says otherwise. Existing import files (every file under `board/`) must still import without refusal: `tests/board-replay.test.mjs` replays them all and fails if the new check refuses one.

## scripts/board.mjs (5bac836ec6342d8c90000e66377274ae89f34501)

```mjs
#!/usr/bin/env node
// The Seraphim board: the Pantheon board engine (copied from OPHANIM, see PROVENANCE.json) with one rule
// added on top. Every ticket (a board work_item) names a roadmap category from board/roadmap.json.
//
// The engine itself is unchanged. Its work_item schema keeps extra payload fields, so the category rides on
// the item as `roadmap`; this script refuses any write whose category is not declared, and `status` reports
// items whose category has since been removed instead of hiding them.
//
// Durable state: board/store/objects and board/store/refs are committed to git, because a cloud container
// is discarded and Git is the only storage every seat shares. board/store/runtime (leases, spend log, ref
// log) is local chrome and is ignored. Every write goes through the engine's publish() with `expect` set to
// the head this command read, so a concurrent write is refused, never silently overwritten.
import { readFileSync, mkdirSync, existsSync, realpathSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { verifyPacket } from "./completion-packet.mjs";
import { openBoard } from "../pantheon/src/board/index.mjs";
import { publish } from "../pantheon/src/board/dag.mjs";
import { boardState } from "../pantheon/src/board/controller.mjs";
import { isCid, codecOf } from "../pantheon/src/board/canon.mjs";
import { WORK_STATES, AUTHOR_KINDS } from "../pantheon/src/board/schema.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// Overrides exist for tests and scratch boards; the committed board uses the defaults.
const ROOT = resolve(process.env.SERAPHIM_BOARD_ROOT ?? join(REPO, "board", "store"));
const SEED = resolve(process.env.SERAPHIM_BOARD_SEED ?? join(REPO, "board", "seed.json"));
const ROADMAP = resolve(process.env.SERAPHIM_ROADMAP ?? join(REPO, "board", "roadmap.json"));
// Import files committed before offers needed a completion packet (EXP-PACKET-ON-OFFER), by SHA-256: they replay unchanged.
const PRE_PACKET = resolve(process.env.SERAPHIM_PRE_PACKET ?? join(REPO, "board", "pre-packet-imports.json"));

const fail = (msg, code = 2) => { console.error(`board: ${msg}`); process.exit(code); };

export function loadRoadmap(path = ROADMAP) {
  const r = JSON.parse(readFileSync(path, "utf8"));
  if (r.schema_version !== 1 || !Array.isArray(r.categories)) throw Error(`${path}: expected {schema_version:1, categories:[]}`);
  const ids = new Set();
  for (const c of r.categories) {
    if (typeof c.id !== "string" || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(c.id)) throw Error(`${path}: category id "${c.id}" must be lower-case kebab-case`);
    if (typeof c.title !== "string" || !c.title) throw Error(`${path}: category "${c.id}" needs a title`);
    if (ids.has(c.id)) throw Error(`${path}: duplicate category "${c.id}"`);
    ids.add(c.id);
  }
  return r;
}

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) { out._.push(a); continue; }
    const k = a.slice(2);
    const v = argv[i + 1];
    if (v === undefined || v.startsWith("--")) { out[k] = true; continue; }
    out[k] = v; i++;
  }
  return out;
}

function author(args) {
  const vendor = args.author ?? "human";
  if (!AUTHOR_KINDS.has(vendor)) fail(`--author must be one of ${[...AUTHOR_KINDS].join("|")}`);
  return { vendor };
}

function open({ create = false, ref } = {}) {
  if (create) {
    mkdirSync(ROOT, { recursive: true, mode: 0o700 });
    if (realpathSync(ROOT) !== ROOT) fail(`canonical board directory required at ${ROOT}`);
  } else if (!existsSync(ROOT)) fail("board is not initialized; run `node scripts/board.mjs init`");
  const board = openBoard(ROOT);
  const head = board.refs.resolve(ref);
  if (existsSync(board.refs.refPath(ref)) && (!isCid(head) || codecOf(head) !== "commit")) {
    fail(`malformed board ref ${ref}; inspect it, do not reset it`);
  }
  return { board, head };
}

function seed() {
  const s = JSON.parse(readFileSync(SEED, "utf8"));
  if (s.schema_version !== 1 || typeof s.ref !== "string" || !s.ref.startsWith("refs/board/")) fail("unexpected board/seed.json");
  return s;
}

async function write(board, ref, head, args, entries, msg) {
  const r = await publish({ ...board, ref, expect: head, author: author(args), msg, entries });
  if (!r.ok) fail(`${r.code}: ${r.why}`, 1);
  rebuildDashboard();
  return r;
}

// After a write to THIS repository's board, rebuild the dashboard from the knowledge graph, so the page is never
// behind the board (the reflection experiment graph/rebuild-on-write, 2026-11-23). A board somewhere else (a test's
// SERAPHIM_BOARD_ROOT) rebuilds nothing; SERAPHIM_NO_DASHBOARD=1 skips it. The board write has already happened and
// stands whatever the build does: a failed build is reported on stderr and the page is left as it was.
function rebuildDashboard() {
  if (process.env.SERAPHIM_NO_DASHBOARD === "1" || ROOT !== resolve(join(REPO, "board", "store"))) return;
  const r = spawnSync(process.execPath, [join(REPO, "scripts", "build-dashboard.mjs")], { encoding: "utf8" });
  if (r.status === 0) { try { const o = JSON.parse(r.stdout); process.stderr.write(`dashboard rebuilt: ${o.tickets} tickets, complete, ${o.ms} ms\n`); } catch { process.stderr.write("dashboard rebuilt\n"); } }
  else process.stderr.write(`dashboard NOT rebuilt (the board write stands): ${String(r.stderr || r.stdout).trim().split("\n")[0]}\n`);
}

const itemsOf = (board, ref) => boardState({ ...board, ref }).items;
const findItem = (items, key) => items.find(i => i.key === key);

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const cmd = args._[0];
  const { ref } = seed();

  if (cmd === "init") {
    const s = seed();
    const { board, head } = open({ create: true, ref });
    if (head) { console.log(JSON.stringify({ action: "preserved_existing", ref, commit: head }, null, 2)); return; }
    const r = await write(board, ref, null, args, s.entries, s.message);
    console.log(JSON.stringify({ action: "initialized", ref, commit: r.commit }, null, 2));
    return;
  }

  if (cmd === "categories") {
    for (const c of loadRoadmap().categories) console.log(`${c.id}\t${c.title}${c.description ? `\t${c.description}` : ""}`);
    return;
  }

  if (cmd === "status" || cmd === "list") {
    const roadmap = loadRoadmap();
    const known = new Set(roadmap.categories.map(c => c.id));
    const { board, head } = open({ ref });
    const state = boardState({ ...board, ref });
    let items = state.items;
    if (args.roadmap) items = items.filter(i => i.roadmap === args.roadmap);
    if (args.state) items = items.filter(i => i.state === args.state);
    const groups = {};
    for (const i of items) (groups[i.roadmap ?? "(none)"] ??= []).push(i);
    if (args.json) {
      console.log(JSON.stringify({ ref, commit: head, ticket: state.ticket?.title ?? null, groups,
        unknown_categories: Object.keys(groups).filter(g => !known.has(g)) }, null, 2));
      return;
    }
    console.log(`board ${ref} @ ${head}`);
    const order = [...roadmap.categories.map(c => c.id), ...Object.keys(groups).filter(g => !known.has(g))];
    for (const g of order) {
      const list = groups[g];
      if (!list) continue;
      const title = roadmap.categories.find(c => c.id === g)?.title ?? "NOT IN board/roadmap.json";
      console.log(`\n${g} (${title})`);
      for (const i of list.sort((a, b) => a.key.localeCompare(b.key))) {
        const auto = i.depends_on?.length ? `waits on ${i.depends_on.join(", ")}` : null;
        const deps = i.depends_on?.length ? `  after ${i.depends_on.join(",")}` : "";
        const why = i.block?.reason && i.block.reason !== auto ? `  blocked: ${i.block.reason}` : "";
        const seat = i.seat ? `[${i.seat}] ` : "";
        console.log(`  ${i.key.padEnd(10)} ${i.state.padEnd(9)} ${seat}${i.title}${deps}${why}`);
      }
    }
    if (!items.length) console.log("\n(no tickets)");
    return;
  }

  if (cmd === "add") {
    for (const k of ["key", "title", "roadmap"]) if (typeof args[k] !== "string") fail(`add needs --${k}`);
    const roadmap = loadRoadmap();
    if (!roadmap.categories.some(c => c.id === args.roadmap)) {
      fail(`roadmap category "${args.roadmap}" is not declared in board/roadmap.json (declared: ${roadmap.categories.map(c => c.id).join(", ") || "none"})`);
    }
    const { board, head } = open({ ref });
    const items = itemsOf(board, ref);
    if (findItem(items, args.key)) fail(`ticket ${args.key} already exists; use \`update\``);
    const depends_on = typeof args.depends === "string" ? args.depends.split(",").filter(Boolean) : [];
    for (const d of depends_on) if (!findItem(items, d)) fail(`--depends names ${d}, which is not on the board`);
    const state = args.state ?? (depends_on.length ? "blocked" : "ready");
    if (!WORK_STATES.has(state)) fail(`--state must be one of ${[...WORK_STATES].join("|")}`);
    const payload = { key: args.key, title: args.title, roadmap: args.roadmap, state, depends_on, artifact_slots: [] };
    if (typeof args.detail === "string") payload.detail = args.detail;
    if (state === "blocked") payload.block = { reason: typeof args.reason === "string" ? args.reason : depends_on.length ? `waits on ${depends_on.join(", ")}` : fail("a blocked ticket needs --reason") };
    const r = await write(board, ref, head, args, [{ kind: "work_item", payload }], `add ${args.key} [${args.roadmap}]`);
    console.log(JSON.stringify({ action: "added", key: args.key, roadmap: args.roadmap, state, commit: r.commit }, null, 2));
    return;
  }

  if (cmd === "import") {
    // Many tickets in one commit, checked as a whole before anything is written: every category declared,
    // every key new and unique, every dependency on the board or earlier in the file.
    // `updates` ([{key, merge}]) changes existing tickets in the same commit: merge's fields replace the ticket's,
    // under the same checks, and a field set to null is removed. key, slot, cid and links cannot be merged.
    if (typeof args.file !== "string") fail("import needs --file");
    const raw = readFileSync(resolve(args.file));
    const doc = JSON.parse(raw.toString("utf8"));
    // AN OFFER CARRIES ITS PACKET (EXP-PACKET-ON-OFFER; roadmap v1.1 section 6 rule 3, "zero prose handoffs"). A new
    // ticket in offered_review, or an update that sets offered_review, needs evidence.completion_packet naming the
    // ticket and verifying against its commit: the tree re-derived, every named file's digest. A file listed in
    // board/pre-packet-imports.json was committed before the rule and replays as it was.
    const preRule = new Set(existsSync(PRE_PACKET) ? JSON.parse(readFileSync(PRE_PACKET, "utf8")).sha256 : []).has(createHash("sha256").update(raw).digest("hex"));
    const offerNeedsPacket = (key, payload) => {
      if (preRule) return;
      const p = payload.evidence?.completion_packet;
      if (!p) fail(`${key}: an offer for review needs evidence.completion_packet (node scripts/completion-packet.mjs build)`);
      if (!Array.isArray(p.tickets) || !p.tickets.includes(key)) fail(`${key}: its completion_packet does not name ${key}`);
      const bad = verifyPacket(p);
      if (bad.length) fail(`${key}: its completion_packet does not verify: ${bad.map(b => `${b.code}: ${b.why}`).join("; ")}`);
    };
    doc.tickets ??= [];
    doc.updates ??= [];
    if (doc.schema_version !== 1 || !Array.isArray(doc.tickets) || !Array.isArray(doc.updates) || !(doc.tickets.length + doc.updates.length)) {
      fail(`${args.file}: expected {schema_version:1, tickets:[...], updates:[...]}`);
    }
    const declared = new Set(loadRoadmap().categories.map(c => c.id));
    const { board, head } = open({ ref });
    const items = itemsOf(board, ref);
    const seen = new Set(items.map(i => i.key));
    const entries = [];
    for (const t of doc.tickets) {
      for (const k of ["key", "title", "roadmap"]) if (typeof t[k] !== "string" || !t[k]) fail(`ticket ${t.key ?? "?"}: missing ${k}`);
      if (!declared.has(t.roadmap)) fail(`ticket ${t.key}: roadmap category "${t.roadmap}" is not declared in board/roadmap.json`);
      if (seen.has(t.key)) fail(`ticket ${t.key} already exists or is listed twice`);
      // The engine sets slot, cid and links; this tool sets depends_on, block and artifact_slots from depends and reason.
      // A ticket naming any of them is refused: the engine's projection would let a payload slot overwrite another
      // item's (BUG-BOARD-SLOT-CLOBBER), and the tool's own fields would be silently overwritten.
      for (const [k, why] of [["slot", "the engine sets it"], ["cid", "the engine sets it"], ["links", "the engine sets it"],
        ["depends_on", "use depends"], ["block", "use reason"], ["artifact_slots", "this tool sets it"]]) {
        if (k in t) fail(`ticket ${t.key}: ${k} cannot be set on a new ticket (${why})`);
      }
      const { key, title, roadmap, depends = [], state: given, reason, ...extra } = t;
      if (!Array.isArray(depends)) fail(`ticket ${key}: depends must be an array`);
      for (const d of depends) if (!seen.has(d)) fail(`ticket ${key}: depends on ${d}, which is neither on the board nor earlier in the file`);
      const state = given ?? (depends.length ? "blocked" : "ready");
      if (!WORK_STATES.has(state)) fail(`ticket ${key}: state must be one of ${[...WORK_STATES].join("|")}`);
      const payload = { ...extra, key, title, roadmap, state, depends_on: depends, artifact_slots: [] };
      if (state === "blocked") payload.block = { reason: reason ?? (depends.length ? `waits on ${depends.join(", ")}` : fail(`ticket ${key}: a blocked ticket needs a reason`)) };
      if (state === "offered_review") offerNeedsPacket(key, payload);
      entries.push({ kind: "work_item", payload });
      seen.add(key);
    }
    const updated = new Set();
    for (const u of doc.updates) {
      if (!u || typeof u.key !== "string" || !u.merge || typeof u.merge !== "object" || Array.isArray(u.merge)) fail(`update ${u?.key ?? "?"}: expected {key, merge:{...}}`);
      if (updated.has(u.key)) fail(`update ${u.key} is listed twice`);
      const cur = items.find(i => i.key === u.key);
      if (!cur) fail(`update ${u.key}: no such ticket on the board`);
      for (const k of ["key", "slot", "cid", "links"]) if (k in u.merge) fail(`update ${u.key}: ${k} cannot be merged`);
      const { slot, cid, links, ...prev } = cur;
      const next = { ...prev, ...u.merge };
      for (const [k, v] of Object.entries(u.merge)) if (v === null) delete next[k];
      if (!declared.has(next.roadmap)) fail(`update ${u.key}: roadmap category "${next.roadmap}" is not declared in board/roadmap.json`);
      if (!WORK_STATES.has(next.state)) fail(`update ${u.key}: state must be one of ${[...WORK_STATES].join("|")}`);
      if (!Array.isArray(next.depends_on ?? [])) fail(`update ${u.key}: depends_on must be an array`);
      for (const d of next.depends_on ?? []) if (d === u.key || !seen.has(d)) fail(`update ${u.key}: depends on ${d}, which is ${d === u.key ? "itself" : "not on the board"}`);
      if (next.state === "blocked" && !next.block?.reason) fail(`update ${u.key}: a blocked ticket needs block.reason`);
      if (next.state !== "blocked") delete next.block;
      if (u.merge.state === "offered_review") offerNeedsPacket(u.key, next);
      entries.push({ kind: "work_item", payload: next });
      updated.add(u.key);
    }
    const r = await write(board, ref, head, args, entries, doc.message ?? `import ${doc.tickets.length} tickets and ${updated.size} updates from ${args.file}`);
    console.log(JSON.stringify({ action: "imported", added: doc.tickets.length, updated: updated.size, commit: r.commit }, null, 2));
    return;
  }

  if (cmd === "update") {
    if (typeof args.key !== "string") fail("update needs --key");
    const { board, head } = open({ ref });
    const items = itemsOf(board, ref);
    const cur = findItem(items, args.key);
    if (!cur) fail(`ticket ${args.key} is not on the board`);
    const { slot, cid, links, ...prev } = cur;
    const next = { ...prev };
    if (typeof args.title === "string") next.title = args.title;
    if (typeof args.detail === "string") next.detail = args.detail;
    if (typeof args.roadmap === "string") {
      if (!loadRoadmap().categories.some(c => c.id === args.roadmap)) fail(`roadmap category "${args.roadmap}" is not declared in board/roadmap.json`);
      next.roadmap = args.roadmap;
    }
    if (typeof args.state === "string") {
      if (!WORK_STATES.has(args.state)) fail(`--state must be one of ${[...WORK_STATES].join("|")}`);
      if (args.state === "offered_review") fail("an offer for review goes through an import file with a completion packet (EXP-PACKET-ON-OFFER)");
      next.state = args.state;
    }
    if (next.state === "blocked") {
      if (typeof args.reason === "string") next.block = { reason: args.reason };
      else if (!next.block?.reason) fail("a blocked ticket needs --reason");
    } else delete next.block;
    if (!next.roadmap) fail(`ticket ${args.key} has no roadmap category; pass --roadmap`);
    const r = await write(board, ref, head, args, [{ kind: "work_item", payload: next }], `update ${args.key}`);
    console.log(JSON.stringify({ action: "updated", key: args.key, roadmap: next.roadmap, state: next.state, commit: r.commit }, null, 2));
    return;
  }

  console.log(`usage: node scripts/board.mjs <command>
  init                         create the board from board/seed.json (an existing board is preserved)
  categories                   list the roadmap categories
  status [--roadmap C] [--state S] [--json]
  add --key K --title T --roadmap C [--depends A,B] [--state S] [--reason R] [--detail D] [--author A]
  import --file F.json         add many tickets in one commit ({schema_version:1, tickets:[{key,title,roadmap,depends?,state?,reason?,...}]})
  update --key K [--state S] [--reason R] [--title T] [--roadmap C] [--detail D] [--author A]`);
  if (cmd !== undefined && cmd !== "help") process.exit(2);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
```

## tests/board-offer-packet.test.mjs (396eb0fe88b6088346b570d3e97a5977e337b0f6)

```mjs
// EXP-PACKET-ON-OFFER: the board tool refuses an offer for review without a completion packet that verifies against
// its commit. An offer is a new ticket in offered_review, or an update that sets offered_review. Import files committed
// before the rule are listed by SHA-256 in board/pre-packet-imports.json and replay unchanged.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync, realpathSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildPacket } from "../scripts/completion-packet.mjs";
import { repoWithCommit } from "./board-packet-repo.mjs";

const CLI = resolve(dirname(fileURLToPath(import.meta.url)), "..", "scripts", "board.mjs");
function scratch(repo) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "seraphim-offer-")));
  writeFileSync(join(dir, "roadmap.json"), JSON.stringify({ schema_version: 1, categories: [{ id: "core", title: "Core" }] }));
  writeFileSync(join(dir, "pre.json"), JSON.stringify({ description: "test", sha256: [] }));
  const env = { ...process.env, SERAPHIM_BOARD_ROOT: join(dir, "store"), SERAPHIM_ROADMAP: join(dir, "roadmap.json"), SERAPHIM_NO_DASHBOARD: "1",
    SERAPHIM_PACKET_REPO: repo, SERAPHIM_PRE_PACKET: join(dir, "pre.json") };
  const run = (...a) => spawnSync(process.execPath, [CLI, ...a], { env, encoding: "utf8" });
  const file = (name, doc) => { const p = join(dir, name); writeFileSync(p, JSON.stringify(doc)); return p; };
  const imp = doc => run("import", "--file", file(`i-${Math.random().toString(36).slice(2)}.json`, { schema_version: 1, message: "t", updates: [], ...doc }));
  const ticket = key => JSON.parse(run("status", "--json").stdout).groups.core?.find(t => t.key === key);
  const ok = (res, what = "") => { assert.equal(res.status, 0, `${what} ${res.stderr}`); return res; };
  return { dir, env, run, file, imp, ticket, ok };
}

test("an offer with no packet, a packet that does not verify, or a packet for other tickets is refused, and nothing is written", () => {
  const r = repoWithCommit(), b = scratch(r.dir);
  try {
    b.ok(b.run("init"), "init");
    const good = buildPacket({ repo: r.dir, commit: r.commit, files: ["src/a.mjs"], tickets: ["T-1"], provider_lab: "ANTHROPIC" });
    const offer = (packet, more = {}) => b.imp({ tickets: [{ key: "T-1", title: "t", roadmap: "core", state: "offered_review", offer_ref: "claude/t", evidence: packet ? { completion_packet: packet } : {}, ...more }] });
    for (const [name, packet, why] of [["no packet", null, /completion_packet/], ["a wrong tree", { ...good, tree_sha256: "0".repeat(64) }, /TREE_MISMATCH/],
      ["another ticket's packet", { ...good, tickets: ["T-2"] }, /T-1/], ["a malformed packet", { ...good, extra: 1 }, /exactly/]]) {
      const res = offer(packet);
      assert.notEqual(res.status, 0, name); assert.match(res.stderr, why, name);
      assert.equal(b.ticket("T-1"), undefined, `${name}: nothing written`);
    }
    const ok = offer(good);
    assert.equal(ok.status, 0, ok.stderr);
    assert.equal(b.ticket("T-1").state, "offered_review");
  } finally { rmSync(r.dir, { recursive: true, force: true }); rmSync(b.dir, { recursive: true, force: true }); }
});

test("an update that offers needs a packet; an update to a ticket already offered does not; the CLI's update cannot offer", () => {
  const r = repoWithCommit(), b = scratch(r.dir);
  try {
    b.ok(b.run("init"), "init");
    assert.equal(b.imp({ tickets: [{ key: "T-1", title: "t", roadmap: "core", state: "active" }] }).status, 0);
    const bare = b.imp({ tickets: [], updates: [{ key: "T-1", merge: { state: "offered_review", offer_ref: "claude/t" } }] });
    assert.notEqual(bare.status, 0); assert.match(bare.stderr, /completion_packet/);
    const packet = buildPacket({ repo: r.dir, commit: r.commit, files: ["src/a.mjs"], tickets: ["T-1"], provider_lab: "ANTHROPIC" });
    assert.equal(b.imp({ tickets: [], updates: [{ key: "T-1", merge: { state: "offered_review", offer_ref: "claude/t", evidence: { completion_packet: packet } } }] }).status, 0);
    const review = b.imp({ tickets: [], updates: [{ key: "T-1", merge: { reviewed_by: "another lab" } }] });
    assert.equal(review.status, 0, review.stderr);
    assert.equal(b.imp({ tickets: [{ key: "T-2", title: "t", roadmap: "core", state: "active" }] }).status, 0);
    const cli = b.run("update", "--key", "T-2", "--state", "offered_review");
    assert.notEqual(cli.status, 0); assert.match(cli.stderr, /import file with a completion packet/);
  } finally { rmSync(r.dir, { recursive: true, force: true }); rmSync(b.dir, { recursive: true, force: true }); }
});

test("an import file listed as committed before the rule replays without packets; any other file does not", () => {
  const r = repoWithCommit(), b = scratch(r.dir);
  try {
    b.ok(b.run("init"), "init");
    const doc = { schema_version: 1, message: "an old offer", tickets: [{ key: "OLD-1", title: "t", roadmap: "core", state: "offered_review", offer_ref: "claude/t" }], updates: [] };
    const path = b.file("old.json", doc), sha = createHash("sha256").update(JSON.stringify(doc)).digest("hex");
    assert.notEqual(b.run("import", "--file", path).status, 0, "not listed: refused");
    writeFileSync(join(b.dir, "pre.json"), JSON.stringify({ description: "test", sha256: [sha] }));
    const res = b.run("import", "--file", path);
    assert.equal(res.status, 0, res.stderr);
    assert.equal(b.ticket("OLD-1").state, "offered_review");
  } finally { rmSync(r.dir, { recursive: true, force: true }); rmSync(b.dir, { recursive: true, force: true }); }
});
```

## tests/board-packet-repo.mjs (267b84f19feda85ec9400109f881bf8c2da9a5b6)

```mjs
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
```

## scripts/completion-packet.mjs (f10ceb51f05b4a537c9ed574debc9e400deb41cc)

```mjs
// Completion packets (EXP-PACKET-ON-OFFER; reflection cycle 2, graph/packet-on-offer; EYE-D-REFLECT-2).
//
// Roadmap v1.1, line 186: "Zero prose handoffs: Seats emit strict JSON completion packets (commit_sha, tree_sha256,
// provider_lab, model_id, cas_digests, quarantined_items)." A packet here has those six fields and the tickets it
// completes, and nothing else. Its shape is schemas/proposals/completion_packet.v1.json.
//
//   commit_sha         the full commit the work is at
//   tree_sha256        Git's SHA-256 tree id of that commit's files, re-derived from `git archive` with the acceptance
//                      gate's treeHash, so it can be checked again from disk
//   provider_lab       the lab of the seat that built it
//   model_id           the model, or null; a null model_id must be quarantined with why (no model identifiers in files)
//   cas_digests        "sha256:<hex>" of each file it names, at that commit
//   quarantined_items  what is QUARANTINED or NOT_ESTABLISHED, and why
//   tickets            the board tickets it completes
//
//   node scripts/completion-packet.mjs build --commit C --tickets A,B --files F1,F2 [--lab ANTHROPIC]
//   node scripts/completion-packet.mjs verify FILE          exit 1 if the packet does not verify
// The repository is this one, or SERAPHIM_PACKET_REPO.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { treeHash } from "../proposals/acceptance-gate/gate.mjs";

export const PACKET_FIELDS = Object.freeze(["commit_sha", "tree_sha256", "provider_lab", "model_id", "cas_digests", "quarantined_items", "tickets"]);
export const QUARANTINE_STATUS = Object.freeze(["QUARANTINED", "NOT_ESTABLISHED"]);
export const MODEL_ID_WITHHELD = "withheld: no model identifiers in files (the owner's standing rule); provider_lab is stated";
const HEX40 = /^[0-9a-f]{40}$/, HEX64 = /^[0-9a-f]{64}$/, DIGEST = /^sha256:[0-9a-f]{64}$/;
const LAB = /^[A-Z][A-Z0-9_]{1,31}$/, MODEL = /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,127}$/, TICKET = /^[A-Z][A-Z0-9]*(-[A-Z0-9]+)*$/;
const plain = v => v !== null && typeof v === "object" && !Array.isArray(v);
const text = (v, max) => typeof v === "string" && v.length > 0 && v.length <= max;
const safePath = p => text(p, 512) && !/[\u0000-\u001f]/.test(p) && p.split("/").every(s => s !== "" && s !== "." && s !== "..");
const sha256 = b => createHash("sha256").update(b).digest("hex");
const REPO = resolve(process.env.SERAPHIM_PACKET_REPO ?? join(dirname(fileURLToPath(import.meta.url)), ".."));

/** Why a packet's shape is refused: [{code, why}], empty when it is accepted. Checks no repository. */
export function packetRefusal(p) {
  const bad = why => ({ code: "PACKET_SHAPE", why });
  if (!plain(p) || Object.keys(p).sort().join() !== [...PACKET_FIELDS].sort().join()) return [bad(`a packet has exactly ${PACKET_FIELDS.join(", ")}`)];
  const out = [];
  if (!HEX40.test(p.commit_sha)) out.push(bad("commit_sha is a full 40-character commit id"));
  if (!HEX64.test(p.tree_sha256)) out.push(bad("tree_sha256 is 64 lower-case hex characters"));
  if (!LAB.test(p.provider_lab)) out.push(bad("provider_lab is an upper-case lab name, such as ANTHROPIC"));
  if (!(p.model_id === null || MODEL.test(p.model_id))) out.push(bad("model_id is a model id string, or null"));
  if (!plain(p.cas_digests) || !Object.keys(p.cas_digests).length || Object.keys(p.cas_digests).length > 1000) out.push(bad("cas_digests names 1 to 1000 files"));
  else for (const [f, d] of Object.entries(p.cas_digests)) if (!safePath(f) || !DIGEST.test(d)) out.push(bad(`cas_digests: ${JSON.stringify(f).slice(0, 80)} must be a relative repository path with a "sha256:<hex>" digest`));
  if (!Array.isArray(p.quarantined_items) || p.quarantined_items.length > 100) out.push(bad("quarantined_items is a list of at most 100"));
  else for (const q of p.quarantined_items) {
    if (!plain(q) || Object.keys(q).sort().join() !== "item,status,why" || !text(q.item, 300) || !QUARANTINE_STATUS.includes(q.status) || !text(q.why, 2000)) out.push(bad(`a quarantined item is {item, status: ${QUARANTINE_STATUS.join("|")}, why}`));
  }
  if (!Array.isArray(p.tickets) || !p.tickets.length || p.tickets.length > 50 || !p.tickets.every(t => typeof t === "string" && TICKET.test(t) && t.length <= 64)) out.push(bad("tickets lists 1 to 50 board ticket keys"));
  if (p.model_id === null && Array.isArray(p.quarantined_items) && !p.quarantined_items.some(q => q?.item === "model_id")) out.push(bad("model_id is null, so quarantined_items must say why (item \"model_id\")"));
  return out;
}

const git = (repo, args, opts = {}) => execFileSync("git", ["-C", repo, ...args], { maxBuffer: 1 << 30, stdio: ["pipe", "pipe", "ignore"], ...opts });
const treeCache = new Map();
/** Git's SHA-256 tree id of a commit's files, from `git archive` and the acceptance gate's treeHash. */
export function treeOfCommit(repo, commit) {
  const key = `${repo}\0${commit}`;
  if (!treeCache.has(key)) {
    const dir = mkdtempSync(join(tmpdir(), "packet-tree-"));
    try { execFileSync("tar", ["-x", "-C", dir], { input: git(repo, ["archive", commit]), maxBuffer: 1 << 30 }); treeCache.set(key, treeHash(dir)); }
    finally { rmSync(dir, { recursive: true, force: true }); }
  }
  return treeCache.get(key);
}
const fileAt = (repo, commit, path) => { try { return git(repo, ["show", `${commit}:${path}`]); } catch { return null; } };
const isCommit = (repo, c) => { try { return git(repo, ["cat-file", "-t", c]).toString().trim() === "commit"; } catch { return false; } };

/** Does the packet verify against the repository? [{code, why}], empty when it does. */
export function verifyPacket(p, { repo = REPO } = {}) {
  const shape = packetRefusal(p);
  if (shape.length) return shape;
  if (!isCommit(repo, p.commit_sha)) return [{ code: "NO_COMMIT", why: `${p.commit_sha} is not a commit in ${repo}` }];
  const out = [], tree = treeOfCommit(repo, p.commit_sha);
  if (tree !== p.tree_sha256) out.push({ code: "TREE_MISMATCH", why: `the commit's tree re-derives to ${tree}, not ${p.tree_sha256}` });
  for (const [f, d] of Object.entries(p.cas_digests)) {
    const b = fileAt(repo, p.commit_sha, f);
    if (b === null) out.push({ code: "CAS_MISMATCH", why: `${f} is not in ${p.commit_sha.slice(0, 7)}` });
    else if (`sha256:${sha256(b)}` !== d) out.push({ code: "CAS_MISMATCH", why: `${f} at ${p.commit_sha.slice(0, 7)} is sha256:${sha256(b)}, not ${d}` });
  }
  return out;
}

/** Build a packet for a commit, from the repository itself. */
export function buildPacket({ repo = REPO, commit, files, tickets, provider_lab, model_id = null, quarantined = [] }) {
  const commit_sha = git(repo, ["rev-parse", "--verify", `${commit}^{commit}`]).toString().trim();
  const cas_digests = {};
  for (const f of [...new Set(files)].sort()) {
    const b = fileAt(repo, commit_sha, f);
    if (b === null) throw Error(`PACKET_BUILD: ${f} is not in ${commit_sha.slice(0, 7)}`);
    cas_digests[f] = `sha256:${sha256(b)}`;
  }
  const quarantined_items = [...(model_id === null && !quarantined.some(q => q.item === "model_id") ? [{ item: "model_id", status: "QUARANTINED", why: MODEL_ID_WITHHELD }] : []), ...quarantined];
  const p = { commit_sha, tree_sha256: treeOfCommit(repo, commit_sha), provider_lab, model_id, cas_digests, quarantined_items, tickets };
  const bad = packetRefusal(p);
  if (bad.length) throw Error(`PACKET_BUILD: ${bad[0].why}`);
  return p;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, ...rest] = process.argv.slice(2);
  const opt = k => { const i = rest.indexOf(`--${k}`); return i >= 0 ? rest[i + 1] : undefined; };
  if (cmd === "build") {
    const list = k => (opt(k) ?? "").split(",").filter(Boolean);
    console.log(JSON.stringify(buildPacket({ commit: opt("commit"), files: list("files"), tickets: list("tickets"), provider_lab: opt("lab") ?? "ANTHROPIC" }), null, 2));
  } else if (cmd === "verify" && rest[0]) {
    const bad = verifyPacket(JSON.parse(readFileSync(rest[0], "utf8")));
    for (const b of bad) console.error(`${b.code}: ${b.why}`);
    process.exitCode = bad.length ? 1 : 0;
  } else { console.error("usage: completion-packet.mjs build --commit C --tickets A,B --files F1,F2 [--lab L] | verify FILE"); process.exitCode = 2; }
}
```
