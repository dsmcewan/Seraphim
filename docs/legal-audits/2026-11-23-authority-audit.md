# Legal-authority audit of the roadmap's crosswalk (2026-11-23): findings and where each is addressed

**What this is.** The Eye supplied an outside-lab audit of the legal authority behind roadmap v1.1's crosswalk (`docs/roadmap/OPHANIM_SERAPHIM_GOVERNANCE_ROADMAP_v1.1.md`), titled "Seraphim governance crosswalk audit". Judging by its source links, it was produced with OpenAI's ChatGPT. The full text is The Eye's; this page restates its findings with IDs so each can be traced to where it is addressed.

**What it is not.** It is a legal-scope reading by a model, not legal advice, and by its own account not a determination of Seraphim's compliance. Qualified counsel confirms or corrects every statutory reading below (board ticket COUNSEL-AB1405).

## What was checked here, and what could not be

| Checked | Result |
|---|---|
| Every roadmap line the audit cites (18, 60–75, 90, 110–122, 137–155, 163–166, 176, 191–194) | **Confirmed.** The roadmap is 206 lines and unchanged since `19b6f2a`. The audit counted 207, but each cited line says what it reports. |
| The roadmap's own sources | **Found here, not in the audit:** the AB 1405 and SB 813 rows (lines 73–74) cite a third-party guide, `nhimg.org`, not the statutes. |
| SCH-4 as drafted (`schemas/drafts/ab1405_report.v1.json`) | **Confirmed:** one schema for all three engagement modes; independence is four booleans, one of which is `cross_lab_verifier_enforced` (A1); no field records which authority applies, from when, or whether that is established. |
| Ten years as 315,576,000 s (EYE-D-A5 as encoded) | **Confirmed by computation.** Over issue dates on Jan 1, Mar 1 and Jul 1 of 2027 to 2126: in 132 of 300, a retention up to 12 hours short of ten calendar years passes; in the other 168, a retention to the exact anniversary is refused. |
| The statute text (AB 1405, SB 813) | **Not read.** LegiScan and leginfo.legislature.ca.gov both refused automated access (HTTP 403). Every statutory reading below is the audit's, unverified here. |

## Findings

Status: **repo** = confirmed in this repository; **math** = confirmed by computation; **audit** = the audit's reading of a law or publication, not verified here.

