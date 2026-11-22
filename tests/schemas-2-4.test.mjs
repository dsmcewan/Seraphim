// SCH-2 to SCH-4: the SignedMandateEnvelope, LedgerEvidenceLine and AB1405AuditBundle drafts carry exactly the
// roadmap's fields (section 4, items 2-4), refuse records that break them, and get the same verdict from the Node
// checker and from Python jsonschema. Same rules as SCH-1 (tests/schemas.test.mjs).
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

// Every pattern in a schema, at any depth: properties, array items, and the if/then branches.
const allPatterns = (s, at = "$") => !s || typeof s !== "object" ? [] : [
  ...(typeof s.pattern === "string" ? [[at, s.pattern]] : []),
  ...Object.entries(s.properties ?? {}).flatMap(([k, v]) => allPatterns(v, `${at}.${k}`)),
  ...allPatterns(s.items, `${at}[]`),
  ...allPatterns(s.if, `${at}<if>`), ...allPatterns(s.then, `${at}<then>`),
];

const h = c => c.repeat(64);
const SIG = "ab".repeat(64);

// ---- SCH-2 SignedMandateEnvelope (roadmap section 4, item 2, in order) ----
const MANDATE = "mandate_envelope.v1.json";
const MANDATE_FIELDS = ["mandate_id", "originator_principal_id", "parent_mandate_id", "allowed_write_globs", "forbidden_globs",
  "reversibility_ceiling", "max_spend_micros", "attempt_token", "issued_ts_epoch", "expires_ts_epoch", "originator_sig_ed25519"];
const mandate = () => ({
  mandate_id: "m-0002", originator_principal_id: "controller", parent_mandate_id: "m-0001",
  allowed_write_globs: ["src/crypto/**", "src/leases/*.ts"], forbidden_globs: ["controller/**", "telos/**"],
  reversibility_ceiling: "REVERSIBLE_WORKTREE", max_spend_micros: 2500000, attempt_token: "att-7f3a",
  issued_ts_epoch: 1795373295, expires_ts_epoch: 1795376895, originator_sig_ed25519: SIG,
});

// ---- SCH-3 LedgerEvidenceLine (item 3) ----
const LEDGER = "ledger_line.v1.json";
const LEDGER_FIELDS = ["seq_no", "prev_line_sha256", "merkle_root_sha256", "git_tree_sha256", "mandate_id", "attempt_token",
  "actor_uid", "event_kind", "claim_status", "artifact_cas_digests", "ts_epoch", "controller_sig_ed25519"];
const line = () => ({
  seq_no: 7, prev_line_sha256: h("1"), merkle_root_sha256: h("2"), git_tree_sha256: h("3"), mandate_id: "m-0002",
  attempt_token: "att-7f3a", actor_uid: "controller", event_kind: "CHECK_PASSED", claim_status: "ESTABLISHED",
  artifact_cas_digests: [h("4"), h("5")], ts_epoch: 1795373300, controller_sig_ed25519: SIG,
});

// ---- SCH-4 AB1405AuditBundle (item 4) ----
const AUDIT = "ab1405_report.v1.json";
const AUDIT_FIELDS = ["engagement_id", "engagement_mode", "independence_attestation", "scope_and_objectives",
  "results_and_evidence_cids", "deficiency_remediations", "internal_framework_comparison",
  "explicit_limitations_and_not_established", "retention_until_ts_epoch", "compliance_statement_sig"];
const audit = () => ({
  engagement_id: "eng-2027-001", engagement_mode: "THIRD_PARTY_COVERED_AUDIT",
  independence_attestation: { built_by_auditor: false, twelve_month_cooling_off_verified: true, fee_contingent_on_outcome: false },
  scope_and_objectives: "System digests, period bounds, statute assessed; THIRD_PARTY_COVERED_AUDIT.",
  results_and_evidence_cids: [h("6")],
  deficiency_remediations: [{ owner: "auditee-ciso", action: "Rotate the leaked key.", due_ts_epoch: 1800000000 }],
  internal_framework_comparison: "Compared against the auditee's published safety framework.",
  explicit_limitations_and_not_established: ["Offline events before the period: not_established."],
  retention_until_ts_epoch: 1795373295 + 315576000, compliance_statement_sig: null,
});

