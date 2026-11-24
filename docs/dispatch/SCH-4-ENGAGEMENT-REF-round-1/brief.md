Read [AGENTS.md](../../../AGENTS.md) first.

Base commit `f4f5c7bb4e687959a90413a90afb7795e360bb43`.

# SCH-4-ENGAGEMENT-REF

Codex dispatches Google's implementer seat for the first dispatch under EYE-D-BATCH10.

## Ground rules

- Stay inside the write cone.
- Never touch `controller/`, `telos/`, `src/router/`, `router/allowlist.json`, `OWNERSHIP.json`, or `schemas/frozen/`.
- Nobody validates their own work. Leave validation and acceptance to the independent seats.
- No secrets in any file.
- No model identifier in a commit message.
- Flag VAL-SCH4-SPLIT for Claude to re-pin after the fix lands. Its brief is outside the write cone.

## SEAT PLAN

You are launched through a verification role, but this task is not a fact-check. Do not verify the ticket, the decisions it quotes, the history of these files or the board. Everything you need is in this brief, and the facts it states are given. Do not run `git log`, `git show`, `grep -r`, `find` or any search over the repository or its history: each one costs a model call and the previous seat spent 25 of them searching and wrote nothing. Your first tool call is the single edit that writes the six failing tests (step 2 below). If something looks missing, say so in your final response; do not go looking for it. Keep your reasoning short: a request that produces no output for 300 seconds is cut by the network and still costs a call.

Budget at most 20 tool calls. Do not run npm test or start a background process. For both test runs set `WaitMsBeforeAsync` to 300000 in the `run_command` arguments so the call returns when the command finishes. Never poll with `ps` or `sleep`. The host runs the full suites and the 10,000-case fuzz afterwards.

If a step fails twice, stop and say what failed. Do not try other approaches.

1. Read nothing else. Use the sources in this brief.
2. Write the failing tests in ONE edit across `tests/schemas-audit-record.test.mjs` and `tests/schemas-audit-record-gen.test.mjs`, one test per line of “Tests to write first” (six). Use a valid fixture with both new IDs. For refusal tests, check that the valid fixture passes and that mutating only the targeted field causes rejection. For the generator test, check both emitted required fields as well as byte equality. For signed bytes, check that both records validate before comparing their bytes. Prepare the two existing test files' fixtures in the same edit.
3. Run `python3 -c 'import jsonschema'` before running `node --test tests/schemas-audit-record.test.mjs tests/schemas-audit-record-gen.test.mjs` once. If Python jsonschema is absent, visibly skip the Python comparison and report the skip in the result note. Keep Ajv and the hand-written checker active even when Python is skipped. Confirm each new test is red for a reason in the code under test. In each missing-ID test, leave the other ID intact so dropping either requirement independently would turn that test red.
4. Edit `schemas/drafts/gen-audit-record.mjs`. Regenerate `schemas/drafts/audit_record.v1.json` with `node schemas/drafts/gen-audit-record.mjs` and never edit the generated schema by hand. Edit the SCH-4 envelope row in `schemas/drafts/README.md`, noting the open choice to assume one engagement per record. Edit `tests/fuzz/schema-fuzz.mjs` only if its record builders need the two fields. Make at most four edits in this step.
5. Run `node --test tests/schemas-audit-record.test.mjs tests/schemas-audit-record-gen.test.mjs` once. Expect green, with any Python skip visible as in step 3.
6. Run `git checkout -b batch10/SCH-4-ENGAGEMENT-REF`, `git add` only the write-cone files that changed, and `git -c user.name='Seraphim batch10 seat' -c user.email='seat@batch10.invalid' commit -m 'Add audit record engagement references'`. The jail has no Git identity, so the `-c` flags are required. Do not push.
7. Run `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets SCH-4-ENGAGEMENT-REF --files schemas/drafts/gen-audit-record.mjs,schemas/drafts/audit_record.v1.json,schemas/drafts/README.md,tests/schemas-audit-record.test.mjs,tests/schemas-audit-record-gen.test.mjs,tests/fuzz/schema-fuzz.mjs --lab GOOGLE` and return its JSON.
8. In your final response, include a result note listing what changed, the test results and any Python skip, and what remains NOT_ESTABLISHED. Flag VAL-SCH4-SPLIT for Claude to re-pin after the fix lands.

