# Laws and regulations governing AI auditors and independent verifiers (California focus, as of 23 November 2026)

Method note for the report writer: the official California sites (leginfo.legislature.ca.gov, plus LegiScan and CalMatters Digital Democracy) and several law-firm sites (Crowell, Akin Gump, O'Melveny, White & Case) were refused by this session's network proxy (HTTP 403). EUR-Lex returned empty pages. So:
- California committee analyses (official Senate and Assembly PDFs) were read in full.
- The **chaptered** texts of AB 1405 and SB 813 were read only through GovBuddy's reproduction of the chaptered text, condensed by a summarising fetch tool. Statutory quotes below marked "(via GovBuddy)" are passages relayed that way. They are not checked against leginfo, though section numbers agree with those an independent legal analysis cites from Executive Order N-9-26.
- EU text was checked against artificialintelligenceact.eu (Article 31 only). Other EU passages come from the Official Journal text as known before this session and are marked "not re-fetched".

---

## Q1. California AB 1405 (Bauer-Kahan), AI auditors: status, chapter, and what it requires

### Takeaway
AB 1405 was enacted as **Chapter 178, Statutes of 2026**. The Governor approved it and filed it with the Secretary of State on 9 September 2026. During 2026 it changed from an "enrollment" bill into a mandatory **registration** regime run by the **Government Operations Agency (GovOps)**, at new Gov. Code §§ 11549.80 et seq.
- GovOps must create an "AI Auditor Registry" by **1 January 2029**. From that date no unregistered person may offer, sell or conduct a "covered AI audit".
- Executive Order N-9-26 tells GovOps to finish its § 11549.82 duties by **1 December 2027** (see Q7).
- The chaptered independence rules are narrower than the 2025 drafts. They contain:
  - an impairment-of-independence test;
  - a self-review bar on auditing work the auditor "materially designed, developed, implemented, or operated";
  - a bar on seeking employment with the auditee while taking part in the audit;
  - a 12-month look-back on assigning staff who previously held a relevant role at the auditee.
- No contingent-fee bar was found in the chaptered text.
- Auditors must keep the report and supporting records for **at least 10 years**.
- No implementing regulations or registration procedure had been issued as of November 2026.

### Cited Findings

**Status and history**
- Chaptered: "Approved by the Governor and filed with the Secretary of State on September 9, 2026, as Chapter 178, Statutes of 2026." The Assembly concurred in the Senate amendments on 30 August 2026 (Ayes 60, Noes 6). Author: Bauer-Kahan. Coauthors: Wiener, McNerney, Rubio. — [GovBuddy AB 1405](https://www.govbuddy.com/california/bills/ab-1405/). The 9 Sept 2026 signing is also given by [Wikipedia: California AI laws](https://en.wikipedia.org/wiki/California_AI_laws) (search snippet), by [Startup Fortune](https://startupfortune.com/newsom-signs-ab-1405-creating-californias-first-ai-auditor-registry/) and by [Crowell client alert](https://www.crowell.com/en/insights/client-alerts/california-establishes-first-in-the-nation-framework-for-verifying-independent-ai-auditors) (search snippet; the page itself was blocked).
- Codification: adds "Chapter 5.9.5 (commencing with Section 11549.80) to Part 1 of Division 3 of Title 2 of the Government Code." — [GovBuddy AB 1405](https://www.govbuddy.com/california/bills/ab-1405/)
- Version history:
  - Introduced February 2025 as "Artificial intelligence: auditors: enrollment". The **3 April 2025** amended version was heard in Senate Judiciary on 1 July 2025. — [Senate Judiciary analysis, AB 1405 (version April 3, 2025)](https://sjud.senate.ca.gov/system/files/2025-06/ab-1405-bauer-kahan-sjud-analysis.pdf)
  - By June 2026 it sat "on the Senate Appropriation Committee's suspense file". The author had announced she would amend it "to establish a robust registry for independent, third-party AI auditors". — [Assembly Privacy & Consumer Protection analysis of SB 813, hearing July 1, 2026](https://apcp.assembly.ca.gov/system/files/2026-06/sb-813-mcnerney-apcp-analysis.pdf)
  - It was later retitled "Artificial intelligence: auditors: registration", and the deadline moved from 1 January 2027 to 2029. — [GovBuddy AB 1405](https://www.govbuddy.com/california/bills/ab-1405/); [LegiScan text versions](https://legiscan.com/CA/text/AB1405/id/3457941) (search snippet only; page blocked)
- Source currency warning: the [MIT AI Risk Repository](https://airisk.mit.edu/governance-documents/4968-california-ab-1405-artificial-intelligence-auditors) and [AGORA](https://agora.eto.tech/instrument/4968) entries still describe the 2025 enrollment version as "not yet enacted". They are out of date.

**Definitions in the chaptered text (§ 11549.80, via GovBuddy)**
- "Agency" means the Government Operations Agency.
- "AI auditor" is "a person, partnership, or corporation that assesses an AI system or model on behalf of a third party."
- "Covered AI audit" is "an audit conducted to assess internal controls, processes, or systems implemented for an AI system or model" needed for compliance with state law.

Source for all three: [GovBuddy AB 1405](https://www.govbuddy.com/california/bills/ab-1405/).
- Earlier wording, for comparison: the April 2025 version defined "covered audit" as "an audit conducted pursuant to any state statute that requires an audit of an AI system or model by an independent third party auditor." — [SJUD analysis](https://sjud.senate.ca.gov/system/files/2025-06/ab-1405-bauer-kahan-sjud-analysis.pdf)

**Registration (§§ 11549.82, 11549.82.5, 11549.83, 11549.83.5, via GovBuddy)**
- **By 1 January 2029** (§ 11549.82(a)) the agency must:
  - create an AI Auditor Registry on its website;
  - set annual registration fees, capped at the reasonable cost of administering the chapter;
  - create a way for natural persons to report misconduct by a registered AI auditor.
- **Beginning 1 January 2029** (§ 11549.82(b), § 11549.82.5):
  - the agency issues a unique registration number and publishes registration information;
  - each published listing carries a disclaimer that registration "does not constitute recommendation or endorsement of that entity by the State of California";
  - misconduct reports are kept for as long as the auditor stays registered, plus 10 years, and are shared with other state agencies for enforcement;
  - **unregistered persons may not offer, sell, or conduct a covered AI audit**.
- Advertising (§ 11549.83.5): the registration number must be "clearly and conspicuously displayed" on advertising for covered AI audit services.
- What a registrant must submit (§ 11549.83(a)):
  - business name and contact information;
  - the California laws or regulations under which it conducts covered audits;
  - relevant certifications or accreditations;
  - a written description of its services of up to 500 words;
  - a standard operating procedure, including the standards it applies and the basis for claims about its protocols. Trade secrets may be reasonably redacted.
  - **Material changes must be reported within 90 days.**

Source: [GovBuddy AB 1405](https://www.govbuddy.com/california/bills/ab-1405/).

**Independence and conflicts (§ 11549.83(f), via GovBuddy)**
- An auditor must maintain independence and may not conduct an audit where it has an interest "that would reasonably be expected to impair" its independence or objectivity. "Reasonable compensation received for performing a covered AI audit shall not, by itself, constitute an interest" that is prohibited.
- **Self-review bar:** an auditor may not audit work it "materially designed, developed, implemented, or operated" for the auditee.
- **Employment during the audit:** an individual conducting the audit "shall not seek, solicit, negotiate for, or accept employment with the auditee while participating in the audit."
- **12-month cooling-off (inbound):** the auditor may not assign a person who, in the preceding 12 months, was employed by the auditee in a role with "material responsibility" for the subject of the audit. This restricts assignments; it is not a general employment ban.
- **Contingent fees:** "The chaptered text does not address contingent fees."
- **Accountants:** holders of a California public-accountancy licence or firm permit can be deemed compliant with the report and independence requirements (§ 11549.83(f)(2), (d)(2)) if they follow the California Accountancy Act and AICPA standards.

Source: [GovBuddy AB 1405](https://www.govbuddy.com/california/bills/ab-1405/).

The earlier (April 3, 2025) independence text, for comparison, was broader on employment and narrower on interests:
- "An enrolled AI auditor shall not conduct a covered audit if it has a financial interest in the auditee other than financial compensation for performing an audit."
- "An enrolled AI auditor shall not accept employment with an auditee within 12 months of completing a covered audit of the auditee. An enrolled AI auditor shall not conduct a covered audit if the auditee had employed the auditor during the 12-month period preceding the audit."
- It had no self-review clause.

Source: [SJUD analysis pp. 3, 6](https://sjud.senate.ca.gov/system/files/2025-06/ab-1405-bauer-kahan-sjud-analysis.pdf).

**Audit report, records and whistleblowers (via GovBuddy)**
- The report (§ 11549.83(d)(1)) must contain:
  - scope and objectives;
  - results and supporting documentation;
  - for each deficiency, the measures the auditor believes would reasonably address it;
  - whether the auditee followed its internal safety standards within the audit's scope;
  - limitations, including matters not assessed and material evidence gaps;
  - a signed and dated statement that the audit followed the chapter.
- **Records (§ 11549.83(e)):** keep the report information and supporting documentation for **at least 10 years**.
- **Whistleblowers (§ 11549.83(g)):** a registered auditor may not stop an employee from reporting to the Attorney General or the Labor Commissioner, or from filing a misconduct report, where the employee reasonably believes the auditor is out of compliance. It may not retaliate against such an employee.

Source: [GovBuddy AB 1405](https://www.govbuddy.com/california/bills/ab-1405/).
- The 2025 version also had a confidentiality clause (disclosure only with written authorisation, under subpoena, to regulators, for peer review and so on) and a 10-year retention rule. — [SJUD analysis pp. 3–4](https://sjud.senate.ca.gov/system/files/2025-06/ab-1405-bauer-kahan-sjud-analysis.pdf). GovBuddy says the chaptered text it shows has no separate confidentiality section. — [GovBuddy AB 1405](https://www.govbuddy.com/california/bills/ab-1405/)

**Enforcement, money and rulemaking (§§ 11549.81, 11549.84–.86, via GovBuddy)**
- The agency may investigate. A violation is grounds for removal from the registry and referral to the Attorney General. Before removal the auditor gets written notice and a chance to cure or contest.
- For licensed CPAs or firms in good standing, the agency notifies the California Board of Accountancy, which investigates and reports back.
- The chaptered text sets no fines.
- An AI Auditors' Registration Fund is created, spendable on appropriation.
- The agency "may adopt regulations".
- The chapter does not affect audits required by other laws that take effect earlier.

Source: [GovBuddy AB 1405](https://www.govbuddy.com/california/bills/ab-1405/).

**Implementing regulations**
- No GovOps regulations or registration procedures were reported. A legal analysis of EO N-9-26 describes the registry work as a future deliverable due 1 December 2027. — [Mahro Law on EO N-9-26](https://mahrolaw.com/insights/california-ai-oversight-executive-order-n-9-26)

### Inferences
- The registration duty applies to anyone who "offers, sells or conducts" a covered AI audit. A covered AI audit is one needed for compliance with state law. When the chaptered text was drafted, the June 2026 analysis said no California statute yet required an independent AI audit. So the practical reach of the registry depends on later audit mandates (for example the pending companion-chatbot audit bills; see Gaps). Voluntary assurance work outside a legal mandate appears to fall outside "covered AI audit", but that rests on GovBuddy's rendering of the definition.
- The chaptered conflict rules resemble auditing-profession independence rules: self-review, employment negotiations, and cooling-off for former auditee staff. The 2025 outbound bar on joining the auditee within 12 months *after* the audit does not appear in GovBuddy's rendering of the chaptered text. That should be confirmed against leginfo before anyone relies on its absence.
- EO N-9-26 moves only GovOps's own setup deadline (§ 11549.82) earlier. The statutory date from which unregistered auditing is prohibited (1 January 2029) is a statutory rule on private parties, and an executive order is unlikely to be able to bring it forward. This is an inference; no source addresses it.

### Gaps
- The chaptered text was not read on leginfo.legislature.ca.gov (blocked). Verbatim wording, subdivision lettering and any sunset clause need checking there.
- Contingent fees: GovBuddy's summariser says they are not addressed. This could not be confirmed against the official text.
- No evidence was found of GovOps regulations, a fee schedule or a live registry as of November 2026.
- Exact amendment dates of the 2026 Senate versions were not retrieved. LegiScan shows several text IDs but was blocked.

---

## Q2. California SB 813 (McNerney), independent verification organizations: status, chapter, requirements

### Takeaway
SB 813 was enacted as **Chapter 179, Statutes of 2026** and signed on 9 September 2026. It changed shape twice:
1. 2025: a bill on multistakeholder regulatory organizations.
2. January 2026 Senate version, then a June 2026 Assembly version that created a "California AI Standards and Safety Commission" in the Business and Consumer Services Agency.
3. Final text: a **voluntary** Government Operations Agency framework for designating **independent verification organizations (IVOs)**, at new Gov. Code §§ 8898–8898.4.

What the final text requires:
- GovOps must set IVO application requirements, designation criteria (covering conflicts of interest and independence from the parties assessed) and suspension or termination procedures by **1 January 2028**. EO N-9-26 moves this to **1 May 2027**.
- IVOs must file an **annual report** to the agency and the Legislature.
- IVOs must keep **unredacted information for five years**.
- An audit performed to a published standard is "relevant to, but not conclusive of" liability in litigation.

### Cited Findings

**Status and votes**
- "Chaptered/Signed as Chapter 179, Statutes of 2026". The chaptered text says it was approved and filed on 9 September 2026. GovBuddy's own "last action" field says 26 August 2026, which conflicts. Coauthors: Bauer-Kahan and Lowenthal. — [GovBuddy SB 813](https://www.govbuddy.com/california/bills/sb-813/)
- Votes:
  - The Senate passed an earlier version 31–7 (the Assembly analysis lists "SENATE VOTE: 31-7"). — [APCP analysis](https://apcp.assembly.ca.gov/system/files/2026-06/sb-813-mcnerney-apcp-analysis.pdf)
  - [Unite.AI](https://www.unite.ai/california-legislature-passes-independent-ai-safety-verification-bill/) (search snippet) dates that vote to 27 January 2026.
  - Final legislative approval was on 30 August 2026: 53–4 in the Assembly and 37–0 on Senate concurrence. — [AI Journal / Fathom release](https://aijourn.com/california-legislature-overwhelmingly-passes-fathom-sponsored-bill-to-spur-independent-verification-of-ai-safety/) (search snippet; sponsor press release)
- Versions:
  - "AMENDED IN SENATE JANUARY 5, 2026"; "AMENDED IN ASSEMBLY JUNE 16, 2026". — [Inside AI Policy copy of the June 16 text](https://insideaipolicy.com/sites/insideaipolicy.com/files/documents/2026/jul/ai07022026_1.pdf) (search snippet)
  - The Assembly Privacy committee heard the June 16, 2026 version on 1 July 2026 with author-agreed amendments. — [APCP analysis](https://apcp.assembly.ca.gov/system/files/2026-06/sb-813-mcnerney-apcp-analysis.pdf)
  - Sponsor: Fathom. — [APCP analysis](https://apcp.assembly.ca.gov/system/files/2026-06/sb-813-mcnerney-apcp-analysis.pdf)

**Chaptered text (Gov. Code §§ 8898–8898.4, via GovBuddy)**
- Codification: "adds Chapter 14 (commencing with Section 8898) to Division 1 of Title 2 of the Government Code."
- § 8898: "Agency" means GovOps. An IVO is "an AI auditor the agency designates as having demonstrated expertise in assessing AI risks."
- § 8898.1: by **1 January 2028** the agency must develop:
  - IVO application requirements;
  - procedures for suspending or terminating designations;
  - designation criteria covering "risk assessment, technical personnel, conflicts of interest, and independence from assessed parties".
  It must publish them, review them periodically, and try to minimise duplicative compliance.
- § 8898.2: the agency must consult stakeholders and convene working groups, which must include "engineers from competing AI companies and AI safety experts". It must report its findings to the Legislature.
- § 8898.3: a designated IVO must file an **annual report to the agency and Legislature**, starting no sooner than 12 months after designation. It may redact for trade secrets, cybersecurity, public safety or national security, and **must keep unredacted information for five years**.
- § 8898.4: the chapter:
  - does not create liability solely for failing to meet its standards;
  - does not endorse any AI system;
  - **does not require anyone to use an IVO**;
  - provides that in lawsuits an audit performed under an identified standard is "relevant to, but not conclusive of, the action."

Source for all of the above: [GovBuddy SB 813](https://www.govbuddy.com/california/bills/sb-813/).
- The § 8898.1 numbering is corroborated by EO N-9-26, which directs GovOps to "complete the requirements identified in Government Code section 8898.1" and to "publicly post application requirements, procedures, and criteria for independent verification organizations". — [Mahro Law on EO N-9-26](https://mahrolaw.com/insights/california-ai-oversight-executive-order-n-9-26)
- Other secondary descriptions:
  - "voluntary": AI developers can seek IVO assessment but are not mandated to. — [Wikipedia: California AI laws](https://en.wikipedia.org/wiki/California_AI_laws) (search snippet)
  - Crowell describes "a mandatory registration regime for all AI auditors [AB 1405] and a voluntary government-credentialed tier of Independent Verification Organizations [SB 813]". — [Crowell](https://www.crowell.com/en/insights/client-alerts/california-establishes-first-in-the-nation-framework-for-verifying-independent-ai-auditors) (search snippet)
  - [Enterprise DNA](https://enterprisedna.co/resources/news/california-sb813-ab1405-first-us-ai-audit-law-september-2026/) claims that businesses must use certified auditors. No other source supports this; treat it as unreliable.

**The June 16, 2026 Assembly version, as context for how the conflict criteria were framed**
- Then-proposed: the commission would "develop procedures for determining whether to suspend or terminate the registration of an AI auditor by considering":
  - "(a) Failures to adhere to appropriate standards…"
  - "(b) Material misrepresentations in audit reports or required disclosures"
  - "(c) Conflicts of interest that impair independence"
  - "(d) Failure to maintain adequate documentation"
  - "(e) Conduct that reasonably calls into question the integrity, objectivity, or competence of the AI auditor."
- That version also stated it "shall become operative only if Assembly Bill 1405 … is enacted."

Source: [APCP analysis pp. 4, 6](https://apcp.assembly.ca.gov/system/files/2026-06/sb-813-mcnerney-apcp-analysis.pdf).
- Committee amendments agreed by the author on 1 July 2026 included:
  - that in developing IVO criteria the commission consider "whether the [auditor] both employs competent personnel and is capable of managing conflicts of interest";
  - the "relevant to, but not conclusive of" litigation clause;
  - replacing the Board of Accountancy president seat with a licensed accountant.

Source: [APCP analysis pp. 14–16](https://apcp.assembly.ca.gov/system/files/2026-06/sb-813-mcnerney-apcp-analysis.pdf).
- The June 2026 analysis recorded that "no bill containing an independent auditing requirement for AI systems or models has yet been enacted in California". SB 53 (Ch. 138, Stats. 2025) had dropped its third-party audit requirement from earlier versions. — [APCP analysis pp. 9–10](https://apcp.assembly.ca.gov/system/files/2026-06/sb-813-mcnerney-apcp-analysis.pdf)

### Inferences
- The final SB 813 sets no independence rules of its own beyond requiring GovOps's designation criteria to address "conflicts of interest" and "independence from assessed parties". The concrete conflict rules will come from the § 8898.1 criteria, due 1 May 2027 under the EO. An IVO that is also a "covered AI audit" provider would separately need AB 1405 registration and would be bound by its § 11549.83(f) independence rules.
- The commission structure (Business and Consumer Services Agency, seven members) in the June 2026 version appears to have been dropped in favour of GovOps in the final text. GovBuddy's summary block still describes the commission, which suggests it was written from an older version.

### Gaps
- Whether the final text keeps the "operative only if AB 1405 is enacted" clause, or "minimum compliance" and "advanced safety" standards, could not be confirmed. Leginfo was blocked, and GovBuddy's summary and text conflict. Both bills were enacted, so the contingency is moot either way.
- The content of the 2025 multistakeholder-regulatory-organization version (designation by the Attorney General, MRO independence plans, tort defence) was not retrieved in this session.
- No GovOps IVO criteria or application process had been published as of November 2026 (they are due 1 May 2027 under the EO).

---

## Q3. EU AI Act: notified bodies' independence and impartiality (Art. 31) and conformity assessment (Art. 43)

### Takeaway
Under the AI Act (Regulation (EU) 2024/1689), notified bodies must be:
- legal persons established under national law;
- independent of the provider, of other operators with an economic interest, and of the provider's competitors;
- barred, together with their top management and assessment personnel, from design, development, marketing or use of the systems they assess, and expressly from consultancy;
- operating documented impartiality and confidentiality procedures, carrying liability insurance, and reporting certificate decisions to the notifying authority.

The Act has no fixed cooling-off period. Third-party conformity assessment under Article 43 is required mainly for Annex III point 1 biometric systems where harmonised standards are not fully applied, and for Annex I products that already need notified-body assessment. Other Annex III systems use internal control. The Digital Omnibus on AI, in force from 27 July 2026 according to law-firm reports, postponed high-risk obligations to 2 December 2027 (Annex III) and 2 August 2028 (Annex I).

### Cited Findings
- Art. 31(1): notified bodies "shall be established under the national law of a Member State and shall have legal personality." — [AI Act Art. 31 (artificialintelligenceact.eu)](https://artificialintelligenceact.eu/article/31/)
- Art. 31(4): "Notified bodies shall be independent of the provider of a high-risk AI system in relation to which they perform conformity assessment activities. Notified bodies shall also be independent of any other operator having an economic interest in high-risk AI systems assessed, as well as of any competitors of the provider." — [Art. 31](https://artificialintelligenceact.eu/article/31/); [Regulation (EU) 2024/1689, EUR-Lex](https://eur-lex.europa.eu/eli/reg/2024/1689/oj). The opening words were confirmed on artificialintelligenceact.eu; the rest is from the OJ text, not re-fetched.
- Art. 31(5): "Neither a conformity assessment body, its top-level management nor the personnel responsible for carrying out its conformity assessment tasks shall be directly involved in the design, development, marketing or use of high-risk AI systems, nor shall they represent the parties engaged in those activities. They shall not engage in any activity that might conflict with their independence of judgement or integrity … This shall, in particular, apply to consultancy services." — [Art. 31](https://artificialintelligenceact.eu/article/31/). The final sentence was confirmed verbatim.
- Art. 31(6): "Notified bodies shall be organised and operated so as to safeguard the independence, objectivity and impartiality of their activities. Notified bodies shall document and implement a structure and procedures to safeguard impartiality…" — [Art. 31](https://artificialintelligenceact.eu/article/31/)
- Art. 31(7)–(12), from [artificialintelligenceact.eu Art. 31](https://artificialintelligenceact.eu/article/31/):
  - (7) documented confidentiality procedures "in accordance with Article 78", and professional secrecy for staff;
  - (8) procedures proportionate to provider size and sector;
  - (9) "appropriate liability insurance for their conformity assessment activities" unless the Member State assumes liability;
  - (10) "the highest degree of professional integrity and the requisite competence";
  - (11) enough internal competence to evaluate work done by external parties;
  - (12) participation in Article 38 coordination and in standardisation work.
- Related operational duties, from the OJ text (not re-fetched), [Regulation 2024/1689](https://eur-lex.europa.eu/eli/reg/2024/1689/oj):
  - Art. 33: subsidiaries and subcontractors must meet Art. 31, and the body must keep documents on their qualifications at the notifying authority's disposal.
  - Art. 34(3): bodies "shall make available and submit upon request all relevant documentation, including the providers' documentation, to the notifying authority".
  - Art. 45: report to the notifying authority on certificates issued, refused, restricted, suspended or withdrawn.
  - Art. 44(2): certificates are valid for no more than 5 years (Annex I) or 4 years (Annex III).
  - Art. 18: the provider keeps technical documentation and notified-body decisions for 10 years after placing on the market.
- Art. 43, from the same OJ text (not re-fetched):
  - Annex III point 1 (biometrics): the provider may choose internal control (Annex VI) or notified-body assessment (Annex VII) where it has applied harmonised standards or common specifications. Annex VII is required where it has not.
  - Annex III points 2–8: internal control, with no notified body.
  - Annex I products: the sectoral conformity procedure applies.
  - A new assessment is needed on "substantial modification".
- Application: Chapter III Section 4 (notified bodies) applied from 2 August 2025 (Art. 113). — [Regulation 2024/1689](https://eur-lex.europa.eu/eli/reg/2024/1689/oj) (not re-fetched)
- Digital Omnibus on AI:
  - Reportedly signed 8 July 2026, published in the OJ on 24 July 2026 and in force from 27 July 2026.
  - New dates: 2 December 2027 for Annex III high-risk systems and 2 August 2028 for Annex I systems.
  - Transitional rule: bodies already designated under sectoral law may carry out AI conformity assessments while awaiting designation under the AI Act.
  - The regulation number was given in one snippet as Regulation (EU) 2026/1744. This is unverified.

  Sources: [Lewis Silkin](https://www.lewissilkin.com/insights/2026/07/27/the-digital-omnibus-on-ai-enters-into-force-today-102nedo); [Gibson Dunn](https://www.gibsondunn.com/eu-ai-act-omnibus-agreement); [Cuatrecasas](https://www.cuatrecasas.com/en/global/intellectual-property/art/council-eu-approves-digital-omnibus-ai). All were seen only as search snippets; the White & Case page was blocked.

### Inferences
- The AI Act model differs from the DSA model. It relies on a structural bar (no design, development, marketing, use or consultancy) and on documented impartiality procedures, rather than fixed look-back and look-forward windows. The detailed periods come from the ISO/IEC 17065- and 17021-style accreditation practice that notifying authorities apply.

### Gaps
- The Omnibus text, including any change to Articles 28–39 or 43, was not read. Only law-firm snippets were seen.
- The verbatim text of Articles 33, 34, 43, 44, 45 and 18 was not re-fetched in this session (EUR-Lex returned empty).
- How many notified bodies had been designated under the AI Act by November 2026: not found.

---

## Q4. EU Digital Services Act Art. 37 independent audits and Delegated Regulation (EU) 2024/436

### Takeaway
DSA Article 37 gives the clearest statutory auditor-independence test in this comparison:
- no non-audit services on the audited matters in the **12 months before the audit** and a commitment to none in the **12 months after it**;
- no more than **10 consecutive years** auditing the same provider;
- **no fees contingent on the result**;
- proven expertise and objectivity.

Audits are annual and at the provider's expense. The report must include a declaration of interests and an opinion of positive, positive with comments, or negative. The provider must adopt an implementation report within one month of a non-positive opinion. Delegated Regulation 2024/436 sets the audit methodology and the report templates.

### Cited Findings (DSA text from the OJ, not re-fetched; EUR-Lex returned empty pages in this session)
- Art. 37(1): very large online platforms (VLOPs) and very large online search engines (VLOSEs) are subject, "at their own expense and at least once a year, to independent audits" of their Chapter III obligations and of commitments under codes of conduct and crisis protocols. — [Regulation (EU) 2022/2065, EUR-Lex](https://eur-lex.europa.eu/eli/reg/2022/2065/oj)
- Art. 37(3): audits "shall be performed by organisations which:
  - (a) are independent from, and do not have any conflicts of interest with, the provider … and any legal person connected to that provider; in particular:
    - (i) have not provided non-audit services related to the matters audited … in the 12 months' period before the beginning of the audit and have committed to not providing them with such services in the 12 months' period after the completion of the audit;
    - (ii) have not provided auditing services pursuant to this Article to the provider … during a period longer than 10 consecutive years;
    - (iii) are not performing the audit in return for fees which are contingent on the result of the audit;
  - (b) have proven expertise in the area of risk management, technical competence and capabilities;
  - (c) have proven objectivity and professional ethics, based in particular on adherence to codes of practice or appropriate standards."

  — [Regulation (EU) 2022/2065](https://eur-lex.europa.eu/eli/reg/2022/2065/oj)
- Art. 37(4): the audit report must be written and contain:
  - the provider and the period covered;
  - the auditing organisations;
  - "a declaration of interests";
  - the elements audited and the methodology;
  - the main findings;
  - the third parties consulted;
  - an audit opinion ("positive", "positive with comments" or "negative");
  - where the opinion is not positive, operational recommendations and timeframes.

  Art. 37(5): explain any elements that could not be audited. Art. 37(6): the provider adopts an "audit implementation report" within one month. Art. 37(7): delegated acts on audit procedures. — [Regulation (EU) 2022/2065](https://eur-lex.europa.eu/eli/reg/2022/2065/oj)
- Art. 42(4): the provider transmits the audit report and the implementation report to the Commission and the Digital Services Coordinator, and publishes them within three months of the audit report. — [Regulation (EU) 2022/2065](https://eur-lex.europa.eu/eli/reg/2022/2065/oj)
- Delegated Regulation (EU) 2024/436 of 20 October 2023 lays down rules on the performance of DSA audits:
  - audit risk analysis;
  - a "reasonable level of assurance";
  - methodologies;
  - templates for the audit report (Annex I) and the audit implementation report (Annex II).

  — [Delegated Regulation 2024/436, EUR-Lex](https://eur-lex.europa.eu/eli/reg_del/2024/436/oj). Structure is from prior knowledge; the page returned empty here.

### Inferences
- The 12-month look-back and look-forward in Article 37(3)(a)(i) covers **non-audit services on the audited matters**. It does not cover employment, which differs from AB 1405's employment-focused cooling-off. The DSA, uniquely among these regimes, adds rotation (10 consecutive years) and a contingent-fee ban.

### Gaps
- The article-level text of Delegated Regulation 2024/436 could not be retrieved, including any clarification of how the 12-month periods apply to audit-team members or networks, and any rules on audit-file retention by the auditor. No auditor-side retention period was confirmed for the DSA.
- Whether the Commission revised 2024/436 by November 2026: not checked.

---

## Q5. New York City Local Law 144 (AEDT bias audits): "independent auditor"

### Takeaway
New York City defines independence only by rule (6 RCNY § 5-300):
- the auditor must be "capable of exercising objective and impartial judgment";
- it must never have been involved in using, developing or distributing the tool;
- **during the audit** it may have no employment relationship and no direct or material indirect financial interest in the employer or the vendor.

There is no fixed cooling-off period, no auditor registration, and no auditor record-keeping duty. The employer must:
- audit within the year before use;
- post a results summary and keep it up for 6 months after last use;
- give 10 business days' notice.

### Cited Findings
- 6 RCNY § 5-300: "'Independent auditor' means a person or group that is capable of exercising objective and impartial judgment on all issues within the scope of a bias audit of an AEDT. An auditor is not an independent auditor of an AEDT if the auditor:
  - i. is or was involved in using, developing, or distributing the AEDT;
  - ii. at any point during the bias audit, has an employment relationship with an employer or employment agency that seeks to use or continue to use the AEDT or with a vendor that developed or distributes the AEDT; or
  - iii. at any point during the bias audit, has a direct financial interest or a material indirect financial interest in an employer or employment agency that seeks to use or continue to use the AEDT or in a vendor that developed or distributed the AEDT."

  — [DCWP Notice of Adoption, AEDT rules (PDF)](https://rules.cityofnewyork.us/wp-content/uploads/2023/04/DCWP-NOA-for-Use-of-Automated-Employment-Decisionmaking-Tools-2.pdf)
- § 5-301(a): "An employer or employment agency may not use or continue to use an AEDT if more than one year has passed since the most recent bias audit of the AEDT." — [same PDF](https://rules.cityofnewyork.us/wp-content/uploads/2023/04/DCWP-NOA-for-Use-of-Automated-Employment-Decisionmaking-Tools-2.pdf)
- § 5-302: data rules.
  - Historical data is required. A pooled multi-employer audit is allowed only if the employer supplied its own historical data "to the independent auditor" or has never used the tool.
  - Test data is allowed if historical data is insufficient, and the summary must then explain why.

  — [same PDF](https://rules.cityofnewyork.us/wp-content/uploads/2023/04/DCWP-NOA-for-Use-of-Automated-Employment-Decisionmaking-Tools-2.pdf)
- § 5-303: the employer must post "the date of the most recent bias audit … and a summary of the results" (data source, number of individuals in an unknown category, selection or scoring rates, impact ratios) and "the distribution date of the AEDT". It "must keep the summary of results and distribution date posted for at least 6 months after its latest use of the AEDT." — [same PDF](https://rules.cityofnewyork.us/wp-content/uploads/2023/04/DCWP-NOA-for-Use-of-Automated-Employment-Decisionmaking-Tools-2.pdf)
- § 5-304: notice "at least 10 business days before use of an AEDT". On request, information about data retention policy, data types and data sources must be provided within 30 days. — [same PDF](https://rules.cityofnewyork.us/wp-content/uploads/2023/04/DCWP-NOA-for-Use-of-Automated-Employment-Decisionmaking-Tools-2.pdf)
- Rule effective date: "July 5, 2023". — [NYC Rules page](https://rules.cityofnewyork.us/rule/automated-employment-decision-tools-updated/)

### Inferences
- Limb (i) is a permanent bar on any past involvement with the tool. This is stricter than AB 1405's self-review bar, which covers work done "for the auditee", and stricter than the AI Act's bar, which covers current involvement. Limbs (ii) and (iii) apply only "at any point during the bias audit", so there is no look-back or look-forward window.

### Gaps
- Whether the NYC Council amended LL144 (Admin. Code §§ 20-870 to 20-874), or whether DCWP changed the rules or its enforcement, by November 2026: not checked.

---

## Q6. Colorado AI Act (SB 24-205) as amended, delayed or replaced: any auditor provisions

### Takeaway
Colorado never required independent auditors. SB 24-205 required deployer impact assessments, which a deployer could do itself or through a third party, and it was delayed to 30 June 2026 by SB 25B-004. It was then **repealed and replaced by SB 26-189**, reportedly signed 14 May 2026 and effective **1 January 2027**. The new law is a narrower disclosure-and-rights regime for automated decision-making technology. It drops the risk-management, impact-assessment and audit obligations and is enforced by the Attorney General, with rules expected before the effective date.

### Cited Findings
- SB 26-189 replaced SB 24-205 "in May". It is effective "January 1, 2027".
  - It covers "covered" automated decision-making technology in seven domains.
  - Developers have five disclosure items. Deployers give pre-use notice and post-adverse-outcome rights (data access, correction, human review).
  - No private right of action. Attorney General enforcement under the Colorado Consumer Protection Act, with a 60-day cure period and "penalties of up to $20,000 per violation".
  - "Deployers are no longer required to implement a detailed risk management policy or complete a lengthy impact assessment."
  - It dropped the "risk-assessment and audit obligations".
  - "The Attorney General is expected to adopt rules clarifying the requirements."

  — [Arnold & Porter, July 2026](https://www.arnoldporter.com/en/perspectives/advisories/2026/07/colorado-narrows-its-ai-law-but-the-ftc-says-thats-not-enough)
- Signing date 14 May 2026, Attorney General rulemaking deadline 1 January 2027, cure period running to 1 January 2030. — [Eckert Seamans](https://www.eckertseamans.com/legal-updates/colorado-repeals-and-replaces-its-landmark-ai-statute-what-businesses-need-to-know) (search snippet only; the details conflict slightly with Arnold & Porter's 60-day cure)
- Earlier path: SB 25B-004 moved SB 24-205's effective date from 1 February 2026 to 30 June 2026. — [National Law Review](https://natlawreview.com/article/colorado-delays-comprehensive-ai-law-further-changes-anticipated) (search snippet)
- Federal court and FTC:
  - Enforcement of SB 24-205 was stayed in federal litigation (in xAI's suit, in which the DOJ intervened on 24 April 2026).
  - The FTC's 1 July 2026 proposed policy statement suggests the new law may be preempted under FTC Act § 5.

  — [Arnold & Porter](https://www.arnoldporter.com/en/perspectives/advisories/2026/07/colorado-narrows-its-ai-law-but-the-ftc-says-thats-not-enough)

### Inferences
- Colorado offers no auditor-independence model to compare against. The relevant point is the trend: a state that enacted a risk-assessment model has stepped back from it, while California has moved toward auditor infrastructure.

### Gaps
- SB 26-189's enacted text and any Attorney General rules (draft or final) as of November 2026 were not read. Whether any record-retention duty survives is unknown. SB 24-205 had a 3-year impact-assessment retention rule, per its text as known before this session; it was not re-verified.

---

## Q7. Did a California executive order on AI in 2026 change these timelines?

### Takeaway
Yes. **Executive Order N-9-26**, signed 18 September 2026, directs GovOps to accelerate implementation:
- the SB 813 IVO criteria (Gov. Code § 8898.1) by **1 May 2027**, from the statutory 1 January 2028;
- the AB 1405 registry duties (Gov. Code § 11549.82) by **1 December 2027**, from the statutory 1 January 2029.

It also ordered GovOps, with Cal OES and national experts, to deliver recommendations by **16 November 2026** on further AI-safety law changes. Topics include onsite IVOs at large frontier developers, independent verification of safety frameworks, an independently tested emergency shutdown mechanism, and broader incident reporting. These are recommendations only; no obligations on companies are in force.

### Cited Findings
- EO N-9-26 was signed 18 September 2026 and "took effect immediately". It directs GovOps to accelerate "new independent AI-verification and auditing requirements".
  - "By May 1, 2027": GovOps must "complete the requirements identified in Government Code section 8898.1" and "publicly post application requirements, procedures, and criteria for independent verification organizations".
  - "By December 1, 2027": GovOps must "complete specified requirements under Government Code section 11549.82 concerning AI auditors".
  - Recommendations from GovOps "in consultation with the Governor's Office of Emergency Services and national experts" are due 16 November 2026.
  - The order "does not replace those laws" and "does not currently require AI companies to install" a kill switch.

  — [Mahro Law](https://mahrolaw.com/insights/california-ai-oversight-executive-order-n-9-26)
- The same deadlines (1 May 2027 for IVOs, 1 December 2027 for the registry) appear in other summaries. Crowell reports that the EO moved some SB 813 and AB 1405 deadlines up "by about a year". — [RadarFirst](https://www.radarfirst.com/blog/california-ai-governance-independent-verification/); [CASRAI](https://casrai.org/news/california-ai-kill-switch-executive-order-n-9-26); [Crowell](https://www.crowell.com/en/insights/client-alerts/california-establishes-first-in-the-nation-framework-for-verifying-independent-ai-auditors) (search snippets)
- [TechTimes](https://www.techtimes.com/articles/327785/20260921/california-orders-kill-switch-design-ai-models-proven-resist-shutdown.htm) frames the EO as ordering the design of a mandatory shutdown mechanism. The legal analyses describe a study-and-recommend directive, so this framing appears overstated.

### Inferences
- The EO accelerates the agency's internal setup deadlines, which the statutes phrase as "no later than", and that is within executive authority. It cannot move the statutory 1 January 2029 date from which unregistered persons may not conduct covered AI audits (AB 1405), nor create binding obligations for IVOs or developers. Expect a registry that is operational, but voluntary in practice, between December 2027 and 1 January 2029.

### Gaps
- The text of EO N-9-26 itself (gov.ca.gov PDF) was not read; details come from law-firm summaries.
- Whether GovOps delivered the 16 November 2026 recommendations, and what they say, was not found.
- Other California auditor regimes were not verified in this session and are worth checking:
  - The CPPA cybersecurity-audit regulations (11 CCR § 7120 et seq., effective 1 January 2026) contain their own auditor-independence and retention rules.
  - The companion-chatbot audit bills AB 2023 (Wicks, Bauer-Kahan) and SB 1119 (Padilla), described in June 2026 as under way, would have the Attorney General adopt professional standards for auditors. [APCP analysis p. 10](https://apcp.assembly.ca.gov/system/files/2026-06/sb-813-mcnerney-apcp-analysis.pdf) describes them; their final status is unknown.
  - Illinois SB 315 requires frontier-developer audit reports to disclose "the third party's procedures for managing conflicts of interest". Per the same APCP analysis, p. 12, it awaited the Governor's signature as of June 2026; the final status was not checked.
