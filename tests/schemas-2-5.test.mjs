// SCH-2 to SCH-5 under roadmap v1.1 section 4: SignedMandateEnvelope (item 3), LedgerEvidenceLine (item 4),
// AB1405AuditBundle (item 5) and DynamicModelRoutePolicy (item 2). Each carries exactly the roadmap's fields, refuses
// records that break them, and gets the same verdict from the Node checker and Python jsonschema.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { check } from "./lib/mini-schema.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DRAFTS = join(ROOT, "schemas/drafts");
const load = f => JSON.parse(readFileSync(join(DRAFTS, f), "utf8"));
const END = "(?![\\s\\S])";
const LINE_ENDINGS = { LF: "\n", CRLF: "\r\n", CR: "\r", LS: " ", PS: " ", NEL: "\u0085" };
const LABS = ["OPENAI", "ANTHROPIC", "GOOGLE", "XAI", "LOCAL_VPC"];

// Every pattern in a schema, at any depth: properties, array items, and the if/then branches.
const allPatterns = (s, at = "$") => !s || typeof s !== "object" ? [] : [
  ...(typeof s.pattern === "string" ? [[at, s.pattern]] : []),
  ...Object.entries(s.properties ?? {}).flatMap(([k, v]) => allPatterns(v, `${at}.${k}`)),
  ...allPatterns(s.items, `${at}[]`), ...allPatterns(s.if, `${at}<if>`), ...allPatterns(s.then, `${at}<then>`),
  ...(s.allOf ?? []).flatMap((b, i) => allPatterns(b, `${at}<allOf ${i}>`)),
];
const h = c => c.repeat(64);
const SIG = "ab".repeat(64);
// Typed principal ids (EYE-D-SCH2 M1 B, EYE-D-SCH3 L5 B): eye:<key_id>, controller:<id>, agent:<agent_uid>.
const EYE = `eye:${h("e")}`, CONTROLLER = "controller:ctl-1", AGENT = "agent:6f1c2a9e-3b4d-4e5f-8a6b-7c8d9e0f1a2b";
// A one-use attempt token: 32 to 64 lower-case hex (EYE-D-SCH2 M6 B).
const TOKEN = "7f3a9c01".repeat(4);

// ---- SCH-5 DynamicModelRoutePolicy (item 2) ----
// The Eye's decisions of 2026-11-23 change two fields from v1.1's list: eligible_vpc_lineages is added (EYE-D-SCH5 A),
// and circuit_breaker_fail_rate becomes the integer circuit_breaker_fail_rate_ppm (EYE-D-SIGBYTES B). Part 2 of EYE-D-SCH5
// (R1 C, R3 A, R4 C, R6 A, R7 A) gives task_domain a grammar and adds fallback_vpc_lineages after fallback_order.
const ROUTE = "model_route_policy.v1.json";
const ROUTE_FIELDS = ["route_policy_id", "task_domain", "eligible_provider_labs", "eligible_vpc_lineages", "require_distinct_challenger_lab", "vpc_local_only",
  "max_cost_per_step_micros", "fallback_order", "fallback_vpc_lineages", "circuit_breaker_fail_rate_ppm", "eye_approval_sig_ed25519"];
const route = () => ({ route_policy_id: "rp-code-1", task_domain: "code.build", eligible_provider_labs: ["OPENAI", "ANTHROPIC", "GOOGLE"], eligible_vpc_lineages: [],
  require_distinct_challenger_lab: true, vpc_local_only: false, max_cost_per_step_micros: 250000, fallback_order: ["ANTHROPIC", "OPENAI"],
  fallback_vpc_lineages: [], circuit_breaker_fail_rate_ppm: 250000, eye_approval_sig_ed25519: null });
// A VPC-only policy: one lab, two base-weight lineages.
const vpcRoute = () => ({ ...route(), route_policy_id: "rp-vpc-1", eligible_provider_labs: ["LOCAL_VPC"], eligible_vpc_lineages: ["example-base-a", "example-base-b"],
  vpc_local_only: true, fallback_order: ["LOCAL_VPC"], fallback_vpc_lineages: ["example-base-a"] });

// ---- SCH-2 SignedMandateEnvelope (item 3) ----
const MANDATE = "mandate_envelope.v1.json";
const MANDATE_FIELDS = ["mandate_id", "originator_principal_id", "parent_mandate_id", "route_policy_id", "allowed_write_globs", "forbidden_globs",
  "reversibility_ceiling", "max_spend_micros", "attempt_token", "issued_ts_epoch", "expires_ts_epoch", "originator_sig_ed25519"];
const mandate = () => ({ mandate_id: "m-0002", originator_principal_id: CONTROLLER, parent_mandate_id: "m-0001", route_policy_id: "rp-code-1",
  allowed_write_globs: ["src/crypto/**", "src/leases/**"], forbidden_globs: ["controller/**", "telos/**"], reversibility_ceiling: "REVERSIBLE_WORKTREE",
  max_spend_micros: 2500000, attempt_token: TOKEN, issued_ts_epoch: 1795373295, expires_ts_epoch: 1795376895, originator_sig_ed25519: SIG });
// The mandate m-0002 delegates from (EYE-D-SCH2 M4 B).
const parentMandate = () => ({ ...mandate(), mandate_id: "m-0001", originator_principal_id: EYE, parent_mandate_id: null, allowed_write_globs: ["src/**"],
  forbidden_globs: ["controller/**"], reversibility_ceiling: "EXTERNAL_CALL", max_spend_micros: 10000000, attempt_token: "0".repeat(32), expires_ts_epoch: 1795380495 });
