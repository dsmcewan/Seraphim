// SCH-REV-4 (The Eye's Final Decision EYE-D-LEGAL S1, 2026-11-23): SCH-4 restructured after an outside-lab
// legal-authority audit (docs/legal-audits/2026-11-23-authority-audit.md). One record: a shared evidence envelope, an
// authority record per law or policy relied on, findings that keep a control's result apart from a statute's
// applicability and from an obligation being met, and exactly one engagement record. Every statutory element is the
// audit's reading, NOT_ESTABLISHED until counsel confirms it. Checked by the hand-written checker, Python jsonschema
// and Ajv, plus a reference verifier for what a schema cannot say.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { generateKeyPairSync, sign, verify } from "node:crypto";
import { check } from "./lib/mini-schema.mjs";
import { signedBytes } from "../schemas/drafts/signed-bytes.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FILE = "schemas/drafts/audit_record.v1.json";
const SCHEMA = JSON.parse(readFileSync(join(ROOT, FILE), "utf8"));
const END = "(?![\\s\\S])";
const h = c => c.repeat(64);
const clone = v => JSON.parse(JSON.stringify(v));
const valid = r => check(SCHEMA, r).length === 0;

const AUTH = (authority_id, authority_kind, more = {}) => ({
  authority_id, citation: "example clause", source_version: "example version", authority_kind, applicability: "CONDITIONAL",
  applicability_basis: "Example: jurisdiction, client activity, entity role, audit subject and provision.", effective_date: "2027-01-01",
  operative_date: null, exceptions_checked: true, verification_status: "NOT_ESTABLISHED", established_by: null, ...more });
const COVERED = () => ({
  auditor: { name: "Example Audit LLC", registration_status: "REGISTRY_NOT_OPEN", registration_id: null },
  report_elements: { scope_and_objectives: "Example scope.", results_summary: "Example results.", deficiency_remediations: [{ owner: "auditee-ops", action: "Rotate keys.", due_ts_epoch: 1801000000 }],
    internal_framework_assessment: { framework_ref: "Example framework v2", implementation_assessed: true, adherence_assessed: true, assessment: "Example assessment." } },
  independence: { financial_or_business_interest_in_auditee: false, auditor_built_or_operated_subject: false, reviews_own_work: false, engagement_employment_conflict: false,
    subject_matter_employment_within_12_months: false, impartiality_threat_unresolved: false, competence_established: true, fee_contingent_on_outcome: false,
    agency_standards_applied: null, professional_standards_exception: null, cross_lab_verifier_enforced: true },
  compliance_statement: { signer_name: "Example Lead", signer_role: "Engagement lead", signer_authority: "Authorized by the auditing entity's board, example.", signed_date: null, statement: "Example statement.", signer_sig_ed25519: null } });
const IVO = () => ({ ivo_name: "Example IVO", designation_status: "APPLICATION_PENDING", designation_date: null, approved_criteria_ref: null, submitted_methodologies: ["Example benchmark suite v1"], fee_contingent_on_outcome: false });
const INTERNAL = () => ({ reviewer: "Example internal team", statutory_audit: false });
const BLOCK = { THIRD_PARTY_COVERED_AUDIT: ["covered_audit", COVERED], SB813_IVO_ASSESSMENT: ["ivo_assessment", IVO], INTERNAL_GOVERNANCE: ["internal_review", INTERNAL] };
const record = (type = "THIRD_PARTY_COVERED_AUDIT") => ({
  record_id: "rec-2027-001",
  engagement_id: "eng-2027-001",
  contracting_entity_id: "entity-2027-001",
  engagement_type: type,
  evaluated_models: [{ provider_lab: "OPENAI", model_id: "example-model", config_sha256: h("a") }],
  evidence_cas_digests: [h("b"), h("c")],
  authority_records: [
    AUTH("CA_AB_1405", "ENACTED_FUTURE", { citation: "Gov. Code 11549.83, as the outside-lab audit reads it", operative_date: "2029-01-01" }),
    AUTH("NIST_AGENT_ID_T10", "PROPOSED_GUIDANCE", { applicability: "APPLIES", effective_date: "2026-10-27" }),
    AUTH("SERAPHIM_CROSS_LAB", "SERAPHIM_VOLUNTARY", { applicability: "APPLIES", verification_status: "ESTABLISHED", established_by: "The Eye (EYE-D-SCH4 A1)" })],
  findings: [
    { finding_id: "f1", finding_kind: "CONTROL_RESULT", authority_ids: ["SERAPHIM_CROSS_LAB"], status: "ESTABLISHED", statement: "The cross-lab rule held on every run.", evidence_cas_digests: [h("b")] },
    { finding_id: "f2", finding_kind: "OBLIGATION_SATISFIED", authority_ids: ["CA_AB_1405"], status: "NOT_ESTABLISHED", statement: "Not established: counsel has not confirmed the reading.", evidence_cas_digests: [] }],
  limitations_and_not_established: ["Offline events before the window: not established."],
  issued_ts_epoch: 1800000000,
  retention: { retention_class: type === "THIRD_PARTY_COVERED_AUDIT" ? "AB1405_AUDIT_DOCUMENTATION" : "SERAPHIM_VOLUNTARY_ARCHIVE", retention_until_ts_epoch: 1800000000 + 315576000 },
  covered_audit: null, ivo_assessment: null, internal_review: null, [BLOCK[type][0]]: BLOCK[type][1](),
  record_sig_ed25519: null });