If you cannot finish within the cap, say which cases are unfinished. Do not ask for more calls.

## Title

Add an opaque engagement reference and the contracting legal entity to the audit record (audit_record.v1.json), before SCH-4 is frozen

## Detail

The current audit record (SCH-REV-4) names an engagement type but no engagement, so no report can be traced to the register, and its independence conditions are self-attested booleans nothing checks. Add an opaque engagement_id and the contracting legal entity id, so a verifier can check each independence condition against the register. Through the committed generator (schemas/drafts/gen-audit-record.mjs), with the three implementations and the pattern-grammar test. It changes the schema VAL-SCH4-SPLIT validates, so that brief is re-pinned after it; best done before Codex runs VAL-SCH4-SPLIT.

## Tests to write first

- a record missing engagement_id is refused by all three implementations (tests/lib/mini-schema.mjs, Ajv, Python jsonschema 4.26.0)
- the same for contracting_entity_id
- a value with a space, a leading punctuation mark, or over 128 characters is refused by the ID pattern
- an unknown extra field is still refused (additionalProperties false)
- the generator reproduces audit_record.v1.json byte for byte
- changing engagement_id changes the record's signed bytes (schemas/drafts/signed-bytes.mjs)

## Files

- schemas/drafts/gen-audit-record.mjs: add engagement_id and contracting_entity_id to the envelope, after record_id, both required, both using the existing ID pattern
- schemas/drafts/audit_record.v1.json: regenerated by the generator, never edited by hand
- schemas/drafts/README.md: the SCH-4 envelope row
- tests/schemas-audit-record.test.mjs and tests/schemas-audit-record-gen.test.mjs
- tests/fuzz/schema-fuzz.mjs only if its record builders need the two fields

## Goal

Every audit record names its engagement and the provider's contracting legal entity by opaque id, so a verifier can check each independence condition against the register. No name or contact enters the record.

## Measure

npm test green on Node 22 and 24 with NODE_PATH unset; node tests/fuzz/schema-fuzz.mjs --cases 10000 finds no disagreement; removing either field from required turns a test red

## NOT_ESTABLISHED

- whether the register's ids use this ID grammar: REGISTER-SCHEMA decides, and a different grammar changes this pattern
- whether one record may cover more than one engagement: assume one, and the README says so as an open choice

## Notes

- schemas/drafts/ is a pinned set of files in two suites; edit existing files only, and add none
- VAL-SCH4-SPLIT waits on this ticket; Claude re-pins its brief to the commit this ticket lands

## Planned by

Claude (planner)

## Planned on

2026-11-23

## Send back

a completion packet built with node scripts/completion-packet.mjs build (commit, tree digest, the provider lab, model id or null, the CAS digests of every file in the write-cone, and any quarantined items), then Codex validates

## Team

one Neon lead with up to 2 agents; one item, no Hydrogen team

## Write cone

- schemas/drafts/gen-audit-record.mjs
- schemas/drafts/audit_record.v1.json
- schemas/drafts/README.md
- tests/schemas-audit-record.test.mjs
- tests/schemas-audit-record-gen.test.mjs
- tests/fuzz/schema-fuzz.mjs

## schemas/drafts/gen-audit-record.mjs (7666bf9b833cacf53601de5d5c169dac8d4c8ed3)

