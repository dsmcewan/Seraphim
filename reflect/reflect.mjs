#!/usr/bin/env node
// SELF-REFLECTION AND SPECIALIZED BUILDER TEAMS (owner direction 2026-11-23). activation_authority: NONE.
//
// A builder team is a specialty: the paths it builds and what it is expected to know. When a piece of work ends, the
// team that built it answers two questions, in a reflection packet (seraphim.reflection/v1):
//
//   WHAT COULD WE IMPROVE?            An improvement names what happened IN THIS WORK that shows the need (a test that
//                                     caught something late, a deliberate break that survived, a finding a coach or
//                                     validator raised, a stale output) and what to change. "We could be more careful"
//                                     is refused: an improvement without evidence is a mood, not a finding.
//   WHAT ALTERNATIVES COULD WE TRY?   An alternative names another approach, why it might be better, HOW IT WOULD BE
//                                     TESTED (the measure that would show it), a bounded cost, and its kind:
//                                       model     another model in the seat      -> a seat A/B test (seats/ab.mjs)
//                                       approach  another way to build it        -> a spike, kept or thrown away on the measure
//                                       research  a question to investigate first -> a research team (research/optimize.mjs)
//
// A reflection changes nothing by itself. `experimentsFrom` turns its alternatives into experiment proposals; whoever
// owns the decision picks. An alternative that touches the control plane is a CONTROL_PLANE_PROPOSAL (the self-repair
// rule of proposals/ownership): it is listed, marked, and never tried without The Eye.
//
// A team does not grade itself: a reflection is self-report. It states what it could not verify, and its improvements
// are claims for a coach from another lab (coach/coach.mjs) or The Eye to weigh, not conclusions.
//
// Must never: accept an improvement with no evidence or an alternative with no test; let a reflection activate anything;
// count the same improvement twice; or exceed the bounds (a reflection is short, or it is not read).
import { createHash } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { canonical } from "../schemas/drafts/signed-bytes.mjs";
import { planEffort } from "../research/optimize.mjs";

export const REFLECTION_SCHEMA = "seraphim.reflection/v1";
export const KINDS = Object.freeze(["model", "approach", "research"]);
export const COSTS = Object.freeze(["hours", "a day", "days"]);
export const BOUNDS = Object.freeze({ improvements: 5, alternatives: 3, went_well: 3 });
export const CONTROL_PLANE = Object.freeze(["controller/", "telos/", "src/router/", "router/allowlist.json", "OWNERSHIP.json", "schemas/frozen/"]);
export const QUESTIONS = Object.freeze(["What could we improve, and what in this work shows it?", "What alternatives could we research and try, and how would each be tested?"]);

// The specialist teams: what each builds here, and what it is expected to know. A path belongs to the first team whose
// prefix covers it; a team's own tests travel with it.
export const TEAMS = Object.freeze({
  schemas: { specialty: "Record formats and their signed bytes: JSON Schema, canonical JSON, cross-implementation agreement.", paths: ["schemas/", "tests/schemas", "tests/signed-bytes", "tests/lib/mini-schema", "tests/cross/", "proposals/roadmap-v1.2/"] },
  gate: { specialty: "Acceptance and tamper evidence: tree hashes, signatures, hash-chained logs, crash recovery.", paths: ["proposals/acceptance-gate/", "tests/acceptance-gate"] },
  ownership: { specialty: "Who may write and review what: write-cones, the control plane, the cross-lab rule, the provider roster.", paths: ["proposals/ownership/", "proposals/router-allowlist/", "tests/ownership", "tests/router-allowlist"] },
  graph: { specialty: "The knowledge graph and the board: sources, provenance, traversal, the dashboard built from them.", paths: ["graph/", "board/", "scripts/", "docs/dashboard/", "tests/graph", "tests/board", "tests/dashboard"] },
  research: { specialty: "How research teams are run and measured: effort, overlap, yield, citation integrity.", paths: ["research/", "docs/research/", "tests/research"] },
  seats: { specialty: "How seats work together and are compared: coaching, rotation, A/B tests of models, reflection.", paths: ["coach/", "seats/", "reflect/", "tests/coach", "tests/seats", "tests/reflect"] },
});