const TYPES = Object.keys(BLOCK);

// The reference verifier: what a schema cannot say. An obligation counts as met only on authority that can ground one
// (enacted, or a contract), that applies, whose reading is established with its exceptions checked, and, for a law with
// a later trigger, that is operative by the record's issue. Anything less fails the record rather than passing it.
const LEGAL = new Set(["ENACTED_OPERATIVE", "ENACTED_FUTURE", "CONTRACTUAL"]);
const dayOf = ts => new Date(ts * 1000).toISOString().slice(0, 10);
function verifyRecord(r) {
  const errors = check(SCHEMA, r);
  if (errors.length) return errors;
  const auth = new Map(r.authority_records.map(a => [a.authority_id, a]));
  if (auth.size !== r.authority_records.length) errors.push("authority_records: an authority_id is listed twice");
  const evidence = new Set(r.evidence_cas_digests);
  for (const f of r.findings) {
    for (const id of f.authority_ids) if (!auth.has(id)) errors.push(`${f.finding_id}: names ${id}, which has no authority record`);
    for (const d of f.evidence_cas_digests) if (!evidence.has(d)) errors.push(`${f.finding_id}: evidence ${d.slice(0, 8)}… is not in evidence_cas_digests`);
    if (f.finding_kind === "OBLIGATION_SATISFIED" && f.status === "ESTABLISHED") for (const id of f.authority_ids) {
      const a = auth.get(id); if (!a) continue;
      if (!LEGAL.has(a.authority_kind)) errors.push(`${f.finding_id}: ${id} is ${a.authority_kind}, which grounds no legal obligation`);
      if (!["APPLIES", "CONDITIONAL"].includes(a.applicability)) errors.push(`${f.finding_id}: ${id} applicability is ${a.applicability}`);
      if (a.verification_status !== "ESTABLISHED") errors.push(`${f.finding_id}: ${id} is ${a.verification_status}`);
      if (!a.exceptions_checked) errors.push(`${f.finding_id}: ${id}'s exceptions were not checked`);
      if (a.authority_kind === "ENACTED_FUTURE" && (a.operative_date === null || a.operative_date > dayOf(r.issued_ts_epoch))) errors.push(`${f.finding_id}: ${id} is not operative by the record's issue`);
    }
  }
  const c = r.covered_audit, i = r.ivo_assessment;
  if (c && (c.compliance_statement.signed_date === null) !== (c.compliance_statement.signer_sig_ed25519 === null)) errors.push("compliance_statement: signed_date and signer_sig_ed25519 are set together");
  if (c && (c.auditor.registration_status === "REGISTERED") !== (c.auditor.registration_id !== null)) errors.push("auditor: a registration_id exactly when REGISTERED");
  if (i && (i.designation_status === "DESIGNATED") !== (i.designation_date !== null)) errors.push("ivo_assessment: a designation_date exactly when DESIGNATED");
  return errors;
}
// Retention under AB1405_AUDIT_DOCUMENTATION: at least 315,576,000 s from the issue the ledger establishes (EYE-D-A5,
// kept by EYE-D-LEGAL T1). Other classes carry no ten-year minimum here.
const TEN_YEARS = 315576000;
const retention = (r, digest, lines, accuracy = 0) => {
  if (r.retention.retention_class !== "AB1405_AUDIT_DOCUMENTATION") return "NOT_APPLICABLE";
  const issued = lines.filter(l => l.event_kind === "REPORT_ISSUED" && l.artifact_cas_digests.includes(digest)).map(l => l.ts_epoch).sort((a, b) => a - b)[0];
  if (issued === undefined) return "NOT_ESTABLISHED";
  if (r.issued_ts_epoch > issued) return "FAILED";
  const margin = r.retention.retention_until_ts_epoch - (issued + TEN_YEARS);
  return margin >= accuracy ? "ESTABLISHED" : margin < -accuracy ? "FAILED" : "NOT_ESTABLISHED";
};