````mjs
// Generates schemas/drafts/audit_record.v1.json (SCH-REV-4). The schema is generated, not written by hand: edit this
// file, then regenerate. Committed beside the schema by IMP-AUDIT-GEN (EYE-D-REFLECT-2), so anyone can rebuild it.
//
//   node schemas/drafts/gen-audit-record.mjs            write the schema
//   node schemas/drafts/gen-audit-record.mjs --check    exit 1 if the committed schema is not what this generates
//   --out FILE                                          another path (tests)
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
const END = "(?![\\s\\S])";
const ID = { type: "string", pattern: `^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}${END}` };
const HEX64 = { type: "string", pattern: `^[0-9a-f]{64}${END}` };
const SIG = d => ({ description: d, type: ["string", "null"], pattern: `^[0-9a-f]{128}${END}` });
// A real Gregorian date (EYE-D-DATES A, 2026-11-23): each month's own length, and February 29 only in a leap year
// (divisible by 4, and by 400 if a century). The pattern checks the calendar so no second check is needed.
const DATE = d => ({ description: d, type: ["string", "null"], pattern: `^(?:[0-9]{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12][0-9]|3[01])|(?:0[469]|11)-(?:0[1-9]|[12][0-9]|30)|02-(?:0[1-9]|1[0-9]|2[0-8]))|(?:[0-9]{2}(?:0[48]|[2468][048]|[13579][26])|(?:0[048]|[2468][048]|[13579][26])00)-02-29)${END}` });
const TEXT = (d, max = 65536) => ({ ...(d ? { description: d } : {}), type: "string", minLength: 1, maxLength: max });
const NTEXT = (d, max = 8192) => ({ description: d, type: ["string", "null"], minLength: 1, maxLength: max });
const BOOL = d => ({ description: d, type: "boolean" });
const obj = (required, properties, description) => ({ ...(description ? { description } : {}), type: "object", additionalProperties: false, required, properties });
const nobj = (required, properties, description) => ({ ...obj(required, properties, description), type: ["object", "null"] });
const AUTH_ID = { type: "string", pattern: `^[A-Z][A-Z0-9_]{1,63}${END}` };
const KINDS = ["ENACTED_OPERATIVE", "ENACTED_FUTURE", "EXECUTIVE_DIRECTION", "PUBLISHED_VOLUNTARY", "PROPOSED_GUIDANCE", "PROPOSED_LEGISLATION", "SERAPHIM_VOLUNTARY", "CONTRACTUAL"];
const STATUS = ["ESTABLISHED", "FAILED", "NOT_ESTABLISHED"];
const AUDIT = "docs/legal-audits/2026-11-23-authority-audit.md";