// What a child must narrow, checked against its parent record (M4 B, EYE-D-M4-STRICT): a verifier check JSON Schema cannot state.
// A child mandate must be strictly narrower than its parent in at least one dimension (globs, forbidden paths, expiry,
// reversibility ceiling, route policy, spend cap); narrows() refuses a child whose authority equals its parent's. A glob
// covers another when they are equal, or when it is a directory prefix "d/**" and the other lies under "d/".
const CEILINGS = ["READ_ONLY", "REVERSIBLE_WORKTREE", "EXTERNAL_CALL", "CONTROL_PLANE_PROPOSAL"];
const covers = (p, g) => p === g || (p.endsWith("/**") && g.startsWith(p.slice(0, -2)));
const narrows = (child, parent) => {
  const strictlyNarrower =
    child.expires_ts_epoch < parent.expires_ts_epoch ||
    CEILINGS.indexOf(child.reversibility_ceiling) < CEILINGS.indexOf(parent.reversibility_ceiling) ||
    child.max_spend_micros < parent.max_spend_micros ||
    parent.allowed_write_globs.some(p => !child.allowed_write_globs.some(c => covers(c, p))) ||
    child.forbidden_globs.some(c => !parent.forbidden_globs.some(p => covers(p, c)));
  return [
    ...(child.parent_mandate_id === parent.mandate_id ? [] : ["parent_mandate_id: must name the parent"]),
    ...(child.route_policy_id === parent.route_policy_id ? [] : ["route_policy_id: must be the parent's"]),
    ...(child.allowed_write_globs.every(g => parent.allowed_write_globs.some(p => covers(p, g))) ? [] : ["allowed_write_globs: must lie inside the parent's"]),
    ...(parent.forbidden_globs.every(p => child.forbidden_globs.some(c => covers(c, p))) ? [] : ["forbidden_globs: must keep every parent's forbidden glob"]),
    ...(child.expires_ts_epoch <= parent.expires_ts_epoch ? [] : ["expires_ts_epoch: must not outlive the parent"]),
    ...(CEILINGS.indexOf(child.reversibility_ceiling) <= CEILINGS.indexOf(parent.reversibility_ceiling) ? [] : ["reversibility_ceiling: must not exceed the parent's"]),
    ...(child.max_spend_micros <= parent.max_spend_micros ? [] : ["max_spend_micros: must not exceed the parent's"]),
    ...(strictlyNarrower ? [] : ["mandate: child authority must be strictly narrower than parent (strict-subset rule)"]),
  ];
};

// ---- SCH-3 LedgerEvidenceLine (item 4) ----
const LEDGER = "ledger_line.v1.json";
const LEDGER_FIELDS = ["seq_no", "prev_line_sha256", "merkle_root_sha256", "git_tree_sha256", "mandate_id", "attempt_token", "actor_uid",
  "provider_lab", "model_id", "event_kind", "claim_status", "artifact_cas_digests", "ts_epoch", "controller_sig_ed25519"];
// REPORT_ISSUED records an AB 1405 bundle's issuance (EYE-D-A5, decided by The Eye 2026-11-23).
const EVENT_KINDS = ["LEASE_GRANTED", "MODEL_DISPATCHED", "PROVIDER_FAILOVER", "LEASE_REVOKED", "ACCESS_REFUSED", "CHECK_FAILED", "CHECK_PASSED", "SELF_REPAIR_QUARANTINED", "MERGE_READY", "EYE_DECISION", "REPORT_ISSUED"];
const line = () => ({ seq_no: 7, prev_line_sha256: h("1"), merkle_root_sha256: h("2"), git_tree_sha256: h("3"), mandate_id: "m-0002", attempt_token: TOKEN,
  actor_uid: CONTROLLER, provider_lab: "OPENAI", model_id: "example-code-model", event_kind: "MODEL_DISPATCHED", claim_status: "ESTABLISHED",
  artifact_cas_digests: [h("4"), h("5")], ts_epoch: 1795373300, controller_sig_ed25519: SIG });

// An Eye decision: no model, and no mandate or attempt, because The Eye acts on its own authority (EYE-D-SCH3 L4 B).
const eyeLine = () => ({ ...line(), mandate_id: null, attempt_token: null, actor_uid: EYE, provider_lab: null, model_id: null, event_kind: "EYE_DECISION" });

// ---- SCH-4 AB1405AuditBundle (item 5) ----
// compliance_statement_sig is renamed compliance_statement_sig_ed25519 (EYE-D-SIGBYTES B).
const AUDIT = "ab1405_report.v1.json";
const AUDIT_FIELDS = ["engagement_id", "engagement_mode", "evaluated_models", "independence_attestation", "scope_and_objectives", "results_and_evidence_cids",
  "deficiency_remediations", "internal_framework_comparison", "explicit_limitations_and_not_established", "issued_ts_epoch", "retention_until_ts_epoch", "compliance_statement_sig_ed25519"];
const ATT = (b, c, f, x) => ({ built_by_auditor: b, twelve_month_cooling_off_verified: c, fee_contingent_on_outcome: f, cross_lab_verifier_enforced: x });
const audit = () => ({ engagement_id: "eng-2027-001", engagement_mode: "THIRD_PARTY_COVERED_AUDIT",
  evaluated_models: [{ provider_lab: "GOOGLE", model_id: "example-evaluated-model", config_sha256: h("9") }], independence_attestation: ATT(false, true, false, true),
  scope_and_objectives: "System digests, period bounds, statute assessed; THIRD_PARTY_COVERED_AUDIT.", results_and_evidence_cids: [h("6")],
  deficiency_remediations: [{ owner: "auditee-ciso", action: "Rotate the leaked key.", due_ts_epoch: 1800000000 }],
  internal_framework_comparison: "Compared against the auditee's published safety framework.",
  explicit_limitations_and_not_established: ["Offline events before the period: not_established."], issued_ts_epoch: 1795373295, retention_until_ts_epoch: 1795373295 + 315576000,
  compliance_statement_sig_ed25519: null });

// What JSON Schema cannot say; the verifier adds it.
const verifyRoute = r => [...check(load(ROUTE), r),
  ...(Array.isArray(r.fallback_order) && Array.isArray(r.eligible_provider_labs) && r.fallback_order.some(l => !r.eligible_provider_labs.includes(l)) ? ["$: fallback_order names a lab that is not eligible"] : []),
  ...(Array.isArray(r.fallback_vpc_lineages) && Array.isArray(r.eligible_vpc_lineages) && r.fallback_vpc_lineages.some(g => !r.eligible_vpc_lineages.includes(g)) ? ["$: fallback_vpc_lineages names a lineage that is not eligible"] : [])];
const verifyMandate = r => [...check(load(MANDATE), r),
  ...(Number.isInteger(r.issued_ts_epoch) && Number.isInteger(r.expires_ts_epoch) && r.expires_ts_epoch <= r.issued_ts_epoch ? ["$: expires_ts_epoch must be after issued_ts_epoch"] : [])];