const str = (v, max = 2000) => typeof v === "string" && v.trim() !== "" && v.length <= max;
const plain = v => v !== null && typeof v === "object" && !Array.isArray(v);
const keysAre = (o, ks) => plain(o) && Object.keys(o).sort().join(",") === [...ks].sort().join(",");
const ID = /^[a-z0-9][a-z0-9-]{0,31}$/;
const VAGUE = /^(we |i )?(could|should|need to|must)? ?(be |do |try |work )?(more |better |harder )?(careful|carefully|better|thorough|thoroughly|diligent|improve|quality|attention)\.?$/i;
const covers = (prefix, p) => p === prefix || p.startsWith(prefix);

/** The team that builds `path`, or null. */
export const teamOf = path => Object.entries(TEAMS).find(([, t]) => t.paths.some(p => covers(p, path)))?.[0] ?? null;
/** The teams whose work a change touches, and the paths no team builds. */
export function teamsFor(paths) {
  const teams = new Map(), unowned = [];
  for (const p of paths) { const t = teamOf(p); if (t) teams.set(t, [...(teams.get(t) ?? []), p]); else unowned.push(p); }
  return { teams: Object.fromEntries(teams), unowned };
}
const touchesControlPlane = paths => paths.filter(p => CONTROL_PLANE.some(c => covers(c, p)));

/** Why a reflection packet is refused: a list, empty when it is accepted. */
export function reflectionRefusal(r) {
  if (!keysAre(r, ["schema", "team", "work", "went_well", "improvements", "alternatives", "unverified"])) return ["a reflection has exactly schema, team, work, went_well, improvements, alternatives and unverified"];
  const why = [];
  if (r.schema !== REFLECTION_SCHEMA) why.push(`schema must be ${REFLECTION_SCHEMA}`);
  if (!Object.hasOwn(TEAMS, String(r.team))) why.push(`team is one of ${Object.keys(TEAMS).join(", ")}`);
  if (!keysAre(r.work, ["id", "commit"]) || !str(r.work.id, 128) || !/^[0-9a-f]{7,64}$/.test(r.work.commit ?? "")) why.push("work is {id, commit}: what was built and the commit it ended at");
  for (const k of ["went_well", "improvements", "alternatives", "unverified"]) if (!Array.isArray(r[k])) why.push(`${k} is a list, empty when there is nothing`);
  if (why.length) return why;
  if (r.went_well.length > BOUNDS.went_well || !r.went_well.every(x => str(x))) why.push(`went_well is at most ${BOUNDS.went_well} short statements`);
  if (!r.unverified.every(x => str(x))) why.push("unverified lists what the team could not check, as text");
  if (r.improvements.length > BOUNDS.improvements) why.push(`at most ${BOUNDS.improvements} improvements: pick the ones that matter`);
  if (r.alternatives.length > BOUNDS.alternatives) why.push(`at most ${BOUNDS.alternatives} alternatives: pick the ones worth a test`);
  if (!r.improvements.length && !r.alternatives.length) why.push("a reflection answers at least one of the two questions: an improvement or an alternative");
  const ids = new Set();
  const id = (x, what) => { if (!ID.test(x?.id ?? "") || ids.has(x.id)) why.push(`${what} ids are short, lower case and unique (${x?.id})`); else ids.add(x.id); };
  for (const i of r.improvements) {
    if (!keysAre(i, ["id", "observation", "evidence", "change"])) { why.push("an improvement has exactly id, observation, evidence and change"); continue; }
    id(i, "improvement");
    if (!str(i.observation) || VAGUE.test(i.observation.trim())) why.push(`improvement ${i.id}: say what happened, not a resolution to be more careful`);
    if (!str(i.evidence)) why.push(`improvement ${i.id}: name what in this work shows it (a test, a finding, a commit)`);
    if (!str(i.change) || VAGUE.test(i.change.trim())) why.push(`improvement ${i.id}: say what to change`);
  }
  for (const a of r.alternatives) {
    if (!keysAre(a, ["id", "kind", "approach", "why", "test", "cost", "paths"])) { why.push("an alternative has exactly id, kind, approach, why, test, cost and paths"); continue; }
    id(a, "alternative");
    if (!KINDS.includes(a.kind)) why.push(`alternative ${a.id}: kind is one of ${KINDS.join(", ")}`);
    if (!str(a.approach) || !str(a.why)) why.push(`alternative ${a.id}: say the approach and why it might be better`);
    if (!str(a.test)) why.push(`alternative ${a.id}: say how it would be tested: the measure that would show it is better`);
    if (!COSTS.includes(a.cost)) why.push(`alternative ${a.id}: cost is one of ${COSTS.join(", ")}`);
    if (!Array.isArray(a.paths) || !a.paths.every(p => str(p, 256) && !p.startsWith("/") && !p.split("/").includes(".."))) why.push(`alternative ${a.id}: paths are the repository paths it would touch (possibly none)`);
  }
  return why;
}