const patterns = (s, at = "$") => !s || typeof s !== "object" ? [] : [
  ...(typeof s.pattern === "string" ? [[at, s.pattern]] : []),
  ...Object.entries(s).flatMap(([k, v]) => (Array.isArray(v) ? v.flatMap((x, n) => patterns(x, `${at}.${k}[${n}]`)) : patterns(v, `${at}.${k}`)))];
const objects = (s, at = "$") => !s || typeof s !== "object" ? [] : [
  ...([].concat(s.type ?? []).includes("object") && s.properties ? [[at, s]] : []),
  ...Object.entries(s).flatMap(([k, v]) => (Array.isArray(v) ? v.flatMap((x, n) => objects(x, `${at}.${k}[${n}]`)) : objects(v, `${at}.${k}`)))];

const PY = spawnSync("python3", ["-I", "-c", "import jsonschema"], { encoding: "utf8" });
const Ajv = createRequire(import.meta.url)("ajv/dist/2020").default;
const ajvCompiler = new Ajv({ strict: true, strictTypes: false, unicodeRegExp: true });
ajvCompiler.addKeyword("x-seraphim-signature");
const { $id: schemaId, ...schemaWithoutId } = SCHEMA;
const ajvValidate = ajvCompiler.compile(schemaWithoutId);

function validateRecordImplementations(r) {
  const mini = valid(r);
  const ajvRes = Boolean(ajvValidate(r));
  let pyRes = null;
  if (PY.status === 0) {
    const run = spawnSync("python3", ["-I", join(ROOT, "tests/cross/jsonschema_check.py"), join(ROOT, FILE)], {
      input: JSON.stringify([{ name: "r", record: r }]),
      encoding: "utf8",
      maxBuffer: 64 << 20,
    });
    if (run.status === 0) {
      pyRes = Boolean(JSON.parse(run.stdout).r);
    } else {
      throw new Error(`Python check failed: ${run.stderr}`);
    }
  }
  return { mini, ajv: ajvRes, py: pyRes };
}

function assertValidRecord(r) {
  const res = validateRecordImplementations(r);
  assert.equal(res.mini, true, "mini-schema should accept valid record");
  assert.equal(res.ajv, true, "Ajv should accept valid record");
  if (PY.status === 0) {
    assert.equal(res.py, true, "Python jsonschema should accept valid record");
  } else {
    console.log("VISIBLY SKIPPED: Python jsonschema comparison (python3 jsonschema is not installed)");
  }
}

function assertRefusedRecord(r, msg = "") {
  const res = validateRecordImplementations(r);
  assert.equal(res.mini, false, `mini-schema should refuse: ${msg}`);
  assert.equal(res.ajv, false, `Ajv should refuse: ${msg}`);
  if (PY.status === 0) {
    assert.equal(res.py, false, `Python jsonschema should refuse: ${msg}`);
  } else {
    console.log("VISIBLY SKIPPED: Python jsonschema comparison (python3 jsonschema is not installed)");
  }
}

test("a record missing engagement_id is refused by all three implementations (tests/lib/mini-schema.mjs, Ajv, Python jsonschema 4.26.0)", () => {
  const good = record();
  assertValidRecord(good);
  const bad = clone(good);
  delete bad.engagement_id;
  assert.ok(bad.contracting_entity_id !== undefined, "contracting_entity_id must remain intact");
  assertRefusedRecord(bad, "missing engagement_id");
});

test("the same for contracting_entity_id", () => {
  const good = record();
  assertValidRecord(good);
  const bad = clone(good);
  delete bad.contracting_entity_id;
  assert.ok(bad.engagement_id !== undefined, "engagement_id must remain intact");
  assertRefusedRecord(bad, "missing contracting_entity_id");
});

