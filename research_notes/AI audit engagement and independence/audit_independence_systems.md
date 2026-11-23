# Systems audit and assurance firms use to track clients and engagements and to enforce independence and conflict checks (state as of November 2026)

Research date: 23 November 2026. Each finding is labelled by kind of evidence:
- **[Firm disclosure]**: a firm's own transparency report or independence page, describing systems it says it runs.
- **[Regulator]**: a regulator's inspection finding or a standard or rule.
- **[Vendor docs]**: product help or documentation describing actual behaviour.
- **[Vendor marketing]**: a product page or blog claim. Treat it as a claim, not as documented behaviour.

Dates are given where the source shows one. Older material is marked with its date.

Method notes: some primary pages (pcaobus.org standards pages, PwC UK 2026 transparency report PDF, eCFR) returned HTTP 403 or redirected to a bot check. The PCAOB auditor-independence Spotlight PDF, KPMG FY25 transparency report PDF, Deloitte Africa 2024 PDF and ICAEW Code of Ethics 2026 PDF were downloaded and their text extracted locally, so the quotes from those come from the full documents. Several vendor findings come from search-result summaries rather than full page reads; these are flagged "(search summary)".

---

## 1. What the leading independence and conflict systems do: data held, checks run, and whether a check blocks or only warns

### Takeaway
Big Four firms run a common architecture with four parts. (1) A central **entity database or restricted-entity list** holding audit clients plus their affiliates in a family tree, maintained by the engagement teams. (2) A **personal-holdings monitoring system** checked against that list. (3) A mandatory **engagement or service approval system** that checks proposed services against the entity's independence status before work starts. (4) **Rotation tracking**. Commercial vendors sell the same components, with Intapp the only vendor found offering the full set (Conflicts, Intake, Employee Compliance, Walls, Terms). In firm disclosures, the "hard stop" is applied to *services*: restricted services "cannot be provided", and services need approval before they are provided. For *personal holdings*, the documented behaviour is detect, notify and require disposal, not prevent. Vendor marketing describes flag-and-escalate to partners, not automatic blocking.

### Cited Findings

**Big Four: firm disclosures**

