# Plan: a client and engagement register

**Planner:** Claude. **Status:** a plan for The Eye. It builds nothing and changes nothing on the board.

**Revised 2026-11-23.** Two things changed it:

- **A correction from the board's writer.** The first version read a superseded schema.
- **The research the owner asked for:** what competing systems provide and what standards and regulators expect. The report is `reports/AI audit engagement and independence.md` (PR #4, commit `b4a4eb4`, SHA-256 `ae94f7ea…`), with five sets of notes under `research_notes/`.

The board's writer recorded this plan's tickets, as revised, in PR #4 at `fb574ea`. **PR #4 is open and not merged**, so the board on the default branch does not hold them yet.

## What this revision changes

1. **The schema fact is corrected.** No report can be traced to an engagement today.
2. **The biggest decision is EYE-01, not the schema.** Which regime the audit business sits under decides whether building and auditing can share a legal entity at all.
3. **The rules apply per regime to every assurance engagement,** not only to audits AB 1405 covers.
4. **The register records more:** the contracting legal entity, related entities, a wider list of roles, fees, financial interests, staff declarations, access logs, refusals, rotation, and how retention works.
5. **No rule is hard-coded from an unverified text.** The chaptered California statutes have not been read.
6. **Three tickets became six.**

## Why

A review forwarded by the owner on 2026-11-23 found that Seraphim has no way to go from a client to their engagements, reports and open work. That holds, and the position is weaker than the first version of this plan said:

- **The current audit record names an engagement type and no engagement.** `schemas/drafts/audit_record.v1.json` (SCH-REV-4) has `engagement_type`, with three values (`THIRD_PARTY_COVERED_AUDIT`, `SB813_IVO_ASSESSMENT`, `INTERNAL_GOVERNANCE`). It has no `engagement_id`.
- **Its independence conditions are yes/no answers the auditor fills in,** such as `auditor_built_or_operated_subject`, `subject_matter_employment_within_12_months` and `fee_contingent_on_outcome`. Nothing checks them against a record.
- **My error in the first version:** it read `schemas/drafts/ab1405_report.v1.json`, which requires `engagement_id` and `engagement_mode`. EYE-D-LEGAL S1 superseded that draft; it stays in the tree only until SCH-4 is frozen.
- **There is no client record, no intake and no follow-up workflow.** Roadmap v1.1, the legal-authority audit and the v1.2 crosswalk mention engagements; none of them is a client record.

The roadmap asks for more than access controls. Section 7 (BLK-EYE-01) says the assurance product "audits only third-party systems you did not design, build, or run", and Wave 4's independence gate refuses a covered audit when the auditor built or operated the system. **The register is the record that gate needs.**

## What the research found

These are the report's findings. I read the report; I did not re-read its sources.

- **No product reviewed checks whether an auditor is independent, and none refuses an engagement on those grounds.** The most advanced tools limit what an assigned auditor can see and for how long. Audit firms block prohibited services before work starts, but only detect personal conflicts afterwards. A check that refuses is ahead of the market.
- **Every regime asks the same five questions:** did the auditor design, build or operate what it audits; does it consult on what it certifies; do its people have recent ties to the auditee; could money bend its judgement; can it show a documented impartiality process.
- **They disagree on time.** The window is 12 months under the EU DSA, the SEC and AB 1405 as reported; two years under ISO conformity assessment for staff who consulted; permanent under New York City's rule for anyone involved with the tool.
- **Some bars attach to the whole legal entity.** Under ISO/IEC 17021-1 with 42006, ISO/IEC 17065 or 17029 accreditation, or EU notified-body status, the certifying entity may not consult at all. No engagement-by-engagement check cures that.
- **The California anchor is weaker than it looks.** The chaptered texts of AB 1405 and SB 813 were read only through a third-party rendering, because leginfo was blocked. A June 2026 Assembly analysis found no California statute that yet requires an independent AI audit, so a refusal limited to "covered" audits has almost nothing to apply to today.
- **The rules that rest on verified text apply now and are at least as strict:** AICPA Code 1.295.145, SEC Rule 2-01(c)(4), New York City's rules, ISO/IEC 17021-1 and EU AI Act Article 31.

How the first version's design compares with what competitors ship, as the report judges it:

| Design element | Verdict |
|---|---|
| Client and engagement records; staffing records; access per engagement | What comparable tools already have |
| Opaque ids, with names in a separate CRM | Unusual, and defensible |
| Refusal, not a warning, on self-review | Beyond the market |
| A conflict check keyed to the system and not to the client | Beyond the market |
| An automatic 12-month staffing refusal | Beyond the market in automation |
| Nothing deleted for at least ten years | Beyond the market; other floors found are five to seven years |

## What to build

**Part 1: client relationships.** Names, contacts, history, follow-ups. Use an existing CRM. One addition from the research: the conflict check has to match clients against corporate-tree data to find related entities, so something must have controlled access to names. Who that is belongs to EYE-D-REGISTER.

**Part 2: the engagement register.** This is Seraphim's own, because the gate reads it. Every record carries opaque ids only.

| Record | What it holds | New in this revision |
|---|---|---|
| Legal entity | The provider's contracting entity and the scheme it sits under | Yes |
| Client | `client_id`, a CRM reference, and a graph of related entities with a named owner, re-checked when it changes | The graph |
| System | `system_id`, `client_id`, digests that identify it; links from a governance or monitoring system to the AI systems it governs, and from a vendor's product to each client deployment | The links |
| Engagement | `engagement_id`, client, system, type, regime, contracting entity, role, fee basis, owner, status, next action, due date, start and end | Regime, entity, fee basis |
| Staffing | Person or seat, role, start and end | No |
| Declarations | Each person's prior employers, roles and consulting work; confirmed yearly and on any change | Yes |
| Financial interests | Staff's and the firm's | Yes |
| Access | Grants that expire; a log of reads and of denied attempts | Expiry and the log |
| Refusals | Every refusal, and every safeguards decision | Yes |
| Rotation | Consecutive years per client and per lead role | Yes |
| Retention | When the clock starts, legal hold, how records are disposed of | Yes |

**Roles.** "Built, operated or audited" was too coarse both ways. It would refuse the client-directed configuration of commercial software, which the AICPA allows, and it misses hosting, readiness reviews, internal audits and distributing or using the tool. The list becomes: designed, developed, implemented, configured, customized, hosted, operated, consulted, readiness or pre-audit, internal audit, distributed, used, audited.

**Views:** open engagements by client, with overdue next actions first; and for any system, every engagement that ever touched it.

## Rules it must enforce

1. **No names in the repository.** Client names, contacts and people's names live in the private store that EYE-D-REGISTER chooses.
2. **Access is per engagement, and denied by default.** A grant on one engagement gives nothing on another, including another engagement for the same client. Grants expire and end when the engagement completes. Build-and-operate staff are walled off from audit staff, including separate model context and retrieval scopes per engagement. Every read and every denied attempt is logged.
3. **The conflict check refuses. It never warns.** It applies the rules of the engagement's regime to every assurance engagement. It refuses:
   - self-review of a system the provider had any barred role in, including the governance systems linked to it and the vendor product behind a deployment;
   - consulting that the regime bars for the whole legal entity;
   - any related entity in the client's graph;
   - staff whose ties fall inside the regime's window;
   - a disqualifying financial interest at any point during the audit;
   - contingent fees, and staff paid commission on the client;
   - new build, operate or advisory work that collides with an open or recent audit;
   - rotation past its limit.
4. **The check runs again on every change** to staffing, the entity graph or the scope.
5. **Every refusal is recorded.** A threat that no rule bars goes to a documented safeguards decision taken outside the engagement. It is never passed in silence.
6. **Records are kept at least ten years, with a procedure.** The plan must say when the clock starts and how records are disposed of when it ends, and retention must reach the private store and the evidence stores. "Nothing is ever deleted" is not a procedure.
7. **No rule is hard-coded from an unverified text.** The California rules wait on RES-CA-CHAPTERED.

## Acceptance check

One synthetic client with two engagements on two different systems: a build engagement and a covered audit.

- An authorized operator finds both from the client, and sees who owns each next action and when it's due.
- A report traces to the right engagement by `engagement_id`, once SCH-4-ENGAGEMENT-REF has added it.
- A grant on one engagement reads nothing on the other. An expired grant reads nothing. A denied read is logged.
- **Opening a covered audit on the system the build engagement built is refused.** So is one where a staffed reviewer worked on that client's build 11 months ago; under a 12-month regime it is allowed at 13 months.
- An audit of a subsidiary of a restricted client is refused.
- A contingent fee is refused.
- A build engagement within 12 months after an audit is refused under the DSA.
- Every refusal is recorded.
- No client name appears anywhere in the repository.

## Tickets, as the board's writer recorded them

In PR #4 at `fb574ea` (`board/register-2026-11-23.json`). Google builds and Codex validates, under EYE-D-SEATS.

| Ticket | Seat | State | Waits on |
|---|---|---|---|
| EYE-D-REGISTER: where the private data lives, who may read names, when the retention clock starts, how long staff declarations are kept | The Eye | ready | nothing |
| RES-CA-CHAPTERED: read the chaptered AB 1405 and SB 813 and Executive Order N-9-26, and quote what the register would encode | Google (research team) | ready | nothing |
| SCH-4-ENGAGEMENT-REF: add an opaque engagement reference and the contracting legal entity to the audit record | Google | ready | nothing |
| REGISTER-SCHEMA: the records above as schema drafts | Google | blocked | EYE-D-REGISTER, EYE-01 |
| REGISTER-ACCESS: rule 2 | Google | blocked | REGISTER-SCHEMA |
| REGISTER-CONFLICT: rules 3 to 5, with the acceptance cases | Google | blocked | REGISTER-SCHEMA, EYE-01, RES-CA-CHAPTERED |

The same write makes W4-L2 (the independence gate) wait on REGISTER-CONFLICT, makes SCH-4-FREEZE wait on SCH-4-ENGAGEMENT-REF, and puts the research finding on EYE-01.

## What this does to the path

I re-ran the critical-path count on PR #4's board (169 tickets). The detail is in [the critical-path plan](2026-11-23-critical-path.md).

- **The schema freeze and Wave 1 are untouched:** 11 and 21 unfinished tickets, as before.
- **Launch has 62 unfinished tickets before it, up from 57.** The longest chain is still 24 steps.
- **VAL-SCH4-SPLIT should wait for SCH-4-ENGAGEMENT-REF.** The second changes the schema the first validates, and the board orders neither after the other.
- **Nothing waits on REGISTER-ACCESS.** As recorded, the launch could be reached without it. I have raised that with the board's writer.

## Decisions for The Eye

1. **EYE-01: which regime the audit business sits under.** This now comes before any schema choice.
   - Under AB 1405 and New York City's rule, one company may build and audit, provided each engagement passes the conflict check. The register enforces that.
   - Under ISO/IEC 42006, 17065 or 17029 accreditation, or EU notified-body status, building and auditing need separate legal entities and client sets that do not overlap. The register's job then becomes proving that separation.
2. **EYE-D-REGISTER: four questions.**
   - Which CRM or private store holds names and contacts, and the stable id per client.
   - Who may read names, given the conflict check must match them against corporate-tree data.
   - When the ten-year clock starts: at the report, as AB 1405 reportedly says, or when the audit ends, as SEC Rule 2-06 does.
   - How long raw data on staff holdings is kept. The report suggests keeping confirmations and exceptions longer than the raw data.
3. **Is "a client" one legal entity?** The research answers most of this: every professional regime it read counts related entities as the client. The register therefore carries the related-entity graph. Counsel (COUNSEL-AB1405) confirms how far it reaches.

## What this plan doesn't settle

- **The California texts.** Every chaptered AB 1405 and SB 813 provision is unverified: the definition of a covered audit, the self-review verbs, the 12-month look-back, the ten-year retention and when it starts. RES-CA-CHAPTERED establishes the text, and counsel interprets it.
- **The report's inferences.** It marks some readings as inference, among them that operating a client's AI governance counts as "management system consultancy" under ISO, and that a provider of AI governance systems could count as a competitor under AI Act Article 31. Those need counsel before anything rests on them.
- **Which CRM.** Any that can hold a stable external id per client will do.
- **Timing.** None of this is on the path to the schema freeze or to Wave 1. SCH-4-ENGAGEMENT-REF sits before the SCH-4 freeze, and the conflict check is needed by Wave 4.