const verifyLine = r => [...check(load(LEDGER), r),
  ...(Number.isInteger(r.seq_no) && "prev_line_sha256" in r && ((r.seq_no === 0) !== (r.prev_line_sha256 === null)) ? ["$: prev_line_sha256 is null exactly when seq_no is 0"] : []),
  ...("provider_lab" in r && "model_id" in r && ((r.provider_lab === null) !== (r.model_id === null)) ? ["$: provider_lab and model_id are null together"] : [])];
// EYE-D-A5 (decided by The Eye 2026-11-23): retention lasts at least ten years from issue.
const TEN_YEARS = 315576000;
const verifyAudit = r => [...check(load(AUDIT), r),
  ...(Number.isInteger(r.issued_ts_epoch) && Number.isInteger(r.retention_until_ts_epoch) && r.retention_until_ts_epoch - r.issued_ts_epoch < TEN_YEARS
    ? [`$: retention_until_ts_epoch must be at least issued_ts_epoch + ${TEN_YEARS}`] : [])];
// What the ledger establishes (EYE-D-A5): the issuance that counts is the earliest REPORT_ISSUED line naming the bundle's
// digest; a bundle claiming a later issue fails; retention is measured from that line, and a margin inside the
// controller clock's stated accuracy is NOT_ESTABLISHED, not a pass or a fail.
const retention = (bundle, digest, lines, accuracy = 0) => {
  const issued = lines.filter(l => l.event_kind === "REPORT_ISSUED" && l.artifact_cas_digests.includes(digest)).map(l => l.ts_epoch).sort((a, b) => a - b)[0];
  if (issued === undefined) return "NOT_ESTABLISHED";
  if (bundle.issued_ts_epoch > issued) return "FAILED";
  const margin = bundle.retention_until_ts_epoch - (issued + TEN_YEARS);
  return margin >= accuracy ? "ESTABLISHED" : margin < -accuracy ? "FAILED" : "NOT_ESTABLISHED";
};

const SCHEMAS = [
  { file: ROUTE, fields: ROUTE_FIELDS, good: route, verify: verifyRoute },
  { file: MANDATE, fields: MANDATE_FIELDS, good: mandate, verify: verifyMandate },
  { file: LEDGER, fields: LEDGER_FIELDS, good: line, verify: verifyLine },
  { file: AUDIT, fields: AUDIT_FIELDS, good: audit, verify: verifyAudit },
];

test("the five v1.1 drafts, and SCH-4 restructured (SCH-REV-4), are present and anchored at both ends at every depth", () => {
  const files = readdirSync(DRAFTS).filter(f => f.endsWith(".json")).sort();
  assert.deepEqual(files, ["ab1405_report.v1.json", "agent_identity_chain.v1.json", "audit_record.v1.json", "ledger_line.v1.json", "mandate_envelope.v1.json", "model_route_policy.v1.json"]);
  for (const f of files) {
    assert.match(load(f).title, f === "audit_record.v1.json" ? /SCH-4 restructured for EYE-D-LEGAL S1/ : /roadmap v1\.1/, f);
    for (const [at, p] of allPatterns(load(f))) {
      assert.ok(p.startsWith("^") && p.endsWith(END) && !/(^|[^\\])\$/.test(p), `${f} ${at}: ${p}`);
    }
  }
});

for (const { file, fields, good, verify } of SCHEMAS) {
  test(`${file}: exactly the v1.1 fields, all required, nothing else admitted`, () => {
    const s = load(file);
    assert.deepEqual(Object.keys(s.properties), fields);
    assert.deepEqual(s.required, fields);
    assert.equal(s.additionalProperties, false);
    assert.deepEqual(verify(good()), []);
  });
  test(`${file}: each missing field and an unknown field are refused`, () => {
    for (const f of fields) { const r = good(); delete r[f]; assert.ok(verify(r).some(e => e.includes(`missing ${f}`)), f); }
    assert.ok(verify({ ...good(), signature: "x" }).some(e => e.includes("unexpected field signature")));
  });
  test(`${file}: a leading or trailing line ending on any patterned value is refused`, () => {
    for (const [f, sub] of Object.entries(load(file).properties)) {
      if (!(sub.pattern ?? sub.items?.pattern)) continue;
      const base = good()[f]; const sample = (Array.isArray(base) ? base[0] : base) ?? "x";
      for (const [n, e] of Object.entries(LINE_ENDINGS)) for (const v of [sample + e, e + sample]) {
        assert.ok(verify({ ...good(), [f]: Array.isArray(base) ? [v] : v }).some(x => x.includes(f)), `${f} with ${n}`);
      }
    }
  });
}

test("DynamicModelRoutePolicy: two distinct labs, the distinct-challenger rule fixed true, fallback within the eligible labs", () => {
  const bad = {
    eligible_provider_labs: [["OPENAI"], ["OPENAI", "OPENAI"], ["OPENAI", "META"], [], ["LOCAL_VPC"]],
    require_distinct_challenger_lab: [false, "true", null], vpc_local_only: ["no", null],
    max_cost_per_step_micros: [-1, 1.5, 9007199254740992], fallback_order: [[], ["OPENAI", "OPENAI"], ["META"]],
    circuit_breaker_fail_rate_ppm: [-1, 1000001, 0.25, 250000.5, "250000", null], eye_approval_sig_ed25519: ["", "ab".repeat(63)], task_domain: ["", " x", "code", "Code.Build", "code..build", "code.build.", ".code.build", "-code.build", "code-.build", "a.b.c.d.e", "code_build.x", `a.${"b".repeat(127)}`],
  };
  for (const [f, vs] of Object.entries(bad)) for (const v of vs) assert.ok(verifyRoute({ ...route(), [f]: v }).some(e => e.includes(f)), `${f}=${JSON.stringify(v)}`);
  for (const rate of [0, 1000000, 500000]) assert.deepEqual(verifyRoute({ ...route(), circuit_breaker_fail_rate_ppm: rate }), [], `rate ${rate}`);
  assert.ok(verifyRoute({ ...route(), circuit_breaker_fail_rate: 0.25 }).some(e => e.includes("unexpected field circuit_breaker_fail_rate")), "the fractional field is gone");
  assert.deepEqual(verifyRoute({ ...route(), eye_approval_sig_ed25519: SIG }), [], "approved");
  assert.ok(verifyRoute({ ...route(), fallback_order: ["XAI"] }).some(e => e.includes("not eligible")));
  assert.deepEqual(verifyRoute({ ...route(), eligible_provider_labs: LABS, eligible_vpc_lineages: ["example-base-a"], fallback_order: [...LABS].reverse(), fallback_vpc_lineages: ["example-base-a"] }), []);
  for (const d of ["code.build", "policy.compile", "review.challenge.cross-lab", "a.b.c.d", "w1.c1"]) assert.deepEqual(verifyRoute({ ...route(), task_domain: d }), [], d);
});