test("a value with a space, a leading punctuation mark, or over 128 characters is refused by the ID pattern", () => {
  const good = record();
  assertValidRecord(good);
  const invalidValues = [
    "eng id",             // space
    "-invalid-lead",      // leading punctuation
    ".invalid-lead",      // leading punctuation
    "a".repeat(129),      // over 128 characters
  ];
  for (const field of ["engagement_id", "contracting_entity_id"]) {
    for (const val of invalidValues) {
      const bad = clone(good);
      bad[field] = val;
      assertRefusedRecord(bad, `${field} with invalid value`);
    }
  }
});

test("an unknown extra field is still refused (additionalProperties false)", () => {
  const good = record();
  assertValidRecord(good);
  const bad = clone(good);
  bad.unknown_extra_field = "unexpected";
  assertRefusedRecord(bad, "unknown extra field");
});

test("changing engagement_id changes the record's signed bytes (schemas/drafts/signed-bytes.mjs)", () => {
  const rec1 = record();
  const rec2 = { ...clone(rec1), engagement_id: "eng-2027-002" };
  assertValidRecord(rec1);
  assertValidRecord(rec2);
  const bytes1 = signedBytes(SCHEMA, rec1);
  const bytes2 = signedBytes(SCHEMA, rec2);
  assert.ok(!Buffer.from(bytes1).equals(Buffer.from(bytes2)), "changing engagement_id must change signed bytes");
});

test("the draft keeps the drafts' conventions: anchored patterns, closed objects, the signature annotation", () => {
  const ps = patterns(SCHEMA);
  assert.ok(ps.length >= 15, `${ps.length} patterns`);
  for (const [at, p] of ps) assert.ok(p.startsWith("^") && p.endsWith(END) && !/(^|[^\\])\$/.test(p), `${at}: ${p}`);
  for (const [at, o] of objects(SCHEMA)) if (o.required) assert.equal(o.additionalProperties, false, at);
  assert.equal(SCHEMA.$id, "seraphim:schemas/audit_record.v1.json");
  assert.equal(SCHEMA["x-seraphim-signature"].field, "record_sig_ed25519");
  assert.ok(SCHEMA["x-seraphim-signature"].signed_bytes.includes(SCHEMA.$id));
  for (const t of TYPES) assert.deepEqual(verifyRecord(record(t)), [], t);
});

test("exactly the engagement record that matches engagement_type, and nothing in the other two places", () => {
  for (const t of TYPES) {
    const [own] = BLOCK[t];
    assert.equal(valid({ ...record(t), [own]: null }), false, `${t} without ${own}`);
    for (const [other, make] of Object.values(BLOCK)) if (other !== own) assert.equal(valid({ ...record(t), [other]: make() }), false, `${t} with ${other} too`);
  }
  assert.equal(valid({ ...record("INTERNAL_GOVERNANCE"), internal_review: { ...INTERNAL(), statutory_audit: true } }), false, "an internal review claims no statutory audit");
  assert.equal(valid({ ...record("THIRD_PARTY_COVERED_AUDIT"), retention: { ...record().retention, retention_class: "SERAPHIM_VOLUNTARY_ARCHIVE" } }), false, "a covered audit keeps AB 1405 audit documentation");
  assert.equal(valid({ ...record("SB813_IVO_ASSESSMENT"), ivo_assessment: { ...IVO(), fee_contingent_on_outcome: true } }), false, "an IVO paid on the result");
});

test("a covered audit needs every independence condition, plus Seraphim's own cross-lab rule; an internal review is not bound by them", () => {
  const flips = { financial_or_business_interest_in_auditee: true, auditor_built_or_operated_subject: true, reviews_own_work: true, engagement_employment_conflict: true,
    subject_matter_employment_within_12_months: true, impartiality_threat_unresolved: true, competence_established: false, fee_contingent_on_outcome: true, cross_lab_verifier_enforced: false };
  for (const [k, v] of Object.entries(flips)) {
    const r = record(); r.covered_audit.independence[k] = v;
    assert.equal(valid(r), false, k);
  }
  const ok = record(); ok.covered_audit.independence.agency_standards_applied = "Example agency standards, once issued"; ok.covered_audit.independence.professional_standards_exception = "Example CPA firm standards";
  assert.equal(valid(ok), true, "the agency's standards and a professional-standards exception may be named");
  for (const k of Object.keys(flips)) { const r = record(); delete r.covered_audit.independence[k]; assert.equal(valid(r), false, `without ${k}`); }
  assert.equal(valid(record("INTERNAL_GOVERNANCE")), true);
});