- **[Firm disclosure] EY, Global Independence System (GIS), the restricted-entity and family-tree database.** It is an "intranet-based tool that helps EY people identify entities where independence is required". "GIS also provides family-tree data for audit clients and their affiliates". "This data is validated by client-serving engagement teams." Page "current as of the publication date, 3 February 2026." — [EY Independence practices](https://www.ey.com/en_be/services/audit/audit-quality/independence-practices)
- **[Firm disclosure] EY, Global Monitoring System (GMS), personal holdings.** "EY professionals ranked as manager and above are required to enter details of all securities they hold". If a restricted security is entered or a held security becomes restricted, "the professional receives a notice and must dispose of it." This is notify and require remediation, not a pre-trade block. "GMS also supports annual and quarterly confirmations of compliance with independence policies". — [EY Independence practices](https://www.ey.com/en_be/services/audit/audit-quality/independence-practices)
- **[Firm disclosure] EY, services catalogue as a hard stop.** "The Service Offering Reference Tool (SORT) is the master list of approved EY services." "Services that could create undue independence or other risks are restricted and cannot be provided." Non-audit services are enabled through "the EY Process for Acceptance of Clients and Engagements (PACE)" and "review and approval by Independence professionals of certain non-audit services in advance". — [EY Independence practices](https://www.ey.com/en_be/services/audit/audit-quality/independence-practices)
- **[Firm disclosure] EY, business relationships.** People are "required to use the Business Relationships Independence Data Gathering and Evaluation (BRIDGE) tool in many situations" to "obtain advance approval for a potential business relationship with an audit client". — [EY Independence practices](https://www.ey.com/en_be/services/audit/audit-quality/independence-practices)
- **[Firm disclosure] KPMG, mandatory conflicts and independence checking system (Transparency Report 2025, published Dec 2025).** "Certain information on all prospective engagements, including detailed service descriptions, deliverables and estimated fees, are required to be entered into the system as part of the engagement acceptance process. When the engagement is for an audit client, an evaluation of potential independence threats and safeguards is also required to be included in the submission." "Automated tools identify potential independence and conflict of interest issues and facilitate compliance with these requirements." — [KPMG International Transparency Report FY25, pp. 25–26](https://assets.kpmg.com/content/dam/kpmgsites/xx/pdf/2025/12/transparency-report-fy25.pdf)
- **[Firm disclosure] KPMG, personal investments.** "KPMG firms use a web-based independence compliance system to assist KPMG professionals in complying with personal independence investment policies. The system facilitates monitoring by identifying and reporting impermissible investments and other non-compliant activity (i.e. late reporting of an investment acquisition)." — [KPMG Transparency Report FY25, p. 25](https://assets.kpmg.com/content/dam/kpmgsites/xx/pdf/2025/12/transparency-report-fy25.pdf)
- **[Firm disclosure] KPMG, firm-level financial interests.** "KPMG's independence compliance system records direct and material indirect investments in publicly traded entities and funds … as well as in non-publicly traded entities and funds. This includes investments held in associated pension and employee benefit plans. KPMG firms' borrowing and capital financing relationships, as well as custodial, trust and brokerage accounts that hold firm assets must also be recorded." — [KPMG Transparency Report FY25, p. 25](https://assets.kpmg.com/content/dam/kpmgsites/xx/pdf/2025/12/transparency-report-fy25.pdf)
- **[Firm disclosure] KPMG, other monitored items.** These are fee dependency ("required to monitor total fees from public interest entity audit clients and follow consultation, communication and disclosure requirements should such fees exceed established thresholds"), employment negotiations with audit clients (must notify the Ethics and Independence Partner; "cooling off periods, apply to accepting certain roles at audit and assurance clients"), and firm rotation ("required to have processes in place to track and manage compliance with audit firm rotation requirements"). — [KPMG Transparency Report FY25, pp. 25–26](https://assets.kpmg.com/content/dam/kpmgsites/xx/pdf/2025/12/transparency-report-fy25.pdf)
- **[Firm disclosure] Deloitte (Africa 2024 report, as at 31 May 2024).** The report lists these enablers:
  - "Global independence monitoring system: Records and monitors personal financial interests" for all partners and client-facing professionals, on an "Ongoing" basis.
  - "Deloitte entity search and compliance system: Online system that contains group structure information of all the firm's audit clients or its affiliates, submitted to the relevant audit partner". "Partners ensure that the scope of services complies with the relevant independence policies, and that it falls within the scope of pre-approved services by the entity's audit committee."
  - "Business relationships monitoring system: Online system that records business relationships (new and existing) for evaluation and approval", covering vendors, client entities and client individuals.
  - A "Partner/Director accountability dashboard" measuring "five key metrics, linked to rewards or penalties".
  - Annual inspections and testing of a sample of partners and managers.

  — [Deloitte Africa 2024, "Enablers for effective independence management"](https://www.deloitte.com/content/dam/assets-zone1/za/en/docs/about/2024/enablers-for-effective-independence-management.pdf)
- **[Firm disclosure] PwC: Central Entity Service (CES/CES+), Authorisation for Services (AFS), Independence Checkpoint (search summary; older material).**
  - PwC Luxembourg describes CES+ as "a system that includes the independence status of all our current and future audit clients, as well as our other clients". CES feeds AFS, which "guarantees relevant independence rules and approval requirements before providing a service" (PwC Luxembourg annual reviews, **2019 and 2020**).
  - PwC UK: "Checkpoint is PwC's personal independence software tool and is used by all PwC professionals who are manager grade or above."
  - PwC Malta: managers and above are "required to update Checkpoint within 14 days" of changes.
  - PwC's global annual review describes "a rotation tracking system that monitors compliance with audit rotation policies for engagement leaders and other key audit partners".

  — [PwC Luxembourg Annual Review 2020](https://www.pwc.lu/en/annual-review/pwc-luxembourg-annual-review-2020/principle-of-governance/independence-and-conflict-of-interest.html); [PwC Luxembourg 2019](https://www.pwc.lu/en/annual-review/pwc-luxembourg-annual-review-2019/how-we-embed-sustainability/independence-and-conflict-of-interest.html); [PwC UK personal independence FAQs](https://www.pwc.co.uk/who-we-are/governance/personal-independence-for-immediate-family-members/personal-independence-faqs.html); [PwC Malta Checkpoint](https://www.pwc.com/mt/en/publications/other/checkpoint.html); [PwC Global Annual Review](https://pwc.relayto.com/e/global-annual-review-pwc-2dra5omix8ztf/QR6LKoaF78)

**Regulator view of what these systems must do**

- **[Regulator] US requirement for a restricted-entity database and automated holdings checks (older rule, cited by the PCAOB in Sept 2024).** "in accordance with SEC Practice Section Appendix L- Independence Quality Controls, each member firm shall maintain a database ('Restricted Entity List') that includes all restricted entities. The member firm's policies should explain why, when and how SEC registrant audit clients (and other related entities …) are to be placed on the Restricted Entity List. For member firms that provide an annual audit to more than 500 SEC registrants, an automated system to identify investment holdings of partners and managers that might impair independence is required." — [PCAOB Spotlight: Inspection Observations Related to Auditor Independence, Sept 2024, p. 23](https://assets.pcaobus.org/pcaob-dev/docs/default-source/documents/auditor-independence-spotlight.pdf)
- **[Regulator] Weaknesses the PCAOB found in firms' independence monitoring systems.** "we have observed where an audit firm's independence monitoring system did not include procedures to: 1. Ensure that the audit firm's restricted entity list and related updates are communicated in a timely manner. 2. Verify that acceptance and continuance procedures, including independence procedures, were completed prior to commencing the performance of non-audit services. 3. Monitor the nature and timing of the services provided to audit clients by audit firm personnel in order to assess independence compliance." — [PCAOB Spotlight, Sept 2024, p. 21](https://assets.pcaobus.org/pcaob-dev/docs/default-source/documents/auditor-independence-spotlight.pdf)
- **[Regulator] Good practices the PCAOB observed (technology).**
  - "Audit firms have implemented tools to frequently compare time charged by audit firm personnel to financial holdings reported by the personnel for early identification of potential violations."
  - "Audit firms have also automated the process, including using direct feeds from broker systems, to compare financial holdings reported by personnel to the firms' restricted entity listings to identify potential violations prior to audit engagement assignment."
  - Some firms "send targeted compliance reminder emails to personnel who (a) had no spousal entries, (b) had not accessed the monitoring system within the last three months, and/or (c) had empty monitoring system accounts".
  - Some tools "include prompts to remind audit firm personnel of reporting requirements … and features that allow professionals to preclear acquisitions of financial holdings."

  — [PCAOB Spotlight, Sept 2024, p. 25](https://assets.pcaobus.org/pcaob-dev/docs/default-source/documents/auditor-independence-spotlight.pdf)
- **[Regulator] Rotation rule a system must enforce (US).** Under SEC Rule 2-01(c)(6), an accountant is not independent if any audit partner performs "the services of a lead partner, or Engagement Quality Reviewer, for more than five consecutive years; or … one or more of the defined services for more than seven consecutive years". Time-out periods follow: five years for lead or EQR roles, two years for the other defined services. The PCAOB observed cases where "The lead audit partner or engagement quality reviewer provided services to the audit client for more than five consecutive years." — [PCAOB Spotlight, Sept 2024, p. 22](https://assets.pcaobus.org/pcaob-dev/docs/default-source/documents/auditor-independence-spotlight.pdf)
- **[Regulator] Rotation and cooling-off (IESBA/ICAEW, for PIE audits).**
  - An individual "shall not act in any of the following roles … for a period of more than seven cumulative years (the 'time-on' period): (a) The engagement partner; (b) The individual appointed as responsible for performing the engagement quality review; or (c) Any other key audit partner role." (R540.5)
  - "If the individual acted as the engagement partner for seven cumulative years, the cooling-off period shall be five consecutive years." (R540.11)
  - For the EQR, "the cooling-off period shall be three consecutive years." (R540.12)
  - The time-on count is not restarted unless the break is at least as long as the cooling-off period (R540.6).
  - Edition: ICAEW Code "applies from 1 July 2026" and is "derived from the … IESBA Code of Ethics issued in October 2025".

  — [ICAEW Code of Ethics 2026](https://www.icaew.com/-/media/corporate/files/technical/ethics/code-of-ethics/icaew-code-of-ethics-2026.ashx)
- **[Regulator] Prohibited roles after joining a client.** "if an individual who was a key audit partner with respect to an audit client that is a public interest entity joins the client as: (a) A director or officer; or (b) An employee in a position to exert significant influence over the preparation of the client's accounting records or the financial statements … independence is compromised" (R524.6, subject to the R524.8 cooling-off exception). — [ICAEW Code of Ethics 2026](https://www.icaew.com/-/media/corporate/files/technical/ethics/code-of-ethics/icaew-code-of-ethics-2026.ashx)
- **[Regulator] Management responsibility as a prohibited-services check.** "R400.20 A firm or a network firm shall not assume a management responsibility for an audit client." — [ICAEW Code of Ethics 2026](https://www.icaew.com/-/media/corporate/files/technical/ethics/code-of-ethics/icaew-code-of-ethics-2026.ashx)

**Commercial vendors**

- **[Vendor marketing] Intapp Employee Compliance (personal holdings).** It "automatically monitors independence risk across employee holdings, broker feeds, new engagements, and prospect pipelines." "Employee holdings surface automatically during conflict searches". It keeps employees "informed with automatic notifications whenever action is needed" and "provides early warnings" before client acceptance. The page argues "attestations only capture a moment in time." Blog dated 26 March 2026. — [Intapp blog: accounting compliance software and the independence process](https://www.intapp.com/blog/accounting-compliance-software-independence-process/)
- **[Vendor marketing] Intapp compliance page.** It offers "managed set-up and ongoing maintenance of data feeds from brokerage accounts", lets firms "view and track the outside affiliations, business interests, activities, and personal investments of their employees", and lets them "Quickly search, identify, resolve, and report on conflicts of interest and all independence impairments". It also mentions pre-clearance of trading. Page © 2026, undated. — [Intapp independence compliance](https://www.intapp.com/independence-compliance/)
- **[Vendor marketing] Intapp Conflicts for accounting.** Firms can "Easily tag, track, and identify audit clients and corresponding independence requirements", search "consolidated information from your firm's systems and trusted third-party sources", and use AI to "escalate potential conflicts and independence issues to partners for review". Personal investments surface "via data integration with Intapp Employee Compliance." No blocking behaviour is described. — [Intapp: Conflicts and independence management for accounting](https://www.intapp.com/accounting/conflicts/)
- **[Vendor marketing] Intapp Conflicts corporate-tree data (search summary).** Integrations with Dun & Bradstreet, S&P Global Market Intelligence and Moody's supply corporate-tree data. The S&P integration "automatically updates clients' corporate-tree data, then runs conflicts searches, and … if the software discovers a potential conflict, it creates a workflow to alert appropriate staff." — [Intapp Conflicts with S&P Global (PDF)](https://intapp.com/wp-content/uploads/2024/02/Data-Integration_Intapp-Conflicts-with-SP-Global-Market-Intelligence_AC_102820.pdf); [Intapp third-party data integration](https://www.intapp.com/conflicts/third-party-date-integration/)
- **[Vendor marketing] Intapp adoption claims (search summary).** Intapp's risk materials say it is trusted by "more than 10 of the top 25 accounting firms". A US firm, Mauldin & Jenkins, adopted Employee Compliance, citing automated flagging of restricted entities and configurable approval and review workflows. — [Intapp risk](https://www.intapp.com/risk/); [Finviz/press release](https://finviz.com/news/401252/mauldin-jenkins-goes-live-with-intapp-employee-compliance-to-strengthen-independence-oversight-as-the-firms-audit-practice-scales)
- **[Vendor docs] CaseWare Cloud (engagement-level independence, not a firm-wide restricted list).** Acceptance and continuance documents "are automatically generated based on your responses to the OPT Engagement Optimiser". They include ETM-110 Independence Questionnaire, ETM-115 Independence Summary, ETM-120 Engagement Team Members (Independence Confirmations), ETM-125 Engagement Team Members Summary, A-100 PIE status, A-110 New Client Acceptance and A-115 Existing Client Continuance. Page © 2026. — [CaseWare Cloud: Perform the acceptance and continuance](https://www.caseware.com/docs/en/cloud/global-audit/perform-the-acceptance-and-continuance)

### Inferences
- The baseline "register" in established practice has these layers:
  - An entity master with a parent-affiliate tree, carrying an independence status flag and the applicable regime (SEC/PCAOB, IESBA, EU, local).
  - An engagement or service record with service description, deliverables, fees, and a threats-and-safeguards evaluation, linked to an approved services catalogue.
  - A personnel holdings and relationships ledger, fed by brokers where possible.
  - A rotation and time-on tracker per partner role.
  - Fee-dependency monitoring per public interest entity.
  - Business-relationship and employment-negotiation logs.
- On blocking vs warning: firm disclosures describe **preventive gates on services and engagements**. Submissions are "required" before acceptance, SORT-restricted services "cannot be provided", and AFS applies approval requirements "before providing a service". **Personal-holdings systems are detective**: notice, disposal and compliance testing. The PCAOB's finding that some firms could not verify acceptance was complete *before* non-audit services started shows the gate is not always technically enforced. A new provider should hard-block engagement start until the independence check is cleared and recorded.
- Engagement-level audit software such as CaseWare holds per-engagement independence questionnaires and team confirmations. It does not hold a firm-wide restricted-entity list. Firms combine it with a central entity or conflicts system.

### Gaps
- No public documentation was found showing whether Intapp Conflicts or Intake can technically prevent an engagement from opening until clearance. All Intapp material describes flagging, escalation, and approvals routed by configuration.
- Current system names for KPMG (e.g. historically reported "Sentinel") and Deloitte US (e.g. "DESC", "GIMS" acronyms) could not be confirmed from 2025–2026 primary text. KPMG FY25 describes the systems only generically. The PwC UK 2026 transparency report returned HTTP 403, so the PwC descriptions rely on 2019–2020 Luxembourg reviews and undated FAQ pages.
- **Thomson Reuters, Wolters Kluwer CCH (Axcess/ProSystem fx), TeamMate+, AuditBoard and Workiva:** no product documentation was found showing a firm-side restricted-entity list, personal-holdings monitoring, or a non-audit-services independence check. These are audit-execution, internal-audit, practice-management or reporting tools.
  - Thomson Reuters' Sept 2025 article on acceptance and continuance links only to its Guided Assurance audit methodology product, not to an independence system ([TR blog, 30 Sep 2025](https://tax.thomsonreuters.com/blog/audit-client-acceptance-and-continuance/)).
  - A search for TeamMate+ or AuditBoard independence features returned nothing product-specific.

  Absence of evidence is not proof these features do not exist. Vendor confirmation is needed.

---

## 2. Client acceptance and continuance, engagement letters, periodic personal independence confirmations, staff financial-interest tracking, and audit trails

### Takeaway
Acceptance is a mandatory, documented, risk-tiered workflow. Higher-risk decisions need extra approvals. Continuance is reassessed at least annually. Engagement letters are generated from the approved acceptance data and the signed copy is kept. Personal independence confirmations are at least annual (EY: quarterly for some staff; KPMG, Deloitte: annual), alongside annual compliance testing of a sample of professionals. Holdings are tracked continuously, for managers and above in most firms, including immediate family. The PCAOB says independence representations are the second-largest source of independence inspection findings, and that firms are moving to quarterly or semi-annual confirmations and broker feeds.

### Cited Findings

**Acceptance and continuance**

- **[Firm disclosure] KPMG (FY25).** "KPMG firms' evaluation of a prospective client includes an assessment of the client's risk profile and background information on the client, its key management, directors and owners." "Where client/engagement acceptance (or continuance) decisions pose significant risks, additional approvals are required." KPMG uses its "ACCEPT" principles alongside the "CARE" ethical decision-making framework. — [KPMG Transparency Report FY25, p. 21](https://assets.kpmg.com/content/dam/kpmgsites/xx/pdf/2025/12/transparency-report-fy25.pdf)
- **[Firm disclosure] Deloitte (2024).** "Client and engagement acceptance monitoring" is an "In-depth assessment of compliance with independence policy related to client and engagement acceptance processes" for a "Sample selection of partners", carried out on an ongoing basis. — [Deloitte Africa 2024](https://www.deloitte.com/content/dam/assets-zone1/za/en/docs/about/2024/enablers-for-effective-independence-management.pdf)
- **[Regulator] IESBA/ICAEW conflict identification before acceptance.** "R310.5 Before accepting a new client relationship, engagement, or business relationship, a professional accountant shall take reasonable steps to identify circumstances that might create a conflict of interest … Such steps shall include identifying: (a) The nature of the relevant interests and relationships between the parties involved; and (b) The service and its implication for relevant parties." — [ICAEW Code of Ethics 2026](https://www.icaew.com/-/media/corporate/files/technical/ethics/code-of-ethics/icaew-code-of-ethics-2026.ashx)
- **[Practitioner/vendor article] Thomson Reuters (30 Sep 2025).**
  - "Auditing and quality management standards require that firms reassess continuance at least annually."
  - Firms should "Assess firm independence before accepting a new engagement".
  - PCAOB QC 1000 "formalizes and elevates client acceptance and continuance procedures".
  - It describes a partner-capacity "scorecard" in which partners above a points threshold must discuss new assignments with leadership.

  — [Thomson Reuters: Audit client acceptance and continuance](https://tax.thomsonreuters.com/blog/audit-client-acceptance-and-continuance/)
- **[Vendor marketing] Intapp Intake.**
  - "Design dynamic approval paths based on risk score, geography, industry, counterparty, or service line."
  - "Score client risk with structured AML metrics."
  - "configurable AML, independence, or risk scoring thresholds" for escalation.
  - "Convert approved intake data into engagement letters and route for review and signature."
  - "Integrate Intapp Conflicts, Terms, and Walls to centralize compliance decisions."
  - The Celeste AI feature "generates role-based summaries that highlight conflicts, AML risks, jurisdictional risk, and strategic fit."
  - The page does not say whether engagements cannot open until approvals are complete. Page © 2026, with assets dated 2026.

  — [Intapp Intake](https://www.intapp.com/intake)

**Engagement letters**

- **[Vendor docs] CaseWare Cloud engagement letter.** "A draft version of the engagement letter (A-130) is automatically generated". Some text areas "cannot be edited". It is sent to client contacts via a Q (query) document, and the signed copy "is stored as A-130R". — [CaseWare Cloud docs](https://www.caseware.com/docs/en/cloud/global-audit/perform-the-acceptance-and-continuance)
- **[Vendor marketing] Intapp Terms (search summary).** Stores client terms and outside counsel guidelines in a central repository, categorised with AI, reportable by client, category or industry. — [Intapp Intake/Terms](https://www.intapp.com/intake)

**Periodic personal independence confirmations**

- **[Firm disclosure] EY.** People "must confirm compliance with independence policies and procedures quarterly" (this applies to certain staff). "all EY people subject to the personal independence policy requirements confirm compliance annually." — [EY Independence practices (3 Feb 2026)](https://www.ey.com/en_be/services/audit/audit-quality/independence-practices)
- **[Firm disclosure] KPMG.** "All KPMG partners and client-facing professionals, as well as certain other individuals, are required to complete independence training upon joining KPMG and on an annual basis thereafter, and must sign a confirmation of compliance annually." "KPMG firms confirm compliance with independence requirements annually as part of their KQCE program." — [KPMG Transparency Report FY25, p. 25](https://assets.kpmg.com/content/dam/kpmgsites/xx/pdf/2025/12/transparency-report-fy25.pdf)
- **[Firm disclosure] Deloitte.** "Independence confirmations: Confirmation of compliance with all independence policies" for "All partners and client-facing professionals of manager grade and above, including those of their immediate family members (spouses or spousal equivalents, and dependents)", collected annually. — [Deloitte Africa 2024](https://www.deloitte.com/content/dam/assets-zone1/za/en/docs/about/2024/enablers-for-effective-independence-management.pdf)
- **[Vendor docs] Engagement-level confirmations.** In CaseWare, each engagement has an "ETM-120 Engagement Team Members (Independence Confirmations)" document. — [CaseWare Cloud docs](https://www.caseware.com/docs/en/cloud/global-audit/perform-the-acceptance-and-continuance)
- **[Regulator] Inspection findings on representations (Sept 2024).**
  - Independence-representation findings rose to 31% of independence-related comment forms in 2023, from 13% in 2022 and 12% in 2021. Personal independence compliance testing findings were 7%, 17% and 27% over the same years.
  - Examples: "The engagement quality reviewer and/ or professional staff did not confirm their independence at the beginning of the audit". "The engagement team did not evaluate whether all audit firm personnel who charged time to the engagement were members of the engagement team and were therefore required to complete an engagement confirmation". Some partners and managers certified annually but "did not report all their reportable financial interest[s]".
  - Good practice: "Certain audit firms have increased the frequency for personnel to provide independence compliance representations to a quarterly or semi-annual basis … tailored the representations based on personnel's financial interests and/or services provided to audit clients."

  — [PCAOB Spotlight, Sept 2024, pp. 8, 10–11, 20, 25](https://assets.pcaobus.org/pcaob-dev/docs/default-source/documents/auditor-independence-spotlight.pdf)

**Staff financial-interest tracking and compliance testing**

- **[Firm disclosure] EY.** Personal Independence Compliance Testing (PICT) "assesses whether individuals have properly reported their financial interests in GMS." — [EY Independence practices](https://www.ey.com/en_be/services/audit/audit-quality/independence-practices)
- **[Firm disclosure] KPMG.** "KPMG firms monitor partner and manager compliance with this requirement as part of independence compliance audits of their professionals. KPMG International provides guidance and required procedures … This includes sample criteria, including the minimum number of professionals to be audited annually." — [KPMG Transparency Report FY25, p. 25](https://assets.kpmg.com/content/dam/kpmgsites/xx/pdf/2025/12/transparency-report-fy25.pdf)
- **[Firm disclosure] KPMG, scope of the personal prohibition.** "All KPMG partners — irrespective of their firm or function — are generally prohibited from owning securities of any audit client of any KPMG firm." — [KPMG Transparency Report FY25, p. 25](https://assets.kpmg.com/content/dam/kpmgsites/xx/pdf/2025/12/transparency-report-fy25.pdf)
- **[Firm disclosure] PwC (search summary).** Checkpoint is used by "all PwC professionals who are manager grade or above", who must update it "within 14 days". — [PwC UK FAQs](https://www.pwc.co.uk/who-we-are/governance/personal-independence-for-immediate-family-members/personal-independence-faqs.html); [PwC Malta](https://www.pwc.com/mt/en/publications/other/checkpoint.html)
- **[Firm disclosure] Breach handling.** "KPMG personnel are required to report an independence breach to their KPMG firm EIP as soon as they become aware of it. Breaches … are required to be reported to those charged with governance as soon as possible". KPMG also has "a disciplinary policy in relation to breaches of independence policies, incorporating incremental sanctions". — [KPMG Transparency Report FY25, p. 26](https://assets.kpmg.com/content/dam/kpmgsites/xx/pdf/2025/12/transparency-report-fy25.pdf)

**Audit trails**

- **[Vendor marketing] Intapp Walls** claims "clear traceability of wall management, access, and attempted breaches". The search summary of an Intapp PDF adds the ability to "view and export a documented audit trail". — [Intapp Walls](https://www.intapp.com/?p=2430); [Top 10 reasons firms use Intapp Walls (PDF, dated c. 2018–2019)](https://intapp.com/wp-content/uploads/2024/02/Top_10_reasons_firms_use_Intapp_Walls_and_Activity_Tracker.pdf)
- **[Vendor marketing] Intake.** The Intake engagement letter "also forms part of the audit trail" (search summary of Intapp material). The Intake page mentions "audit-ready documentation". — [Intapp Intake](https://www.intapp.com/intake)
- **[Vendor marketing] Suralink** says "every action in Suralink is logged with an audit trail" (search summary). — [Suralink security](https://suralink.com/security)

### Inferences
- The minimum baseline a new provider will be compared against:
  - Documented acceptance and continuance per client and per engagement, with continuance at least annually and extra approval for higher risk.
  - A recorded threats-and-safeguards evaluation per non-audit service.
  - Engagement-level independence confirmations from **every person who charges time**, including the engagement quality reviewer, *before* work starts.
  - Firm-wide annual (trending to quarterly) personal confirmations.
  - Continuous holdings tracking, with broker feeds where possible, and annual sample compliance testing.
  - Timely breach reporting to those charged with governance.
- For an AI provider, "personnel" may include human reviewers, model operators and subcontractors. The PCAOB finding about staff who charged time without confirming suggests the register should reconcile *who or what actually worked on an engagement* against confirmations.

### Gaps
- No vendor documentation was found that specifies audit-trail fields: actor, timestamp, before/after values, immutability.
- How long firms give staff to report new holdings: only PwC's 14 days was found. Others were not disclosed.
- The number of staff tested annually was not found in the 2025–2026 sources read.

---

## 3. How related entities (parents, subsidiaries, affiliates) are treated when deciding whether a client is restricted

### Takeaway
"Audit client" is defined to *include* related entities. For a publicly traded (IESBA) or PIE client this always includes upward and sideways relationships (material parents, significant-influence investors, sister entities), not only subsidiaries. Firms therefore keep family trees per audit client, and the engagement team or lead partner is accountable for keeping them accurate. Incomplete affiliate coverage in the restricted-entity list is a recurring PCAOB finding.

### Cited Findings
- **[Regulator] IESBA/ICAEW definition.** "Audit client: An entity in respect of which a firm conducts an audit engagement. When the client is a publicly traded entity, in accordance with paragraphs R400.22 and R400.23, audit client will always include its related entities. When the audit client is not a publicly traded entity, audit client includes those related entities over which the client has direct or indirect control." — [ICAEW Code of Ethics 2026](https://www.icaew.com/-/media/corporate/files/technical/ethics/code-of-ethics/icaew-code-of-ethics-2026.ashx)
- **[Regulator] IESBA/ICAEW "Related entity" definition.** It covers:
  - (a) an entity with direct or indirect control over the client if the client is material to it;
  - (b) an entity with a direct financial interest giving significant influence, where the interest is material to it;
  - (c) an entity the client controls directly or indirectly;
  - (d) an entity in which the client, or its controlled entity, has a significant-influence interest material to them;
  - (e) "An entity which is under common control with the client (a 'sister entity') if the sister entity and the client are both material to the entity that controls" both.

  — [ICAEW Code of Ethics 2026](https://www.icaew.com/-/media/corporate/files/technical/ethics/code-of-ethics/icaew-code-of-ethics-2026.ashx)
- **[Firm disclosure] KPMG.** "'audit client' includes its related entities or affiliates". "Lead audit engagement partners are required to maintain group structures for their public interest entity and certain other audit clients, including their related entities/affiliates. They are also responsible for identifying and evaluating any independence threats that may arise from the provision of a proposed non-audit service". — [KPMG Transparency Report FY25, pp. 25–26](https://assets.kpmg.com/content/dam/kpmgsites/xx/pdf/2025/12/transparency-report-fy25.pdf)
- **[Firm disclosure] EY.** GIS "lists all independence-restricted entities comprised of EY audit clients and their affiliates" (search summary wording). "GIS also provides family-tree data for audit clients and their affiliates" and "This data is validated by client-serving engagement teams." — [EY Independence practices](https://www.ey.com/en_be/services/audit/audit-quality/independence-practices)
- **[Firm disclosure] Deloitte.** The entity search and compliance system "contains group structure information of all the firm's audit clients or its affiliates, submitted to the relevant audit partner". — [Deloitte Africa 2024](https://www.deloitte.com/content/dam/assets-zone1/za/en/docs/about/2024/enablers-for-effective-independence-management.pdf)
- **[Regulator] PCAOB finding.** "We have observed instances where the audit firm's restricted entities list was not inclusive of all of the audit clients and affiliates of which the audit firm or its personnel must be independent." (Restricted-entity-list findings were 1% of independence comment forms in 2023 and 2022, and 3% in 2021.) — [PCAOB Spotlight, Sept 2024, p. 23](https://assets.pcaobus.org/pcaob-dev/docs/default-source/documents/auditor-independence-spotlight.pdf)
- **[Regulator] Network-wide scope.** In the KPMG disclosure, partners may not hold securities of any audit client "of any KPMG firm", and employment-negotiation notification for partners "extends to any audit client of any KPMG firm that is a public interest entity". — [KPMG Transparency Report FY25, p. 25](https://assets.kpmg.com/content/dam/kpmgsites/xx/pdf/2025/12/transparency-report-fy25.pdf)
- **[Vendor marketing] Third-party corporate-tree data.** Intapp Conflicts integrates corporate-tree data from D&B, S&P Global and Moody's, with automatic tree updates followed by re-running conflicts searches (search summary). — [Intapp third-party data integration](https://www.intapp.com/conflicts/third-party-date-integration/); [S&P integration PDF](https://intapp.com/wp-content/uploads/2024/02/Data-Integration_Intapp-Conflicts-with-SP-Global-Market-Intelligence_AC_102820.pdf)
- **[Vendor marketing] Private-equity portfolios (search summary).** Intapp markets independence management for PE-backed accounting firms, which must manage independence "across portfolio companies and related entities". Conflicts is positioned for "corporate trees and PE portfolio companies". — [Intapp blog: PE accounting independence](https://www.intapp.com/blog/pe-accounting-independence/); [Intapp blog: private equity accounting conflicts](https://www.intapp.com/blog/private-equity-accounting-conflicts/)
- **[Regulator] The PCAOB on PE ownership of audit firms.** Firms "that are considering or have completed transactions with investors that are not traditional audit firms (e.g., private equity investors) should carefully consider and evaluate the audit firm's compliance with independence requirements and continued ability to monitor" (Sept 2024). — [PCAOB Spotlight, Sept 2024](https://assets.pcaobus.org/pcaob-dev/docs/default-source/documents/auditor-independence-spotlight.pdf)

### Inferences
- The restriction decision is a graph walk, not a name lookup. An entity is restricted if it is an audit client or is related to one under the applicable definition. For publicly traded or PIE clients this includes material parents, significant-influence investors and sister entities. Materiality and control judgements are part of the edge data.
- The tree is owned by a named accountable person: the lead partner in firm disclosures. It is enriched from third-party corporate data and re-checked when the tree changes.
- Firm-level and network-level relationships matter, as well as personal ones: firm investments, pension plans, lending, custodial accounts and business relationships.
- An AI audit provider whose own ownership includes investors (e.g. PE or venture capital) would need to roll those relationships into its independence graph, following the PCAOB's PE caution.

### Gaps
- SEC Rule 2-01(f)(4) "affiliate of the audit client" text was not retrieved directly (eCFR redirected to a bot check). The US definition differs from IESBA, for example in sister-entity and investment-company complex rules, and should be confirmed from the eCFR.
- How firms handle an entity that becomes related mid-engagement, and the grace periods for that, was not found in the sources read.

---

## 4. Data protection and access-control practices: client confidentiality, need-to-know access per engagement, ethical walls and information barriers

### Takeaway
The ethics codes require confidentiality within the firm. They name information barriers, restricted file access, confidentiality agreements, physical and electronic separation and separate teams as the measures for conflicting engagements. Vendors implement these as matter- or engagement-level access restriction (Intapp Walls across many systems; Karbon private or hidden clients and a Restricted User role; Suralink access by role or engagement). Intapp now markets extending walls to AI tools. Most of the vendor security claims are marketing or self-description, not independently attested.

### Cited Findings
- **[Regulator] Confidentiality principle (ICAEW Code 2026, from the IESBA Oct 2025 text).** "R114.1 A professional accountant shall comply with the principle of confidentiality … An accountant shall: … (b) Maintain confidentiality of information within the firm or employing organisation; (c) Maintain confidentiality of information disclosed by a prospective client …; and (d) Take reasonable steps to ensure that personnel under the accountant's control, and individuals from whom advice and assistance are obtained, comply with the accountant's duty of confidentiality." — [ICAEW Code of Ethics 2026](https://www.icaew.com/-/media/corporate/files/technical/ethics/code-of-ethics/icaew-code-of-ethics-2026.ashx)
- **[Regulator] Information-barrier measures for conflicts (310.8 A2–A3).** Measures that "prevent unauthorised disclosure of confidential information" include:
  - "The existence of separate practice areas for specialty functions within the firm, which might act as a barrier to the passing of confidential client information between practice areas."
  - "Policies and procedures to limit access to client files."
  - "Confidentiality agreements signed by personnel and partners of the firm."
  - "Separation of confidential information physically and electronically."
  - "Specific and dedicated training and communication."

  Example safeguards: "Having separate teams who are provided with clear policies and procedures on maintaining confidentiality" and "Having an appropriate reviewer, who is not involved in providing the service or otherwise affected by the conflict, review the work performed". — [ICAEW Code of Ethics 2026, Section 310](https://www.icaew.com/-/media/corporate/files/technical/ethics/code-of-ethics/icaew-code-of-ethics-2026.ashx)
- **[Firm disclosure] KPMG.** "KPMG International policy includes safeguards to protect the confidentiality and integrity of client and KPMG firm information, and limits on the time period permitted to assemble documentation." — [KPMG Transparency Report FY25](https://assets.kpmg.com/content/dam/kpmgsites/xx/pdf/2025/12/transparency-report-fy25.pdf)
- **[Vendor marketing] Intapp Walls.**
  - It "automatically enforces ethical walls across all firm systems" and "limits access to sensitive matters across applications".
  - It provides "clear traceability of wall management, access, and attempted breaches".
  - Customer quote: firms can "create highly sensitive barriers at the matter level and restrict the number of people that have access".
  - Search summary of a third-party listing: "with the addition of AI-powered controls, Intapp Walls extends confidentiality management to AI tools and applications, ensuring sensitive content is excluded from AI processing unless explicitly permitted". Intapp also claims native integrations with "25+ systems". The Walls page itself lists legal and consulting uses but no accounting case.

  — [Intapp Walls](https://www.intapp.com/?p=2430); [Legal Technology Hub listing](https://www.legaltechnologyhub.com/vendors/intapp-walls-by-intapp/); [Top 10 reasons (PDF)](https://intapp.com/wp-content/uploads/2024/02/Top_10_reasons_firms_use_Intapp_Walls_and_Activity_Tracker.pdf)
- **[Vendor docs] Karbon (practice management).**
  - Restricted users "can access only … clients that they are on the client team for, work items they are on the work team for", and can "only create work for clients they have access to" (release note 6 Oct 2019). The role is suited to "temporary contracted staff members, or outsourced teams".
  - By default, "Client details and work are public by default and everyone in the team has access to it". For a private contact, "only the client team will have access", and other colleagues "will see the client and work names, but will not be able to view details". Hidden items are stricter: colleagues without access "will not know the contact or work related to it exists" and it "will not show up in searches".
  - Karbon support cannot access a tenant unless the firm grants access to the Karbon Support user (community reply).

  (Search summary of Karbon help pages.) — [Karbon: user permissions for a new user](https://help.karbonhq.com/en/articles/1630080-what-user-permissions-are-given-to-a-new-user); [Karbon release notes 6 Oct 2019](https://karbonhq.com/release-notes/october-6-2019/); [Karbon privacy overview](https://help.karbonhq.com/privacy/overview-of-privacy); [Karbon: access without edit rights](https://help.karbonhq.com/en/articles/11146170-giving-access-without-edit-rights-in-karbon)
- **[Vendor marketing] Suralink (PBC/client-request portal).**
  - Multi-factor authentication, inactivity time-outs, "access restriction by role or engagement", AES 256-bit encryption, and data centres that are "SOC1, SOC2, and SOC3 compliant". The SOC claim concerns the hosting data centres, not an attestation over Suralink's own controls.
  - Every action is logged with an audit trail.
  - A dated Capterra review said security had only "2 levels: Staff or Manager".

  (Search summary.) — [Suralink security](https://suralink.com/security); [Capterra reviews](https://capterra.com/p/148032/Suralink/reviews/)
- **[Regulator] Quality-management context.** Firms' independence quality controls are assessed in PCAOB inspections under QC 20 (interim standard) until QC 1000 takes effect on 15 Dec 2026. — [PCAOB Spotlight, Sept 2024](https://assets.pcaobus.org/pcaob-dev/docs/default-source/documents/auditor-independence-spotlight.pdf); [Journal of Accountancy, Aug 2025](https://www.journalofaccountancy.com/news/2025/aug/pcaob-postpones-effective-date-for-new-quality-control-system/)

### Inferences
- Standard practice is **need-to-know by engagement team membership**. Practice-management tools default to firm-wide visibility unless a client is marked private or hidden, so restriction is an opt-in configuration. A new provider's register should be deny-by-default per engagement. It should also record barrier membership and the acknowledgement or confidentiality agreement as data.
- The IESBA list maps directly onto access-control design: separate teams, restricted client files, electronic separation, signed confidentiality agreements, and an independent reviewer outside the barrier. For an AI provider, "separate teams" plausibly extends to separate model contexts, memory or retrieval scopes per engagement. Intapp's AI-exclusion feature indicates the market is already moving there (marketing claim).
- Expected evidence is access logs that show *attempted* breaches, not only granted access.

### Gaps
- No Big Four public disclosure was found describing technical ethical-wall tooling for audit versus consulting conflicts.
- No independent SOC 2 Type II evidence was found for Suralink or Karbon. Intapp's own certifications were not checked.
- GDPR- or UK-GDPR-specific practices for independence data were not researched in depth. This includes personal holdings of staff and immediate family, which is sensitive personal data.

---

## 5. Retention applied to engagement and independence records

### Takeaway
The statutory and standards floor is **seven years** for US issuer audit documentation (SOX §103 / PCAOB AS 1215). It is **at least five years** for EU PIE audit-regulation records, and **five years** is the usual ISA-world floor for audit files. For quality-control and system documentation under PCAOB QC 1000, the period was **shortened from seven to five years** by the 2026 amendments, which the SEC approved in early November 2026. QC 1000 takes effect on **15 December 2026**. Firms commonly apply seven years in practice. No vendor-specific retention defaults for independence records were found.

### Cited Findings
- **[Regulator] US issuer audits.** Section 103(a)(2)(A)(i) of the Sarbanes-Oxley Act directs the PCAOB to require registered firms "to prepare and maintain … audit documentation" for at least seven years. This was seen in the PCAOB AS 1215 page summary; the page itself returned HTTP 403, so the exact paragraph text was not read. Amendments to AS 1215 paragraphs .09 and .11 take effect 15 Dec 2026. — [PCAOB AS 1215](https://pcaobus.org/oversight/standards/auditing-standards/details/AS1215); [AS 1215 (effective on 12/15/2026)](https://pcaobus.org/oversight/standards/auditing-standards/details/as-1215--audit-documentation-%28effective-on-12-15-2025%29)
- **[Regulator] QC 1000 retention change (2026).** The Thomson Reuters article (12 Oct 2026) says: "Retention periods shrink from seven years to five." It adds that the amendments "still need SEC approval", that "QC 1000 remains on track for December 15, 2026", and that the External QC Function requirement for firms auditing more than 100 issuers is rescinded. — [Thomson Reuters: What changed in the PCAOB QC 1000 amendments](https://tax.thomsonreuters.com/blog/what-changed-in-the-pcaob-qc-1000-amendments/)
- **[Regulator] SEC approval.** CPA Practice Advisor (3 Nov 2026) reports the SEC approved the amendments "Monday" (most likely 2 Nov 2026). It says they "abbreviate the retention period from seven to five years", and that QC 1000 "goes into effect on Dec. 15", unchanged by the amendments. — [CPA Practice Advisor](https://www.cpapracticeadvisor.com/?p=193092); see also [PCAOB Chairman statement on SEC approval](https://pcaobus.org/news-events/news-releases/news-release-detail/pcaob-chairman-logothetis-statement-on-sec-approval-of-amendments-to-qc-1000)
  - The two sources do not conflict. They are sequential: approval was pending on 12 Oct and granted around 2 Nov 2026.
- **[Regulator] Effective-date history.** In August 2025 the PCAOB postponed QC 1000 by one year to 15 Dec 2026. — [Journal of Accountancy, Aug 2025](https://www.journalofaccountancy.com/news/2025/aug/pcaob-postpones-effective-date-for-new-quality-control-system/); [PCAOB postponement release](https://pcaobus.org/news-events/news-releases/news-release-detail/pcaob-postpones-effective-date-of-qc-1000-and-related-standards--rules--and-forms)
- **[Regulator] EU PIE audits.** Regulation (EU) No 537/2014 Art. 15 requires statutory auditors and audit firms to keep the specified documents and information, including independence and acceptance records under Arts 6–8 and Directive Arts 22b and 24a–24b, for "at least five years following the creation of such documents or information" (search summary of the consolidated text). — [EUR-Lex Regulation 537/2014](https://eur-lex.europa.eu/eli/reg/2014/537/oj/eng)
- **[Regulator] ISA world.** Under ISA 230, after final file assembly the auditor "shall not delete or discard audit documentation of any nature before the end of its retention period". The period is set by firm policy and law, and the Canadian quality control standard (CSQC 1) says it is "ordinarily no shorter than five years from the date of the auditor's report" (search summary). — [OAG Canada 1191 Retention policies](https://www2.oag-bvg.gc.ca/internet/methodology/soqc/1191.shtm); [ISA (UK) 230, updated Sept 2025](https://media.frc.org.uk/documents/ISA_UK_230_Revised_June_2016_Updated_September_2025.pdf)
- **[Regulator] ISQM 1.** Paragraph 60 requires the firm to establish a retention period for system-of-quality-management documentation. An IFAC/CAANZ SMP toolkit's sample policy uses "at least five years", which is a firm policy choice, not an ISQM figure (search summary). — [IFAC/CAANZ Quality Management toolkit for SMPs](https://icap.org.pk/aseb/wp-content/uploads/2025/06/IFAC-CAANZ-Quality-Management-toolkit-SMPs.pdf); [FRC ISQM (UK) 1](https://www.frc.org.uk/documents/5259/ISQM_1_-_FINAL.pdf)
- **[Practice] Seven years is common in practice.** OAG Canada applies seven years to financial audit files. Australian guidance treats at least seven years after the audit report as generally accepted (search summary). — [OAG Canada 1191](https://www2.oag-bvg.gc.ca/internet/methodology/soqc/1191.shtm); [AUASB ASA 230](https://standards.auasb.gov.au/node/1281)
- **[Firm disclosure] File assembly limits.** KPMG policy sets "limits on the time period permitted to assemble documentation". ICAEW has published guidance on audit file assembly (2024). — [KPMG Transparency Report FY25](https://assets.kpmg.com/content/dam/kpmgsites/xx/pdf/2025/12/transparency-report-fy25.pdf); [ICAEW: audit file assembly (Jan 2024)](https://www.icaew.com/regulation/regulatory-news/regulatory-news-2024-01/audit-file-assembly)

### Inferences
- A defensible default for a new provider's engagement and independence records is **seven years from report release**. That meets the US issuer floor and exceeds the EU and ISA floors. QC-system documentation can follow the new five-year QC 1000 period for US work after 15 Dec 2026.
- Independence records (confirmations, holdings snapshots, acceptance decisions, threat evaluations) serve as evidence for both the engagement file and the firm's quality system. Retaining them for the longer engagement period avoids gaps when an inspection reaches back to an old engagement.
- Personal holdings data for staff and family is personal data. Retention must be balanced against data-protection minimisation, which is a reason to keep confirmations and exceptions longer than raw broker feeds. This is an inference; no source was found.

### Gaps
- Exact AS 1215 paragraph text (.14 45-day assembly, .15 seven-year retention) and SEC Rule 2-06 (17 CFR 210.2-06) text were not read directly because of 403 and bot-check redirects. The seven-year figure is supported only via the SOX §103 reference in the PCAOB page summary.
- No vendor (Intapp, CaseWare, Karbon, Suralink, CCH, Thomson Reuters) published default retention or deletion settings for independence or engagement records in the sources found.
- Big Four transparency reports read here do not state independence-record retention periods.