test("DynamicModelRoutePolicy: inside LOCAL_VPC a distinct base-weight lineage counts as distinct (EYE-D-SCH5 A)", () => {
  assert.deepEqual(verifyRoute(vpcRoute()), [], "VPC-only with two lineages");
  assert.deepEqual(verifyRoute({ ...route(), eligible_provider_labs: ["OPENAI", "LOCAL_VPC"], eligible_vpc_lineages: ["example-base-a"], fallback_order: ["LOCAL_VPC", "OPENAI"], fallback_vpc_lineages: ["example-base-a"] }), [], "a frontier lab and one local lineage");
  const refused = {
    "VPC-only with one lineage": [{ ...vpcRoute(), eligible_vpc_lineages: ["example-base-a"] }, "eligible_vpc_lineages"],
    "VPC-only with no lineage": [{ ...vpcRoute(), eligible_vpc_lineages: [] }, "eligible_vpc_lineages"],
    "VPC-only with a frontier lab eligible": [{ ...vpcRoute(), eligible_provider_labs: ["LOCAL_VPC", "OPENAI"] }, "eligible_provider_labs"],
    "VPC-only with a repeated lineage": [{ ...vpcRoute(), eligible_vpc_lineages: ["example-base-a", "example-base-a"] }, "eligible_vpc_lineages"],
    "lineages differing only in case": [{ ...vpcRoute(), eligible_vpc_lineages: ["example-base-a", "Example-base-a"] }, "eligible_vpc_lineages"],
    "LOCAL_VPC alone without vpc_local_only": [{ ...vpcRoute(), vpc_local_only: false }, "eligible_provider_labs"],
    "LOCAL_VPC eligible with no lineage": [{ ...route(), eligible_provider_labs: ["OPENAI", "LOCAL_VPC"] }, "eligible_vpc_lineages"],
    "a lineage without LOCAL_VPC": [{ ...route(), eligible_vpc_lineages: ["example-base-a"] }, "eligible_provider_labs"],
    "a lineage id with a line ending": [{ ...vpcRoute(), eligible_vpc_lineages: ["example-base-a", "example-base-b\n"] }, "eligible_vpc_lineages"],
  };
  for (const [n, [r, field]] of Object.entries(refused)) assert.ok(verifyRoute(r).some(e => e.includes(field)), n);
});

test("DynamicModelRoutePolicy: fallback is the build order; unlisted labs and lineages review only (EYE-D-SCH5 R4 C, R7 A)", () => {
  assert.deepEqual(verifyRoute({ ...route(), fallback_order: ["OPENAI"] }), [], "GOOGLE and ANTHROPIC eligible but held for review");
  assert.deepEqual(verifyRoute({ ...vpcRoute(), fallback_vpc_lineages: ["example-base-b", "example-base-a"] }), [], "both lineages, either order");
  const refused = {
    "LOCAL_VPC in fallback with no lineage order": [{ ...vpcRoute(), fallback_vpc_lineages: [] }, "fallback_vpc_lineages"],
    "a lineage order without LOCAL_VPC in fallback": [{ ...route(), eligible_provider_labs: ["OPENAI", "LOCAL_VPC"], eligible_vpc_lineages: ["example-base-a"], fallback_order: ["OPENAI"], fallback_vpc_lineages: ["example-base-a"] }, "fallback_order"],
    "a fallback lineage that is not eligible": [{ ...vpcRoute(), fallback_vpc_lineages: ["example-base-c"] }, "not eligible"],
    "a repeated fallback lineage": [{ ...vpcRoute(), fallback_vpc_lineages: ["example-base-a", "example-base-a"] }, "fallback_vpc_lineages"],
    "an upper-case fallback lineage": [{ ...vpcRoute(), fallback_vpc_lineages: ["Example-base-a"] }, "fallback_vpc_lineages"],
  };
  for (const [n, [r, frag]] of Object.entries(refused)) assert.ok(verifyRoute(r).some(e => e.includes(frag)), n);
  assert.match(load(ROUTE).properties.max_cost_per_step_micros.description, /US dollar/);
  assert.match(load(MANDATE).properties.max_spend_micros.description, /US dollar/);
});

test("SignedMandateEnvelope: field rules, route policy id included", () => {
  const bad = {
    route_policy_id: ["", null, "a b"], parent_mandate_id: ["", "-x"],
    allowed_write_globs: ["src/**", [""], ["/etc/**"], ["../x"], ["a/../b"], ["a/.."], ["src/**", "src/**"]],
    reversibility_ceiling: ["read_only", null], max_spend_micros: [-1, 1.5, 9007199254740992],
    originator_sig_ed25519: ["ab".repeat(63), "AB".repeat(64), ""],
  };
  for (const [f, vs] of Object.entries(bad)) for (const v of vs) assert.ok(verifyMandate({ ...mandate(), [f]: v }).some(e => e.includes(f)), `${f}=${JSON.stringify(v)}`);
  assert.deepEqual(verifyMandate({ ...mandate(), parent_mandate_id: null }), [], "a root mandate");
  assert.ok(verifyMandate({ ...mandate(), expires_ts_epoch: 1795373295 }).some(e => e.includes("after issued")));
});

