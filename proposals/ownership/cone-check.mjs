#!/usr/bin/env node
// Seraphim write-cone and review checks -- PROPOSAL, activation_authority: NONE (see README.md beside this file).
//
// cone:   every path a candidate changes must lie in the authoring seat's write-cone and outside its forbidden
//         paths (forbidden wins); AGY may only add files; a path in no cone is refused (default deny); a path that
//         leaves the repository is refused. A change under proposals/self-repair/ by a seat allowed there is in
//         cone but classified CONTROL_PLANE_PROPOSAL, with activation_authority NONE.
// review: a model seat never reviews its own seat's output; only a seat with may_approve can approve.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const DEFAULT_OWNERSHIP = join(dirname(fileURLToPath(import.meta.url)), "OWNERSHIP.proposed.json");
const SEATS = ["CODEX", "CLAUDE", "AGY", "CONTROLLER", "EYE"];
const ENTRY = /^(?!\/)(?![\s\S]*(?:^|\/)\.\.?(?:\/|(?![\s\S])))[A-Za-z0-9._/-]{1,512}(?![\s\S])/;

/** Load and check an ownership file. Throws on anything malformed, so a bad file can never widen a cone. */
export function loadOwnership(path = DEFAULT_OWNERSHIP) {
  const o = JSON.parse(readFileSync(path, "utf8"));
  const bad = why => { throw Error(`ownership ${path}: ${why}`); };
  if (o.schema !== "seraphim.ownership/v1") bad("schema must be seraphim.ownership/v1");
  if (o.default !== "deny") bad("default must be deny");
  if (Object.keys(o.seats ?? {}).sort().join() !== [...SEATS].sort().join()) bad(`seats must be exactly ${SEATS.join(", ")}`);
  for (const [name, s] of Object.entries(o.seats)) {
    for (const list of ["write", "forbid"]) {
      if (!Array.isArray(s[list])) bad(`${name}.${list} must be an array`);
      for (const e of s[list]) if (typeof e !== "string" || !ENTRY.test(e)) bad(`${name}.${list} entry ${JSON.stringify(e)} is not a repository-relative path`);
    }
    for (const f of ["append_only", "model_seat", "may_approve"]) if (typeof s[f] !== "boolean") bad(`${name}.${f} must be boolean`);
    if (s.model_seat && s.may_approve) bad(`${name}: a model seat may not approve`);
  }
  // No model seat may hold a control-plane path, and no two model seats may share a write entry.
  const covers = (entry, path) => entry.endsWith("/") ? path.startsWith(entry) || `${path}/` === entry : path === entry;
  const overlaps = (a, b) => covers(a, b) || covers(b, a);
  const models = SEATS.filter(n => o.seats[n].model_seat);
  for (const n of models) for (const w of o.seats[n].write) {
    for (const c of o.control_plane) if (overlaps(w, c)) bad(`model seat ${n} writes ${w}, which overlaps the control plane entry ${c}`);
    for (const m of models) if (m !== n) for (const w2 of o.seats[m].write) if (overlaps(w, w2)) bad(`${n} (${w}) and ${m} (${w2}) share a write-cone`);
  }
  if (o.self_repair) {
    if (!ENTRY.test(o.self_repair.dir) || !o.self_repair.dir.endsWith("/")) bad("self_repair.dir must be a directory entry");
    for (const n of o.self_repair.seats) if (!o.seats[n]?.model_seat) bad(`self_repair seat ${n} is not a model seat`);
    for (const t of o.self_repair.triggers ?? []) if (typeof t !== "string" || !ENTRY.test(t)) bad(`self_repair trigger ${JSON.stringify(t)} is not a repository-relative path`);
  }
  return o;
}

const covers = (entry, path) => entry.endsWith("/") ? path.startsWith(entry) : path === entry;

/**
 * Check one seat's changes. `changes` is [{status, path}] with status A (added), M (modified), D (deleted) or
 * T (type changed), as `git diff --no-renames --name-status` reports them (a rename is a D and an A, both checked).
 * Returns { ok, seat, classification, violations:[{path, status, code, why}], checked }.
 */
export function checkCone(ownership, seat, changes, { attemptToken = null } = {}) {
  const s = ownership.seats[seat];
  if (!s) return { ok: false, seat, classification: null, checked: 0, violations: [{ path: null, status: null, code: "UNKNOWN_SEAT", why: `no seat ${seat}` }] };
  const violations = [];
  let selfRepair = false;
  for (const { status, path } of changes) {
    const v = (code, why) => violations.push({ path, status, code, why });
    if (!["A", "M", "D", "T"].includes(status)) { v("BAD_STATUS", `unknown change status ${status}`); continue; }
    if (typeof path !== "string" || !ENTRY.test(path)) { v("OUTSIDE_REPOSITORY", "not a repository-relative path (absolute, .. segment or unusual characters)"); continue; }
    const forbidden = s.forbid.find(e => covers(e, path));
    if (forbidden) { v("FORBIDDEN", `${seat} is forbidden ${forbidden}`); continue; }
    const sr = ownership.self_repair;
    const inSelfRepair = sr && sr.seats.includes(seat) && covers(sr.dir, path);
    const plane = ownership.control_plane.find(e => covers(e, path));
    if (plane && seat !== "EYE") { v("CONTROL_PLANE", `${path} is control plane (${plane}); only The Eye writes it`); continue; }
    if (inSelfRepair) { selfRepair = true; continue; }
    const cone = s.write.find(e => covers(e, path));
    if (!cone) { v("NOT_IN_CONE", `${path} is in none of ${seat}'s write entries (default deny)`); continue; }
    if (s.append_only) {
      if (status !== "A") { v("APPEND_ONLY", `${seat} may only add files; this change is ${status}`); continue; }
      if (attemptToken !== null && !path.startsWith(`${cone}${attemptToken}/`)) { v("WRONG_ATTEMPT", `${seat} appends only under ${cone}${attemptToken}/`); continue; }
    }
    // Roadmap v1.1: a model seat's change to model-calling code (src/router/) is in its cone but enters the
    // quarantined self-repair path: CONTROL_PLANE_PROPOSAL, activation_authority NONE.
    if (s.model_seat && (sr?.triggers ?? []).some(t => covers(t, path))) selfRepair = true;
  }
  return { ok: violations.length === 0, seat, classification: selfRepair ? "CONTROL_PLANE_PROPOSAL" : "IN_CONE", activation_authority: selfRepair ? "NONE" : undefined, checked: changes.length, violations };
}