// What JSON Schema cannot say; the verifier adds it (draft choices M2/M8, L1).
const verifyMandate = r => [...check(load(MANDATE), r),
  ...(Number.isInteger(r.issued_ts_epoch) && Number.isInteger(r.expires_ts_epoch) && r.expires_ts_epoch <= r.issued_ts_epoch ? ["$: expires_ts_epoch must be after issued_ts_epoch"] : [])];
const verifyLine = r => [...check(load(LEDGER), r),
  ...(Number.isInteger(r.seq_no) && "prev_line_sha256" in r && ((r.seq_no === 0) !== (r.prev_line_sha256 === null)) ? ["$: prev_line_sha256 is null exactly when seq_no is 0"] : [])];
const verifyAudit = r => check(load(AUDIT), r);

const SCHEMAS = [
  { file: MANDATE, fields: MANDATE_FIELDS, good: mandate, verify: verifyMandate },
  { file: LEDGER, fields: LEDGER_FIELDS, good: line, verify: verifyLine },
  { file: AUDIT, fields: AUDIT_FIELDS, good: audit, verify: verifyAudit },
];

test("every draft (SCH-1 to SCH-4) is anchored at both ends at every depth", () => {
  const files = readdirSync(DRAFTS).filter(f => f.endsWith(".json")).sort();
  assert.deepEqual(files, ["ab1405_report.v1.json", "agent_identity_chain.v1.json", "ledger_line.v1.json", "mandate_envelope.v1.json"]);
  for (const f of files) {
    const ps = allPatterns(load(f));
    assert.ok(ps.length > 0, f);
    for (const [at, p] of ps) {
      assert.ok(p.startsWith("^"), `${f} ${at}: must start with ^`);
      assert.ok(p.endsWith(END), `${f} ${at}: must end with ${END}`);
      assert.ok(!/(^|[^\\])\$/.test(p), `${f} ${at}: must not use $`);
    }
  }
});

for (const { file, fields, good, verify } of SCHEMAS) {
  test(`${file}: exactly the roadmap's fields, all required, nothing else admitted, marked draft`, () => {
    const s = load(file);
    assert.equal(s.$schema, "https://json-schema.org/draft/2020-12/schema");
    assert.deepEqual(Object.keys(s.properties), fields);
    assert.deepEqual(s.required, fields);
    assert.equal(s.additionalProperties, false);
    assert.match(s.title, /DRAFT, not frozen/);
    assert.deepEqual(verify(good()), []);
  });

  test(`${file}: each missing field and an unknown field are refused`, () => {
    for (const f of fields) {
      const r = good(); delete r[f];
      assert.ok(verify(r).some(e => e.includes(`missing ${f}`)), f);
    }
    assert.ok(verify({ ...good(), signature: "x" }).some(e => e.includes("unexpected field signature")));
  });

  test(`${file}: a leading or trailing line ending on any patterned value is refused`, () => {
    const s = load(file);
    for (const [f, sub] of Object.entries(s.properties)) {
      const pat = sub.pattern ?? sub.items?.pattern;
      if (!pat) continue;
      const base = good()[f];
      const sample = Array.isArray(base) ? base[0] : base ?? "x";
      for (const [n, e] of Object.entries(LINE_ENDINGS)) {
        for (const v of [sample + e, e + sample]) {
          const r = { ...good(), [f]: Array.isArray(base) ? [v] : v };
          assert.ok(verify(r).some(x => x.includes(f)), `${f} with ${n} should be refused`);
        }
      }
    }
  });
}

