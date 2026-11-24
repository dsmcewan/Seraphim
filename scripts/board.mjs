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
      if (u.merge.decision && prev.decision) {
        const s = u.merge.decision.supersedes;
        const superseded = s && (
          (typeof s === "object" && s.option === prev.decision.option && s.date === prev.decision.date) ||
          (typeof s === "string" && s.includes(String(prev.decision.option)) && s.includes(String(prev.decision.date)))
        );
        const sameOption = u.merge.decision.option && prev.decision.option && u.merge.decision.option === prev.decision.option;
        if (!superseded && !sameOption) {
          fail(`update ${u.key}: decision clashes with recorded option "${prev.decision.option}" (${prev.decision.owner_words ?? ""}, ${prev.decision.date ?? ""})`);
        }
      }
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