const schema = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "seraphim:schemas/audit_record.v1.json",
  title: "AuditRecord v1 (DRAFT, not frozen; SCH-4 restructured for EYE-D-LEGAL S1)",
  description: `One audit or review record: a shared evidence envelope, an authority record for every law, framework or policy it relies on, findings that keep a control's result apart from a statute's applicability and from an obligation being met, and exactly one engagement record (a covered third-party audit, an SB 813 IVO assessment, or an internal review). Supersedes the ab1405_report.v1.json draft, which mixed all three. The schema checks shape only; it makes no record compliant with any statute (A8). Every statutory element named here is an outside-lab audit's reading (${AUDIT}), NOT_ESTABLISHED until counsel confirms it (COUNSEL-AB1405). Draft by the Claude seat (SCH-REV-4) for The Eye to freeze (SCH-4-FREEZE).`,
  "x-seraphim-signature": { field: "record_sig_ed25519", algorithm: "Ed25519", signed_bytes: "UTF-8 of \"seraphim-sig-v1\\n\" + \"seraphim:schemas/audit_record.v1.json\" + \"\\n\" + RFC 8785 (JCS) canonical JSON of the record without record_sig_ed25519; every number an integer (EYE-D-SIGBYTES B)" },
  type: "object",
  additionalProperties: false,
  required: ["record_id", "engagement_type", "evaluated_models", "evidence_cas_digests", "authority_records", "findings", "limitations_and_not_established", "issued_ts_epoch", "retention", "covered_audit", "ivo_assessment", "internal_review", "record_sig_ed25519"],
  properties: {
    record_id: { description: "This record's identifier.", ...ID },
    engagement_type: { description: "Which engagement record this is; exactly the matching block below is an object, the other two are null (LA-5).", type: "string", enum: ["THIRD_PARTY_COVERED_AUDIT", "SB813_IVO_ASSESSMENT", "INTERNAL_GOVERNANCE"] },
    evaluated_models: { description: "Every model evaluated (A9).", type: "array", minItems: 1, maxItems: 256, items: obj(["provider_lab", "model_id", "config_sha256"], {
      provider_lab: { type: "string", enum: ["OPENAI", "ANTHROPIC", "GOOGLE", "XAI", "LOCAL_VPC"] },
      model_id: { type: "string", pattern: `^[A-Za-z0-9][A-Za-z0-9._:@/-]{0,127}${END}` },
      config_sha256: HEX64 }) },
    evidence_cas_digests: { description: "The evidence the record rests on: the content-addressed digests the ledger records in artifact_cas_digests (A3 B). Every finding's digests are drawn from this list (verifier check).", type: "array", minItems: 1, maxItems: 4096, uniqueItems: true, items: HEX64 },
    authority_records: { description: "One per law, framework, order, contract or Seraphim policy the record relies on: its kind, whether and why it applies, its dates, and whether that reading is established (LA-14, LA-18, LA-19). A finding names these by authority_id.", type: "array", minItems: 1, maxItems: 256, items: {
      ...obj(["authority_id", "citation", "source_version", "authority_kind", "applicability", "applicability_basis", "effective_date", "operative_date", "exceptions_checked", "verification_status", "established_by"], {
        authority_id: { description: "This record's handle for the authority, e.g. CA_AB_1405.", ...AUTH_ID },
        citation: TEXT("The specific clause, e.g. a Government Code section and subdivision, a NIST tenet, a contract clause.", 512),
        source_version: TEXT("Which version of the source: chapter and statutes year, publication date, contract revision.", 512),
        authority_kind: { description: "What kind of authority it is (proposals/roadmap-v1.2/CROSSWALK.md, section 1). Only ENACTED_OPERATIVE, ENACTED_FUTURE and CONTRACTUAL can ground a legal obligation (verifier check).", type: "string", enum: KINDS },
        applicability: { description: "Whether it applies to this engagement: CONDITIONAL applies only to a qualifying entity or activity; NOT_ESTABLISHED never becomes a pass.", type: "string", enum: ["APPLIES", "CONDITIONAL", "NOT_APPLICABLE", "NOT_ESTABLISHED"] },
        applicability_basis: TEXT("The determination: jurisdiction, client activity, entity role, audit subject and covered provision (LA-14).", 8192),
        effective_date: DATE("When the authority took or takes effect, YYYY-MM-DD; null if not established."),
        operative_date: DATE("A later trigger for the provision relied on, YYYY-MM-DD, e.g. a registration requirement's start; null if none or not established."),
        exceptions_checked: BOOL("Whether the authority's exceptions were assessed for this engagement."),
        verification_status: { description: "Whether this reading of the authority is established. ESTABLISHED needs established_by.", type: "string", enum: STATUS },
        established_by: NTEXT("Who established the reading (for a statute, counsel), with their role; null unless ESTABLISHED.", 512) }),
      if: { required: ["verification_status"], properties: { verification_status: { const: "ESTABLISHED" } } },
      then: { properties: { established_by: { type: "string" } } } } },
    findings: { description: "What the record finds, keeping three kinds apart: a control's result (CONTROL_RESULT), whether an authority applies (APPLICABILITY), and whether a legal obligation is met (OBLIGATION_SATISFIED). A passing control never stands for a met obligation.", type: "array", minItems: 1, maxItems: 4096, items: {
      ...obj(["finding_id", "finding_kind", "authority_ids", "status", "statement", "evidence_cas_digests"], {
        finding_id: ID,
        finding_kind: { type: "string", enum: ["CONTROL_RESULT", "APPLICABILITY", "OBLIGATION_SATISFIED"] },
        authority_ids: { description: "The authority records this finding rests on.", type: "array", maxItems: 64, uniqueItems: true, items: AUTH_ID },
        status: { type: "string", enum: STATUS },
        statement: TEXT("What was found.", 8192),
        evidence_cas_digests: { type: "array", maxItems: 4096, uniqueItems: true, items: HEX64 } }),
      if: { required: ["finding_kind"], properties: { finding_kind: { enum: ["APPLICABILITY", "OBLIGATION_SATISFIED"] } } },
      then: { properties: { authority_ids: { minItems: 1 } } } } },
    limitations_and_not_established: { description: "Limitations, and every claim not established; never empty. For a covered audit this is the report's limitations element.", type: "array", minItems: 1, maxItems: 4096, items: TEXT(null, 8192) },
    issued_ts_epoch: { description: "When the record was issued, integer Unix-epoch seconds. The ledger establishes it: the earliest REPORT_ISSUED line naming this record's digest counts, and a record claiming a later issue fails (verifier check, EYE-D-A5).", type: "integer", minimum: 0 },
    retention: { ...obj(["retention_class", "retention_until_ts_epoch"], {
      retention_class: { description: "Which retention duty this record falls under; the classes are kept apart (LA-12). AB1405_AUDIT_DOCUMENTATION is at least ten years from issue, counted as 315,576,000 s (EYE-D-A5, kept by EYE-D-LEGAL T1; verifier check).", type: "string", enum: ["AB1405_AUDIT_DOCUMENTATION", "SB813_REDACTED_REPORT_INFORMATION", "SB53_DISCLOSURE", "SERAPHIM_VOLUNTARY_ARCHIVE"] },
      retention_until_ts_epoch: { type: "integer", minimum: 0 } }, "How long the record is kept, and under which duty.") },
    covered_audit: nobj(["auditor", "report_elements", "independence", "compliance_statement"], {
      auditor: obj(["name", "registration_status", "registration_id"], {
        name: TEXT("The auditing entity.", 512),
        registration_status: { description: "The auditor's registration under AB 1405. REGISTRY_NOT_OPEN before the registry exists.", type: "string", enum: ["REGISTERED", "NOT_REGISTERED", "REGISTRY_NOT_OPEN", "NOT_ESTABLISHED"] },
        registration_id: NTEXT("The registration number, once registered; null otherwise.", 128) }),
      report_elements: obj(["scope_and_objectives", "results_summary", "deficiency_remediations", "internal_framework_assessment"], {
        scope_and_objectives: TEXT("Scope and objectives, including the statute assessed."),
        results_summary: TEXT("Results; the evidence is evidence_cas_digests and the findings."),
        deficiency_remediations: { description: "One entry per deficiency; may be empty.", type: "array", maxItems: 4096, items: obj(["owner", "action", "due_ts_epoch"], { owner: ID, action: TEXT(null, 8192), due_ts_epoch: { type: "integer", minimum: 0 } }) },
        internal_framework_assessment: obj(["framework_ref", "implementation_assessed", "adherence_assessed", "assessment"], {
          framework_ref: TEXT("The auditee's internal safety framework, as published or provided.", 1024),
          implementation_assessed: BOOL("Whether the framework's implementation was assessed, not only its text (LA-10)."),
          adherence_assessed: BOOL("Whether the auditee's adherence to it was assessed (LA-10)."),
          assessment: TEXT(null) }, "The assessment of the auditee's internal safety framework: its implementation and adherence, not only a comparison (LA-10).") },
        "The report's elements; with limitations_and_not_established and compliance_statement they make the six a covered-audit report carries (LA-10; counsel maps each to its clause)."),
      independence: obj(["financial_or_business_interest_in_auditee", "auditor_built_or_operated_subject", "reviews_own_work", "engagement_employment_conflict", "subject_matter_employment_within_12_months", "impartiality_threat_unresolved", "competence_established", "fee_contingent_on_outcome", "agency_standards_applied", "professional_standards_exception", "cross_lab_verifier_enforced"], {
        financial_or_business_interest_in_auditee: BOOL("A financial or business interest in the auditee (LA-9)."),
        auditor_built_or_operated_subject: BOOL("The auditor designed, built, implemented or operated the subject (A1's built_by_auditor)."),
        reviews_own_work: BOOL("The audit would review work the auditor materially performed (LA-9)."),
        engagement_employment_conflict: BOOL("An employment conflict arising from the engagement (LA-9)."),
        subject_matter_employment_within_12_months: BOOL("Someone on the audit worked for the auditee on the subject matter within the prior 12 months (A1's cooling-off; LA-9)."),
        impartiality_threat_unresolved: BOOL("A threat to impartiality that is not resolved (LA-9)."),
        competence_established: BOOL("The auditor's competence for this audit is established (LA-9)."),
        fee_contingent_on_outcome: BOOL("The fee depends on the result (A1)."),
        agency_standards_applied: NTEXT("The agency's independence standards applied, once issued; null until then (LA-9).", 1024),
        professional_standards_exception: NTEXT("A statutory professional-standards exception relied on, e.g. for a CPA firm; null if none (LA-9; counsel confirms).", 1024),
        cross_lab_verifier_enforced: BOOL("Seraphim's voluntary cross-lab rule (SERAPHIM_VOLUNTARY, EYE-D-SCH4 A1). It improves the review; it is not one of the statutory independence conditions (LA-9).") },
        "The independence conditions for a covered audit. All must hold; the verdicts are attested facts, and counsel confirms the list (LA-9)."),
      compliance_statement: obj(["signer_name", "signer_role", "signer_authority", "signed_date", "statement", "signer_sig_ed25519"], {
        signer_name: TEXT("Who signs the statement.", 512),
        signer_role: TEXT("Their role in the auditing entity.", 512),
        signer_authority: TEXT("Their authority to sign for the auditing entity (LA-10).", 1024),
        signed_date: DATE("The date the statement is signed, YYYY-MM-DD; null until signed."),
        statement: TEXT("The compliance statement."),
        signer_sig_ed25519: SIG("The signer's own Ed25519 signature over the statement, 128 lower-case hex; null until signed. It is not record_sig_ed25519: a ledger or record signature authenticates bytes, not the statement (LA-10).") },
        "The auditor-signed, dated compliance statement (LA-10).") },
      "The covered third-party audit (AB 1405, where it applies): an object exactly when engagement_type is THIRD_PARTY_COVERED_AUDIT."),
    ivo_assessment: nobj(["ivo_name", "designation_status", "designation_date", "approved_criteria_ref", "submitted_methodologies", "fee_contingent_on_outcome"], {
      ivo_name: TEXT("The independent verification organization.", 512),
      designation_status: { description: "The organization's designation under SB 813 (LA-13).", type: "string", enum: ["DESIGNATED", "APPLICATION_PENDING", "NOT_DESIGNATED", "NOT_ESTABLISHED"] },
      designation_date: DATE("The designation date, YYYY-MM-DD; null unless DESIGNATED."),
      approved_criteria_ref: NTEXT("The government-approved criteria the assessment follows; null until approved (LA-13).", 1024),
      submitted_methodologies: { description: "The methodologies and benchmarks the organization declared in its application: declared, not government-approved (LA-13).", type: "array", maxItems: 256, items: TEXT(null, 8192) },
      fee_contingent_on_outcome: BOOL("Payment conditioned on the assessment's result (LA-13).") },
      "The SB 813 IVO assessment: an object exactly when engagement_type is SB813_IVO_ASSESSMENT. SB 813 does not, by itself, require any developer or operator to undergo one (LA-6)."),
    internal_review: nobj(["reviewer", "statutory_audit"], {
      reviewer: TEXT("Who reviewed.", 512),
      statutory_audit: { description: "Always false: an internal review is not a covered audit and claims no statutory compliance (LA-5).", const: false } },
      "An internal governance review: an object exactly when engagement_type is INTERNAL_GOVERNANCE."),
    record_sig_ed25519: SIG("The issuer's Ed25519 signature over the whole record, over the bytes x-seraphim-signature names; null until signed (EYE-D-SIGBYTES B). It authenticates the record; it is not the auditor's compliance statement."),
  },
  allOf: [
    { if: { required: ["engagement_type"], properties: { engagement_type: { const: "THIRD_PARTY_COVERED_AUDIT" } } },
      then: { properties: {
        covered_audit: { type: "object", properties: { independence: { properties: {
          financial_or_business_interest_in_auditee: { const: false }, auditor_built_or_operated_subject: { const: false }, reviews_own_work: { const: false },
          engagement_employment_conflict: { const: false }, subject_matter_employment_within_12_months: { const: false }, impartiality_threat_unresolved: { const: false },
          competence_established: { const: true }, fee_contingent_on_outcome: { const: false }, cross_lab_verifier_enforced: { const: true } } } } },
        ivo_assessment: { type: "null" }, internal_review: { type: "null" },
        retention: { properties: { retention_class: { const: "AB1405_AUDIT_DOCUMENTATION" } } } } } },
    { if: { required: ["engagement_type"], properties: { engagement_type: { const: "SB813_IVO_ASSESSMENT" } } },
      then: { properties: { ivo_assessment: { type: "object", properties: { fee_contingent_on_outcome: { const: false } } }, covered_audit: { type: "null" }, internal_review: { type: "null" } } } },
    { if: { required: ["engagement_type"], properties: { engagement_type: { const: "INTERNAL_GOVERNANCE" } } },
      then: { properties: { internal_review: { type: "object" }, covered_audit: { type: "null" }, ivo_assessment: { type: "null" } } } },
  ],
};
/** The schema's exact bytes, as text. */
export const auditRecordSchemaText = () => JSON.stringify(schema, null, 2) + "\n";

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), at = args.indexOf("--out");
  const out = at >= 0 ? args[at + 1] : join(dirname(fileURLToPath(import.meta.url)), "audit_record.v1.json");
  if (args.includes("--check")) {
    const same = fs.existsSync(out) && fs.readFileSync(out, "utf8") === auditRecordSchemaText();
    if (!same) { console.error(`${out} is not what the generator gives; regenerate it rather than editing the JSON`); process.exitCode = 1; }
  } else {
    fs.writeFileSync(out, auditRecordSchemaText());
    console.log("written", out, Object.keys(schema.properties).length, "top-level properties");
  }
}
````

