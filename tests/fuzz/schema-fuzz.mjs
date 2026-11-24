#!/usr/bin/env node
// Differential fuzzing of the schemas (the reflection experiment schemas/differential-fuzz, 2026-11-23).
//
//   node tests/fuzz/schema-fuzz.mjs [--cases N] [--seed S]
//
// For each schema: start from valid records, apply one or two random mutations, and ask three implementations for a
// verdict: the hand-written checker, Ajv, and Python jsonschema. The same seed gives the same cases. A disagreement is
// printed with the case that caused it. Exit 0: no disagreement; 1: at least one.
import { readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { check } from "../lib/mini-schema.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const Ajv = createRequire(import.meta.url)("ajv/dist/2020").default;
const h = c => c.repeat(64), SIG = "ab".repeat(64);
const load = f => JSON.parse(readFileSync(join(ROOT, f), "utf8"));
const route = { route_policy_id: "rp-code-1", task_domain: "code.build", eligible_provider_labs: ["OPENAI", "ANTHROPIC", "GOOGLE"], eligible_vpc_lineages: [], require_distinct_challenger_lab: true, vpc_local_only: false,
  max_cost_per_step_micros: 250000, fallback_order: ["ANTHROPIC", "OPENAI"], fallback_vpc_lineages: [], circuit_breaker_fail_rate_ppm: 250000, eye_approval_sig_ed25519: null };
const proposed = load("proposals/router-allowlist/allowlist.proposed.json");
const approved = { ...proposed, task_domains: ["code.build"], labs: proposed.labs.map(l => ({ ...l, status: "APPROVED", zero_retention: { ...l.zero_retention, agreement_ref: "example agreement" }, endpoints: [{ ...l.endpoints[0], model_ids: ["example-model"] }] })) };
// SCH-4 restructured (SCH-REV-4): a covered audit before the registry opens, one registered and signed, a designated SB 813
// IVO, and an internal review.
function auditRecordSeeds() {
  const auth = (authority_id, authority_kind, more = {}) => ({ authority_id, citation: "example clause", source_version: "example version", authority_kind, applicability: "CONDITIONAL",
    applicability_basis: "Example determination.", effective_date: "2027-01-01", operative_date: null, exceptions_checked: true, verification_status: "NOT_ESTABLISHED", established_by: null, ...more });
  const base = (type, block, more = {}) => ({ record_id: "rec-2027-001", engagement_id: "eng-2027-001", contracting_entity_id: "entity-2027-001", engagement_type: type, evaluated_models: [{ provider_lab: "OPENAI", model_id: "example-model", config_sha256: h("a") }],
    evidence_cas_digests: [h("b"), h("c")],
    authority_records: [auth("CA_AB_1405", "ENACTED_FUTURE", { operative_date: "2029-01-01" }), auth("SERAPHIM_CROSS_LAB", "SERAPHIM_VOLUNTARY", { applicability: "APPLIES", verification_status: "ESTABLISHED", established_by: "The Eye" })],
    findings: [{ finding_id: "f1", finding_kind: "CONTROL_RESULT", authority_ids: ["SERAPHIM_CROSS_LAB"], status: "ESTABLISHED", statement: "Held.", evidence_cas_digests: [h("b")] },
      { finding_id: "f2", finding_kind: "OBLIGATION_SATISFIED", authority_ids: ["CA_AB_1405"], status: "NOT_ESTABLISHED", statement: "Not established.", evidence_cas_digests: [] }],
    limitations_and_not_established: ["Offline events: not established."], issued_ts_epoch: 1800000000,
    retention: { retention_class: type === "THIRD_PARTY_COVERED_AUDIT" ? "AB1405_AUDIT_DOCUMENTATION" : "SERAPHIM_VOLUNTARY_ARCHIVE", retention_until_ts_epoch: 1800000000 + 315576000 },
    covered_audit: null, ivo_assessment: null, internal_review: null, ...block, record_sig_ed25519: null, ...more });
  const covered = () => ({ auditor: { name: "Example Audit LLC", registration_status: "REGISTRY_NOT_OPEN", registration_id: null },
    report_elements: { scope_and_objectives: "Scope.", results_summary: "Results.", deficiency_remediations: [{ owner: "auditee-ops", action: "Rotate keys.", due_ts_epoch: 1801000000 }],
      internal_framework_assessment: { framework_ref: "Framework v2", implementation_assessed: true, adherence_assessed: true, assessment: "Assessed." } },
    independence: { financial_or_business_interest_in_auditee: false, auditor_built_or_operated_subject: false, reviews_own_work: false, engagement_employment_conflict: false, subject_matter_employment_within_12_months: false,
      impartiality_threat_unresolved: false, competence_established: true, fee_contingent_on_outcome: false, agency_standards_applied: null, professional_standards_exception: null, cross_lab_verifier_enforced: true },
    compliance_statement: { signer_name: "Example Lead", signer_role: "Lead", signer_authority: "Board resolution, example.", signed_date: null, statement: "Statement.", signer_sig_ed25519: null } });
  return [
    base("THIRD_PARTY_COVERED_AUDIT", { covered_audit: covered() }),
    base("THIRD_PARTY_COVERED_AUDIT", { covered_audit: { ...covered(), auditor: { name: "Example Audit LLC", registration_status: "REGISTERED", registration_id: "CA-AIR-0001" },
      compliance_statement: { ...covered().compliance_statement, signed_date: "2029-02-01", signer_sig_ed25519: SIG } } }, { record_sig_ed25519: SIG }),
    base("SB813_IVO_ASSESSMENT", { ivo_assessment: { ivo_name: "Example IVO", designation_status: "DESIGNATED", designation_date: "2028-03-01", approved_criteria_ref: "GovOps criteria, example", submitted_methodologies: ["Benchmark suite v1"], fee_contingent_on_outcome: false } }),
    base("INTERNAL_GOVERNANCE", { internal_review: { reviewer: "Internal team", statutory_audit: false } }),
  ];
}
export const TARGETS = [
  { file: "schemas/drafts/agent_identity_chain.v1.json", seeds: [
    { agent_uid: "6f1c2a9e-3b4d-4e5f-8a6b-7c8d9e0f1a2b", seat_role: "BUILDER_POLICY", provider_lab: "ANTHROPIC", base_weight_lineage: null, model_id: "example-model-1", model_config_sha256: h("c"), sandbox_profile_sha256: h("a"),
      ephemeral_pubkey_ed25519: "0123456789abcdef".repeat(4), issued_ts_epoch: 1795373295, expires_ts_epoch: 1795376895, parent_key_epoch_id: null },
    { agent_uid: "6f1c2a9e-3b4d-4e5f-8a6b-7c8d9e0f1a2b", seat_role: "CHALLENGER", provider_lab: "LOCAL_VPC", base_weight_lineage: "example-base-a", model_id: "provider/model-2.5:latest@2026", model_config_sha256: h("c"), sandbox_profile_sha256: h("a"),
      ephemeral_pubkey_ed25519: "0123456789abcdef".repeat(4), issued_ts_epoch: 1795373295, expires_ts_epoch: 1795376895, parent_key_epoch_id: "epoch-0001" }] },
  { file: "schemas/drafts/model_route_policy.v1.json", seeds: [route,
    { ...route, eligible_provider_labs: ["LOCAL_VPC"], eligible_vpc_lineages: ["example-base-a", "example-base-b"], vpc_local_only: true, fallback_order: ["LOCAL_VPC"], fallback_vpc_lineages: ["example-base-a"] },
    { ...route, eligible_provider_labs: ["OPENAI", "LOCAL_VPC"], eligible_vpc_lineages: ["example-base-a"], fallback_order: ["LOCAL_VPC", "OPENAI"], fallback_vpc_lineages: ["example-base-a"], eye_approval_sig_ed25519: SIG }] },
  { file: "schemas/drafts/mandate_envelope.v1.json", seeds: [
    { mandate_id: "m-0002", originator_principal_id: "controller:ctl-1", parent_mandate_id: "m-0001", route_policy_id: "rp-code-1", allowed_write_globs: ["src/crypto/**", "src/leases/**"], forbidden_globs: ["controller/**", "telos/**"],
      reversibility_ceiling: "REVERSIBLE_WORKTREE", max_spend_micros: 2500000, attempt_token: "7f3a9c01".repeat(4), issued_ts_epoch: 1795373295, expires_ts_epoch: 1795376895, originator_sig_ed25519: SIG },
    { mandate_id: "m-0001", originator_principal_id: `eye:${h("e")}`, parent_mandate_id: null, route_policy_id: "rp-code-1", allowed_write_globs: ["src/**", "README.md"], forbidden_globs: [],
      reversibility_ceiling: "EXTERNAL_CALL", max_spend_micros: 10000000, attempt_token: "f".repeat(64), issued_ts_epoch: 1795373295, expires_ts_epoch: 1795380495, originator_sig_ed25519: SIG }] },
  { file: "schemas/drafts/ledger_line.v1.json", seeds: [
    { seq_no: 7, prev_line_sha256: h("1"), merkle_root_sha256: h("2"), git_tree_sha256: h("3"), mandate_id: "m-0002", attempt_token: "7f3a9c01".repeat(4), actor_uid: "controller:ctl-1", provider_lab: "OPENAI", model_id: "example-code-model",
      event_kind: "MODEL_DISPATCHED", claim_status: "ESTABLISHED", artifact_cas_digests: [h("4"), h("5")], ts_epoch: 1795373300, controller_sig_ed25519: SIG },
    { seq_no: 0, prev_line_sha256: null, merkle_root_sha256: h("2"), git_tree_sha256: h("3"), mandate_id: null, attempt_token: null, actor_uid: `eye:${h("e")}`, provider_lab: null, model_id: null,
      event_kind: "EYE_DECISION", claim_status: "ESTABLISHED", artifact_cas_digests: [], ts_epoch: 1795373300, controller_sig_ed25519: SIG }] },
  { file: "schemas/drafts/ab1405_report.v1.json", seeds: ["THIRD_PARTY_COVERED_AUDIT", "INTERNAL_GOVERNANCE"].map(mode => ({ engagement_id: "eng-2027-001", engagement_mode: mode,
      evaluated_models: [{ provider_lab: "GOOGLE", model_id: "example-evaluated-model", config_sha256: h("9") }],
      independence_attestation: { built_by_auditor: false, twelve_month_cooling_off_verified: true, fee_contingent_on_outcome: false, cross_lab_verifier_enforced: true },
      scope_and_objectives: "System digests, period bounds, statute assessed.", results_and_evidence_cids: [h("6")], deficiency_remediations: [{ owner: "auditee-ciso", action: "Rotate the leaked key.", due_ts_epoch: 1800000000 }],
      internal_framework_comparison: "Compared against the auditee's published safety framework.", explicit_limitations_and_not_established: ["Offline events before the period: not_established."],
      issued_ts_epoch: 1795373295, retention_until_ts_epoch: 1795373295 + 315576000, compliance_statement_sig_ed25519: null })) },
  { file: "schemas/drafts/audit_record.v1.json", seeds: auditRecordSeeds() },
  { file: "proposals/router-allowlist/router_allowlist.v1.json", seeds: [proposed, approved,
    { ...approved, labs: [...approved.labs, { provider_lab: "LOCAL_VPC", status: "APPROVED", endpoints: [], vpc_checkpoints: [{ checkpoint_id: "ckpt-0", base_weight_lineage: "example-base-a", weights_sha256: h("1"), lineage_evidence: "Model card." }],
      zero_retention: { required: true, agreement_ref: "No egress.", attested_by: "THE_EYE" } }] }] },
];

const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const PRIMS = [null, true, false, 0, -1, 1, 1.5, 1e21, 2 ** 53, -(2 ** 53), 1000000, 1000001, "", "x", "X", [], {}, [null], "LOCAL_VPC", "OPENAI"];
const BITS = ["\n", "\r\n", "\r", " ", " ", "\u0085", " ", "\t", "\u0000", "A", "é", "/", "..", "%2e", ".", "-", "*", "0"];
/** Every path into a value: [] for the root, then keys and indexes. */
const paths = (v, at = []) => v && typeof v === "object" ? [at, ...(Array.isArray(v) ? v.map((x, i) => paths(x, [...at, i])) : Object.entries(v).map(([k, x]) => paths(x, [...at, k]))).flat()] : [at];
const get = (v, p) => p.reduce((a, k) => a[k], v);
const setAt = (root, p, f) => { if (!p.length) return f(root, null, null); const parent = get(root, p.slice(0, -1)); f(parent[p.at(-1)], parent, p.at(-1)); return root; };

function mutate(doc, r) {
  let d = JSON.parse(JSON.stringify(doc)); const kinds = [];
  const pick = xs => xs[Math.floor(r() * xs.length)];
  const prim = () => JSON.parse(JSON.stringify(pick(PRIMS)));   // a fresh copy: a shared [] or {} would be mutated by later cases
  for (let n = r() < 0.35 ? 2 : 1; n > 0; n--) {
    const p = pick(paths(d).filter(x => x.length)), cur = get(d, p), parent = get(d, p.slice(0, -1)), key = p.at(-1);
    const ops = ["replace", "delete"];
    if (typeof cur === "string") ops.push("append", "prepend", "upper", "truncate", "long", "append", "prepend");
    if (typeof cur === "number") ops.push("plus", "minus", "half", "negate");
    if (Array.isArray(cur)) ops.push("dup", "empty", "push");
    if (cur && typeof cur === "object" && !Array.isArray(cur)) ops.push("extra");
    const op = pick(ops); kinds.push(op);
    const put = v => { parent[key] = v; };
    if (op === "replace") put(prim());
    else if (op === "delete") { if (Array.isArray(parent)) parent.splice(key, 1); else delete parent[key]; }
    else if (op === "append") put(cur + pick(BITS)); else if (op === "prepend") put(pick(BITS) + cur);
    else if (op === "upper") put(cur.toUpperCase()); else if (op === "truncate") put(cur.slice(0, Math.floor(r() * cur.length)));
    else if (op === "long") put(cur.repeat(1 + Math.floor(r() * 400)).slice(0, 70000));
    else if (op === "plus") put(cur + 1); else if (op === "minus") put(cur - 1); else if (op === "half") put(cur + 0.5); else if (op === "negate") put(-cur);
    else if (op === "dup") { if (cur.length) cur.push(JSON.parse(JSON.stringify(cur[0]))); else cur.push("x"); }
    else if (op === "empty") put([]); else if (op === "push") cur.push(prim());
    else if (op === "extra") cur[pick(["note", "signature", "x", "__proto__x", ""])] = prim();
  }
  return { record: d, kinds: kinds.join("+") };
}

/** `overrides` maps a target's file to another path holding the schema to test in its place (the repository file is never touched). */
export function fuzz({ cases = 10000, seed = 1, python = true, overrides = {} } = {}) {
  const report = [];
  for (const [ti, t] of TARGETS.entries()) {
    const path = overrides[t.file] ?? join(ROOT, t.file), schema = JSON.parse(readFileSync(path, "utf8")), ajv = new Ajv({ strict: true, strictTypes: false, unicodeRegExp: true }); ajv.addKeyword("x-seraphim-signature");
    const { $id, ...rest } = schema; const validate = ajv.compile(rest);
    const r = rng(seed * 1000 + ti), list = [];
    for (const [i, s] of t.seeds.entries()) list.push({ name: `seed${i}`, record: s, kinds: "seed" });
    while (list.length < cases) { const m = mutate(t.seeds[Math.floor(r() * t.seeds.length)], r); list.push({ name: `c${list.length}`, ...m }); }
    let py = null;
    if (python) { const run = spawnSync("python3", ["-I", join(ROOT, "tests/cross/jsonschema_check.py"), path], { input: JSON.stringify(list.map(c => ({ name: c.name, record: c.record }))), encoding: "utf8", maxBuffer: 1 << 30 });
      if (run.status !== 0) throw Error(`python failed on ${t.file}: ${run.stderr.slice(0, 300)}`); py = JSON.parse(run.stdout); }
    let valid = 0; const disagreements = [];
    for (const c of list) { const mini = check(schema, c.record).length === 0, a = validate(c.record), p = py ? py[c.name] : mini; if (mini) valid++;
      if (mini !== a || mini !== p) disagreements.push({ case: c.name, kinds: c.kinds, mini, ajv: a, python: py ? p : null, record: c.record }); }
    for (const [i] of t.seeds.entries()) if (check(schema, t.seeds[i]).length) throw Error(`${t.file}: seed ${i} is not valid`);
    report.push({ file: t.file, cases: list.length, valid, invalid: list.length - valid, disagreements });
  }
  return report;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? Number(process.argv[i + 1]) : d; };
  const report = fuzz({ cases: arg("--cases", 10000), seed: arg("--seed", 1), python: !process.argv.includes("--no-python") });
  let total = 0;
  for (const t of report) { total += t.disagreements.length; console.log(`${t.file}: ${t.cases} cases, ${t.valid} valid, ${t.invalid} invalid, ${t.disagreements.length} disagreement(s)`);
    for (const d of t.disagreements.slice(0, 5)) console.log("   ", JSON.stringify({ ...d, record: JSON.stringify(d.record).slice(0, 300) })); }
  console.log(`total disagreements: ${total}`); process.exitCode = total ? 1 : 0;
}