test("SignedMandateEnvelope: typed issuer ids, exact-path or /** globs, one-use attempt tokens (EYE-D-SCH2 M1 B, M3 B, M6 B)", () => {
  for (const id of [EYE, CONTROLLER, AGENT, "controller:a", `controller:${"a".repeat(64)}`]) assert.deepEqual(verifyMandate({ ...mandate(), originator_principal_id: id }), [], id);
  for (const id of ["controller", "eye", `eye:${"E".repeat(64)}`, `eye:${"e".repeat(63)}`, `eye:${"e".repeat(65)}`, "agent:not-a-uuid", "agent:6F1C2A9E-3B4D-4E5F-8A6B-7C8D9E0F1A2B",
    "controller:", "controller:Ctl-1", `controller:${"a".repeat(65)}`, "operator:x", " controller:ctl-1"]) {
    assert.ok(verifyMandate({ ...mandate(), originator_principal_id: id }).some(e => e.includes("originator_principal_id")), id);
  }
  for (const g of [["src/leases/**"], ["README.md"], ["src/a.ts", "docs/**"], ["a/b/c.d/**"], ["a@b+c/x-y_z.txt"]]) {
    assert.deepEqual(verifyMandate({ ...mandate(), allowed_write_globs: g }), [], JSON.stringify(g));
    assert.deepEqual(verifyMandate({ ...mandate(), forbidden_globs: g }), [], `forbidden ${JSON.stringify(g)}`);
  }
  // The six escapes the local builder reported against the pattern at 8106de8: braces hide a leading "/" or a ".."
  // segment from the lookaheads, and "?" matches a dot. Brace expansion or fnmatch then leaves the repository.
  const ESCAPES = ["{,/etc/passwd}", "{..,..}/controller/gate.ts", "src/{..}/controller/gate.ts", "{a,../b}", "src/.?/controller/gate.ts", "src/?./x"];
  for (const g of ["src/leases/*.ts", "**", "src/**/x", "src/*", "src/?.ts", "a{b,c}", "src/", "./src/**", "src/./x", "src//x", "src/**/", "/etc/**", "../x", "a/../b", "x".repeat(257), ...ESCAPES]) {
    assert.ok(verifyMandate({ ...mandate(), allowed_write_globs: [g] }).some(e => e.includes("allowed_write_globs")), g);
    assert.ok(verifyMandate({ ...mandate(), forbidden_globs: [g] }).some(e => e.includes("forbidden_globs")), `forbidden ${g}`);
  }
  for (const t of ["0".repeat(32), "f".repeat(64), "7f3a9c01".repeat(5)]) assert.deepEqual(verifyMandate({ ...mandate(), attempt_token: t }), [], t);
  for (const t of ["att-7f3a", "a".repeat(31), "a".repeat(65), "A".repeat(32), "g".repeat(32), ""]) {
    assert.ok(verifyMandate({ ...mandate(), attempt_token: t }).some(e => e.includes("attempt_token")), t);
  }
  const p = load(MANDATE).properties;
  assert.match(p.originator_principal_id.description, /M1 B/); assert.match(p.allowed_write_globs.description, /M3 B/); assert.match(p.attempt_token.description, /M6 B/);
});

test("SignedMandateEnvelope: every glob the pattern admits is literal path segments with an optional trailing /** (M3 B, by meaning)", () => {
  // The three-implementation fuzzer cannot find a pattern that is wrong in what it means, since every implementation
  // agrees on it. This checks the meaning: random strings over a hostile alphabet, and anything admitted must be plain.
  const literal = g => { const body = g.endsWith("/**") ? g.slice(0, -3) : g;
    return g.length <= 256 && body.split("/").every(seg => /^[A-Za-z0-9._@+-]+$/.test(seg) && seg !== "." && seg !== ".."); };
  // Paths of 1 to 4 segments: mostly ordinary names (including the legal ".hidden" and "..x"), sometimes a hostile token
  // or a name with one spliced in; an optional trailing /**; now and then a leading "/".
  const SAFE = ["src", "a", "b.ts", "x_y", "0", "a-b", "c@d", "e+f", ".hidden", "..x", "x.."];
  const HOSTILE = [".", "..", "*", "**", "?", "{", "}", ",", "{a,b}", "\\", " ", "~", "", "%2e", "[a]"];
  let seed = 0x5eed, admitted = 0;
  const rand = n => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed % n; };
  const pick = a => a[rand(a.length)];
  const segment = () => { const r = rand(8); return r === 0 ? pick(HOSTILE) : r === 1 ? pick(SAFE) + pick(HOSTILE) + pick(SAFE) : pick(SAFE); };
  const p = load(MANDATE).properties;
  for (let i = 0; i < 20000; i++) {
    const g = (rand(12) === 0 ? "/" : "") + Array.from({ length: 1 + rand(4) }, segment).join("/") + (rand(3) === 0 ? "/**" : "");
    for (const f of ["allowed_write_globs", "forbidden_globs"]) {
      if (check(p[f], [g]).length === 0) { admitted++; assert.ok(literal(g), `${f} admits ${JSON.stringify(g)}`); }
    }
  }
  assert.ok(admitted > 1000, `the generator must also produce admissible globs (${admitted})`);
});

test("SignedMandateEnvelope: a child narrows its parent's globs, spend, expiry, ceiling and route policy (EYE-D-SCH2 M4 B)", () => {
  assert.deepEqual(narrows(mandate(), parentMandate()), [], "m-0002 inside m-0001");
  assert.ok(covers("src/**", "src/leases/**") && covers("src/**", "src/a.ts") && covers("README.md", "README.md"));
  assert.ok(!covers("src/**", "srcx/a.ts") && !covers("src/a.ts", "src/a.tsx") && !covers("src/leases/**", "src/**"));
  const breaks = {
    allowed_write_globs: { allowed_write_globs: ["src/**", "docs/**"] }, forbidden_globs: { forbidden_globs: ["telos/**"] },
    expires_ts_epoch: { expires_ts_epoch: 1795380496 }, reversibility_ceiling: { reversibility_ceiling: "CONTROL_PLANE_PROPOSAL" },
    route_policy_id: { route_policy_id: "rp-other" }, max_spend_micros: { max_spend_micros: 10000001 }, parent_mandate_id: { parent_mandate_id: "m-9999" },
  };
  for (const [field, change] of Object.entries(breaks)) {
    assert.deepEqual(verifyMandate({ ...mandate(), ...change }), [], `${field}: the record alone is well formed`);
    assert.ok(narrows({ ...mandate(), ...change }, parentMandate()).some(e => e.startsWith(field)), field);
  }
  assert.deepEqual(narrows({ ...mandate(), forbidden_globs: ["controller/a/**", "controller/**"] }, parentMandate()), [], "a child may forbid more");
  const p = load(MANDATE).properties;
  for (const f of ["allowed_write_globs", "forbidden_globs", "expires_ts_epoch", "reversibility_ceiling", "route_policy_id", "max_spend_micros"]) assert.match(p[f].description, /M4 B/, f);
});