test("authority records: a kind and an applicability from the lists, real dates, and ESTABLISHED only with who established it", () => {
  const withAuth = (i, more) => { const r = record(); Object.assign(r.authority_records[i], more); return r; };
  assert.equal(valid(withAuth(0, { authority_kind: "LAW" })), false);
  assert.equal(valid(withAuth(0, { applicability: "MAYBE" })), false);
  for (const d of ["2027-13-01", "2027-00-10", "2027-01-32", "27-01-01", "2027-01-01\n", "2027-1-1"]) assert.equal(valid(withAuth(0, { effective_date: d })), false, JSON.stringify(d));
  assert.equal(valid(withAuth(0, { effective_date: null })), true, "an unknown date is null, not guessed");
  assert.equal(valid(withAuth(1, { verification_status: "ESTABLISHED", established_by: null })), false, "ESTABLISHED needs who established it");
  assert.equal(valid(withAuth(0, { authority_id: "ca_ab_1405" })), false);
  const r = record(); r.findings[1].authority_ids = []; assert.equal(valid(r), false, "an obligation finding names its authority");
  const a = record(); a.findings.push({ finding_id: "f3", finding_kind: "APPLICABILITY", authority_ids: [], status: "NOT_ESTABLISHED", statement: "x", evidence_cas_digests: [] }); assert.equal(valid(a), false, "so does an applicability finding");
  const c = record(); c.findings[0].authority_ids = []; assert.equal(valid(c), true, "a control result may rest on no authority");
});

