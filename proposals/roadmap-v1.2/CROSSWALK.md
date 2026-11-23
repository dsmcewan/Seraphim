# Roadmap v1.2: corrections to the legal crosswalk (proposal)

```
activation_authority: NONE
status: proposal by the Claude seat (board ticket ROADMAP-V12), for The Eye's Final Decision EYE-D-LEGAL R1
adopted by: The Eye, after counsel confirms every legal statement (ROADMAP-V12-ADOPT, COUNSEL-AB1405)
```

Roadmap v1.1 (`docs/roadmap/OPHANIM_SERAPHIM_GOVERNANCE_ROADMAP_v1.1.md`) is unchanged; this file proposes what v1.2 changes in it. The corrections come from an outside-lab legal-authority audit, restated as findings LA-1 to LA-20 in [`docs/legal-audits/2026-11-23-authority-audit.md`](../../docs/legal-audits/2026-11-23-authority-audit.md). **The statute text was not read in this environment** (LegiScan and leginfo refused automated access), so every statement below about what a law or publication says is the audit's reading, marked **[counsel]** where counsel must confirm it. Nothing here is legal advice.

**What stays.** Every engineering control in v1.1 stays: cross-lab exclusion, out-of-process deterministic authorization, independently signed evidence, failed-attempt preservation and operator-gated self-modification. What changes is how each is described: legally required, required later, proposed, voluntary, or required by a contract.

## 1. Authority kinds

Every external requirement in the roadmap gets one of these, and SCH-4's restructure (SCH-REV-4) uses the same values in its authority records.

| Kind | Meaning | Examples in the roadmap |
|---|---|---|
| `ENACTED_OPERATIVE` | An enacted law now in effect. It binds only an entity and activity it applies to. | SB 53, for a qualifying frontier developer [counsel] |
| `ENACTED_FUTURE` | An enacted law or provision with a later trigger | AB 1405's prohibition on unregistered covered-audit services, from 2029-01-01 [counsel] |
| `EXECUTIVE_DIRECTION` | Directs a state agency; not, by itself, a duty on a private company | EO N-9-26 [counsel] |
| `PUBLISHED_VOLUNTARY` | A published, voluntary framework | NIST AI RMF 1.0, NIST AI 600-1 |
| `PROPOSED_GUIDANCE` | Draft, proposed or developmental guidance | NIST Agent Identity Design Tenets, COSIS overlays, the critical-infrastructure profile concept note, the CAISI initiative |
| `PROPOSED_LEGISLATION` | Recommended legislation, not enacted | GovOps, *AI Safety in 2026 and Beyond* (2026-11-16); the Governor's announcement (2026-11-18) |
| `SERAPHIM_VOLUNTARY` | Seraphim's own safeguard, beyond what any listed authority requires | the cross-lab rule; the self-repair quarantine |
| `CONTRACTUAL` | Made binding for one engagement by a contract, procurement term or legal incorporation (LA-19) | a client contract that adopts a NIST control |

A claim's **applicability** is separate from its kind: `APPLIES`, `CONDITIONAL` (applies only to a qualifying entity or activity), `NOT_APPLICABLE`, or `NOT_ESTABLISHED`. A missing source, an unknown designation or an unverified control is `NOT_ESTABLISHED`, and never becomes a pass (LA-14).

## 2. The crosswalk, corrected (replaces §3, lines 56–75)

Line 56 becomes:

> Every module is mapped to the authority that motivates it, with that authority's kind and applicability. Most of Seraphim's controls are voluntary safeguards informed by published and proposed guidance; a statutory obligation is claimed only with its clause, the entity and activity it covers, its effective date and its exceptions.