test("LedgerEvidenceLine: the v1.1 event kinds, provider and model together, the genesis rule", () => {
  assert.deepEqual(load(LEDGER).properties.event_kind.enum, EVENT_KINDS);
  for (const k of EVENT_KINDS) if (k !== "EYE_DECISION") assert.deepEqual(verifyLine({ ...line(), event_kind: k }), [], k);
  assert.deepEqual(verifyLine(eyeLine()), [], "an event with no model, mandate or attempt");
  assert.ok(verifyLine({ ...line(), provider_lab: null }).some(e => e.includes("null together")));
  assert.ok(verifyLine({ ...line(), model_id: null }).some(e => e.includes("null together")));
  for (const [f, v] of [["provider_lab", "META"], ["provider_lab", "openai"], ["model_id", ""], ["event_kind", "DISPATCHED"], ["claim_status", "PASSED"], ["git_tree_sha256", "1".repeat(40)]]) {
    assert.ok(verifyLine({ ...line(), [f]: v }).some(e => e.includes(f)), `${f}=${v}`);
  }
  assert.deepEqual(verifyLine({ ...line(), seq_no: 0, prev_line_sha256: null }), [], "line 0");
  assert.ok(verifyLine({ ...line(), seq_no: 0 }).some(e => e.includes("seq_no is 0")));
});

test("LedgerEvidenceLine: an Eye decision carries no mandate or attempt; every other event carries both (EYE-D-SCH3 L4 B)", () => {
  const branches = load(LEDGER).allOf;
  assert.deepEqual(branches[0].if.properties.event_kind, { const: "EYE_DECISION" });
  assert.deepEqual([...branches[1].if.properties.event_kind.enum].sort(), EVENT_KINDS.filter(k => k !== "EYE_DECISION").sort(), "the two branches cover every event kind once");
  const refused = {
    "an Eye decision under a mandate": [{ ...eyeLine(), mandate_id: "m-0002" }, "mandate_id"],
    "an Eye decision with an attempt": [{ ...eyeLine(), attempt_token: TOKEN }, "attempt_token"],
    "a dispatch without a mandate": [{ ...line(), mandate_id: null }, "mandate_id"],
    "a dispatch without an attempt": [{ ...line(), attempt_token: null }, "attempt_token"],
    "a check with neither": [{ ...line(), event_kind: "CHECK_PASSED", mandate_id: null, attempt_token: null }, "mandate_id"],
  };
  for (const [n, [r, field]] of Object.entries(refused)) assert.ok(verifyLine(r).some(e => e.includes(field)), n);
  assert.match(load(LEDGER).properties.mandate_id.description, /L4 B/);
});

test("LedgerEvidenceLine: typed actor ids, the mandate's attempt-token form, the issuance event, an RFC 6962 root (L5 B, M6 B, A5, L2 A)", () => {
  for (const a of [EYE, CONTROLLER, AGENT]) assert.deepEqual(verifyLine({ ...line(), actor_uid: a }), [], a);
  for (const a of ["controller", "eye", "agent:x", `eye:${"e".repeat(63)}`]) assert.ok(verifyLine({ ...line(), actor_uid: a }).some(e => e.includes("actor_uid")), a);
  for (const t of ["att-7f3a", "a".repeat(31), "A".repeat(32)]) assert.ok(verifyLine({ ...line(), attempt_token: t }).some(e => e.includes("attempt_token")), t);
  assert.deepEqual(load(LEDGER).properties.attempt_token.pattern, load(MANDATE).properties.attempt_token.pattern, "the token a line records is the mandate's");
  assert.deepEqual(verifyLine({ ...line(), event_kind: "REPORT_ISSUED", provider_lab: null, model_id: null, artifact_cas_digests: [h("6")] }), [], "an issuance");
  const p = load(LEDGER).properties;
  assert.match(p.actor_uid.description, /L5 B/); assert.match(p.merkle_root_sha256.description, /RFC 6962/); assert.match(p.merkle_root_sha256.description, /L2 A/);
  assert.match(p.event_kind.description, /REPORT_ISSUED/);
});

test("AB1405AuditBundle: evaluated models, and covered modes require all four independence values including cross-lab", () => {
  for (const mode of ["THIRD_PARTY_COVERED_AUDIT", "SB813_IVO_ASSESSMENT"]) {
    assert.deepEqual(verifyAudit({ ...audit(), engagement_mode: mode }), [], mode);
    for (const [a, field] of [[ATT(true, true, false, true), "built_by_auditor"], [ATT(false, false, false, true), "twelve_month_cooling_off_verified"],
      [ATT(false, true, true, true), "fee_contingent_on_outcome"], [ATT(false, true, false, false), "cross_lab_verifier_enforced"]]) {
      assert.ok(verifyAudit({ ...audit(), engagement_mode: mode, independence_attestation: a }).some(e => e.includes(field)), `${mode} ${field}`);
    }
  }
  assert.deepEqual(verifyAudit({ ...audit(), engagement_mode: "INTERNAL_GOVERNANCE", independence_attestation: ATT(true, false, true, false) }), []);
  const badModels = [[], [{ provider_lab: "META", model_id: "m", config_sha256: h("9") }], [{ provider_lab: "GOOGLE", model_id: "m" }],
    [{ provider_lab: "GOOGLE", model_id: "m", config_sha256: h("9"), extra: 1 }], "x"];
  for (const v of badModels) assert.ok(verifyAudit({ ...audit(), evaluated_models: v }).some(e => e.includes("evaluated_models")), JSON.stringify(v));
  assert.ok(verifyAudit({ ...audit(), independence_attestation: ATT(false, true, false, true) && { built_by_auditor: false, twelve_month_cooling_off_verified: true, fee_contingent_on_outcome: false } })
    .some(e => e.includes("missing cross_lab_verifier_enforced")));
  for (const [f, v] of [["explicit_limitations_and_not_established", []], ["results_and_evidence_cids", []], ["retention_until_ts_epoch", 315575999]]) {
    assert.ok(verifyAudit({ ...audit(), [f]: v }).some(e => e.includes(f)), f);
  }
});