/**
 * May `reviewer` review (or approve) output authored by `author`? Under roadmap v1.1 a model-seat review also needs
 * both sides' provider labs (from the identity chain): the same lab, or the same stated base weight lineage, is
 * PROVIDER_MONOCULTURE; a missing lab is LAB_UNKNOWN, refused rather than assumed.
 */
export function checkReview(ownership, author, reviewer, { approve = false, authorLab = null, reviewerLab = null, authorLineage = null, reviewerLineage = null } = {}) {
  const a = ownership.seats[author], r = ownership.seats[reviewer];
  if (!a || !r) return { ok: false, code: "UNKNOWN_SEAT", why: `unknown seat ${!a ? author : reviewer}` };
  if (author === reviewer && a.model_seat) return { ok: false, code: "SELF_REVIEW", why: `${reviewer} never reviews ${author} output` };
  if (approve && !r.may_approve) return { ok: false, code: "CANNOT_APPROVE", why: `${reviewer} cannot approve; only The Eye approves` };
  if (!approve && !r.model_seat && reviewer !== "EYE") return { ok: false, code: "NOT_A_REVIEWER", why: `${reviewer} runs pinned checks; it is not a reviewer` };
  const cl = ownership.cross_lab;
  if (cl && a.model_seat && r.model_seat) {
    for (const [side, lab] of [["author", authorLab], ["reviewer", reviewerLab]]) {
      if (lab === null || lab === undefined) { if (cl.labs_required) return { ok: false, code: "LAB_UNKNOWN", why: `the ${side}'s provider lab is not stated; cross-lab review cannot be shown` }; }
      else if (!cl.labs.includes(lab)) return { ok: false, code: "LAB_UNKNOWN", why: `${lab} is not a known provider lab` };
    }
    if (authorLab && authorLab === reviewerLab) return { ok: false, code: "PROVIDER_MONOCULTURE", why: `${reviewer} on ${reviewerLab} may not review ${author} on the same lab` };
    if (authorLineage && authorLineage === reviewerLineage) return { ok: false, code: "PROVIDER_MONOCULTURE", why: `both sides share the base weight lineage ${authorLineage}` };
  }
  return { ok: true, code: approve ? "MAY_APPROVE" : "MAY_REVIEW" };
}

/** The changes between two commits, from Git, renames split into a deletion and an addition. */
export function changesBetween(repo, base, head) {
  const out = execFileSync("git", ["-C", repo, "diff", "--no-renames", "--name-status", "-z", base, head], { encoding: "buffer", maxBuffer: 64 << 20 });
  const parts = out.toString("utf8").split("\0").filter(Boolean);
  const changes = [];
  for (let i = 0; i < parts.length; i += 2) changes.push({ status: parts[i], path: parts[i + 1] });
  return changes;
}

function main(argv) {
  const a = {};
  for (let i = 1; i < argv.length; i++) if (argv[i].startsWith("--")) a[argv[i].slice(2)] = argv[++i];
  const out = o => process.stdout.write(JSON.stringify(o, null, 2) + "\n");
  const own = loadOwnership(a.ownership ?? DEFAULT_OWNERSHIP);
  if (argv[0] === "cone" && a.seat && a.base && a.head) {
    const r = checkCone(own, a.seat, changesBetween(a.repo ?? ".", a.base, a.head), { attemptToken: a.attempt ?? null });
    out(r); return r.ok ? 0 : 1;
  }
  if (argv[0] === "review" && a.author && a.reviewer) {
    const r = checkReview(own, a.author, a.reviewer, { approve: a.approve === "yes", authorLab: a["author-lab"] ?? null, reviewerLab: a["reviewer-lab"] ?? null, authorLineage: a["author-lineage"] ?? null, reviewerLineage: a["reviewer-lineage"] ?? null });
    out(r); return r.ok ? 0 : 1;
  }
  process.stderr.write(`usage: cone-check.mjs cone --seat SEAT --base COMMIT --head COMMIT [--repo DIR] [--attempt TOKEN] [--ownership FILE]
       cone-check.mjs review --author SEAT --reviewer SEAT [--author-lab LAB --reviewer-lab LAB] [--author-lineage L --reviewer-lineage L] [--approve yes] [--ownership FILE]
seats: ${SEATS.join(", ")}. exit 0: allowed; 1: refused (typed codes on stdout); 2: usage\n`);
  return 2;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