test("SignedMandateEnvelope: field rules", () => {
  const bad = {
    mandate_id: ["", " m", "m\u0000"], originator_principal_id: [null, 3],
    parent_mandate_id: ["", "-x"],
    allowed_write_globs: ["src/**", [""], ["/etc/**"], ["../x"], ["a/../b"], ["a/.."], [".."], ["a b"], ["src/**", "src/**"]],
    forbidden_globs: [["/abs"], ["x/../../y"], {}],
    reversibility_ceiling: ["read_only", "UNRESTRICTED", null],
    max_spend_micros: [-1, 1.5, "100", 9007199254740992],
    attempt_token: ["", "a\tb"], issued_ts_epoch: [-1, "1"], expires_ts_epoch: [0, null],
    originator_sig_ed25519: ["ab".repeat(63), "AB".repeat(64), "ab".repeat(65), ""],
  };
  for (const [f, vs] of Object.entries(bad)) for (const v of vs) {
    assert.ok(verifyMandate({ ...mandate(), [f]: v }).some(e => e.includes(f)), `${f}=${JSON.stringify(v)}`);
  }
  for (const ok of [["src/**/*.ts"], ["a..b/c"], [".github/workflows/*.yml"], ["schemas/drafts/{a,b}.json"], []]) {
    assert.deepEqual(verifyMandate({ ...mandate(), allowed_write_globs: ok }), [], JSON.stringify(ok));
  }
  assert.deepEqual(verifyMandate({ ...mandate(), parent_mandate_id: null }), [], "a root mandate");
  assert.deepEqual(verifyMandate({ ...mandate(), max_spend_micros: 0 }), [], "zero spend");
  assert.ok(verifyMandate({ ...mandate(), expires_ts_epoch: 1795373295 }).some(e => e.includes("after issued")));
});

test("LedgerEvidenceLine: field rules and the genesis rule", () => {
  const bad = {
    seq_no: [-1, 1.5, "7"], prev_line_sha256: [h("A"), "1".repeat(63), ""],
    merkle_root_sha256: [null, h("g")], git_tree_sha256: ["1".repeat(40), null],
    event_kind: ["MERGED", "eye_decision"], claim_status: ["PASSED", null],
    artifact_cas_digests: [[h("4"), h("4")], ["sha256:" + h("4")], "x"],
    ts_epoch: [-5, 1.25], controller_sig_ed25519: [null, "cd".repeat(10)],
  };
  for (const [f, vs] of Object.entries(bad)) for (const v of vs) {
    assert.ok(verifyLine({ ...line(), [f]: v }).some(e => e.includes(f)), `${f}=${JSON.stringify(v)}`);
  }
  assert.deepEqual(verifyLine({ ...line(), seq_no: 0, prev_line_sha256: null }), [], "line 0");
  assert.deepEqual(verifyLine({ ...line(), artifact_cas_digests: [] }), [], "no artifacts");
  assert.ok(verifyLine({ ...line(), seq_no: 0 }).some(e => e.includes("seq_no is 0")), "line 0 with a predecessor");
  assert.ok(verifyLine({ ...line(), prev_line_sha256: null }).some(e => e.includes("seq_no is 0")), "line 7 without one");
});

test("AB1405AuditBundle: covered modes require the independence attestation; internal governance does not", () => {
  const att = (b, c, f) => ({ built_by_auditor: b, twelve_month_cooling_off_verified: c, fee_contingent_on_outcome: f });
  for (const mode of ["THIRD_PARTY_COVERED_AUDIT", "SB813_IVO_ASSESSMENT"]) {
    assert.deepEqual(verifyAudit({ ...audit(), engagement_mode: mode }), [], mode);
    for (const [a, field] of [[att(true, true, false), "built_by_auditor"], [att(false, false, false), "twelve_month_cooling_off_verified"], [att(false, true, true), "fee_contingent_on_outcome"]]) {
      assert.ok(verifyAudit({ ...audit(), engagement_mode: mode, independence_attestation: a }).some(e => e.includes(field)), `${mode} ${field}`);
    }
  }
  assert.deepEqual(verifyAudit({ ...audit(), engagement_mode: "INTERNAL_GOVERNANCE", independence_attestation: att(true, false, true) }), [], "internal governance");
});