| Authority | Kind | What it supports in Seraphim | Correction to v1.1 |
|---|---|---|---|
| NIST Agent Identity Design Tenets T01–T10 (2026-10-27) | `PROPOSED_GUIDANCE` | Identity chains, attenuated delegation, least privilege, short-lived grants, escalation, signed mandates, separated policy, deterministic decisions, monitoring, tamper-evident evidence | Label every T-row as proposed guidance and the module as a Seraphim-adopted control (LA-1). Persistent UUIDs, Ed25519 structures and subset lattices are implementation choices, not requirements of the tenets [counsel]. |
| T07 Separation of Policy from Reasoning | `PROPOSED_GUIDANCE` | `seraphim-airlock`'s out-of-process policy | Replace "immune to prompt injection" (line 66) with the testable criterion: **tested prompt injections cannot widen authorization beyond the independent policy boundary** (LA-16). |
| T10 Immutable Evidence | `PROPOSED_GUIDANCE` | Append-only evidence outside workers | T10 sets no retention period; the ten-year term comes from AB 1405 where it applies (LA-12) [counsel]. |
| NIST AI RMF 1.0 and AI 600-1 | `PUBLISHED_VOLUNTARY` | GOVERN, MAP, MEASURE, MANAGE; the 12 GenAI risks as evaluation subjects | No certification follows from publication. AI RMF 1.0 is under revision [counsel]. |
| NIST COSIS (SP 800-53 overlays) | `PROPOSED_GUIDANCE` | Existing SP 800-53 controls (`AC-2`, `AC-6`, `AU-11`, `CA-2(1)`, `CA-5`) | Separate the existing SP 800-53 controls from the five overlay use cases still under development. Claim no COSIS compliance (LA-4) [counsel]. |
| NIST Critical Infrastructure Profile concept note (2026-04-07) | `PROPOSED_GUIDANCE` | OT/ICS boundary records | Voluntary, scenario-specific until a profile is finalized [counsel]. |
| NIST CAISI AI Agent Standards Initiative (2026-02-17) | `PROPOSED_GUIDANCE` | Interoperability planning | Not a conformance requirement [counsel]. |
| California AB 1405 (Ch. 178, Statutes of 2026) | `ENACTED_FUTURE`, applicability `CONDITIONAL` | The covered-audit record (SCH-4), the conflict gate, the ten-year bundle | Covers third-party audits of controls needed for compliance with California law, not every review (LA-5). The prohibition on unregistered covered-audit services starts 2029-01-01 (LA-2). Report, independence, retention and disclosure duties apply by provision and auditor status [counsel]. |
| California SB 813 (Ch. 179, Statutes of 2026) | `ENACTED_FUTURE`, applicability `CONDITIONAL` | The IVO methodology manifest | SB 813 does not, by itself, require any developer or operator to engage an IVO or undergo an audit (LA-6). Its five-year retention covers unredacted information behind permitted redactions in a designated IVO's annual report, not a general escrow (LA-7) [counsel]. |
| California SB 53 (Ch. 138, Statutes of 2025) | `ENACTED_OPERATIVE`, applicability `CONDITIONAL` | Incident and transparency records, for a client that is a frontier developer | Its duties fall on frontier developers and large frontier developers. Integrating or orchestrating frontier models through an API does not, by itself, make Seraphim or its client one (LA-15) [counsel]. |
| Executive Order N-9-26 | `EXECUTIVE_DIRECTION` | Tracking the agency's timetable | Directs GovOps to publish SB 813 criteria by 2027-05-01 and to start AB 1405 implementation by 2027-12-01. It does not move AB 1405's 2029-01-01 prohibition (LA-2) [counsel]. |
| GovOps, *AI Safety in 2026 and Beyond* (2026-11-16); Governor's announcement (2026-11-18) | `PROPOSED_LEGISLATION` | Wave 2's self-repair quarantine and freeze | Recommendations (emergency shutdown authority, mandatory independent oversight, RSI limits), not obligations on Seraphim or its clients (LA-3) [counsel]. |

## 3. Line-by-line corrections

Line numbers are roadmap v1.1's (206 lines, unchanged since `19b6f2a`).

