Read [AGENTS.md](../../../AGENTS.md) first.

Base commit `f4f5c7bb4e687959a90413a90afb7795e360bb43`.

# SCH-FIX-V11

Codex dispatches Google's implementer seat for the first dispatch under EYE-D-BATCH10.

## Ground rules

- Stay inside the write cone.
- Never touch `controller/`, `telos/`, `src/router/`, `router/allowlist.json`, `OWNERSHIP.json`, or `schemas/frozen/`.
- Nobody validates their own work. Leave validation and acceptance to the independent seats.
- No secrets in any file.
- No model identifier in a commit message.
- Flag VAL-SCH-V11 for re-pinning after the fix commit. Its brief edits are outside the write cone.
- schemas/drafts/ is a pinned set: edit files, add none. The schema JSON files must stay byte-identical.

## SEAT PLAN

Budget at most 15 tool calls.

Do not run npm test. Do not start a background process. Do not wait or poll. The host runs the full suites. Every tool call and every wait costs one of 40 model calls.

If a step fails twice, stop and say what failed; do not try other approaches.

1. Read nothing else. The sources are in this brief. Do not run `cat` on these files again. If one more file is needed, use one call to `run_command` with `sed -n` for the needed lines. Use `run_command` with `cat` or `sed -n` for any necessary file read. Never use the view or search tools.
2. Write the failing tests in one edit to `tests/schemas-2-5.test.mjs`, covering all four lines under Tests to write first.
3. Run `node --test tests/schemas-2-5.test.mjs` once. Confirm each new test is red for a reason in the document or code under test. Rewrite any new test that passes before the fix or that only asks a reference and never exercises the README or the checker before going on.
4. Edit `schemas/drafts/README.md` using `run_command` with a small python3 or sed edit. The README is 206 lines. If the ticket needs it, edit the reference `narrows()` in the test file. Make at most three edits in total in this step.
5. Run `node --test tests/schemas-2-5.test.mjs` once. Expect green.
6. Run `git checkout -b batch10/SCH-FIX-V11`, `git add` only the two write-cone files, then `git -c user.name='Seraphim batch10 seat' -c user.email='seat@batch10.invalid' commit -m '<a plain message with no model name>'`. The jail has no Git identity, so the `-c` flags are required. Do not push.
7. Run `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets SCH-FIX-V11 --files schemas/drafts/README.md,tests/schemas-2-5.test.mjs --lab GOOGLE` and return its JSON. Read the script header first if the arguments fail.
8. In your final response, include a result note listing what changed and what remains NOT_ESTABLISHED. Flag that VAL-SCH-V11's brief needs re-pinning to the fix commit.

## Detail

Items 6 and 17: the README's S2 row gains the safe-integer bound on the wire token, applied before parsing, so 9007199254740993 is refused rather than rounded by JavaScript. Item 11: the README records every cap and rule the schemas enforce: maxItems 256 and uniqueItems on both SCH-2 glob arrays, maxItems 4096 on SCH-3 artifact_cas_digests, identifier first-character rules, and the UUID version and variant restrictions. Item 13: narrows() and the README as EYE-D-M4-STRICT decides. Item 12: the README's glob semantics as EYE-D-M3-PATHS decides. Each fix comes with a test that fails before it; the VAL-SCH-V11 brief is then re-pinned to the fix commit for round 2.

## Goal

Fix the drafts for Codex's VAL-SCH-V11 round 1 (items 6, 11, 12, 13 and 17) as EYE-D-M4-STRICT A and EYE-D-M3-PATHS A decide, so round 2 can pass. No schema JSON changes: every fix is in the README or the reference checks.

## Files

- schemas/drafts/README.md: the S2 row gains the safe-integer bound on the wire token, applied before parsing (items 6 and 17); every cap and rule the schemas enforce is stated: maxItems 256 and uniqueItems on both SCH-2 glob arrays, maxItems 4096 on SCH-3 artifact_cas_digests, identifier first-character rules, and the UUID version and variant restrictions (item 11); the glob semantics as EYE-D-M3-PATHS A decides (item 12); the M4 row says a child is strictly narrower (item 13)
- tests/schemas-2-5.test.mjs: the reference narrows() refuses a child equal to its parent (item 13), plus the new tests below

## Tests to write first

- narrows(child, parent) on a child that copies its parent's authority with a new mandate id and token returns a violation naming the strict-subset rule
- a child narrower in exactly one dimension, any of the six, passes
- a test reads every maxItems, uniqueItems and minLength the four in-scope schemas enforce and finds each stated in the README, so a cap added later without a README line fails
- covers("src/**", "src/.private") is true, and the README states that ** includes hidden files and that patterns are not shell globs

## Write cone

- schemas/drafts/README.md
- tests/schemas-2-5.test.mjs

## Measure

npm test green on Node 22 and 24 with NODE_PATH unset; letting an equal child pass turns a test red; deleting one cap from the README turns a test red

## NOT_ESTABLISHED

- the real-path and symbolic-link check itself: it belongs to W1-C3 and W1-L1, which carry it as a requirement, not to the drafts

## Send back

a completion packet built with node scripts/completion-packet.mjs build, then Codex validates (VAL-SCH-V11 round 2)

## Plan notes

- schemas/drafts/ is a pinned set: edit files, add none
- the schema JSON files must stay byte-identical, so VAL-SCH-V11's pins for them carry over; Claude re-pins the brief's README and test digests to the fix commit, and Codex runs round 2

## Team

one Neon lead with up to 2 agents: the README, and the reference narrows() with its tests

## The two decisions this ticket applies

From the board, verbatim (The Eye, 2026-11-23, option A for each). Added by the board's writer; the ticket text above names them without quoting them.

- **EYE-D-M4-STRICT** (option A, decided by The Eye on 2026-11-23): A child mandate must be strictly narrower than its parent in at least one of the six dimensions (globs, forbidden paths, expiry, reversibility ceiling, route policy, spend cap). narrows() refuses a child whose authority equals its parent's, as roadmap v1.1 section 4 says.
- **EYE-D-M3-PATHS** (option A, decided by The Eye on 2026-11-23): Path patterns stay textual prefixes and are never shell globs; ** includes hidden files, and the README says so. The builds that enforce paths (W1-C3 leases, W1-L1 mandates) resolve every path to its real location and refuse any symbolic link that leaves the repository.

## schemas/drafts/README.md (4043136dc2aadb71fb830b952061182438c4bd14)