| ID | Finding | Authority, as the audit cites it | Status | Where it is addressed |
|---|---|---|---|---|
| LA-1 | NIST's Agent Identity Design Tenets (2026-10-27) are proposed guidance, not a standard or a regulation. The roadmap presents T01–T10 as the controls' standards. | NIST | audit; repo (lines 60–69) | ROADMAP-V12 |
| LA-2 | AB 1405's prohibition on unregistered covered-audit services begins 2029-01-01. EO N-9-26 accelerates the agency's implementation (by 2027-12-01), not the prohibition. | Gov. Code § 11549.82.5; EO N-9-26 ¶ 2 | audit; repo (lines 191–194) | ROADMAP-V12; SCH-REV-4 (effective dates on authority records) |
| LA-3 | The 2026-11-18 proposals (emergency shutdown, mandatory independent oversight, RSI limits) are recommendations, not enacted obligations. Wave 2 lists them under "Standards Covered". | GovOps report 2026-11-16; Governor's announcement 2026-11-18 | audit; repo (lines 75, 110–111) | ROADMAP-V12 |
| LA-4 | NIST COSIS lists five proposed SP 800-53 overlay use cases still under development, not five completed standards. | NIST CSRC | audit; repo (Wave 3) | ROADMAP-V12 |
| LA-5 | AB 1405 covers third-party audits of controls needed for compliance with California law, not every security review or internal evaluation. | § 11549.80(c)–(d) | audit; repo (one schema for all modes, line 90) | SCH-REV-4 (engagement types and applicability) |
| LA-6 | SB 813 does not, by itself, require developers or operators to engage an IVO or undergo a covered audit. | § 8898.4(a)(3) | audit | ROADMAP-V12; SCH-REV-4 |
| LA-7 | SB 813's five-year retention is narrow: unredacted information behind permitted redactions in a designated IVO's annual report, not a general escrow of raw evidence. | § 8898.3(c) | audit; repo (lines 74, 152: "5-yr unredacted escrow") | ROADMAP-V12; SCH-REV-4 (retention classes) |
| LA-8 | AB 1405's 500-word limit is on the registration's description of the auditor's business and services, not on the standard operating procedure. | § 11549.83(a)(5), (a)(6) | audit; repo (line 152 puts it on the SOP) | ROADMAP-V12; W4-L3 note |
| LA-9 | Cross-lab review improves a review but does not establish the auditing entity's legal independence. The statute's conditions include financial and business interests, self-review, employment conflicts, the 12-month subject-matter employment restriction, impartiality, competence and agency standards. | § 11549.83(f)(1)(A)–(G) | audit; repo (A1: four booleans) | SCH-REV-4 (full independence conditions) |
| LA-10 | The report has six required elements, including substantive limitations and an auditor-signed, dated compliance statement. A ledger Ed25519 signature is not that statement. | § 11549.83(d)(1)(A)–(F) | audit | SCH-REV-4 (each element, and the signer's identity and authority) |
| LA-11 | Statutory periods (ten years, twelve months) should use calendar arithmetic, not fixed seconds. | (method) | math | **Decided by The Eye: keep 315,576,000 s** (EYE-D-LEGAL T1, below). Counsel reviews the reading. |
| LA-12 | Retention duties are separate classes: AB 1405 audit-result documentation (ten years), SB 813 redaction information (five years), SB 53 disclosures where applicable, and voluntary runtime archives. | § 11549.83(e); § 8898.3(c); SB 53 | audit | SCH-REV-4 (retention class per record) |
| LA-13 | An IVO record needs designation status, approved criteria and date; benchmarks an applicant submits are not government-approved methods. | § 8898.1, § 8898.3 | audit | SCH-REV-4 |
| LA-14 | No obligation should be assigned before determining jurisdiction, client activity, entity role, audit subject and the covered provision. NOT_ESTABLISHED must never become a pass. | (method) | audit | SCH-REV-4 (authority record with applicability and verification status) |
| LA-15 | SB 53's duties fall on frontier developers. Integrating or orchestrating frontier models through an API does not, by itself, make Seraphim one. | Bus. & Prof. Code § 22757.11(h)–(j) | audit; repo (line 75) | ROADMAP-V12 |
| LA-16 | T07 supports separating policy from reasoning; it does not justify calling a policy daemon "immune to prompt injection". A defensible criterion: tested injections cannot widen authorization past the independent policy boundary. | NIST T07 | audit; repo (line 66) | ROADMAP-V12 |
| LA-17 | Editing OPHANIM's router or model-calling code is a real control-plane self-modification risk, but not the RSI scenario GovOps describes (AI systems developing their successors). Keep the quarantine; correct the label. | GovOps report | audit; repo (Wave 2) | ROADMAP-V12 |
| LA-18 | Effective dates differ: AB 1405 and SB 813 generally take effect 2027-01-01, with later triggers for registration, designation and agency work; SB 53 took effect in 2026. | Cal. effective-date rule | audit | SCH-REV-4 (authority records); ROADMAP-V12 |
| LA-19 | A voluntary NIST control can become required in a particular engagement through a contract, procurement term or legal incorporation. Track that source separately. | (method) | audit | SCH-REV-4 (authority kind and source) |
| LA-20 | Hold the statutory crosswalk and SCH-4's freeze for correction; do not hold the rest of the architecture. | (recommendation) | audit | **Decided by The Eye: freeze SCH-1, 2, 3 and 5 first** (EYE-D-LEGAL F1) |

## The Eye's Final Decisions on this audit (2026-11-23; board ticket EYE-D-LEGAL)

| # | Decision | Chosen |
|---|---|---|
| T1 | How SCH-4 counts "at least ten years" | **Keep fixed seconds** (315,576,000 s), accepting the 12-hour gaps either way (LA-11). Counsel reviews the reading. |
| F1 | Whether SCH-1, 2, 3 and 5 freeze without waiting on SCH-4 | **Freeze four first.** SCH-4 freezes separately (SCH-4-FREEZE), after its restructure, Codex's validation and counsel. |
| S1 | SCH-4's shape | **Draft the split now** (SCH-REV-4): a shared evidence envelope, an authority record per claim, separate engagement records, the six report elements, the full independence conditions. Counsel then reviews a concrete draft. |
| R1 | The roadmap's crosswalk | **Draft v1.2 corrections** (ROADMAP-V12) as a proposal, every legal statement marked for counsel. The Eye adopts it (ROADMAP-V12-ADOPT). The engineering controls stay. |