| Line(s) | v1.1 says | v1.2 says | Finding |
|---|---|---|---|
| 18 | "10-year cryptographic audit trails mapped to" NIST and California law | "tamper-evident audit trails mapped to voluntary NIST guidance and, where they apply, separately assessed California statutory obligations" | LA-1, LA-5 |
| 56 | every module maps to "a primary federal guidepost or California statutory requirement" | the sentence in §2 above | LA-1, LA-14 |
| 60–69 | NIST T01–T10 as the standards covered | each row labelled `PROPOSED_GUIDANCE`; modules as Seraphim-adopted controls | LA-1 |
| 66 | "immune to prompt injection" | "tested prompt injections cannot widen authorization beyond the independent policy boundary" | LA-16 |
| 70–72 | AI RMF, AI 600-1, the concept note, CAISI and COSIS together | split: published voluntary frameworks against proposed or developmental work | LA-4 |
| 73 | AB 1405 cited to a third-party guide; "no self-grading, 12-mo cooling-off, 6 report sections, 10-yr records" | cited to the statute; covered-audit scope, the 2029-01-01 prohibition, the six report elements, the full independence conditions, ten-year retention of audit-result documentation, the professional-standards exceptions [counsel] | LA-2, LA-5, LA-9, LA-10, LA-12 |
| 74 | SB 813 cited to the same guide; "5-yr unredacted escrow" | cited to the statute; the narrow five-year redaction retention; no universal IVO audit requirement [counsel] | LA-6, LA-7 |
| 75 | "SB 53 & Nov 18, 2026 Safety Recommendations" in one row | SB 53's enacted duties (for qualifying frontier developers) apart from the November proposals | LA-3, LA-15 |
| 90 | one `AB1405AuditBundle` for three engagement modes | the restructured SCH-4 (SCH-REV-4): a shared evidence envelope, authority records, separate engagement records | LA-5, LA-14 |
| 110–122 | Wave 2's "Standards Covered" include the Nov 18 RSI and emergency-shutdown framework; "RSI Router Lock" | the quarantine and freeze are `SERAPHIM_VOLUNTARY`, informed by `PROPOSED_LEGISLATION`. "RSI" becomes "control-plane self-modification lock": editing OPHANIM's router or model-calling code is a real risk, but not the RSI scenario GovOps describes | LA-3, LA-17 |
| 137–155 | Wave 4: "<=500-word AB 1405 Registry SOP"; "5-year unredacted escrow manifests" | the 500-word limit applies to the registration's business-and-services description, not the SOP; retention classes kept apart; independence checks widened; report duties by engagement type [counsel] | LA-7, LA-8, LA-9, LA-12 |
| 163–166 | Wave 5's commercial firewall | kept; but auditing a third-party system, or using a model from another lab, does not by itself establish statutory independence | LA-9 |
| 176 | "California AB 1405 / SB 813 / SB 53 verification bundles" | clause-specific evidence packets, each marked applies, does not apply, future, or not established | LA-14 |
| 191–194 | the executive order's dates beside the statutory dates | the executive order's agency deadlines kept apart from AB 1405's 2029-01-01 prohibition | LA-2 |
| 196–206 (sources) | #7 a third-party law guide and #9 a law firm's newsletter as the sources for AB 1405, SB 813 and EO N-9-26 | the statutes and the order themselves (below); secondary sources may stay as commentary only | LA-18 |

## 4. Sources to cite instead

The official bill pages refused automated access here, so these addresses were not opened. Counsel confirms each.

- AB 1405: https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202520260AB1405
- SB 813: https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202520260SB813
- SB 53: https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202520260SB53
- Executive Order N-9-26, as the audit cites it: https://www.gov.ca.gov/wp-content/uploads/2026/09/1-ATTESTED_N-9-26-AI-EO-9.18.26.pdf
- GovOps, *AI Safety in 2026 and Beyond*, as the audit cites it: https://www.govops.ca.gov/wp-content/uploads/sites/11/2026/11/FINAL_-AI-Safety-in-2026-and-Beyond-v2.pdf

## 5. Regulatory authority and applicability (new section for v1.2, after §3)

Adapted from the audit; every statement about a law is **[counsel]**.

> SERAPHIM implements deterministic AI governance safeguards informed by published standards, proposed guidance and, where they apply, statutory requirements.
>
> NIST's Agent Identity Design Tenets (2026-10-27) are an initial proposal, not a finalized standard or a legal requirement. NIST AI RMF 1.0 and AI 600-1 are voluntary, published risk-management resources. The COSIS overlays and the critical-infrastructure profile remain developmental unless finalized.
>
> California AB 1405 (Chapter 178, Statutes of 2026) establishes registration of AI auditors for covered third-party audits concerning compliance with state law. Its prohibition on unregistered covered-audit services begins 2029-01-01. Its reporting, independence, retention and disclosure requirements apply according to their provisions and the auditor's status.
>
> California SB 813 (Chapter 179, Statutes of 2026) establishes a framework for designating and overseeing independent verification organizations. It does not, by itself, require developers or operators to obtain an IVO audit.
>
> California SB 53 (Chapter 138, Statutes of 2025) imposes specified duties on qualifying frontier developers and large frontier developers. Integrating or orchestrating models through an API does not, by itself, establish that status.
>
> Executive Order N-9-26 directs the Government Operations Agency to implement faster. The GovOps recommendations of 2026-11-16, announced 2026-11-18, are proposals for legislation, not obligations on private companies.
>
> Every statutory compliance claim names its clause, the entity or activity it covers, its effective or operative date, its exceptions, the evidence it needs, and its verification status. SERAPHIM's voluntary safeguards may exceed the law without being represented as legally required or independently certified.

## 6. Counsel's acceptance checks

From the audit; counsel confirms each before The Eye adopts v1.2.

1. Every external requirement cites a specific statutory section, NIST clause or primary publication.
2. Every legal obligation has an applicability test, an effective-date rule and an exceptions assessment.
3. No proposed framework, recommended legislation or voluntary control is presented as binding law.
4. Every AB 1405 and SB 813 report or retention duty is triggered only for the qualifying entity, activity and record class.
5. Every compliance claim keeps observed technical evidence apart from auditor qualifications, legal interpretation and formal certification.