const norm = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
/** Merge several members' reflections on one piece of work: the same improvement or alternative counts once, naming who raised it. */
export function mergeReflections(reflections) {
  const improvements = new Map(), alternatives = new Map();
  for (const { by, reflection: r } of reflections) {
    const bad = reflectionRefusal(r); if (bad.length) throw Error(`REFLECTION_REFUSED (${by}): ${bad[0]}`);
    for (const i of r.improvements) { const k = norm(i.observation); improvements.set(k, { ...(improvements.get(k) ?? i), raised_by: [...(improvements.get(k)?.raised_by ?? []), by] }); }
    for (const a of r.alternatives) { const k = `${a.kind}|${norm(a.approach)}`; alternatives.set(k, { ...(alternatives.get(k) ?? a), raised_by: [...(alternatives.get(k)?.raised_by ?? []), by] }); }
  }
  return { improvements: [...improvements.values()], alternatives: [...alternatives.values()] };
}

/** Turn a reflection's alternatives into experiment proposals, cheapest first. Nothing here runs or activates anything. */
export function experimentsFrom(r, { ceiling = 8 } = {}) {
  const bad = reflectionRefusal(r); if (bad.length) throw Error(`REFLECTION_REFUSED: ${bad[0]}`);
  return [...r.alternatives].sort((a, b) => COSTS.indexOf(a.cost) - COSTS.indexOf(b.cost)).map(a => {
    const cp = touchesControlPlane(a.paths);
    const base = { id: `${r.team}/${a.id}`, team: r.team, work: r.work.id, kind: a.kind, approach: a.approach, measure: a.test, cost: a.cost, paths: a.paths, activation_authority: "NONE",
      classification: cp.length ? "CONTROL_PLANE_PROPOSAL" : "PROPOSAL", ...(cp.length ? { control_plane_paths: cp, needs: "The Eye, and review by two labs other than the proposer's" } : {}) };
    if (a.kind === "model") return { ...base, runs_as: "seat A/B test (seats/ab.mjs): matched live pairs, judged by another lab; the incumbent is kept unless the lead is established" };
    if (a.kind === "research") return { ...base, runs_as: "research team (research/optimize.mjs)", effort: (({ kind, max_specialists }) => ({ kind, max_specialists }))(planEffort({ kind: "investigation", ceiling })) };
    return { ...base, runs_as: "spike: a throwaway build, kept or discarded on the stated measure" };
  });
}

/** The digest a reflection is recorded under. */
export const reflectionDigest = r => createHash("sha256").update(canonical(r), "utf8").digest("hex");

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, file] = process.argv.slice(2);
  if (cmd !== "check" || !file || !existsSync(file)) { console.error("usage: reflect.mjs check FILE   (a reflection, or a list of them)"); process.exitCode = 2; }
  else {
    const doc = JSON.parse(readFileSync(file, "utf8")), list = Array.isArray(doc) ? doc : [doc];
    const out = list.map(r => { const errors = reflectionRefusal(r); return { team: r?.team ?? null, work: r?.work?.id ?? null, valid: !errors.length, errors, sha256: errors.length ? null : reflectionDigest(r), experiments: errors.length ? [] : experimentsFrom(r) }; });
    console.log(JSON.stringify(out, null, 2)); process.exitCode = out.every(o => o.valid) ? 0 : 1;
  }
}