test("the reference verifier: an obligation is met only on established, applicable, enacted or contractual authority, operative by issue", () => {
  const met = (auth, more = {}) => { const r = record(); Object.assign(r.authority_records[0], auth); r.findings[1] = { ...r.findings[1], status: "ESTABLISHED", ...more }; return r; };
  const grounded = { verification_status: "ESTABLISHED", established_by: "Counsel, example", applicability: "APPLIES", operative_date: "2029-01-01" };
  const after2029 = r => ({ ...r, issued_ts_epoch: 1893456000, retention: { ...r.retention, retention_until_ts_epoch: 1893456000 + TEN_YEARS } });
  assert.deepEqual(verifyRecord(after2029(met(grounded))), [], "enacted, applies, established, operative: met");
  assert.match(verifyRecord(met(grounded)).join(" "), /not operative by the record's issue/, "issued in 2027, before the 2029 trigger");
  assert.match(verifyRecord(after2029(met({ ...grounded, authority_kind: "PROPOSED_GUIDANCE" }))).join(" "), /grounds no legal obligation/);
  assert.match(verifyRecord(after2029(met({ ...grounded, authority_kind: "SERAPHIM_VOLUNTARY" }))).join(" "), /grounds no legal obligation/);
  assert.match(verifyRecord(after2029(met({ ...grounded, verification_status: "NOT_ESTABLISHED", established_by: null }))).join(" "), /is NOT_ESTABLISHED/);
  assert.match(verifyRecord(after2029(met({ ...grounded, applicability: "NOT_ESTABLISHED" }))).join(" "), /applicability is NOT_ESTABLISHED/);
  assert.match(verifyRecord(after2029(met({ ...grounded, exceptions_checked: false }))).join(" "), /exceptions were not checked/);
  assert.deepEqual(verifyRecord(met({ ...grounded, authority_kind: "CONTRACTUAL", operative_date: null })), [], "a contract term can ground an obligation");
  const u = record(); u.findings[0].authority_ids = ["NOT_LISTED"]; assert.match(verifyRecord(u).join(" "), /has no authority record/);
  const e = record(); e.findings[0].evidence_cas_digests = [h("d")]; assert.match(verifyRecord(e).join(" "), /not in evidence_cas_digests/);
  const d = record(); d.authority_records.push(clone(d.authority_records[0])); assert.match(verifyRecord(d).join(" "), /listed twice/);
  const s = record(); s.covered_audit.compliance_statement.signed_date = "2027-01-15"; assert.match(verifyRecord(s).join(" "), /set together/);
  const g = record(); g.covered_audit.auditor.registration_status = "REGISTERED"; assert.match(verifyRecord(g).join(" "), /registration_id exactly when REGISTERED/);
  const v = record("SB813_IVO_ASSESSMENT"); v.ivo_assessment.designation_status = "DESIGNATED"; assert.match(verifyRecord(v).join(" "), /designation_date exactly when DESIGNATED/);
  assert.deepEqual(verifyRecord(record()), [], "a passing control beside an unestablished obligation is a valid, honest record");
});

test("retention: AB 1405 audit documentation lasts 315,576,000 s from the ledger's issue (EYE-D-LEGAL T1); other classes carry no ten-year rule here", () => {
  const digest = h("7"), issuedLine = ts => ({ event_kind: "REPORT_ISSUED", artifact_cas_digests: [digest], ts_epoch: ts });
  const r = record();
  assert.equal(retention(r, digest, []), "NOT_ESTABLISHED", "no issuance on the ledger");
  assert.equal(retention(r, digest, [issuedLine(r.issued_ts_epoch)]), "ESTABLISHED", "exactly 315,576,000 s");
  assert.equal(retention({ ...r, retention: { ...r.retention, retention_until_ts_epoch: r.issued_ts_epoch + TEN_YEARS - 1 } }, digest, [issuedLine(r.issued_ts_epoch)]), "FAILED", "one second short");
  assert.equal(retention(r, digest, [issuedLine(r.issued_ts_epoch - 10)]), "FAILED", "measured from the earlier ledger issue, the record falls 10 s short");
  assert.equal(retention({ ...r, issued_ts_epoch: r.issued_ts_epoch + 5 }, digest, [issuedLine(r.issued_ts_epoch)]), "FAILED", "a record claiming a later issue than the ledger's");
  assert.equal(retention(r, digest, [issuedLine(r.issued_ts_epoch + 3)], 5), "NOT_ESTABLISHED", "inside the clock's accuracy");
  assert.equal(retention(record("INTERNAL_GOVERNANCE"), digest, [issuedLine(1800000000)]), "NOT_APPLICABLE");
});

test("the signature covers the whole record except itself, under this schema's $id (EYE-D-SIGBYTES B)", () => {
  const k = generateKeyPairSync("ed25519"), r = record();
  const sig = sign(null, signedBytes(SCHEMA, r), k.privateKey).toString("hex");
  const signed = { ...r, record_sig_ed25519: sig };
  assert.equal(valid(signed), true);
  assert.equal(verify(null, signedBytes(SCHEMA, signed), k.publicKey, Buffer.from(sig, "hex")), true);
  const edited = clone(signed); edited.covered_audit.compliance_statement.statement = "Edited.";
  assert.equal(verify(null, signedBytes(SCHEMA, edited), k.publicKey, Buffer.from(sig, "hex")), false, "editing the compliance statement breaks the record signature");
});

test("Python jsonschema and Ajv agree with the hand-written checker on every record here and on one-field changes of each", { skip: PY.status !== 0 ? "python3 jsonschema is not installed" : false }, () => {
  const cases = [];
  for (const t of TYPES) {
    const good = record(t); cases.push([`${t}`, good]);
    for (const k of Object.keys(good)) { const d = clone(good); delete d[k]; cases.push([`${t} without ${k}`, d]); for (const v of [null, 0, "x", [], {}]) cases.push([`${t} ${k}=${JSON.stringify(v)}`, { ...clone(good), [k]: v }]); }
    const [own] = BLOCK[t];
    for (const k of Object.keys(good[own])) for (const v of [null, true, false, "x", []]) { const d = clone(good); d[own][k] = v; cases.push([`${t} ${own}.${k}=${JSON.stringify(v)}`, d]); }
  }
  for (const k of Object.keys(record().covered_audit.independence)) for (const v of [true, false, null]) { const d = record(); d.covered_audit.independence[k] = v; cases.push([`independence.${k}=${v}`, d]); }
  for (const k of Object.keys(record().authority_records[0])) for (const v of [null, "x", true, "2027-02-30"]) { const d = record(); d.authority_records[0][k] = v; cases.push([`authority.${k}=${JSON.stringify(v)}`, d]); }
  assert.ok(cases.length > 300, `${cases.length} cases`);
  const run = spawnSync("python3", ["-I", join(ROOT, "tests/cross/jsonschema_check.py"), join(ROOT, FILE)], { input: JSON.stringify(cases.map(([name, record]) => ({ name, record }))), encoding: "utf8", maxBuffer: 64 << 20 });
  assert.equal(run.status, 0, run.stderr);
  const py = JSON.parse(run.stdout);
  const ajvValidLocal = ajvCompiler.compile(schemaWithoutId);
  let invalid = 0;
  for (const [name, r] of cases) { const mini = valid(r); assert.equal(py[name], mini, `python: ${name}`); assert.equal(ajvValidLocal(r), mini, `ajv: ${name}`); if (!mini) invalid++; }
  assert.ok(invalid > 200 && invalid < cases.length, `${invalid} of ${cases.length} invalid`);
});