## tests/schemas-audit-record-gen.test.mjs (a9d216ac7216735cee5a1371902b52f6fbab13d1)

````mjs
// IMP-AUDIT-GEN (reflection cycle 2, schemas/generator-outside; EYE-D-REFLECT-2): schemas/drafts/audit_record.v1.json is
// generated, and its generator is committed beside it. Regenerating must give the committed bytes exactly, so the
// schema can be rebuilt and checked by anyone, and an edit made to the JSON by hand is caught.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { auditRecordSchemaText } from "../schemas/drafts/gen-audit-record.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SCHEMA = join(ROOT, "schemas/drafts/audit_record.v1.json"), GEN = join(ROOT, "schemas/drafts/gen-audit-record.mjs");

test("the committed generator gives the committed schema, byte for byte", () => {
  assert.equal(auditRecordSchemaText(), readFileSync(SCHEMA, "utf8"));
});

test("--check passes on the committed schema and fails on one edited by hand, naming the file", () => {
  assert.equal(spawnSync(process.execPath, [GEN, "--check"], { encoding: "utf8" }).status, 0);
  const dir = mkdtempSync(join(tmpdir(), "audit-gen-"));
  try {
    const edited = join(dir, "audit_record.v1.json");
    writeFileSync(edited, readFileSync(SCHEMA, "utf8").replace('"maxItems": 256', '"maxItems": 257'));
    const r = spawnSync(process.execPath, [GEN, "--check", "--out", edited], { encoding: "utf8" });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /audit_record\.v1\.json.*not what the generator gives/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
````

## tests/schemas-audit-record.test.mjs (93912333b5d5791c9e96260fdff2a3a1a9aad5e4)

````mjs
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
  record_id: "rec-2027-001", engagement_type: type,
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

const PY = spawnSync("python3", ["-I", "-c", "import jsonschema"], { encoding: "utf8" });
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
  const Ajv = createRequire(import.meta.url)("ajv/dist/2020").default;
  const ajv = new Ajv({ strict: true, strictTypes: false, unicodeRegExp: true }); ajv.addKeyword("x-seraphim-signature");
  const { $id, ...rest } = SCHEMA; const ajvValid = ajv.compile(rest);
  let invalid = 0;
  for (const [name, r] of cases) { const mini = valid(r); assert.equal(py[name], mini, `python: ${name}`); assert.equal(ajvValid(r), mini, `ajv: ${name}`); if (!mini) invalid++; }
  assert.ok(invalid > 200 && invalid < cases.length, `${invalid} of ${cases.length} invalid`);
});
````

## schemas/drafts/README.md (4043136dc2aadb71fb830b952061182438c4bd14), lines 140–146

````md

| Part | What it holds | Finding |
|---|---|---|
| The envelope | `record_id`, `engagement_type`, `evaluated_models`, `evidence_cas_digests` (the ledger's digests, A3 B), `limitations_and_not_established` (never empty), `issued_ts_epoch`, `retention`, `record_sig_ed25519` | |
| `authority_records` | One per law, framework, order, contract or Seraphim policy relied on: `citation`, `source_version`, `authority_kind` (the eight kinds of `proposals/roadmap-v1.2/CROSSWALK.md`), `applicability` (`APPLIES`, `CONDITIONAL`, `NOT_APPLICABLE`, `NOT_ESTABLISHED`) with its basis, `effective_date`, `operative_date`, `exceptions_checked`, `verification_status`, and `established_by`, which `ESTABLISHED` requires | LA-14, LA-18, LA-19 |
| `findings` | Three kinds kept apart: `CONTROL_RESULT`, `APPLICABILITY` and `OBLIGATION_SATISFIED`. The last two name their authority records. | LA-14 |
| `covered_audit` | The auditor and registration status (`REGISTRY_NOT_OPEN` before the registry exists); the report elements, with the internal-framework assessment covering implementation and adherence; the full independence conditions; the signer's own dated compliance statement, with their authority. The six report elements are scope and objectives, results, remediations, the framework assessment, the limitations and the statement; counsel maps each to its clause. | LA-5, LA-9, LA-10 |
````

## tests/fuzz/schema-fuzz.mjs (652bd7c88436b5e5867dd49980b74655e3aac008), lines 24–50

````mjs
// SCH-4 restructured (SCH-REV-4): a covered audit before the registry opens, one registered and signed, a designated SB 813
// IVO, and an internal review.
function auditRecordSeeds() {
  const auth = (authority_id, authority_kind, more = {}) => ({ authority_id, citation: "example clause", source_version: "example version", authority_kind, applicability: "CONDITIONAL",
    applicability_basis: "Example determination.", effective_date: "2027-01-01", operative_date: null, exceptions_checked: true, verification_status: "NOT_ESTABLISHED", established_by: null, ...more });
  const base = (type, block, more = {}) => ({ record_id: "rec-2027-001", engagement_type: type, evaluated_models: [{ provider_lab: "OPENAI", model_id: "example-model", config_sha256: h("a") }],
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
````

