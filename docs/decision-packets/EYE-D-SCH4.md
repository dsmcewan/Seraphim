# Decision packet: EYE-D-SCH4 (AB1405AuditBundle)

**Board ticket:** EYE-D-SCH4, state `ready`. **Draft:** `schemas/drafts/ab1405_report.v1.json` at `28b2837`. **Unblocks:** SCH-FREEZE, and the AB 1405 compiler (W4-L1). **Decides:** The Eye only.

Already settled: **A6** (the human lead's signature, EYE-D-SIGBYTES B). **A5** (retention) has its own packet to come, under EYE-D-A5.

**A caution first.** The statutory content here (AB 1405, SB 813, the independence conditions) comes from the roadmap, which is a secondary source. Neither I nor any seat has checked it against the statutes. These choices set the record's *shape*. Whether the shape meets the law is a question for qualified counsel before the freeze, and A8 says so in the schema.

| # | Question | Options | Recommendation |
|---|---|---|---|
| A1 | Independence by mode | **A** the covered modes (`THIRD_PARTY_COVERED_AUDIT`, `SB813_IVO_ASSESSMENT`) require all four attestation values: not built by the auditor, cooling-off verified, fee not contingent, cross-lab verifier enforced. `INTERNAL_GOVERNANCE` is unconstrained. | **A, keep.** It refuses a covered audit that fails any condition. The statutory reading needs counsel (see above). |
| A2 | Scope and the framework comparison | **A** free text, 1 to 65,536 characters · B structured fields | **A, keep** until counsel says what structure the law requires. Structure added later is a schema version, not a fix. |
| A3 | Evidence | A at least one unique digest (today) · **B** the same, stated to be the same content-addressed digests the ledger records (`artifact_cas_digests`) | **B.** Every evidence item then resolves to an artifact the ledger can show. Only the description changes. |
| A4 | Remediations | **A** possibly empty, each with exactly `owner`, `action` and `due_ts_epoch` | **A, keep.** `owner` stays opaque, because owners are often the auditee's people, not Seraphim principals. |
| A7 | Limitations | **A** a non-empty list | **A, keep.** A bundle must say what it does not establish. |
| A8 | What the schema establishes | **A** shape only. It establishes no statutory compliance, and the content comes from a secondary source. | **A, keep.** This is the honest limit of a schema. |
| A9 | `evaluated_models` | **A** 1 to 256 entries, each with exactly `provider_lab`, `model_id` and `config_sha256` | **A, keep.** These are the auditee's models, so they are not checked against your roster. |
| A10 | `cross_lab_verifier_enforced` | **A** required in every mode, and `true` for the covered modes | **A, keep.** |

**What changes if you take every recommendation**
- **A3:** one description changes.
- Counsel's review of the statutory content is added to the board as an item before SCH-FREEZE.

**To decide, say:** "EYE-D-SCH4: A1 A, A2 A, A3 B, A4 A, A7 A, A8 A, A9 A, A10 A". Any item can take a different option, including "add counsel review: yes or no".