```md
# Schema drafts (roadmap v1.1)

The Claude seat writes these drafts; roadmap section 2 puts `schemas/drafts/` in Claude's write cone. **None of them is frozen.** Codex validates them (Claude never reviews Claude's output), and The Eye then freezes them into `schemas/frozen/` under its signature (board ticket SCH-FREEZE).

Since the adoption of [roadmap v1.1](../../docs/roadmap/OPHANIM_SERAPHIM_GOVERNANCE_ROADMAP_v1.1.md) there are **five** drafts. Each has exactly the fields v1.1 section 4 lists, in its order, except where The Eye has decided otherwise (below). Where the roadmap leaves a choice open, the draft makes one and lists it below. A listed choice is a proposal, not a decision, unless it is marked **Decided**.

The v1 drafts, and the validations made of them, stay in Git history and in [VALIDATION.md](VALIDATION.md).

| Ticket | Draft | v1.1 item |
|---|---|---|
| SCH-1 | `agent_identity_chain.v1.json` | 1 |
| SCH-5 | `model_route_policy.v1.json` (new in v1.1) | 2 |
| SCH-2 | `mandate_envelope.v1.json` | 3 |
| SCH-3 | `ledger_line.v1.json` | 4 |
| SCH-4 | `ab1405_report.v1.json` | 5 |

## What v1.1 changed

- **AgentIdentityChain.**
  - `seat_role` is now `BUILDER_CODE`, `BUILDER_POLICY`, `CHALLENGER` or `INSPECTOR`.
  - `provider_lab` is added: `OPENAI`, `ANTHROPIC`, `GOOGLE`, `XAI` or `LOCAL_VPC`.
  - `model_digest` is replaced by `model_id` and `model_config_sha256`.
- **DynamicModelRoutePolicy** is new.
- **SignedMandateEnvelope** gains `route_policy_id`.
- **LedgerEvidenceLine** gains `provider_lab` and `model_id`, and the event kinds `MODEL_DISPATCHED` and `PROVIDER_FAILOVER`.
- **AB1405AuditBundle** gains `evaluated_models` and `independence_attestation.cross_lab_verifier_enforced`.

## What The Eye's decisions of 2026-11-23 changed

The Eye decided EYE-D-SCH5 option A and EYE-D-SIGBYTES option B ([packets](../../docs/decision-packets/)). Board ticket SCH-REV-1 carries the revision.

- **AgentIdentityChain** gains `base_weight_lineage`, after `provider_lab` (D7).
- **DynamicModelRoutePolicy:**
  - gains `eligible_vpc_lineages`, after `eligible_provider_labs` (R2);
  - `circuit_breaker_fail_rate` becomes the integer `circuit_breaker_fail_rate_ppm` (R5);
  - after part 2 of EYE-D-SCH5 (R1 C, R3 A, R4 C, R6 A, R7 A; ticket SCH-REV-2), `task_domain` has a grammar, micros are US dollars, `fallback_order` is the build order, and `fallback_vpc_lineages` is added after it.
- **AB1405AuditBundle:** `compliance_statement_sig` becomes `compliance_statement_sig_ed25519` (A6).
- **Every signed draft** names its signature field and signed bytes in an `x-seraphim-signature` annotation (S1). [`signed-bytes.mjs`](signed-bytes.mjs) builds the bytes.
- **LedgerEvidenceLine:** `prev_line_sha256` is defined to cover the previous line's signature (L1).

## What The Eye's second decisions of 2026-11-23 changed

The Eye decided EYE-D-SCH1 to EYE-D-SCH4, every item as its [packet](../../docs/decision-packets/) recommended, and EYE-D-A5 (at least ten years from a signed issuance). Board ticket SCH-REV-3 carries the revision; every choice in these four drafts is now **Decided**.

- **AgentIdentityChain:** no field changes. A key lives at most 24 hours (D6 B), and the router checks `model_id` against the allowlist (D3 A).
- **SignedMandateEnvelope:**
  - `originator_principal_id` is a typed id (M1 B);
  - globs are exact paths or `/**` prefixes (M3 B);
  - a child narrows its parent in six ways (M4 B);
  - `attempt_token` is 128 to 256 random bits in hex (M6 B).
- **LedgerEvidenceLine:**
  - an `EYE_DECISION` carries no mandate or attempt (L4 B);
  - `actor_uid` is typed (L5 B), and `attempt_token` takes the mandate's form;
  - `merkle_root_sha256` is defined, with [`merkle.mjs`](merkle.mjs) as the reference (L2 A);
  - the event kind `REPORT_ISSUED` records a bundle's issuance (A5).
- **AB1405AuditBundle:** `issued_ts_epoch` is added before `retention_until_ts_epoch` (A5), and evidence digests are the ledger's (A3 B).
- **Every draft** is read under a strict wire profile (S2 A), which is a reader for Codex to build (STRICT-JSON), not a schema change. Two of its rules were made explicit the same day, because a Merkle root (L2 A) is only repeatable if every verifier hashes the same bytes: every reader on the path refuses a duplicated key, and nothing normalizes text.

L9 (no cost on the ledger line) is still open and is not part of these decisions.

## Choices across all drafts

| # | Open in the roadmap | Draft choice |
|---|---|---|
| D1 | Timestamps in seconds or milliseconds | **Decided (EYE-D-SCH1 D1 A).** Seconds. The roadmap's own durations are in seconds (315,576,000 for ten years; 31,536,000 for twelve months). |
| D2 | How an Ed25519 public key is encoded | **Decided (EYE-D-SCH1 D2 A).** 64 lower-case hex characters. Signatures are 128 hex characters. |
| P1 | The lab enumeration | **Decided (EYE-D-SCH1 P1 A).** `OPENAI`, `ANTHROPIC`, `GOOGLE`, `XAI`, `LOCAL_VPC`, exactly as v1.1 lists them. A new lab is a deliberate schema change plus a signed roster amendment. |
| S1 | What each signature covers (`originator_sig_ed25519`, `controller_sig_ed25519`, `compliance_statement_sig_ed25519`, `eye_approval_sig_ed25519`) | **Decided (EYE-D-SIGBYTES B).** Ed25519 over UTF-8 of `"seraphim-sig-v1\n"` + the schema's `$id` + `"\n"` + the RFC 8785 (JCS) form of the record without its own signature field. Only strings, safe integers, booleans, null, arrays and objects; a fraction is refused. The prefix stops one record type's signature from verifying as another's. SCH-1 has no signature field, so S1 does not apply to it. |
| S2 | A number written `1.0` on the wire | **Decided (EYE-D-SCH1 S2 A): a strict wire profile, applied before parsing.** Refuse any number with a fraction or exponent (`1.0`, `1e3`), `-0`, a duplicated object key, a lone surrogate and a byte-order mark, so every implementation reads and signs the same bytes. It is a reader, not a schema change: board ticket STRICT-JSON, for Codex to build and validate. `signed-bytes.mjs` works on parsed values and cannot see the token. Two rules, made explicit on 2026-11-23: **(1) duplicated keys** are refused by every reader that writes, signs, verifies a signature or recomputes a Merkle root, not only by writers, whichever value comes first. A lenient parser keeps the first or the last value, so two verifiers would hash different canonical bytes and disagree on a root. **(2) Text is kept exactly as written.** No reader, writer, canonicalizer or verifier applies Unicode normalization (NFC, NFD, NFKC or NFKD) or any other rewriting of strings, and invalid UTF-8 is refused, never replaced with U+FFFD (a lenient decoder turns different bytes into the same string). `café` written with one code point for é (NFC) and with e plus a combining accent (NFD) are different bytes, so different signatures and roots, by design: they commit to the bytes signed. Pinned for the reference code by `tests/merkle.test.mjs`. |

## agent_identity_chain.v1.json (SCH-1)

| # | Open in the roadmap | Draft choice |
|---|---|---|
| D3 | The form of `model_id` | **Decided (EYE-D-SCH1 D3 A).** The provider's own model name: 1 to 128 characters from `A-Z a-z 0-9 . _ : @ / -`, starting with a letter or digit. The configuration is pinned separately, by `model_config_sha256`. The router refuses a `model_id` the signed allowlist does not list for that lab: the schema checks the form, the allowlist decides what is allowed. |
| D4 | Whether `parent_key_epoch_id` can be absent | **Decided (EYE-D-SCH1 D4 A).** Required. It is `null` only for an identity's first epoch. |
| D5 | Expiry after issue | **Decided (EYE-D-SCH1 D5 A).** A verifier check. JSON Schema cannot compare two fields. |
| D6 | A maximum key lifetime | **Decided (EYE-D-SCH1 D6 B).** 24 hours: `expires_ts_epoch − issued_ts_epoch ≤ 86400`, a verifier check. The router may issue shorter keys. |
| D7 | `base_weight_lineage` (EYE-D-SCH5 A) | **Decided field; its form is a draft choice.** A lower-case id of 1 to 64 characters from `a-z 0-9 . _ -`, so case can't make two lineages distinct. It must be a string on `LOCAL_VPC`, and may be `null` on a frontier lab, whose lab already distinguishes it. Fine-tunes of one base model share a lineage. Who declares a checkpoint's lineage, and on what evidence, is listed with the VPC digests in `router/allowlist.json` (EYE-02). |

## model_route_policy.v1.json (SCH-5)

| # | Open in the roadmap | Draft choice |
|---|---|---|
| R1 | The form of `task_domain` | **Decided (EYE-D-SCH5 R1 C).** Lower case, with 2 to 4 dot-separated parts of `a-z 0-9` and inner hyphens, at most 128 characters (e.g. `code.build`). The Eye keeps the list of domains in use in `router/allowlist.json` (`task_domains`), so a new domain is a signed amendment, not a schema change. |
| R2 | `vpc_local_only` against two distinct labs | **Decided (EYE-D-SCH5 A).** Inside `LOCAL_VPC`, a distinct base-weight lineage counts as distinct, enforced by four rules in `allOf`:<br>(1) with `vpc_local_only` true, `eligible_provider_labs` is exactly `["LOCAL_VPC"]` and there are at least 2 lineages;<br>(2) with it false, at least 2 labs;<br>(3) `LOCAL_VPC` eligible requires at least 1 lineage;<br>(4) a lineage requires `LOCAL_VPC`.<br>Lineages are unique, 0 to 16. |
| R3 | The cost unit | **Decided (EYE-D-SCH5 R3 A).** Millionths of a US dollar, an integer up to 2^53−1. The router converts at the labs' published price lists. |
| R4 | `fallback_order` | **Decided (EYE-D-SCH5 R4 C).** It is the order labs are tried for build dispatch: 1 to 5 unique labs, each eligible (a verifier check). An eligible lab not listed serves review and challenge only. A failover never moves a review onto the builder's lab; that is enforced at run time (Wave 1's SoD check), not here. |
| R5 | The failure rate | **Decided (EYE-D-SIGBYTES B): integers only.** `circuit_breaker_fail_rate_ppm`, an integer from 0 to 1,000,000. |
| R6 | `eye_approval_sig_ed25519` | **Decided (EYE-D-SCH5 R6 A).** The approval stays in the record, and is `null` while the policy is a draft. A router refuses an unapproved policy. A policy is withdrawn only by a signed policy that replaces it, recorded as an `EYE_DECISION` ledger line. |
| R7 | Fallback inside `LOCAL_VPC` | **Decided (EYE-D-SCH5 R7 A).** `fallback_vpc_lineages` orders lineages for build dispatch, each in `eligible_vpc_lineages` (a verifier check). It is non-empty exactly when `LOCAL_VPC` is in `fallback_order` (two more `allOf` rules). An eligible lineage not listed serves review and challenge only. |

## mandate_envelope.v1.json (SCH-2)

| # | Open in the roadmap | Draft choice |
|---|---|---|
| M1 | The form of `originator_principal_id` | **Decided (EYE-D-SCH2 M1 B).** A typed id: `eye:<key_id>` (64 lower-case hex, the hash of The Eye's key, as the acceptance gate pins it), `controller:<id>` (a lower-case id of 1 to 64 characters from `a-z 0-9 . _ -`) or `agent:<agent_uid>`. The type says whose key checks `originator_sig_ed25519`. The ledger's `actor_uid` has the same form (L5). |
| M2 | `parent_mandate_id` | **Decided (EYE-D-SCH2 M2 A).** Required. It is `null` only for a root mandate. |
| M3 | Glob syntax | **Decided (EYE-D-SCH2 M3 B).** Exact repository-relative paths, or directory prefixes ending in `/**`, and no other wildcard: segments of `A-Z a-z 0-9 . _ @ + -`, no leading `/`, no `.` or `..` segment, at most 256 characters. Child-inside-parent is then a prefix test, the rule `cone-check.mjs` already applies to write cones, and no glob library needs pinning. `src/leases/*.ts` becomes `src/leases/**`. |
| M4 | Attenuation | **Decided (EYE-D-SCH2 M4 B).** A child narrows its parent: its globs lie inside the parent's, it keeps every path the parent forbids, it expires no later, its `reversibility_ceiling` is not above the parent's (in the enum's order), its `route_policy_id` is the parent's, and its spend cap is not above the parent's. A verifier check against the parent record; what remains of the parent's spend depends on the ledger, so the controller enforces that at run time. The tests pin the rules with a reference `narrows()`. |
| M5 | Spend | **Decided (with EYE-D-SCH5 R3 A).** An integer number of millionths of a US dollar, 0 to 2^53−1. |
| M6 | `attempt_token` | **Decided (EYE-D-SCH2 M6 B).** 32 to 64 lower-case hex characters (128 to 256 random bits), used once; the controller checks reuse against the ledger. |
| M8 | Expiry after issue | **Decided (EYE-D-SCH2 M8 A).** A verifier check. |
| M9 | `route_policy_id` | **Decided (EYE-D-SCH2 M9 A).** Must name a policy The Eye approved (SCH-5). Resolving it is a verifier check. |

## ledger_line.v1.json (SCH-3)

| # | Open in the roadmap | Draft choice |
|---|---|---|
| L1 | Where the chain starts, and what it hashes | `seq_no` starts at 0. `prev_line_sha256` is `null` exactly on line 0. **Decided (EYE-D-SIGBYTES B):** it is the SHA-256 of the previous line's full canonical bytes, signature included, so a re-signed line breaks the chain. |
| L2 | How `merkle_root_sha256` is built | **Decided (EYE-D-SCH3 L2 A).** The RFC 6962 (Certificate Transparency) Merkle Tree Hash over the full canonical bytes, signature included, of lines 0 to `seq_no − 1`; line 0 carries the empty tree's root, SHA-256 of the empty string. A line commits to everything before it, never to itself, and an auditor gets inclusion and consistency proofs without the whole log. Reference implementation: [`merkle.mjs`](merkle.mjs). A verifier recomputes the root from the lines as read under the strict wire profile (S2 A): duplicated keys refused, text never normalized. |
| L3 | `git_tree_sha256` | **Decided (EYE-D-SCH3 L3 A).** 64 hex characters, so Git's SHA-256 object format. The acceptance-gate proposal derives exactly this. |
| L4 | Whether every event has a mandate and an attempt | **Decided (EYE-D-SCH3 L4 B).** Every event does, except an `EYE_DECISION`, where `mandate_id` and `attempt_token` are both `null`: The Eye acts on its own authority, not under a mandate. Two if/then rules in `allOf` say so, one per side; the tests hold their event-kind lists to cover every kind once. |
| L5 | The form of `actor_uid` | **Decided (EYE-D-SCH3 L5 B).** The mandate's typed id (M1): `eye:<key_id>`, `controller:<id>` or `agent:<agent_uid>`. A line's `attempt_token` is the mandate's token, so it takes M6's form too. |
| L6 | `artifact_cas_digests` | **Decided (EYE-D-SCH3 L6 A).** Bare lower-case SHA-256 hex, unique. The list may be empty. |
| L9 | Cost on the ledger | **Open, found 2026-11-23.** No ledger line carries a cost; spend appears only as a cap on the mandate and the route policy. So the roadmap's "cost per verified merge" and an A/B test's cost figures have no source of record. Adding a spend field to the line is a schema change for The Eye (EYE-D-SCH3). |
| L8 | `provider_lab` and `model_id` on an event with no model, such as `EYE_DECISION` | **Decided (EYE-D-SCH3 L8 A).** Both are `null` together, which the verifier checks. |

## ab1405_report.v1.json (SCH-4, superseded by audit_record.v1.json)

**Superseded (EYE-D-LEGAL S1, 2026-11-23).** An outside-lab legal-authority audit found that this draft mixes three engagement types in one record, treats cross-lab review as legal independence, and records no authority for its claims (`docs/legal-audits/2026-11-23-authority-audit.md`). Its restructure is `audit_record.v1.json`, below. This file stays until The Eye freezes SCH-4 (SCH-4-FREEZE); its choices below are kept for the record, and A5 carries over.


| # | Open in the roadmap | Draft choice |
|---|---|---|
| A1 | Independence by mode | **Decided (EYE-D-SCH4 A1 A).** For `THIRD_PARTY_COVERED_AUDIT` and `SB813_IVO_ASSESSMENT`, the attestation must read `built_by_auditor: false`, `twelve_month_cooling_off_verified: true`, `fee_contingent_on_outcome: false` and `cross_lab_verifier_enforced: true`. `INTERNAL_GOVERNANCE` is not constrained. |
| A2 | Scope and the framework comparison | **Decided (EYE-D-SCH4 A2 A).** Free text, 1 to 65,536 code points, until counsel says what structure the law requires. |
| A3 | Evidence | **Decided (EYE-D-SCH4 A3 B).** At least one unique digest, and they are the same content-addressed digests the ledger records in `artifact_cas_digests`, so every item resolves to an artifact the ledger can show. |
| A4 | Remediations | **Decided (EYE-D-SCH4 A4 A).** May be empty. Each entry has exactly `owner`, `action` and `due_ts_epoch`. |
| A5 | Retention | **Decided (EYE-D-A5): at least ten years from a signed issuance.** `issued_ts_epoch` is added, and the verifier requires `retention_until_ts_epoch ≥ issued_ts_epoch + 315576000`; retaining longer passes. **Fixed seconds kept (EYE-D-LEGAL T1, 2026-11-23)** after the audit showed 315,576,000 s is not ten calendar years: over issue dates in 2027 to 2126, a retention up to 12 hours short of the calendar anniversary passes for 132 of 300 sampled dates, and one to the exact anniversary is refused for the other 168. The Eye kept the fixed rule knowing this; counsel reviews it (COUNSEL-AB1405, LA-11). The ledger establishes the issue: the earliest `REPORT_ISSUED` line naming the bundle's digest counts, and a bundle claiming a later issue fails. A margin inside the controller clock's stated accuracy is NOT_ESTABLISHED. A timestamp token over the digest proves the bytes existed, not that they were issued. Counsel confirms the legal reading (COUNSEL-AB1405). |
| A6 | `compliance_statement_sig_ed25519` | **Renamed and defined (EYE-D-SIGBYTES B).** It is the human lead's Ed25519 signature over the whole bundle, under S1, and `null` until the lead signs. |
| A7 | Limitations | **Decided (EYE-D-SCH4 A7 A).** A non-empty list of non-empty strings. |
| A8 | What the schema establishes | **Decided (EYE-D-SCH4 A8 A).** Shape only. It establishes no statutory compliance, and the contents come from the roadmap's secondary source; qualified counsel reviews the statutory content before the freeze (COUNSEL-AB1405). |
| A9 | `evaluated_models` | **Decided (EYE-D-SCH4 A9 A).** 1 to 256 entries. Each has exactly `provider_lab`, `model_id` and `config_sha256`. |
| A10 | `cross_lab_verifier_enforced` | **Decided (EYE-D-SCH4 A10 A).** Required in the attestation for every mode, and must be `true` for the covered modes. |

## audit_record.v1.json (SCH-4 restructured, SCH-REV-4)

The Eye's Final Decision **EYE-D-LEGAL S1** (2026-11-23): restructure SCH-4 now, so counsel reviews a concrete draft. The findings it answers are LA-5, LA-6, LA-7, LA-9, LA-10, LA-12, LA-13, LA-14, LA-18 and LA-19 of `docs/legal-audits/2026-11-23-authority-audit.md`. **Every statutory element is the audit's reading, NOT_ESTABLISHED until counsel confirms it** (COUNSEL-AB1405); the statute text could not be read in this environment. The schema checks shape only (A8).

| Part | What it holds | Finding |
|---|---|---|
| The envelope | `record_id`, `engagement_type`, `evaluated_models`, `evidence_cas_digests` (the ledger's digests, A3 B), `limitations_and_not_established` (never empty), `issued_ts_epoch`, `retention`, `record_sig_ed25519` | |
| `authority_records` | One per law, framework, order, contract or Seraphim policy relied on: `citation`, `source_version`, `authority_kind` (the eight kinds of `proposals/roadmap-v1.2/CROSSWALK.md`), `applicability` (`APPLIES`, `CONDITIONAL`, `NOT_APPLICABLE`, `NOT_ESTABLISHED`) with its basis, `effective_date`, `operative_date`, `exceptions_checked`, `verification_status`, and `established_by`, which `ESTABLISHED` requires | LA-14, LA-18, LA-19 |
| `findings` | Three kinds kept apart: `CONTROL_RESULT`, `APPLICABILITY` and `OBLIGATION_SATISFIED`. The last two name their authority records. | LA-14 |
| `covered_audit` | The auditor and registration status (`REGISTRY_NOT_OPEN` before the registry exists); the report elements, with the internal-framework assessment covering implementation and adherence; the full independence conditions; the signer's own dated compliance statement, with their authority. The six report elements are scope and objectives, results, remediations, the framework assessment, the limitations and the statement; counsel maps each to its clause. | LA-5, LA-9, LA-10 |
| `ivo_assessment` | Designation status and date, approved criteria apart from the methodologies the applicant submitted, and a fee not contingent on the result | LA-6, LA-13 |
| `internal_review` | The reviewer, and `statutory_audit: false`: an internal review claims no statutory compliance | LA-5 |
| `retention.retention_class` | `AB1405_AUDIT_DOCUMENTATION` (at least 315,576,000 s from the ledger's issue, EYE-D-A5 as kept by T1), `SB813_REDACTED_REPORT_INFORMATION`, `SB53_DISCLOSURE`, `SERAPHIM_VOLUNTARY_ARCHIVE` | LA-12 |

**The schema's rules.**
- Exactly the block matching `engagement_type` is an object; the other two are `null`.
- A covered audit requires every independence condition: no financial or business interest, not built or operated by the auditor, no review of its own work, no engagement employment conflict, no subject-matter employment within the prior 12 months, no unresolved impartiality threat, competence established, and no fee contingent on the outcome. It also requires Seraphim's own cross-lab rule (`SERAPHIM_VOLUNTARY`, EYE-D-SCH4 A1), which improves the review but is not legal independence.
- A covered audit keeps `AB1405_AUDIT_DOCUMENTATION`.
- An SB 813 IVO's fee is not contingent on the result.
- Dates are real `YYYY-MM-DD` dates or `null`, never guessed. The pattern encodes the Gregorian calendar: each month's own length, and February 29 only in a leap year (EYE-D-DATES A, 2026-11-23). It is generated by `gen-audit-record.mjs`, and `tests/schemas-pattern-grammar.test.mjs` checks it in JavaScript and Python.

**The verifier's rules** (reference: `verifyRecord` in `tests/schemas-audit-record.test.mjs`).
- A finding names only listed authorities and listed evidence.
- An authority is listed once.
- An `OBLIGATION_SATISFIED` finding is `ESTABLISHED` only if every authority it names is enacted or contractual, applies, has an established reading with its exceptions checked, and, for a law with a later trigger, is operative by the record's issue. Anything less fails the record rather than passing it.
- A compliance statement's date and the signer's signature are set together.
- An auditor has a registration number exactly when registered.
- An IVO has a designation date exactly when designated.

`record_sig_ed25519` authenticates the record's bytes; it is not the auditor's statement (LA-10).

## Pattern anchors (all drafts)

Every `pattern` starts with `^` and ends with `(?![\s\S])`, never `$`. In ECMA-262, the regex dialect JSON Schema specifies, `$` matches only at the end of the string. In Python's `re`, which `jsonschema` uses, `$` also matches just before a final line feed.

Codex found this while validating SCH-1 at `8d69c55`: Python jsonschema 4.26.0 accepted five fields with a trailing `\n`. `tests/schemas.test.mjs` and `tests/schemas-2-5.test.mjs` hold every draft to the anchor rule, and run the same cases through Python jsonschema when it is installed.

## Tests

Two further checks came from the builder team's reflection experiments (2026-11-23). `tests/schemas-ajv.test.mjs` compiles every schema under Ajv, a third implementation. `tests/fuzz/schema-fuzz.mjs` mutates valid records at random and compares the three implementations: 180,000 cases over three seeds gave no disagreement, and with the original trailing-newline bug planted it finds it 59 times in 10,000.

| File | What it checks |
|---|---|
| `tests/schemas.test.mjs` | SCH-1 |
| `tests/schemas-2-5.test.mjs` | SCH-2 to SCH-5, including R2's four rules |
| `tests/merkle.test.mjs` | L2 A. `merkle.mjs` against Certificate Transparency's reference vectors (every prefix of 8 leaves), a second implementation in Python (`tests/cross/merkle_check.py`, 0 to 70 leaves), and the ledger rules: line 0 has the empty root, a re-signed line changes every later root, a later line never changes an earlier one. S2 A's no-normalization rule: the NFC and NFD forms of the same word give different canonical bytes and roots (breaking `canonical()` to normalize to either form turns it red). |
| `tests/schemas-audit-record.test.mjs` | SCH-REV-4. `audit_record.v1.json`: the conventions (anchored patterns, closed objects, the signature annotation); exactly one engagement block per type; every independence condition and the cross-lab rule for covered audits; authority records and dates; the reference verifier's obligation rule both ways; retention by class; the record signature; and Python jsonschema and Ajv agreeing with the hand-written checker on over 300 cases. Ten deliberate breaks of the schema each turned it red. |
| `tests/signed-bytes.test.mjs` | S1. Each signed draft names its field. The exact bytes are checked, and are independent of key order and of the signature. A fraction is refused. A signature binds one record type. A second construction in Python (`tests/cross/jcs_bytes.py`) gives the same bytes. |

The Node checker (`tests/lib/mini-schema.mjs`) now also implements `allOf` and `contains`, and accepts the `x-seraphim-signature` annotation without letting it change a verdict. Thirteen deliberate breaks of the new rules each turned the tests red. Each break was one of:
- one of R2's four rules removed;
- lineages not unique;
- the rate a number again;
- SCH-1's VPC rule removed;
- an upper-case lineage allowed;
- the prefix dropped;
- the signature kept in its own bytes;
- fractions allowed;
- `contains` ignored;
- `allOf` ignored.

SCH-REV-3's new rules were broken on purpose too, 22 times, and each break turned the tests red:
- in the mandate: a `*` in a glob, no `/**`, a `.` segment, an Eye key of any length, an untyped id, an 8-hex token;
- in the ledger: either L4 branch dropped, `REPORT_ISSUED` left outside the rule, one null allowed, an untyped actor, the old token form, no `REPORT_ISSUED`;
- in `merkle.mjs`: halving instead of a power-of-two split, no leaf prefix, no node prefix, the signature left out, a line committing to itself;
- in the bundle: `issued_ts_epoch` not required, removed, fractional or negative (the last two needed a test of their own).

The local builder reported six escapes against the glob pattern at `8106de8`. Braces hid a leading `/` or a `..` segment from the lookaheads (`{,/etc/passwd}`, `{..,..}/controller/gate.ts`, `src/{..}/controller/gate.ts`, `{a,../b}`), and `?` matched a dot (`src/.?/controller/gate.ts`, `src/?./x`). M3 B's pattern refuses all six, in both glob fields. The tests now list them, and a test of what the pattern means checks 20,000 generated paths: every glob admitted must be plain path segments with an optional trailing `/**`. With the old pattern put back, both tests fail. The three-implementation fuzzer could not find this class, because all three agreed the strings were valid.

After the revision, `node tests/fuzz/schema-fuzz.mjs --cases 10000` gave 60,000 cases over the six schemas with no disagreement between the three implementations.
```

## tests/schemas-2-5.test.mjs (98e4b6386136134cbc517c9c1ab3ca962c98a4ec)

```mjs
// SCH-2 to SCH-5 under roadmap v1.1 section 4: SignedMandateEnvelope (item 3), LedgerEvidenceLine (item 4),
// AB1405AuditBundle (item 5) and DynamicModelRoutePolicy (item 2). Each carries exactly the roadmap's fields, refuses
// records that break them, and gets the same verdict from the Node checker and Python jsonschema.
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
const LABS = ["OPENAI", "ANTHROPIC", "GOOGLE", "XAI", "LOCAL_VPC"];

// Every pattern in a schema, at any depth: properties, array items, and the if/then branches.
const allPatterns = (s, at = "$") => !s || typeof s !== "object" ? [] : [
  ...(typeof s.pattern === "string" ? [[at, s.pattern]] : []),
  ...Object.entries(s.properties ?? {}).flatMap(([k, v]) => allPatterns(v, `${at}.${k}`)),
  ...allPatterns(s.items, `${at}[]`), ...allPatterns(s.if, `${at}<if>`), ...allPatterns(s.then, `${at}<then>`),
  ...(s.allOf ?? []).flatMap((b, i) => allPatterns(b, `${at}<allOf ${i}>`)),
];
const h = c => c.repeat(64);
const SIG = "ab".repeat(64);
// Typed principal ids (EYE-D-SCH2 M1 B, EYE-D-SCH3 L5 B): eye:<key_id>, controller:<id>, agent:<agent_uid>.
const EYE = `eye:${h("e")}`, CONTROLLER = "controller:ctl-1", AGENT = "agent:6f1c2a9e-3b4d-4e5f-8a6b-7c8d9e0f1a2b";
// A one-use attempt token: 32 to 64 lower-case hex (EYE-D-SCH2 M6 B).
const TOKEN = "7f3a9c01".repeat(4);

// ---- SCH-5 DynamicModelRoutePolicy (item 2) ----
// The Eye's decisions of 2026-11-23 change two fields from v1.1's list: eligible_vpc_lineages is added (EYE-D-SCH5 A),
// and circuit_breaker_fail_rate becomes the integer circuit_breaker_fail_rate_ppm (EYE-D-SIGBYTES B). Part 2 of EYE-D-SCH5
// (R1 C, R3 A, R4 C, R6 A, R7 A) gives task_domain a grammar and adds fallback_vpc_lineages after fallback_order.
const ROUTE = "model_route_policy.v1.json";
const ROUTE_FIELDS = ["route_policy_id", "task_domain", "eligible_provider_labs", "eligible_vpc_lineages", "require_distinct_challenger_lab", "vpc_local_only",
  "max_cost_per_step_micros", "fallback_order", "fallback_vpc_lineages", "circuit_breaker_fail_rate_ppm", "eye_approval_sig_ed25519"];
const route = () => ({ route_policy_id: "rp-code-1", task_domain: "code.build", eligible_provider_labs: ["OPENAI", "ANTHROPIC", "GOOGLE"], eligible_vpc_lineages: [],
  require_distinct_challenger_lab: true, vpc_local_only: false, max_cost_per_step_micros: 250000, fallback_order: ["ANTHROPIC", "OPENAI"],
  fallback_vpc_lineages: [], circuit_breaker_fail_rate_ppm: 250000, eye_approval_sig_ed25519: null });
// A VPC-only policy: one lab, two base-weight lineages.
const vpcRoute = () => ({ ...route(), route_policy_id: "rp-vpc-1", eligible_provider_labs: ["LOCAL_VPC"], eligible_vpc_lineages: ["example-base-a", "example-base-b"],
  vpc_local_only: true, fallback_order: ["LOCAL_VPC"], fallback_vpc_lineages: ["example-base-a"] });

// ---- SCH-2 SignedMandateEnvelope (item 3) ----
const MANDATE = "mandate_envelope.v1.json";
const MANDATE_FIELDS = ["mandate_id", "originator_principal_id", "parent_mandate_id", "route_policy_id", "allowed_write_globs", "forbidden_globs",
  "reversibility_ceiling", "max_spend_micros", "attempt_token", "issued_ts_epoch", "expires_ts_epoch", "originator_sig_ed25519"];
const mandate = () => ({ mandate_id: "m-0002", originator_principal_id: CONTROLLER, parent_mandate_id: "m-0001", route_policy_id: "rp-code-1",
  allowed_write_globs: ["src/crypto/**", "src/leases/**"], forbidden_globs: ["controller/**", "telos/**"], reversibility_ceiling: "REVERSIBLE_WORKTREE",
  max_spend_micros: 2500000, attempt_token: TOKEN, issued_ts_epoch: 1795373295, expires_ts_epoch: 1795376895, originator_sig_ed25519: SIG });
// The mandate m-0002 delegates from (EYE-D-SCH2 M4 B).
const parentMandate = () => ({ ...mandate(), mandate_id: "m-0001", originator_principal_id: EYE, parent_mandate_id: null, allowed_write_globs: ["src/**"],
  forbidden_globs: ["controller/**"], reversibility_ceiling: "EXTERNAL_CALL", max_spend_micros: 10000000, attempt_token: "0".repeat(32), expires_ts_epoch: 1795380495 });
// What a child must narrow, checked against its parent record (M4 B): a verifier check JSON Schema cannot state. A glob
// covers another when they are equal, or when it is a directory prefix "d/**" and the other lies under "d/".
const CEILINGS = ["READ_ONLY", "REVERSIBLE_WORKTREE", "EXTERNAL_CALL", "CONTROL_PLANE_PROPOSAL"];
const covers = (p, g) => p === g || (p.endsWith("/**") && g.startsWith(p.slice(0, -2)));
const narrows = (child, parent) => [
  ...(child.parent_mandate_id === parent.mandate_id ? [] : ["parent_mandate_id: must name the parent"]),
  ...(child.route_policy_id === parent.route_policy_id ? [] : ["route_policy_id: must be the parent's"]),
  ...(child.allowed_write_globs.every(g => parent.allowed_write_globs.some(p => covers(p, g))) ? [] : ["allowed_write_globs: must lie inside the parent's"]),
  ...(parent.forbidden_globs.every(p => child.forbidden_globs.some(c => covers(c, p))) ? [] : ["forbidden_globs: must keep every parent's forbidden glob"]),
  ...(child.expires_ts_epoch <= parent.expires_ts_epoch ? [] : ["expires_ts_epoch: must not outlive the parent"]),
  ...(CEILINGS.indexOf(child.reversibility_ceiling) <= CEILINGS.indexOf(parent.reversibility_ceiling) ? [] : ["reversibility_ceiling: must not exceed the parent's"]),
  ...(child.max_spend_micros <= parent.max_spend_micros ? [] : ["max_spend_micros: must not exceed the parent's"]),
];

// ---- SCH-3 LedgerEvidenceLine (item 4) ----
const LEDGER = "ledger_line.v1.json";
const LEDGER_FIELDS = ["seq_no", "prev_line_sha256", "merkle_root_sha256", "git_tree_sha256", "mandate_id", "attempt_token", "actor_uid",
  "provider_lab", "model_id", "event_kind", "claim_status", "artifact_cas_digests", "ts_epoch", "controller_sig_ed25519"];
// REPORT_ISSUED records an AB 1405 bundle's issuance (EYE-D-A5, decided by The Eye 2026-11-23).
const EVENT_KINDS = ["LEASE_GRANTED", "MODEL_DISPATCHED", "PROVIDER_FAILOVER", "LEASE_REVOKED", "ACCESS_REFUSED", "CHECK_FAILED", "CHECK_PASSED", "SELF_REPAIR_QUARANTINED", "MERGE_READY", "EYE_DECISION", "REPORT_ISSUED"];
const line = () => ({ seq_no: 7, prev_line_sha256: h("1"), merkle_root_sha256: h("2"), git_tree_sha256: h("3"), mandate_id: "m-0002", attempt_token: TOKEN,
  actor_uid: CONTROLLER, provider_lab: "OPENAI", model_id: "example-code-model", event_kind: "MODEL_DISPATCHED", claim_status: "ESTABLISHED",
  artifact_cas_digests: [h("4"), h("5")], ts_epoch: 1795373300, controller_sig_ed25519: SIG });

// An Eye decision: no model, and no mandate or attempt, because The Eye acts on its own authority (EYE-D-SCH3 L4 B).
const eyeLine = () => ({ ...line(), mandate_id: null, attempt_token: null, actor_uid: EYE, provider_lab: null, model_id: null, event_kind: "EYE_DECISION" });

// ---- SCH-4 AB1405AuditBundle (item 5) ----
// compliance_statement_sig is renamed compliance_statement_sig_ed25519 (EYE-D-SIGBYTES B).
const AUDIT = "ab1405_report.v1.json";
const AUDIT_FIELDS = ["engagement_id", "engagement_mode", "evaluated_models", "independence_attestation", "scope_and_objectives", "results_and_evidence_cids",
  "deficiency_remediations", "internal_framework_comparison", "explicit_limitations_and_not_established", "issued_ts_epoch", "retention_until_ts_epoch", "compliance_statement_sig_ed25519"];
const ATT = (b, c, f, x) => ({ built_by_auditor: b, twelve_month_cooling_off_verified: c, fee_contingent_on_outcome: f, cross_lab_verifier_enforced: x });
const audit = () => ({ engagement_id: "eng-2027-001", engagement_mode: "THIRD_PARTY_COVERED_AUDIT",
  evaluated_models: [{ provider_lab: "GOOGLE", model_id: "example-evaluated-model", config_sha256: h("9") }], independence_attestation: ATT(false, true, false, true),
  scope_and_objectives: "System digests, period bounds, statute assessed; THIRD_PARTY_COVERED_AUDIT.", results_and_evidence_cids: [h("6")],
  deficiency_remediations: [{ owner: "auditee-ciso", action: "Rotate the leaked key.", due_ts_epoch: 1800000000 }],
  internal_framework_comparison: "Compared against the auditee's published safety framework.",
  explicit_limitations_and_not_established: ["Offline events before the period: not_established."], issued_ts_epoch: 1795373295, retention_until_ts_epoch: 1795373295 + 315576000,
  compliance_statement_sig_ed25519: null });

// What JSON Schema cannot say; the verifier adds it.
const verifyRoute = r => [...check(load(ROUTE), r),
  ...(Array.isArray(r.fallback_order) && Array.isArray(r.eligible_provider_labs) && r.fallback_order.some(l => !r.eligible_provider_labs.includes(l)) ? ["$: fallback_order names a lab that is not eligible"] : []),
  ...(Array.isArray(r.fallback_vpc_lineages) && Array.isArray(r.eligible_vpc_lineages) && r.fallback_vpc_lineages.some(g => !r.eligible_vpc_lineages.includes(g)) ? ["$: fallback_vpc_lineages names a lineage that is not eligible"] : [])];
const verifyMandate = r => [...check(load(MANDATE), r),
  ...(Number.isInteger(r.issued_ts_epoch) && Number.isInteger(r.expires_ts_epoch) && r.expires_ts_epoch <= r.issued_ts_epoch ? ["$: expires_ts_epoch must be after issued_ts_epoch"] : [])];
const verifyLine = r => [...check(load(LEDGER), r),
  ...(Number.isInteger(r.seq_no) && "prev_line_sha256" in r && ((r.seq_no === 0) !== (r.prev_line_sha256 === null)) ? ["$: prev_line_sha256 is null exactly when seq_no is 0"] : []),
  ...("provider_lab" in r && "model_id" in r && ((r.provider_lab === null) !== (r.model_id === null)) ? ["$: provider_lab and model_id are null together"] : [])];
// EYE-D-A5 (decided by The Eye 2026-11-23): retention lasts at least ten years from issue.
const TEN_YEARS = 315576000;
const verifyAudit = r => [...check(load(AUDIT), r),
  ...(Number.isInteger(r.issued_ts_epoch) && Number.isInteger(r.retention_until_ts_epoch) && r.retention_until_ts_epoch - r.issued_ts_epoch < TEN_YEARS
    ? [`$: retention_until_ts_epoch must be at least issued_ts_epoch + ${TEN_YEARS}`] : [])];
// What the ledger establishes (EYE-D-A5): the issuance that counts is the earliest REPORT_ISSUED line naming the bundle's
// digest; a bundle claiming a later issue fails; retention is measured from that line, and a margin inside the
// controller clock's stated accuracy is NOT_ESTABLISHED, not a pass or a fail.
const retention = (bundle, digest, lines, accuracy = 0) => {
  const issued = lines.filter(l => l.event_kind === "REPORT_ISSUED" && l.artifact_cas_digests.includes(digest)).map(l => l.ts_epoch).sort((a, b) => a - b)[0];
  if (issued === undefined) return "NOT_ESTABLISHED";
  if (bundle.issued_ts_epoch > issued) return "FAILED";
  const margin = bundle.retention_until_ts_epoch - (issued + TEN_YEARS);
  return margin >= accuracy ? "ESTABLISHED" : margin < -accuracy ? "FAILED" : "NOT_ESTABLISHED";
};

const SCHEMAS = [
  { file: ROUTE, fields: ROUTE_FIELDS, good: route, verify: verifyRoute },
  { file: MANDATE, fields: MANDATE_FIELDS, good: mandate, verify: verifyMandate },
  { file: LEDGER, fields: LEDGER_FIELDS, good: line, verify: verifyLine },
  { file: AUDIT, fields: AUDIT_FIELDS, good: audit, verify: verifyAudit },
];

test("the five v1.1 drafts, and SCH-4 restructured (SCH-REV-4), are present and anchored at both ends at every depth", () => {
  const files = readdirSync(DRAFTS).filter(f => f.endsWith(".json")).sort();
  assert.deepEqual(files, ["ab1405_report.v1.json", "agent_identity_chain.v1.json", "audit_record.v1.json", "ledger_line.v1.json", "mandate_envelope.v1.json", "model_route_policy.v1.json"]);
  for (const f of files) {
    assert.match(load(f).title, f === "audit_record.v1.json" ? /SCH-4 restructured for EYE-D-LEGAL S1/ : /roadmap v1\.1/, f);
    for (const [at, p] of allPatterns(load(f))) {
      assert.ok(p.startsWith("^") && p.endsWith(END) && !/(^|[^\\])\$/.test(p), `${f} ${at}: ${p}`);
    }
  }
});

for (const { file, fields, good, verify } of SCHEMAS) {
  test(`${file}: exactly the v1.1 fields, all required, nothing else admitted`, () => {
    const s = load(file);
    assert.deepEqual(Object.keys(s.properties), fields);
    assert.deepEqual(s.required, fields);
    assert.equal(s.additionalProperties, false);
    assert.deepEqual(verify(good()), []);
  });
  test(`${file}: each missing field and an unknown field are refused`, () => {
    for (const f of fields) { const r = good(); delete r[f]; assert.ok(verify(r).some(e => e.includes(`missing ${f}`)), f); }
    assert.ok(verify({ ...good(), signature: "x" }).some(e => e.includes("unexpected field signature")));
  });
  test(`${file}: a leading or trailing line ending on any patterned value is refused`, () => {
    for (const [f, sub] of Object.entries(load(file).properties)) {
      if (!(sub.pattern ?? sub.items?.pattern)) continue;
      const base = good()[f]; const sample = (Array.isArray(base) ? base[0] : base) ?? "x";
      for (const [n, e] of Object.entries(LINE_ENDINGS)) for (const v of [sample + e, e + sample]) {
        assert.ok(verify({ ...good(), [f]: Array.isArray(base) ? [v] : v }).some(x => x.includes(f)), `${f} with ${n}`);
      }
    }
  });
}

test("DynamicModelRoutePolicy: two distinct labs, the distinct-challenger rule fixed true, fallback within the eligible labs", () => {
  const bad = {
    eligible_provider_labs: [["OPENAI"], ["OPENAI", "OPENAI"], ["OPENAI", "META"], [], ["LOCAL_VPC"]],
    require_distinct_challenger_lab: [false, "true", null], vpc_local_only: ["no", null],
    max_cost_per_step_micros: [-1, 1.5, 9007199254740992], fallback_order: [[], ["OPENAI", "OPENAI"], ["META"]],
    circuit_breaker_fail_rate_ppm: [-1, 1000001, 0.25, 250000.5, "250000", null], eye_approval_sig_ed25519: ["", "ab".repeat(63)], task_domain: ["", " x", "code", "Code.Build", "code..build", "code.build.", ".code.build", "-code.build", "code-.build", "a.b.c.d.e", "code_build.x", `a.${"b".repeat(127)}`],
  };
  for (const [f, vs] of Object.entries(bad)) for (const v of vs) assert.ok(verifyRoute({ ...route(), [f]: v }).some(e => e.includes(f)), `${f}=${JSON.stringify(v)}`);
  for (const rate of [0, 1000000, 500000]) assert.deepEqual(verifyRoute({ ...route(), circuit_breaker_fail_rate_ppm: rate }), [], `rate ${rate}`);
  assert.ok(verifyRoute({ ...route(), circuit_breaker_fail_rate: 0.25 }).some(e => e.includes("unexpected field circuit_breaker_fail_rate")), "the fractional field is gone");
  assert.deepEqual(verifyRoute({ ...route(), eye_approval_sig_ed25519: SIG }), [], "approved");
  assert.ok(verifyRoute({ ...route(), fallback_order: ["XAI"] }).some(e => e.includes("not eligible")));
  assert.deepEqual(verifyRoute({ ...route(), eligible_provider_labs: LABS, eligible_vpc_lineages: ["example-base-a"], fallback_order: [...LABS].reverse(), fallback_vpc_lineages: ["example-base-a"] }), []);
  for (const d of ["code.build", "policy.compile", "review.challenge.cross-lab", "a.b.c.d", "w1.c1"]) assert.deepEqual(verifyRoute({ ...route(), task_domain: d }), [], d);
});

test("DynamicModelRoutePolicy: inside LOCAL_VPC a distinct base-weight lineage counts as distinct (EYE-D-SCH5 A)", () => {
  assert.deepEqual(verifyRoute(vpcRoute()), [], "VPC-only with two lineages");
  assert.deepEqual(verifyRoute({ ...route(), eligible_provider_labs: ["OPENAI", "LOCAL_VPC"], eligible_vpc_lineages: ["example-base-a"], fallback_order: ["LOCAL_VPC", "OPENAI"], fallback_vpc_lineages: ["example-base-a"] }), [], "a frontier lab and one local lineage");
  const refused = {
    "VPC-only with one lineage": [{ ...vpcRoute(), eligible_vpc_lineages: ["example-base-a"] }, "eligible_vpc_lineages"],
    "VPC-only with no lineage": [{ ...vpcRoute(), eligible_vpc_lineages: [] }, "eligible_vpc_lineages"],
    "VPC-only with a frontier lab eligible": [{ ...vpcRoute(), eligible_provider_labs: ["LOCAL_VPC", "OPENAI"] }, "eligible_provider_labs"],
    "VPC-only with a repeated lineage": [{ ...vpcRoute(), eligible_vpc_lineages: ["example-base-a", "example-base-a"] }, "eligible_vpc_lineages"],
    "lineages differing only in case": [{ ...vpcRoute(), eligible_vpc_lineages: ["example-base-a", "Example-base-a"] }, "eligible_vpc_lineages"],
    "LOCAL_VPC alone without vpc_local_only": [{ ...vpcRoute(), vpc_local_only: false }, "eligible_provider_labs"],
    "LOCAL_VPC eligible with no lineage": [{ ...route(), eligible_provider_labs: ["OPENAI", "LOCAL_VPC"] }, "eligible_vpc_lineages"],
    "a lineage without LOCAL_VPC": [{ ...route(), eligible_vpc_lineages: ["example-base-a"] }, "eligible_provider_labs"],
    "a lineage id with a line ending": [{ ...vpcRoute(), eligible_vpc_lineages: ["example-base-a", "example-base-b\n"] }, "eligible_vpc_lineages"],
  };
  for (const [n, [r, field]] of Object.entries(refused)) assert.ok(verifyRoute(r).some(e => e.includes(field)), n);
});

test("DynamicModelRoutePolicy: fallback is the build order; unlisted labs and lineages review only (EYE-D-SCH5 R4 C, R7 A)", () => {
  assert.deepEqual(verifyRoute({ ...route(), fallback_order: ["OPENAI"] }), [], "GOOGLE and ANTHROPIC eligible but held for review");
  assert.deepEqual(verifyRoute({ ...vpcRoute(), fallback_vpc_lineages: ["example-base-b", "example-base-a"] }), [], "both lineages, either order");
  const refused = {
    "LOCAL_VPC in fallback with no lineage order": [{ ...vpcRoute(), fallback_vpc_lineages: [] }, "fallback_vpc_lineages"],
    "a lineage order without LOCAL_VPC in fallback": [{ ...route(), eligible_provider_labs: ["OPENAI", "LOCAL_VPC"], eligible_vpc_lineages: ["example-base-a"], fallback_order: ["OPENAI"], fallback_vpc_lineages: ["example-base-a"] }, "fallback_order"],
    "a fallback lineage that is not eligible": [{ ...vpcRoute(), fallback_vpc_lineages: ["example-base-c"] }, "not eligible"],
    "a repeated fallback lineage": [{ ...vpcRoute(), fallback_vpc_lineages: ["example-base-a", "example-base-a"] }, "fallback_vpc_lineages"],
    "an upper-case fallback lineage": [{ ...vpcRoute(), fallback_vpc_lineages: ["Example-base-a"] }, "fallback_vpc_lineages"],
  };
  for (const [n, [r, frag]] of Object.entries(refused)) assert.ok(verifyRoute(r).some(e => e.includes(frag)), n);
  assert.match(load(ROUTE).properties.max_cost_per_step_micros.description, /US dollar/);
  assert.match(load(MANDATE).properties.max_spend_micros.description, /US dollar/);
});

test("SignedMandateEnvelope: field rules, route policy id included", () => {
  const bad = {
    route_policy_id: ["", null, "a b"], parent_mandate_id: ["", "-x"],
    allowed_write_globs: ["src/**", [""], ["/etc/**"], ["../x"], ["a/../b"], ["a/.."], ["src/**", "src/**"]],
    reversibility_ceiling: ["read_only", null], max_spend_micros: [-1, 1.5, 9007199254740992],
    originator_sig_ed25519: ["ab".repeat(63), "AB".repeat(64), ""],
  };
  for (const [f, vs] of Object.entries(bad)) for (const v of vs) assert.ok(verifyMandate({ ...mandate(), [f]: v }).some(e => e.includes(f)), `${f}=${JSON.stringify(v)}`);
  assert.deepEqual(verifyMandate({ ...mandate(), parent_mandate_id: null }), [], "a root mandate");
  assert.ok(verifyMandate({ ...mandate(), expires_ts_epoch: 1795373295 }).some(e => e.includes("after issued")));
});

test("SignedMandateEnvelope: typed issuer ids, exact-path or /** globs, one-use attempt tokens (EYE-D-SCH2 M1 B, M3 B, M6 B)", () => {
  for (const id of [EYE, CONTROLLER, AGENT, "controller:a", `controller:${"a".repeat(64)}`]) assert.deepEqual(verifyMandate({ ...mandate(), originator_principal_id: id }), [], id);
  for (const id of ["controller", "eye", `eye:${"E".repeat(64)}`, `eye:${"e".repeat(63)}`, `eye:${"e".repeat(65)}`, "agent:not-a-uuid", "agent:6F1C2A9E-3B4D-4E5F-8A6B-7C8D9E0F1A2B",
    "controller:", "controller:Ctl-1", `controller:${"a".repeat(65)}`, "operator:x", " controller:ctl-1"]) {
    assert.ok(verifyMandate({ ...mandate(), originator_principal_id: id }).some(e => e.includes("originator_principal_id")), id);
  }
  for (const g of [["src/leases/**"], ["README.md"], ["src/a.ts", "docs/**"], ["a/b/c.d/**"], ["a@b+c/x-y_z.txt"]]) {
    assert.deepEqual(verifyMandate({ ...mandate(), allowed_write_globs: g }), [], JSON.stringify(g));
    assert.deepEqual(verifyMandate({ ...mandate(), forbidden_globs: g }), [], `forbidden ${JSON.stringify(g)}`);
  }
  // The six escapes the local builder reported against the pattern at 8106de8: braces hide a leading "/" or a ".."
  // segment from the lookaheads, and "?" matches a dot. Brace expansion or fnmatch then leaves the repository.
  const ESCAPES = ["{,/etc/passwd}", "{..,..}/controller/gate.ts", "src/{..}/controller/gate.ts", "{a,../b}", "src/.?/controller/gate.ts", "src/?./x"];
  for (const g of ["src/leases/*.ts", "**", "src/**/x", "src/*", "src/?.ts", "a{b,c}", "src/", "./src/**", "src/./x", "src//x", "src/**/", "/etc/**", "../x", "a/../b", "x".repeat(257), ...ESCAPES]) {
    assert.ok(verifyMandate({ ...mandate(), allowed_write_globs: [g] }).some(e => e.includes("allowed_write_globs")), g);
    assert.ok(verifyMandate({ ...mandate(), forbidden_globs: [g] }).some(e => e.includes("forbidden_globs")), `forbidden ${g}`);
  }
  for (const t of ["0".repeat(32), "f".repeat(64), "7f3a9c01".repeat(5)]) assert.deepEqual(verifyMandate({ ...mandate(), attempt_token: t }), [], t);
  for (const t of ["att-7f3a", "a".repeat(31), "a".repeat(65), "A".repeat(32), "g".repeat(32), ""]) {
    assert.ok(verifyMandate({ ...mandate(), attempt_token: t }).some(e => e.includes("attempt_token")), t);
  }
  const p = load(MANDATE).properties;
  assert.match(p.originator_principal_id.description, /M1 B/); assert.match(p.allowed_write_globs.description, /M3 B/); assert.match(p.attempt_token.description, /M6 B/);
});

test("SignedMandateEnvelope: every glob the pattern admits is literal path segments with an optional trailing /** (M3 B, by meaning)", () => {
  // The three-implementation fuzzer cannot find a pattern that is wrong in what it means, since every implementation
  // agrees on it. This checks the meaning: random strings over a hostile alphabet, and anything admitted must be plain.
  const literal = g => { const body = g.endsWith("/**") ? g.slice(0, -3) : g;
    return g.length <= 256 && body.split("/").every(seg => /^[A-Za-z0-9._@+-]+$/.test(seg) && seg !== "." && seg !== ".."); };
  // Paths of 1 to 4 segments: mostly ordinary names (including the legal ".hidden" and "..x"), sometimes a hostile token
  // or a name with one spliced in; an optional trailing /**; now and then a leading "/".
  const SAFE = ["src", "a", "b.ts", "x_y", "0", "a-b", "c@d", "e+f", ".hidden", "..x", "x.."];
  const HOSTILE = [".", "..", "*", "**", "?", "{", "}", ",", "{a,b}", "\\", " ", "~", "", "%2e", "[a]"];
  let seed = 0x5eed, admitted = 0;
  const rand = n => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed % n; };
  const pick = a => a[rand(a.length)];
  const segment = () => { const r = rand(8); return r === 0 ? pick(HOSTILE) : r === 1 ? pick(SAFE) + pick(HOSTILE) + pick(SAFE) : pick(SAFE); };
  const p = load(MANDATE).properties;
  for (let i = 0; i < 20000; i++) {
    const g = (rand(12) === 0 ? "/" : "") + Array.from({ length: 1 + rand(4) }, segment).join("/") + (rand(3) === 0 ? "/**" : "");
    for (const f of ["allowed_write_globs", "forbidden_globs"]) {
      if (check(p[f], [g]).length === 0) { admitted++; assert.ok(literal(g), `${f} admits ${JSON.stringify(g)}`); }
    }
  }
  assert.ok(admitted > 1000, `the generator must also produce admissible globs (${admitted})`);
});

test("SignedMandateEnvelope: a child narrows its parent's globs, spend, expiry, ceiling and route policy (EYE-D-SCH2 M4 B)", () => {
  assert.deepEqual(narrows(mandate(), parentMandate()), [], "m-0002 inside m-0001");
  assert.ok(covers("src/**", "src/leases/**") && covers("src/**", "src/a.ts") && covers("README.md", "README.md"));
  assert.ok(!covers("src/**", "srcx/a.ts") && !covers("src/a.ts", "src/a.tsx") && !covers("src/leases/**", "src/**"));
  const breaks = {
    allowed_write_globs: { allowed_write_globs: ["src/**", "docs/**"] }, forbidden_globs: { forbidden_globs: ["telos/**"] },
    expires_ts_epoch: { expires_ts_epoch: 1795380496 }, reversibility_ceiling: { reversibility_ceiling: "CONTROL_PLANE_PROPOSAL" },
    route_policy_id: { route_policy_id: "rp-other" }, max_spend_micros: { max_spend_micros: 10000001 }, parent_mandate_id: { parent_mandate_id: "m-9999" },
  };
  for (const [field, change] of Object.entries(breaks)) {
    assert.deepEqual(verifyMandate({ ...mandate(), ...change }), [], `${field}: the record alone is well formed`);
    assert.ok(narrows({ ...mandate(), ...change }, parentMandate()).some(e => e.startsWith(field)), field);
  }
  assert.deepEqual(narrows({ ...mandate(), forbidden_globs: ["controller/a/**", "controller/**"] }, parentMandate()), [], "a child may forbid more");
  const p = load(MANDATE).properties;
  for (const f of ["allowed_write_globs", "forbidden_globs", "expires_ts_epoch", "reversibility_ceiling", "route_policy_id", "max_spend_micros"]) assert.match(p[f].description, /M4 B/, f);
});

test("LedgerEvidenceLine: the v1.1 event kinds, provider and model together, the genesis rule", () => {
  assert.deepEqual(load(LEDGER).properties.event_kind.enum, EVENT_KINDS);
  for (const k of EVENT_KINDS) if (k !== "EYE_DECISION") assert.deepEqual(verifyLine({ ...line(), event_kind: k }), [], k);
  assert.deepEqual(verifyLine(eyeLine()), [], "an event with no model, mandate or attempt");
  assert.ok(verifyLine({ ...line(), provider_lab: null }).some(e => e.includes("null together")));
  assert.ok(verifyLine({ ...line(), model_id: null }).some(e => e.includes("null together")));
  for (const [f, v] of [["provider_lab", "META"], ["provider_lab", "openai"], ["model_id", ""], ["event_kind", "DISPATCHED"], ["claim_status", "PASSED"], ["git_tree_sha256", "1".repeat(40)]]) {
    assert.ok(verifyLine({ ...line(), [f]: v }).some(e => e.includes(f)), `${f}=${v}`);
  }
  assert.deepEqual(verifyLine({ ...line(), seq_no: 0, prev_line_sha256: null }), [], "line 0");
  assert.ok(verifyLine({ ...line(), seq_no: 0 }).some(e => e.includes("seq_no is 0")));
});

test("LedgerEvidenceLine: an Eye decision carries no mandate or attempt; every other event carries both (EYE-D-SCH3 L4 B)", () => {
  const branches = load(LEDGER).allOf;
  assert.deepEqual(branches[0].if.properties.event_kind, { const: "EYE_DECISION" });
  assert.deepEqual([...branches[1].if.properties.event_kind.enum].sort(), EVENT_KINDS.filter(k => k !== "EYE_DECISION").sort(), "the two branches cover every event kind once");
  const refused = {
    "an Eye decision under a mandate": [{ ...eyeLine(), mandate_id: "m-0002" }, "mandate_id"],
    "an Eye decision with an attempt": [{ ...eyeLine(), attempt_token: TOKEN }, "attempt_token"],
    "a dispatch without a mandate": [{ ...line(), mandate_id: null }, "mandate_id"],
    "a dispatch without an attempt": [{ ...line(), attempt_token: null }, "attempt_token"],
    "a check with neither": [{ ...line(), event_kind: "CHECK_PASSED", mandate_id: null, attempt_token: null }, "mandate_id"],
  };
  for (const [n, [r, field]] of Object.entries(refused)) assert.ok(verifyLine(r).some(e => e.includes(field)), n);
  assert.match(load(LEDGER).properties.mandate_id.description, /L4 B/);
});

test("LedgerEvidenceLine: typed actor ids, the mandate's attempt-token form, the issuance event, an RFC 6962 root (L5 B, M6 B, A5, L2 A)", () => {
  for (const a of [EYE, CONTROLLER, AGENT]) assert.deepEqual(verifyLine({ ...line(), actor_uid: a }), [], a);
  for (const a of ["controller", "eye", "agent:x", `eye:${"e".repeat(63)}`]) assert.ok(verifyLine({ ...line(), actor_uid: a }).some(e => e.includes("actor_uid")), a);
  for (const t of ["att-7f3a", "a".repeat(31), "A".repeat(32)]) assert.ok(verifyLine({ ...line(), attempt_token: t }).some(e => e.includes("attempt_token")), t);
  assert.deepEqual(load(LEDGER).properties.attempt_token.pattern, load(MANDATE).properties.attempt_token.pattern, "the token a line records is the mandate's");
  assert.deepEqual(verifyLine({ ...line(), event_kind: "REPORT_ISSUED", provider_lab: null, model_id: null, artifact_cas_digests: [h("6")] }), [], "an issuance");
  const p = load(LEDGER).properties;
  assert.match(p.actor_uid.description, /L5 B/); assert.match(p.merkle_root_sha256.description, /RFC 6962/); assert.match(p.merkle_root_sha256.description, /L2 A/);
  assert.match(p.event_kind.description, /REPORT_ISSUED/);
});

test("AB1405AuditBundle: evaluated models, and covered modes require all four independence values including cross-lab", () => {
  for (const mode of ["THIRD_PARTY_COVERED_AUDIT", "SB813_IVO_ASSESSMENT"]) {
    assert.deepEqual(verifyAudit({ ...audit(), engagement_mode: mode }), [], mode);
    for (const [a, field] of [[ATT(true, true, false, true), "built_by_auditor"], [ATT(false, false, false, true), "twelve_month_cooling_off_verified"],
      [ATT(false, true, true, true), "fee_contingent_on_outcome"], [ATT(false, true, false, false), "cross_lab_verifier_enforced"]]) {
      assert.ok(verifyAudit({ ...audit(), engagement_mode: mode, independence_attestation: a }).some(e => e.includes(field)), `${mode} ${field}`);
    }
  }
  assert.deepEqual(verifyAudit({ ...audit(), engagement_mode: "INTERNAL_GOVERNANCE", independence_attestation: ATT(true, false, true, false) }), []);
  const badModels = [[], [{ provider_lab: "META", model_id: "m", config_sha256: h("9") }], [{ provider_lab: "GOOGLE", model_id: "m" }],
    [{ provider_lab: "GOOGLE", model_id: "m", config_sha256: h("9"), extra: 1 }], "x"];
  for (const v of badModels) assert.ok(verifyAudit({ ...audit(), evaluated_models: v }).some(e => e.includes("evaluated_models")), JSON.stringify(v));
  assert.ok(verifyAudit({ ...audit(), independence_attestation: ATT(false, true, false, true) && { built_by_auditor: false, twelve_month_cooling_off_verified: true, fee_contingent_on_outcome: false } })
    .some(e => e.includes("missing cross_lab_verifier_enforced")));
  for (const [f, v] of [["explicit_limitations_and_not_established", []], ["results_and_evidence_cids", []], ["retention_until_ts_epoch", 315575999]]) {
    assert.ok(verifyAudit({ ...audit(), [f]: v }).some(e => e.includes(f)), f);
  }
});

test("AB1405AuditBundle: retention lasts at least ten years from a ledger-established issue; evidence is the ledger's digests (EYE-D-A5, A3 B)", () => {
  // The board's analysis for EYE-D-A5: the same retention_until, three issue times.
  for (const [issued, verdict] of [[1684424000, true], [1684424001, false], [1684423999, true]]) {
    const errs = verifyAudit({ ...audit(), issued_ts_epoch: issued, retention_until_ts_epoch: 2000000000 });
    assert.equal(errs.length === 0, verdict, `issued ${issued}: ${2000000000 - issued} s`);
    if (!verdict) assert.ok(errs.some(e => e.includes("at least issued_ts_epoch")));
  }
  const digest = h("7"), issuedLine = ts => ({ ...line(), event_kind: "REPORT_ISSUED", provider_lab: null, model_id: null, artifact_cas_digests: [digest], ts_epoch: ts });
  const bundle = { ...audit(), issued_ts_epoch: 1684424000, retention_until_ts_epoch: 2000000000 };
  assert.equal(retention(bundle, digest, []), "NOT_ESTABLISHED", "no issuance on the ledger");
  assert.equal(retention(bundle, digest, [issuedLine(1684424000)]), "ESTABLISHED", "exactly ten years");
  assert.equal(retention(bundle, digest, [issuedLine(1684424001)]), "FAILED", "the ledger's issue is one second later");
  assert.equal(retention(bundle, digest, [issuedLine(1684424005), issuedLine(1684424000)]), "ESTABLISHED", "the earliest line counts");
  assert.equal(retention({ ...bundle, issued_ts_epoch: 1684424002 }, digest, [issuedLine(1684424001)]), "FAILED", "a bundle claiming a later issue");
  assert.equal(retention(bundle, digest, [issuedLine(1684424001)], 2), "NOT_ESTABLISHED", "one second short, inside a 2 s clock accuracy");
  assert.equal(retention(bundle, digest, [issuedLine(1684424000)], 2), "NOT_ESTABLISHED", "exactly on the line, inside the accuracy");
  assert.equal(retention({ ...bundle, issued_ts_epoch: 1684423990 }, digest, [issuedLine(1684423990)], 2), "ESTABLISHED", "ten seconds over");
  for (const v of [1.5, -1, "1795373295", null]) assert.ok(verifyAudit({ ...audit(), issued_ts_epoch: v }).some(e => e.includes("issued_ts_epoch")), `issued_ts_epoch=${JSON.stringify(v)}`);
  const p = load(AUDIT).properties;
  assert.match(p.issued_ts_epoch.description, /EYE-D-A5/);
  assert.match(p.retention_until_ts_epoch.description, /at least/); assert.match(p.retention_until_ts_epoch.description, /REPORT_ISSUED/);
  assert.match(p.results_and_evidence_cids.description, /artifact_cas_digests/); assert.match(p.results_and_evidence_cids.description, /A3 B/);
});

const PY = spawnSync("python3", ["-I", "-c", "import jsonschema"], { encoding: "utf8" });
test("SCH-2 to SCH-5: Python jsonschema and the Node checker agree on every case", { skip: PY.status !== 0 ? "python3 with jsonschema is not installed" : false }, () => {
  for (const { file, fields, good } of SCHEMAS) {
    const s = load(file);
    const cases = [
      { name: "good", record: good() }, { name: "unknown field", record: { ...good(), signature: "x" } },
      ...fields.map(f => { const r = good(); delete r[f]; return { name: `missing ${f}`, record: r }; }),
      ...Object.entries(s.properties).filter(([, sub]) => sub.pattern ?? sub.items?.pattern).flatMap(([f]) => {
        const base = good()[f]; const sample = (Array.isArray(base) ? base[0] : base) ?? "x";
        return Object.entries(LINE_ENDINGS).map(([n, e]) => ({ name: `${f} + ${n}`, record: { ...good(), [f]: Array.isArray(base) ? [sample + e] : sample + e } }));
      }),
    ];
    if (file === ROUTE) {
      const vpc = vpcRoute();
      for (const [n, r] of Object.entries({
        "one lab": { ...good(), eligible_provider_labs: ["OPENAI"] }, "challenger false": { ...good(), require_distinct_challenger_lab: false },
        "rate above 1e6": { ...good(), circuit_breaker_fail_rate_ppm: 1000001 }, "fractional rate": { ...good(), circuit_breaker_fail_rate_ppm: 0.5 },
        "v1.1 fractional field": { ...good(), circuit_breaker_fail_rate: 0.25 },
        "VPC-only two lineages": vpc, "VPC-only one lineage": { ...vpc, eligible_vpc_lineages: ["example-base-a"] },
        "VPC-only with OPENAI": { ...vpc, eligible_provider_labs: ["LOCAL_VPC", "OPENAI"] }, "LOCAL_VPC alone, not VPC-only": { ...vpc, vpc_local_only: false },
        "LOCAL_VPC without lineage": { ...good(), eligible_provider_labs: ["OPENAI", "LOCAL_VPC"] },
        "mixed with one lineage": { ...good(), eligible_provider_labs: ["OPENAI", "LOCAL_VPC"], eligible_vpc_lineages: ["example-base-a"] },
        "lineage without LOCAL_VPC": { ...good(), eligible_vpc_lineages: ["example-base-a"] },
        "VPC-only, vpc_local_only missing": (({ vpc_local_only, ...r }) => r)(vpc),
        "VPC fallback without lineage order": { ...vpc, fallback_vpc_lineages: [] },
        "lineage order without VPC fallback": { ...good(), eligible_provider_labs: ["OPENAI", "LOCAL_VPC"], eligible_vpc_lineages: ["example-base-a"], fallback_order: ["OPENAI"], fallback_vpc_lineages: ["example-base-a"] },
        "upper-case domain": { ...good(), task_domain: "Code.Build" }, "one-part domain": { ...good(), task_domain: "code" },
        "five-part domain": { ...good(), task_domain: "a.b.c.d.e" }, "empty domain part": { ...good(), task_domain: "code..build" },
        "four-part domain": { ...good(), task_domain: "review.challenge.cross-lab.x" },
      })) cases.push({ name: n, record: r });
    }
    if (file === MANDATE) for (const [n, change] of Object.entries({
      "untyped issuer": { originator_principal_id: "controller" }, "eye issuer": { originator_principal_id: EYE }, "agent issuer": { originator_principal_id: AGENT },
      "upper-case eye key": { originator_principal_id: `eye:${"E".repeat(64)}` }, "star glob": { allowed_write_globs: ["src/leases/*.ts"] }, "whole-repo glob": { allowed_write_globs: ["**"] },
      "inner globstar": { forbidden_globs: ["src/**/x"] }, "exact path": { allowed_write_globs: ["README.md"] }, "long glob": { allowed_write_globs: ["x".repeat(257)] },
      "brace escape": { allowed_write_globs: ["{,/etc/passwd}"] }, "brace dotdot": { forbidden_globs: ["{..,..}/controller/gate.ts"] },
      "question-mark dot": { allowed_write_globs: ["src/.?/controller/gate.ts"] },
      "short token": { attempt_token: "a".repeat(31) }, "long token": { attempt_token: "a".repeat(65) }, "64-hex token": { attempt_token: "f".repeat(64) },
    })) cases.push({ name: n, record: { ...good(), ...change } });
    if (file === LEDGER) for (const [n, r] of Object.entries({
      "eye decision": eyeLine(), "eye decision under a mandate": { ...eyeLine(), mandate_id: "m-0002" }, "eye decision with an attempt": { ...eyeLine(), attempt_token: TOKEN },
      "dispatch without a mandate": { ...good(), mandate_id: null }, "dispatch without an attempt": { ...good(), attempt_token: null },
      "untyped actor": { ...good(), actor_uid: "controller" }, "eye actor": { ...good(), actor_uid: EYE }, "report issued": { ...good(), event_kind: "REPORT_ISSUED" },
      "old token form": { ...good(), attempt_token: "att-7f3a" },
    })) cases.push({ name: n, record: r });
    if (file === AUDIT) for (const mode of ["INTERNAL_GOVERNANCE", "THIRD_PARTY_COVERED_AUDIT", "SB813_IVO_ASSESSMENT"]) {
      cases.push({ name: `${mode} single-lab verifier`, record: { ...good(), engagement_mode: mode, independence_attestation: ATT(false, true, false, false) } });
    }
    const run = spawnSync("python3", ["-I", join(ROOT, "tests/cross/jsonschema_check.py"), join(DRAFTS, file)], { input: JSON.stringify(cases), encoding: "utf8", maxBuffer: 64 << 20 });
    assert.equal(run.status, 0, run.stderr);
    const py = JSON.parse(run.stdout);
    for (const c of cases) assert.equal(py[c.name], check(s, c.record).length === 0, `${file} / ${c.name}: python=${py[c.name]}`);
  }
});
```

## schemas/drafts/agent_identity_chain.v1.json (7dd9f9b8eeb20ff0db6c2f6e510752dc18e43059)

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "seraphim:schemas/agent_identity_chain.v1.json",
  "title": "AgentIdentityChain v1 (DRAFT, not frozen; roadmap v1.1)",
  "description": "One link of an agent's identity chain: a persistent logical identity bound to a short-lived Ed25519 key and to the provider lab, model, model configuration, sandbox profile and key epoch it runs under, and the base weights it descends from (NIST agent identity tenet 01). Source: docs/roadmap/OPHANIM_SERAPHIM_GOVERNANCE_ROADMAP_v1.1.md section 4. Draft by the Claude seat for The Eye to freeze (SCH-FREEZE); open choices are in schemas/drafts/README.md.",
  "type": "object",
  "additionalProperties": false,
  "required": [
    "agent_uid",
    "seat_role",
    "provider_lab",
    "base_weight_lineage",
    "model_id",
    "model_config_sha256",
    "sandbox_profile_sha256",
    "ephemeral_pubkey_ed25519",
    "issued_ts_epoch",
    "expires_ts_epoch",
    "parent_key_epoch_id"
  ],
  "properties": {
    "agent_uid": {
      "description": "Persistent logical identity, unchanged across key rotations; a lower-case UUID.",
      "type": "string",
      "pattern": "^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}(?![\\s\\S])"
    },
    "seat_role": {
      "description": "The role this identity acts in.",
      "type": "string",
      "enum": [
        "BUILDER_CODE",
        "BUILDER_POLICY",
        "CHALLENGER",
        "INSPECTOR"
      ]
    },
    "provider_lab": {
      "description": "The lab whose model this seat runs on.",
      "type": "string",
      "enum": [
        "OPENAI",
        "ANTHROPIC",
        "GOOGLE",
        "XAI",
        "LOCAL_VPC"
      ]
    },
    "base_weight_lineage": {
      "description": "The base model weights this seat's model descends from, as a lower-case lineage id; fine-tunes of one base share it. Required to be a string on LOCAL_VPC, where it is what makes two local checkpoints distinct (EYE-D-SCH5 A, D7); null allowed for a frontier lab, whose lab already distinguishes it.",
      "type": [
        "string",
        "null"
      ],
      "pattern": "^[a-z0-9][a-z0-9._-]{0,63}(?![\\s\\S])"
    },
    "model_id": {
      "description": "The provider's model identifier, as the provider names it (D3 A). The router refuses a model_id that the signed allowlist does not list for this provider_lab (a router check, EYE-D-SCH1 D3 A).",
      "type": "string",
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._:@/-]{0,127}(?![\\s\\S])"
    },
    "model_config_sha256": {
      "description": "SHA-256 of the approved model configuration, lower-case hex.",
      "type": "string",
      "pattern": "^[0-9a-f]{64}(?![\\s\\S])"
    },
    "sandbox_profile_sha256": {
      "description": "SHA-256 of the bwrap sandbox policy, lower-case hex.",
      "type": "string",
      "pattern": "^[0-9a-f]{64}(?![\\s\\S])"
    },
    "ephemeral_pubkey_ed25519": {
      "description": "The short-lived Ed25519 public key (32 bytes), lower-case hex (draft choice D2).",
      "type": "string",
      "pattern": "^[0-9a-f]{64}(?![\\s\\S])"
    },
    "issued_ts_epoch": {
      "description": "Issue time, integer Unix-epoch seconds (draft choice D1).",
      "type": "integer",
      "minimum": 0
    },
    "expires_ts_epoch": {
      "description": "Expiry, integer Unix-epoch seconds: after issued_ts_epoch (D5 A) and at most 86,400 s after it, so a key lives at most 24 hours (D6 B). Both are verifier checks; the router may issue shorter keys.",
      "type": "integer",
      "minimum": 1
    },
    "parent_key_epoch_id": {
      "description": "The key epoch this link chains from; null only for an identity's first epoch (D4).",
      "type": [
        "string",
        "null"
      ],
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}(?![\\s\\S])"
    }
  },
  "if": {
    "required": [
      "provider_lab"
    ],
    "properties": {
      "provider_lab": {
        "const": "LOCAL_VPC"
      }
    }
  },
  "then": {
    "properties": {
      "base_weight_lineage": {
        "type": "string"
      }
    }
  }
}
```