test("AB1405AuditBundle: field rules", () => {
  const bad = {
    engagement_mode: ["COVERED", null],
    independence_attestation: [{}, { built_by_auditor: false, twelve_month_cooling_off_verified: true }, { built_by_auditor: "false", twelve_month_cooling_off_verified: true, fee_contingent_on_outcome: false }, { built_by_auditor: false, twelve_month_cooling_off_verified: true, fee_contingent_on_outcome: false, extra: 1 }],
    scope_and_objectives: ["", null], internal_framework_comparison: [""],
    results_and_evidence_cids: [[], [h("6"), h("6")], ["x"]],
    deficiency_remediations: [[{ owner: "a", action: "b" }], [{ owner: "a", action: "", due_ts_epoch: 1 }], [{ owner: "a", action: "b", due_ts_epoch: 1, extra: 1 }], [{ owner: "", action: "b", due_ts_epoch: 1 }]],
    explicit_limitations_and_not_established: [[], [""], "none"],
    retention_until_ts_epoch: [315575999, -1, 1.5], compliance_statement_sig: ["", "ef".repeat(63)],
  };
  for (const [f, vs] of Object.entries(bad)) for (const v of vs) {
    assert.ok(verifyAudit({ ...audit(), [f]: v }).some(e => e.includes(f)), `${f}=${JSON.stringify(v)}`);
  }
  assert.deepEqual(verifyAudit({ ...audit(), deficiency_remediations: [] }), [], "no deficiencies");
  assert.deepEqual(verifyAudit({ ...audit(), compliance_statement_sig: "ef".repeat(64) }), [], "signed");
  assert.deepEqual(verifyAudit({ ...audit(), scope_and_objectives: "é".repeat(65536) }), [], "65536 code points");
  assert.ok(verifyAudit({ ...audit(), scope_and_objectives: "\u{1F600}".repeat(65537) }).some(e => e.includes("longer")), "length counts code points");
});

test("mini-schema refuses an if without a then", () => {
  assert.throws(() => check({ if: {} }, 1), /only together with "then"/);
  assert.throws(() => check({ format: "date" }, 1), /does not implement "format"/);
});

// The same records through Python jsonschema (Draft 2020-12), when installed. A missing tool is a visible skip.
const PY = spawnSync("python3", ["-I", "-c", "import jsonschema"], { encoding: "utf8" });
test("SCH-2 to SCH-4: Python jsonschema and the Node checker agree on every case", { skip: PY.status !== 0 ? "python3 with jsonschema is not installed" : false }, () => {
  for (const { file, fields, good } of SCHEMAS) {
    const s = load(file);
    const cases = [
      { name: "good", record: good() },
      { name: "unknown field", record: { ...good(), signature: "x" } },
      ...fields.map(f => { const r = good(); delete r[f]; return { name: `missing ${f}`, record: r }; }),
      ...Object.entries(s.properties).filter(([, sub]) => sub.pattern ?? sub.items?.pattern).flatMap(([f, sub]) => {
        const base = good()[f]; const sample = Array.isArray(base) ? base[0] : base ?? "x";
        return Object.entries(LINE_ENDINGS).map(([n, e]) => ({ name: `${f} + ${n}`, record: { ...good(), [f]: Array.isArray(base) ? [sample + e] : sample + e } }));
      }),
    ];
    if (file === MANDATE) cases.push(...["../x", "/abs", "a/../b", "a/..", "src/**/*.ts", "a..b"].map(g => ({ name: `glob ${g}`, record: { ...good(), allowed_write_globs: [g] } })));
    if (file === AUDIT) {
      for (const mode of ["INTERNAL_GOVERNANCE", "THIRD_PARTY_COVERED_AUDIT", "SB813_IVO_ASSESSMENT"]) {
        cases.push({ name: `${mode} built by auditor`, record: { ...good(), engagement_mode: mode, independence_attestation: { built_by_auditor: true, twelve_month_cooling_off_verified: true, fee_contingent_on_outcome: false } } });
      }
      cases.push({ name: "empty limitations", record: { ...good(), explicit_limitations_and_not_established: [] } });
      cases.push({ name: "astral 65537", record: { ...good(), scope_and_objectives: "\u{1F600}".repeat(65537) } });
    }
    const run = spawnSync("python3", ["-I", join(ROOT, "tests/cross/jsonschema_check.py"), join(DRAFTS, file)],
      { input: JSON.stringify(cases), encoding: "utf8", maxBuffer: 64 << 20 });
    assert.equal(run.status, 0, run.stderr);
    const py = JSON.parse(run.stdout);
    for (const c of cases) assert.equal(py[c.name], check(s, c.record).length === 0, `${file} / ${c.name}: python=${py[c.name]}`);
  }
});