test("AB1405AuditBundle: retention lasts at least ten years from a ledger-established issue; evidence is the ledger's digests (EYE-D-A5, A3 B)", () => {
  // The board's analysis for EYE-D-A5: the same retention_until, three issue times.
  for (const [issued, verdict] of [[1684424000, true], [1684424001, false], [1684423999, true]]) {
    const errs = verifyAudit({ ...audit(), issued_ts_epoch: issued, retention_until_ts_epoch: 2000000000 });
    assert.equal(errs.length === 0, verdict, `issued ${issued}: ${2000000000 - issued} s`);
    if (!verdict) assert.ok(errs.some(e => e.includes("at least issued_ts_epoch")));
  }
  const digest = h("7"), issuedLine = ts => ({ ...line(), event_kind: "REPORT_ISSUED", provider_lab: null, model_id: null, artifact_cas_digests: [digest], ts_epoch: ts });
  const bundle = { ...audit(), issued_ts_epoch: 1684424000, retention_until_ts_epoch: 2000000000 };
  assert.equal(retention(bundle, digest, []), "NOT_ESTABLISHED", "no issuance on the ledger");
  assert.equal(retention(bundle, digest, [issuedLine(1684424000)]), "ESTABLISHED", "exactly ten years");
  assert.equal(retention(bundle, digest, [issuedLine(1684424001)]), "FAILED", "the ledger's issue is one second later");
  assert.equal(retention(bundle, digest, [issuedLine(1684424005), issuedLine(1684424000)]), "ESTABLISHED", "the earliest line counts");
  assert.equal(retention({ ...bundle, issued_ts_epoch: 1684424002 }, digest, [issuedLine(1684424001)]), "FAILED", "a bundle claiming a later issue");
  assert.equal(retention(bundle, digest, [issuedLine(1684424001)], 2), "NOT_ESTABLISHED", "one second short, inside a 2 s clock accuracy");
  assert.equal(retention(bundle, digest, [issuedLine(1684424000)], 2), "NOT_ESTABLISHED", "exactly on the line, inside the accuracy");
  assert.equal(retention({ ...bundle, issued_ts_epoch: 1684423990 }, digest, [issuedLine(1684423990)], 2), "ESTABLISHED", "ten seconds over");
  for (const v of [1.5, -1, "1795373295", null]) assert.ok(verifyAudit({ ...audit(), issued_ts_epoch: v }).some(e => e.includes("issued_ts_epoch")), `issued_ts_epoch=${JSON.stringify(v)}`);
  const p = load(AUDIT).properties;
  assert.match(p.issued_ts_epoch.description, /EYE-D-A5/);
  assert.match(p.retention_until_ts_epoch.description, /at least/); assert.match(p.retention_until_ts_epoch.description, /REPORT_ISSUED/);
  assert.match(p.results_and_evidence_cids.description, /artifact_cas_digests/); assert.match(p.results_and_evidence_cids.description, /A3 B/);
});

const PY = spawnSync("python3", ["-I", "-c", "import jsonschema"], { encoding: "utf8" });
test("SCH-2 to SCH-5: Python jsonschema and the Node checker agree on every case", { skip: PY.status !== 0 ? "python3 with jsonschema is not installed" : false }, () => {
  for (const { file, fields, good } of SCHEMAS) {
    const s = load(file);
    const cases = [
      { name: "good", record: good() }, { name: "unknown field", record: { ...good(), signature: "x" } },
      ...fields.map(f => { const r = good(); delete r[f]; return { name: `missing ${f}`, record: r }; }),
      ...Object.entries(s.properties).filter(([, sub]) => sub.pattern ?? sub.items?.pattern).flatMap(([f]) => {
        const base = good()[f]; const sample = (Array.isArray(base) ? base[0] : base) ?? "x";
        return Object.entries(LINE_ENDINGS).map(([n, e]) => ({ name: `${f} + ${n}`, record: { ...good(), [f]: Array.isArray(base) ? [sample + e] : sample + e } }));
      }),
    ];
    if (file === ROUTE) {
      const vpc = vpcRoute();
      for (const [n, r] of Object.entries({
        "one lab": { ...good(), eligible_provider_labs: ["OPENAI"] }, "challenger false": { ...good(), require_distinct_challenger_lab: false },
        "rate above 1e6": { ...good(), circuit_breaker_fail_rate_ppm: 1000001 }, "fractional rate": { ...good(), circuit_breaker_fail_rate_ppm: 0.5 },
        "v1.1 fractional field": { ...good(), circuit_breaker_fail_rate: 0.25 },
        "VPC-only two lineages": vpc, "VPC-only one lineage": { ...vpc, eligible_vpc_lineages: ["example-base-a"] },
        "VPC-only with OPENAI": { ...vpc, eligible_provider_labs: ["LOCAL_VPC", "OPENAI"] }, "LOCAL_VPC alone, not VPC-only": { ...vpc, vpc_local_only: false },
        "LOCAL_VPC without lineage": { ...good(), eligible_provider_labs: ["OPENAI", "LOCAL_VPC"] },
        "mixed with one lineage": { ...good(), eligible_provider_labs: ["OPENAI", "LOCAL_VPC"], eligible_vpc_lineages: ["example-base-a"] },
        "lineage without LOCAL_VPC": { ...good(), eligible_vpc_lineages: ["example-base-a"] },
        "VPC-only, vpc_local_only missing": (({ vpc_local_only, ...r }) => r)(vpc),
        "VPC fallback without lineage order": { ...vpc, fallback_vpc_lineages: [] },
        "lineage order without VPC fallback": { ...good(), eligible_provider_labs: ["OPENAI", "LOCAL_VPC"], eligible_vpc_lineages: ["example-base-a"], fallback_order: ["OPENAI"], fallback_vpc_lineages: ["example-base-a"] },
        "upper-case domain": { ...good(), task_domain: "Code.Build" }, "one-part domain": { ...good(), task_domain: "code" },
        "five-part domain": { ...good(), task_domain: "a.b.c.d.e" }, "empty domain part": { ...good(), task_domain: "code..build" },
        "four-part domain": { ...good(), task_domain: "review.challenge.cross-lab.x" },
      })) cases.push({ name: n, record: r });
    }
    if (file === MANDATE) for (const [n, change] of Object.entries({
      "untyped issuer": { originator_principal_id: "controller" }, "eye issuer": { originator_principal_id: EYE }, "agent issuer": { originator_principal_id: AGENT },
      "upper-case eye key": { originator_principal_id: `eye:${"E".repeat(64)}` }, "star glob": { allowed_write_globs: ["src/leases/*.ts"] }, "whole-repo glob": { allowed_write_globs: ["**"] },
      "inner globstar": { forbidden_globs: ["src/**/x"] }, "exact path": { allowed_write_globs: ["README.md"] }, "long glob": { allowed_write_globs: ["x".repeat(257)] },
      "brace escape": { allowed_write_globs: ["{,/etc/passwd}"] }, "brace dotdot": { forbidden_globs: ["{..,..}/controller/gate.ts"] },
      "question-mark dot": { allowed_write_globs: ["src/.?/controller/gate.ts"] },
      "short token": { attempt_token: "a".repeat(31) }, "long token": { attempt_token: "a".repeat(65) }, "64-hex token": { attempt_token: "f".repeat(64) },
    })) cases.push({ name: n, record: { ...good(), ...change } });
    if (file === LEDGER) for (const [n, r] of Object.entries({
      "eye decision": eyeLine(), "eye decision under a mandate": { ...eyeLine(), mandate_id: "m-0002" }, "eye decision with an attempt": { ...eyeLine(), attempt_token: TOKEN },
      "dispatch without a mandate": { ...good(), mandate_id: null }, "dispatch without an attempt": { ...good(), attempt_token: null },
      "untyped actor": { ...good(), actor_uid: "controller" }, "eye actor": { ...good(), actor_uid: EYE }, "report issued": { ...good(), event_kind: "REPORT_ISSUED" },
      "old token form": { ...good(), attempt_token: "att-7f3a" },
    })) cases.push({ name: n, record: r });
    if (file === AUDIT) for (const mode of ["INTERNAL_GOVERNANCE", "THIRD_PARTY_COVERED_AUDIT", "SB813_IVO_ASSESSMENT"]) {
      cases.push({ name: `${mode} single-lab verifier`, record: { ...good(), engagement_mode: mode, independence_attestation: ATT(false, true, false, false) } });
    }
    const run = spawnSync("python3", ["-I", join(ROOT, "tests/cross/jsonschema_check.py"), join(DRAFTS, file)], { input: JSON.stringify(cases), encoding: "utf8", maxBuffer: 64 << 20 });
    assert.equal(run.status, 0, run.stderr);
    const py = JSON.parse(run.stdout);
    for (const c of cases) assert.equal(py[c.name], check(s, c.record).length === 0, `${file} / ${c.name}: python=${py[c.name]}`);
  }
});

