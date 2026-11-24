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
  required: ["record_id", "engagement_id", "contracting_entity_id", "engagement_type", "evaluated_models", "evidence_cas_digests", "authority_records", "findings", "limitations_and_not_established", "issued_ts_epoch", "retention", "covered_audit", "ivo_assessment", "internal_review", "record_sig_ed25519"],
  properties: {
    record_id: { description: "This record's identifier.", ...ID },
    engagement_id: { description: "The opaque engagement reference.", ...ID },
    contracting_entity_id: { description: "The provider's contracting legal entity identifier.", ...ID },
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