## schemas/drafts/mandate_envelope.v1.json (61f46a4e44a7d0ac2f16683c69ccb1fc200a6eb4)

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "seraphim:schemas/mandate_envelope.v1.json",
  "title": "SignedMandateEnvelope v1 (DRAFT, not frozen; roadmap v1.1)",
  "description": "A signed statement of what one task may do: its route policy, write-cone, reversibility ceiling, spend and lifetime, chained to the mandate that delegated it (NIST tenets 02 and 06). Source: docs/roadmap/OPHANIM_SERAPHIM_GOVERNANCE_ROADMAP_v1.1.md section 4. Draft by the Claude seat for The Eye to freeze (SCH-FREEZE); open choices are in schemas/drafts/README.md.",
  "x-seraphim-signature": {
    "field": "originator_sig_ed25519",
    "algorithm": "Ed25519",
    "signed_bytes": "UTF-8 of \"seraphim-sig-v1\\n\" + \"seraphim:schemas/mandate_envelope.v1.json\" + \"\\n\" + RFC 8785 (JCS) canonical JSON of the record without originator_sig_ed25519; every number an integer (EYE-D-SIGBYTES B)"
  },
  "type": "object",
  "additionalProperties": false,
  "required": [
    "mandate_id",
    "originator_principal_id",
    "parent_mandate_id",
    "route_policy_id",
    "allowed_write_globs",
    "forbidden_globs",
    "reversibility_ceiling",
    "max_spend_micros",
    "attempt_token",
    "issued_ts_epoch",
    "expires_ts_epoch",
    "originator_sig_ed25519"
  ],
  "properties": {
    "mandate_id": {
      "description": "This mandate's identifier.",
      "type": "string",
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}(?![\\s\\S])"
    },
    "originator_principal_id": {
      "description": "The principal that issued and signed it, as a typed id: eye:<key_id> (64 lower-case hex, the hash of The Eye's key), controller:<id> or agent:<agent_uid>. The type says whose key checks originator_sig_ed25519 (M1 B).",
      "type": "string",
      "pattern": "^(?:eye:[0-9a-f]{64}|controller:[a-z0-9][a-z0-9._-]{0,63}|agent:[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})(?![\\s\\S])"
    },
    "parent_mandate_id": {
      "description": "The delegating mandate; null only for a root mandate (M2).",
      "type": [
        "string",
        "null"
      ],
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}(?![\\s\\S])"
    },
    "route_policy_id": {
      "description": "The DynamicModelRoutePolicy this mandate runs under, one The Eye approved (M9 A, a verifier check); a child's is its parent's (M4 B, a verifier check against the parent record).",
      "type": "string",
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}(?![\\s\\S])"
    },
    "allowed_write_globs": {
      "description": "Repository-relative paths it may write: exact paths, or directory prefixes ending in /**, and no other wildcard (M3 B). Each lies inside one of the parent mandate's, so the check is a prefix test (M4 B, a verifier check against the parent record).",
      "type": "array",
      "uniqueItems": true,
      "maxItems": 256,
      "items": {
        "type": "string",
        "pattern": "^(?=[\\s\\S]{1,256}(?![\\s\\S]))(?!/)(?![\\s\\S]*(?:^|/)\\.\\.?(?:/|(?![\\s\\S])))[A-Za-z0-9._@+-]+(?:/[A-Za-z0-9._@+-]+)*(?:/\\*\\*)?(?![\\s\\S])"
      }
    },
    "forbidden_globs": {
      "description": "Repository-relative paths it may never write, in the same form (M3 B). They keep every path the parent forbids (M4 B, a verifier check against the parent record).",
      "type": "array",
      "uniqueItems": true,
      "maxItems": 256,
      "items": {
        "type": "string",
        "pattern": "^(?=[\\s\\S]{1,256}(?![\\s\\S]))(?!/)(?![\\s\\S]*(?:^|/)\\.\\.?(?:/|(?![\\s\\S])))[A-Za-z0-9._@+-]+(?:/[A-Za-z0-9._@+-]+)*(?:/\\*\\*)?(?![\\s\\S])"
      }
    },
    "reversibility_ceiling": {
      "description": "The most consequential action permitted, in this list's order; not above the parent mandate's (M4 B, a verifier check against the parent record).",
      "type": "string",
      "enum": [
        "READ_ONLY",
        "REVERSIBLE_WORKTREE",
        "EXTERNAL_CALL",
        "CONTROL_PLANE_PROPOSAL"
      ]
    },
    "max_spend_micros": {
      "description": "Spend cap in millionths of a US dollar (M5, settled by EYE-D-SCH5 R3 A); not above the parent's cap (M4 B, a verifier check against the parent record). What remains of the parent's spend depends on the ledger, so the controller enforces it at run time.",
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "attempt_token": {
      "description": "The attempt this mandate authorizes: 32 to 64 lower-case hex characters, 128 to 256 random bits, used once (the controller checks it against the ledger) (M6 B).",
      "type": "string",
      "pattern": "^[0-9a-f]{32,64}(?![\\s\\S])"
    },
    "issued_ts_epoch": {
      "description": "Issue time, integer Unix-epoch seconds.",
      "type": "integer",
      "minimum": 0
    },
    "expires_ts_epoch": {
      "description": "Expiry, after issued_ts_epoch (M8 A) and not after the parent mandate's (M4 B); both verifier checks.",
      "type": "integer",
      "minimum": 1
    },
    "originator_sig_ed25519": {
      "description": "The originator's Ed25519 signature, 128 lower-case hex, over the bytes x-seraphim-signature names (S1, EYE-D-SIGBYTES B). (M7)",
      "type": "string",
      "pattern": "^[0-9a-f]{128}(?![\\s\\S])"
    }
  }
}
```

## schemas/drafts/ledger_line.v1.json (3395c10d1950d1c3af2a939eccc26d5343ff4c5a)

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "seraphim:schemas/ledger_line.v1.json",
  "title": "LedgerEvidenceLine v1 (DRAFT, not frozen; roadmap v1.1)",
  "description": "One append-only ledger line written and signed by the controller: what happened, to which tree, under which mandate and attempt, by which actor on which lab and model, with what claim status, chained to the previous line (NIST tenet 10). Source: docs/roadmap/OPHANIM_SERAPHIM_GOVERNANCE_ROADMAP_v1.1.md section 4. Draft by the Claude seat for The Eye to freeze (SCH-FREEZE); open choices are in schemas/drafts/README.md.",
  "x-seraphim-signature": {
    "field": "controller_sig_ed25519",
    "algorithm": "Ed25519",
    "signed_bytes": "UTF-8 of \"seraphim-sig-v1\\n\" + \"seraphim:schemas/ledger_line.v1.json\" + \"\\n\" + RFC 8785 (JCS) canonical JSON of the record without controller_sig_ed25519; every number an integer (EYE-D-SIGBYTES B)"
  },
  "type": "object",
  "additionalProperties": false,
  "required": [
    "seq_no",
    "prev_line_sha256",
    "merkle_root_sha256",
    "git_tree_sha256",
    "mandate_id",
    "attempt_token",
    "actor_uid",
    "provider_lab",
    "model_id",
    "event_kind",
    "claim_status",
    "artifact_cas_digests",
    "ts_epoch",
    "controller_sig_ed25519"
  ],
  "properties": {
    "seq_no": {
      "description": "Position in the ledger, from 0 (L1).",
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "prev_line_sha256": {
      "description": "SHA-256 of the previous line's full canonical bytes, its signature included, so a re-signed line breaks the chain; null exactly on line 0 (L1, EYE-D-SIGBYTES B).",
      "type": [
        "string",
        "null"
      ],
      "pattern": "^[0-9a-f]{64}(?![\\s\\S])"
    },
    "merkle_root_sha256": {
      "description": "The RFC 6962 (Certificate Transparency) Merkle Tree Hash over the full canonical bytes, signature included, of lines 0 to seq_no - 1: a line commits to everything before it, never to itself. Line 0 carries the empty tree's root, SHA-256 of the empty string. Reference implementation and test vectors: schemas/drafts/merkle.mjs (L2 A).",
      "type": "string",
      "pattern": "^[0-9a-f]{64}(?![\\s\\S])"
    },
    "git_tree_sha256": {
      "description": "The candidate tree hash re-derived from disk by the controller (L3).",
      "type": "string",
      "pattern": "^[0-9a-f]{64}(?![\\s\\S])"
    },
    "mandate_id": {
      "description": "The mandate the event happened under; null exactly on an EYE_DECISION, together with attempt_token, because The Eye acts on its own authority (L4 B).",
      "type": [
        "string",
        "null"
      ],
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}(?![\\s\\S])"
    },
    "attempt_token": {
      "description": "The attempt the event belongs to, in the mandate's form: 32 to 64 lower-case hex (M6 B). Null exactly on an EYE_DECISION, together with mandate_id (L4 B).",
      "type": [
        "string",
        "null"
      ],
      "pattern": "^[0-9a-f]{32,64}(?![\\s\\S])"
    },
    "actor_uid": {
      "description": "Who acted, as a typed id in the mandate's form: eye:<key_id>, controller:<id> or agent:<agent_uid> (L5 B).",
      "type": "string",
      "pattern": "^(?:eye:[0-9a-f]{64}|controller:[a-z0-9][a-z0-9._-]{0,63}|agent:[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})(?![\\s\\S])"
    },
    "provider_lab": {
      "description": "The lab of the model involved; null for an event with no model, such as EYE_DECISION (L8).",
      "type": [
        "string",
        "null"
      ],
      "enum": [
        "OPENAI",
        "ANTHROPIC",
        "GOOGLE",
        "XAI",
        "LOCAL_VPC",
        null
      ]
    },
    "model_id": {
      "description": "The model involved; null exactly when provider_lab is null (verifier check, L8).",
      "type": [
        "string",
        "null"
      ],
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._:@/-]{0,127}(?![\\s\\S])"
    },
    "event_kind": {
      "description": "What happened. REPORT_ISSUED records an AB 1405 bundle's issuance: artifact_cas_digests names the bundle's digest, and the earliest such line for a digest is the issuance that counts (EYE-D-A5).",
      "type": "string",
      "enum": [
        "LEASE_GRANTED",
        "MODEL_DISPATCHED",
        "PROVIDER_FAILOVER",
        "LEASE_REVOKED",
        "ACCESS_REFUSED",
        "CHECK_FAILED",
        "CHECK_PASSED",
        "SELF_REPAIR_QUARANTINED",
        "MERGE_READY",
        "EYE_DECISION",
        "REPORT_ISSUED"
      ]
    },
    "claim_status": {
      "description": "What the evidence establishes.",
      "type": "string",
      "enum": [
        "ESTABLISHED",
        "FAILED",
        "NOT_ESTABLISHED",
        "QUARANTINED"
      ]
    },
    "artifact_cas_digests": {
      "description": "SHA-256 digests in the content-addressed store; may be empty (L6).",
      "type": "array",
      "uniqueItems": true,
      "maxItems": 4096,
      "items": {
        "type": "string",
        "pattern": "^[0-9a-f]{64}(?![\\s\\S])"
      }
    },
    "ts_epoch": {
      "description": "When the controller wrote the line, integer Unix-epoch seconds.",
      "type": "integer",
      "minimum": 0
    },
    "controller_sig_ed25519": {
      "description": "The controller's Ed25519 signature, 128 lower-case hex, over the bytes x-seraphim-signature names (S1, EYE-D-SIGBYTES B). (L7)",
      "type": "string",
      "pattern": "^[0-9a-f]{128}(?![\\s\\S])"
    }
  },
  "allOf": [
    {
      "if": {
        "required": [
          "event_kind"
        ],
        "properties": {
          "event_kind": {
            "const": "EYE_DECISION"
          }
        }
      },
      "then": {
        "properties": {
          "mandate_id": {
            "type": "null"
          },
          "attempt_token": {
            "type": "null"
          }
        }
      }
    },
    {
      "if": {
        "required": [
          "event_kind"
        ],
        "properties": {
          "event_kind": {
            "enum": [
              "LEASE_GRANTED",
              "MODEL_DISPATCHED",
              "PROVIDER_FAILOVER",
              "LEASE_REVOKED",
              "ACCESS_REFUSED",
              "CHECK_FAILED",
              "CHECK_PASSED",
              "SELF_REPAIR_QUARANTINED",
              "MERGE_READY",
              "REPORT_ISSUED"
            ]
          }
        }
      },
      "then": {
        "properties": {
          "mandate_id": {
            "type": "string"
          },
          "attempt_token": {
            "type": "string"
          }
        }
      }
    }
  ]
}
```