test("narrows(child, parent) on a child that copies its parent's authority with a new mandate id and token returns a violation naming the strict-subset rule", () => {
  const child = { ...parentMandate(), mandate_id: "m-0002", parent_mandate_id: "m-0001", attempt_token: TOKEN };
  const errs = narrows(child, parentMandate());
  assert.ok(errs.some(e => e.includes("strict-subset")), "must return a violation naming the strict-subset rule");
});

test("a child narrower in exactly one dimension, any of the six, passes", () => {
  const parent = { ...parentMandate(), allowed_write_globs: ["src/**", "docs/**"] };
  const base = { ...parent, mandate_id: "m-0002", parent_mandate_id: "m-0001", attempt_token: TOKEN };
  assert.ok(narrows(base, parent).some(e => e.includes("strict-subset")));

  // Exactly one dimension narrower, any of the six:
  // 1. allowed_write_globs subpath
  assert.deepEqual(narrows({ ...base, allowed_write_globs: ["src/crypto/**", "docs/**"] }, parent), []);
  // 2. allowed_write_globs fewer globs
  assert.deepEqual(narrows({ ...base, allowed_write_globs: ["src/**"] }, parent), []);
  // 3. forbidden_globs more paths forbidden
  assert.deepEqual(narrows({ ...base, forbidden_globs: ["controller/**", "telos/**"] }, parent), []);
  // 4. expires_ts_epoch earlier expiry
  assert.deepEqual(narrows({ ...base, expires_ts_epoch: parent.expires_ts_epoch - 1 }, parent), []);
  // 5. reversibility_ceiling lower ceiling
  assert.deepEqual(narrows({ ...base, reversibility_ceiling: "REVERSIBLE_WORKTREE" }, parent), []);
  // 6. max_spend_micros lower spend cap
  assert.deepEqual(narrows({ ...base, max_spend_micros: parent.max_spend_micros - 1 }, parent), []);
});

test("a test reads every maxItems, uniqueItems and minLength the four in-scope schemas enforce and finds each stated in the README, so a cap added later without a README line fails", () => {
  const readme = readFileSync(join(DRAFTS, "README.md"), "utf8");
  const inScope = ["agent_identity_chain.v1.json", "mandate_envelope.v1.json", "ledger_line.v1.json", "model_route_policy.v1.json"];
  const findCaps = (s, path = "") => {
    const res = [];
    if (!s || typeof s !== "object") return res;
    for (const kw of ["maxItems", "uniqueItems", "minLength"]) {
      if (kw in s) res.push({ path, kw, val: s[kw] });
    }
    for (const [k, v] of Object.entries(s.properties ?? {})) {
      res.push(...findCaps(v, k));
    }
    return res;
  };
  let count = 0;
  for (const f of inScope) {
    const s = load(f);
    const caps = findCaps(s);
    for (const { path, kw, val } of caps) {
      count++;
      assert.ok(readme.includes(path), `${f} property ${path} must be named in README.md`);
      if (kw === "maxItems") {
        assert.ok(readme.includes(String(val)), `${f} ${path} maxItems ${val} must be in README.md`);
      } else if (kw === "uniqueItems") {
        assert.ok(readme.includes("unique") || readme.includes("uniqueItems"), `${f} ${path} uniqueItems must be in README.md`);
      } else if (kw === "minLength") {
        assert.ok(readme.includes(String(val)), `${f} ${path} minLength ${val} must be in README.md`);
      }
    }
  }
  assert.ok(count > 0, "found enforced caps");
});

test('covers("src/**", "src/.private") is true, and the README states that ** includes hidden files and that patterns are not shell globs', () => {
  assert.equal(covers("src/**", "src/.private"), true);
  const readme = readFileSync(join(DRAFTS, "README.md"), "utf8");
  assert.ok(readme.includes("hidden files") && readme.includes("**"), "README states that ** includes hidden files");
  assert.ok(readme.includes("not shell globs"), "README states that patterns are not shell globs");
});