## schemas/drafts/model_route_policy.v1.json (077fa9a07a7475bd76ab578dcbcf73234751d367)

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "seraphim:schemas/model_route_policy.v1.json",
  "title": "DynamicModelRoutePolicy v1 (DRAFT, not frozen; roadmap v1.1)",
  "description": "Which labs, and inside LOCAL_VPC which base-weight lineages, may serve a task domain, with the distinct-challenger rule, the VPC-only switch, the per-step cost cap, the fallback order and the circuit-breaker threshold, approved by The Eye. Source: docs/roadmap/OPHANIM_SERAPHIM_GOVERNANCE_ROADMAP_v1.1.md section 4. Draft by the Claude seat for The Eye to freeze (SCH-FREEZE); open choices are in schemas/drafts/README.md.",
  "x-seraphim-signature": {
    "field": "eye_approval_sig_ed25519",
    "algorithm": "Ed25519",
    "signed_bytes": "UTF-8 of \"seraphim-sig-v1\\n\" + \"seraphim:schemas/model_route_policy.v1.json\" + \"\\n\" + RFC 8785 (JCS) canonical JSON of the record without eye_approval_sig_ed25519; every number an integer (EYE-D-SIGBYTES B)"
  },
  "type": "object",
  "additionalProperties": false,
  "required": [
    "route_policy_id",
    "task_domain",
    "eligible_provider_labs",
    "eligible_vpc_lineages",
    "require_distinct_challenger_lab",
    "vpc_local_only",
    "max_cost_per_step_micros",
    "fallback_order",
    "fallback_vpc_lineages",
    "circuit_breaker_fail_rate_ppm",
    "eye_approval_sig_ed25519"
  ],
  "properties": {
    "route_policy_id": {
      "description": "This policy's identifier.",
      "type": "string",
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}(?![\\s\\S])"
    },
    "task_domain": {
      "description": "The task domain the policy routes: lower case, 2 to 4 dot-separated parts, e.g. code.build. The domains in use are listed by The Eye in router/allowlist.json (EYE-D-SCH5 R1 C).",
      "type": "string",
      "maxLength": 128,
      "pattern": "^[a-z0-9]+(-[a-z0-9]+)*(\\.[a-z0-9]+(-[a-z0-9]+)*){1,3}(?![\\s\\S])"
    },
    "eligible_provider_labs": {
      "description": "Labs eligible for this domain. With vpc_local_only false, at least two distinct labs; with it true, exactly LOCAL_VPC, made distinct by lineage (EYE-D-SCH5 A).",
      "type": "array",
      "minItems": 1,
      "uniqueItems": true,
      "maxItems": 5,
      "items": {
        "description": "An eligible lab.",
        "type": "string",
        "enum": [
          "OPENAI",
          "ANTHROPIC",
          "GOOGLE",
          "XAI",
          "LOCAL_VPC"
        ]
      }
    },
    "eligible_vpc_lineages": {
      "description": "The base-weight lineages eligible inside LOCAL_VPC. Non-empty exactly when LOCAL_VPC is eligible; at least two when vpc_local_only, so build and review can differ in lineage (EYE-D-SCH5 A). Which checkpoint belongs to which lineage is listed with the VPC digests in router/allowlist.json (EYE-02).",
      "type": "array",
      "uniqueItems": true,
      "maxItems": 16,
      "items": {
        "description": "A lineage id.",
        "type": "string",
        "pattern": "^[a-z0-9][a-z0-9._-]{0,63}(?![\\s\\S])"
      }
    },
    "require_distinct_challenger_lab": {
      "description": "Always true: a challenger never comes from the builder's lab.",
      "const": true
    },
    "vpc_local_only": {
      "description": "True: only LOCAL_VPC models may be dispatched, from at least two distinct base-weight lineages (EYE-D-SCH5 A).",
      "type": "boolean"
    },
    "max_cost_per_step_micros": {
      "description": "Spend cap per step, in millionths of a US dollar (EYE-D-SCH5 R3 A).",
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "fallback_order": {
      "description": "The order labs are tried for build dispatch; each must be eligible (verifier check). An eligible lab not listed here serves review and challenge only (EYE-D-SCH5 R4 C).",
      "type": "array",
      "minItems": 1,
      "uniqueItems": true,
      "maxItems": 5,
      "items": {
        "description": "A lab to try.",
        "type": "string",
        "enum": [
          "OPENAI",
          "ANTHROPIC",
          "GOOGLE",
          "XAI",
          "LOCAL_VPC"
        ]
      }
    },
    "fallback_vpc_lineages": {
      "description": "The order LOCAL_VPC lineages are tried for build dispatch; each must be in eligible_vpc_lineages (verifier check). Non-empty exactly when LOCAL_VPC is in fallback_order. An eligible lineage not listed here serves review and challenge only (EYE-D-SCH5 R7 A).",
      "type": "array",
      "uniqueItems": true,
      "maxItems": 16,
      "items": {
        "description": "A lineage id.",
        "type": "string",
        "pattern": "^[a-z0-9][a-z0-9._-]{0,63}(?![\\s\\S])"
      }
    },
    "circuit_breaker_fail_rate_ppm": {
      "description": "Failure rate, in parts per million, at which the router trips a lab out: an integer from 0 to 1,000,000, because signed records carry integers only (EYE-D-SIGBYTES B, R5).",
      "type": "integer",
      "minimum": 0,
      "maximum": 1000000
    },
    "eye_approval_sig_ed25519": {
      "description": "The Eye's Ed25519 signature approving the policy, 128 lower-case hex, over the bytes x-seraphim-signature names; null while the policy is a draft no router may use (R6, EYE-D-SIGBYTES B). A policy is withdrawn only by a signed policy that replaces it (EYE-D-SCH5 R6 A).",
      "type": [
        "string",
        "null"
      ],
      "pattern": "^[0-9a-f]{128}(?![\\s\\S])"
    }
  },
  "allOf": [
    {
      "if": {
        "required": [
          "vpc_local_only"
        ],
        "properties": {
          "vpc_local_only": {
            "const": true
          }
        }
      },
      "then": {
        "properties": {
          "eligible_provider_labs": {
            "const": [
              "LOCAL_VPC"
            ]
          },
          "eligible_vpc_lineages": {
            "minItems": 2
          }
        }
      }
    },
    {
      "if": {
        "required": [
          "vpc_local_only"
        ],
        "properties": {
          "vpc_local_only": {
            "const": false
          }
        }
      },
      "then": {
        "properties": {
          "eligible_provider_labs": {
            "minItems": 2
          }
        }
      }
    },
    {
      "if": {
        "required": [
          "eligible_provider_labs"
        ],
        "properties": {
          "eligible_provider_labs": {
            "type": "array",
            "contains": {
              "const": "LOCAL_VPC"
            }
          }
        }
      },
      "then": {
        "properties": {
          "eligible_vpc_lineages": {
            "minItems": 1
          }
        }
      }
    },
    {
      "if": {
        "required": [
          "eligible_vpc_lineages"
        ],
        "properties": {
          "eligible_vpc_lineages": {
            "type": "array",
            "minItems": 1
          }
        }
      },
      "then": {
        "properties": {
          "eligible_provider_labs": {
            "contains": {
              "const": "LOCAL_VPC"
            }
          }
        }
      }
    },
    {
      "if": {
        "required": [
          "fallback_order"
        ],
        "properties": {
          "fallback_order": {
            "type": "array",
            "contains": {
              "const": "LOCAL_VPC"
            }
          }
        }
      },
      "then": {
        "properties": {
          "fallback_vpc_lineages": {
            "minItems": 1
          }
        }
      }
    },
    {
      "if": {
        "required": [
          "fallback_vpc_lineages"
        ],
        "properties": {
          "fallback_vpc_lineages": {
            "type": "array",
            "minItems": 1
          }
        }
      },
      "then": {
        "properties": {
          "fallback_order": {
            "contains": {
              "const": "LOCAL_VPC"
            }
          }
        }
      }
    }
  ]
}
```

