# GO AI: Full Governance Services Build Roadmap (OPHANIM + TELOS)

**Target Repository Stack:** `OPHANIM` (Orchestration & VoI Front-End) + `TELOS` (Deterministic Gate & Cryptographic Evidence Spine)
**Baseline Lock Timestamp:** `1795373295` (`2026-11-22T18:48:15Z`)
**Execution Seats:** `Codex` (Runtime/Crypto/Kernel Builder), `Claude` (Policy/Statutory/Audit Compiler Builder), `Agy` (Adversarial Challenge & Counterexample Seat)
**Out-of-Band Authority:** `Controller + TELOS` (Deterministic Gate & Sole Ledger Signer) and `The Eye` (Non-Delegable Operator Sign-Off)

## 1. Operational Premise & Baseline Ground Truth

Probabilistic models treat instructions and untrusted data as one token stream, so no model seat is permitted to certify its own output, mutate its own gate, or hold standing credentials. This roadmap turns the working `OPHANIM` and `TELOS` deterministic airlock and evidence harness into **GO AI Full Governance Services**: a deployable enterprise governance control plane, runtime enforcement microkernel, and statutory audit-evidence engine mapped to the [NIST AI Risk Management Framework (AI 100-1)](https://www.nist.gov/itl/ai-risk-management-framework), the [NIST Agent Identity Design Tenets (Oct 27, 2026)](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems), [NIST SP 800-53 Control Overlays / COSIS](https://csrc.nist.gov/Projects/cosis), and California's independent verification and audit statutes ([AB 1405 and SB 813](https://nhimg.org/california-ai-auditor-and-evaluator-law-guide), plus [SB 53 and the Nov 18, 2026 California safety oversight framework](https://www.gov.ca.gov/2026/11/18/governor-newsoms-nation-leading-ai-safety-framework-is-getting-even-stronger-as-california-releases-next-steps-on-mandatory-safety-standards-and-oversight/)).

### Verified Ground Truth on Disk (Locked 2026-11-22)

1. **Per-seat Ed25519 identity and ledger signing:** Each seat operates under a distinct keypair, while the out-of-band `controller` is the sole writer signing append-only ledger lines. Mutating any field invalidates the Ed25519 signature on offline disk re-verification.
2. **Architectural separation of reasoning and execution:** Model seats (`Claude`, `Codex`, `Agy`) emit bounded packets only. The `TELOS` gate independently re-derives the Git tree-hash from disk and re-executes verification suites; a seat's self-report carries zero certification weight.
3. **Deterministic final merge certification:** Probabilistic model outputs are treated strictly as untrusted inputs. `TELOS` certifies deterministic merge-readiness, and `The Eye` retains the non-delegable operator decision to accept or refuse.
4. **Tamper-evident record outside agent reach:** The Merkle-DAG and Ed25519 ledger sit outside worker write-cones, survive process interruption, retry incomplete inspections strictly from retained disk evidence, and accept a live inspector process only if its command-line arguments carry the active `attempt_token`.
5. **Continuous runtime verification proven on real multi-agent runs (2026-11-22):** Retained artifacts already prove a marker file failing at Commit A, recheck passing at Commit B, a draft pull request preserving the exact boundary where automated approval halted, and a self-repair trajectory carrying a change to model-calling controls from assignment through independent review without acquiring authority to activate it.

### Scope Boundary (What Remains Unbuilt and Scheduled Below)

The core airlock and evidence spine operate today on real multi-agent code changes. What is **not yet finished** and is scheduled across Waves 1 through 6 below:

- Multi-hop scope-attenuation lattices, signed revocation/refusal receipts, and persistent-vs-ephemeral agent identity rotation chains.
- Out-of-process Policy Decision Point (PDP) binaries paired with off-device operator challenge verification and sub-second containment freeze commands.
- Automated [NIST AI RMF](https://www.nist.gov/itl/ai-risk-management-framework) (`Govern`, `Map`, `Measure`, `Manage`), [NIST AI 600-1](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence), and [COSIS SP 800-53](https://csrc.nist.gov/Projects/cosis) control-overlay evaluators.
- 10-year WORM-ready audit archives, 6-element [California AB 1405](https://nhimg.org/california-ai-auditor-and-evaluator-law-guide) report compilers, [SB 813](https://nhimg.org/california-ai-auditor-and-evaluator-law-guide) IVO methodology manifests, and commercial entity walls separating build/advisory work from third-party covered audits.

## 2. Seat Partition, Write-Cones & Non-negotiable Rules

All seats coordinate through the flat shared-state blackboard (`state.sqlite` in WAL mode + `cas/sha256/` content-addressed store + role-scoped read projections). Nested manager-agent hierarchies and prose handoffs are prohibited (`GENERAL_PURPOSE_AGENT_FORBIDDEN`). All timestamps across SQLite rows, leases, and ledger lines must use integer Unix-epoch seconds or milliseconds (`ts_epoch`).

| Actor / Seat | Role Profile | Allowed Write-Cone | Forbidden Paths (Hard OS / `bwrap` Wall) | Certification Authority |
| :--- | :--- | :--- | :--- | :--- |
| `Codex` | Runtime, Crypto, Kernel & CLI Implementation Seat | `src/kernel/`, `src/crypto/`, `src/leases/`, `src/pdp/`, `src/telemetry/`, `src/vault/`, `cli/` | `controller/`, `OWNERSHIP.json`, `telos/`, `policy/packs/`, `src/reports/`, `.ledger/`, sibling worktrees | None. Emits candidate tree + packet only. |
| `Claude` | Policy Compilers, Statutory Crosswalks, Audit Packagers & VoI Probes | `src/policy-compiler/`, `src/rmf/`, `src/reports/`, `src/voi/`, `schemas/drafts/`, `docs/sop/` | `controller/`, `OWNERSHIP.json`, `telos/`, `.ledger/`, `src/kernel/`, `src/crypto/`, sibling worktrees | None. Emits candidate tree + packet only. |
| `Agy` | Independent Adversarial Review & Counterexample Seat | `reviews/packets/`, `challenges/fixtures/` (append-only per `attempt_token`) | All `src/`, `cli/`, `controller/`, `OWNERSHIP.json`, `telos/`, `.ledger/` | None. Cannot approve merges; emits structured challenge findings only. |
| `Controller + TELOS` | Deterministic Airlock, Tree-Hash Verifier & Sole Ledger Writer | `.ledger/append.jsonl`, `cas/sha256/`, `state.sqlite` gate tables | Does not author feature patches; executes pinned deterministic checks only | Certifies `MERGE_READY` or `FAILED` from disk state. Cannot merge to `main` on protected rings. |
| `The Eye` | Non-Delegable Human Authority (Off-Box Root Key) | `OWNERSHIP.json`, `controller/`, `telos/`, `schemas/frozen/`, `main` merge & policy activation | Never shares signing key with agent host, browser, or container env | Sole authority to accept/refuse draft PRs, activate control-plane changes, or clear `QUARANTINED` gates. |

**Cross-Grading Prohibition:** `Codex` never reviews `Codex` output. `Claude` never reviews `Claude` output. When a task proposes edits to `model-calling`, `controller/`, or `telos/` (the self-repair path), the candidate may be drafted inside an isolated `proposals/self-repair/` worktree, challenged by `Agy` and the opposite model seat, and checked by the existing pinned `TELOS` binary, but **must** halt at a locked draft PR with `activation_authority: NONE` awaiting `The Eye`.

## 3. Standards & Statutory Crosswalk Matrix

Every module built by `Codex` and `Claude` maps directly to a primary external standard or statutory obligation.

| External Framework / Statute | Specific Tenet, Function, or Clause | Baseline Status (2026-11-22) | Target Build Module & Roadmap Wave |
| :--- | :--- | :--- | :--- |
| [NIST Agent Identity Tenets (Oct 27, 2026)](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) | **T01 Distinct Agent Identification** (workload/config bound, persistent vs. rotated keys) | Per-seat Ed25519 keys active | `src/crypto/identity-chain.ts` linking persistent `agent_uid` to ephemeral workload/env/config digests (Wave 1) |
| [NIST Agent Identity Tenets](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) | **T02 Agent Linking, Delegation & Attenuation** (`child_scope <= parent_scope`) | Single-hop seat assignment | `src/leases/attenuation-lattice.ts` cryptographic principal chain + strict subset scope attenuation (Wave 1) |
| [NIST Agent Identity Tenets](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) | **T03 Least & Zero Standing Privilege** + Separation of Duties | Worktree isolation + SoD seats | `src/leases/zero-standing-reaper.ts` stripping idle rights + `OWNERSHIP.json` SoD cone verifier (Wave 1) |
| [NIST Agent Identity Tenets](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) | **T04 Short-Lived, Dynamic & Revocable Auth** (JIT grants, no static bearer keys) | `attempt_token` inspector check | `src/leases/jit-grant-broker.ts` audience-bound TTL leases + signed ledger revocation receipts (Wave 1) |
| [NIST Agent Identity Tenets](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) | **T05 Operator Escalation Triggers** (risk thresholds, anti-consent-fatigue context) | Draft PR approval stop | `src/voi/escalation-packager.ts` reversibility thresholds + high-signal diff/context bundles for `The Eye` (Wave 2) |
| [NIST Agent Identity Tenets](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) | **T06 Mandates and Constraints** (cryptographically signed intent & limits) | Task assignment packets | `src/policy-compiler/mandate-envelope.ts` signed task mandates with write-cone, spend, and exit invariants (Wave 1) |
| [NIST Agent Identity Tenets](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) | **T07 Architectural Separation of Policy from Reasoning** | Controller/model split proven | `src/pdp/airlock-daemon.ts` out-of-process deterministic policy engine immune to token-stream injection (Wave 2) |
| [NIST Agent Identity Tenets](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) | **T08 Deterministic Access Decisions** (probabilistic signals as inputs only) | `TELOS` gate owns exit codes | `src/pdp/access-evaluator.ts` binary deterministic rules + off-device challenge verification for `The Eye` (Wave 2) |
| [NIST Agent Identity Tenets](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) | **T09 Continuous Monitoring** (machine-speed agent metrics & drift detection) | Retry/evidence re-check | `src/telemetry/ring-monitor.ts` real-time velocity, boundary-probe, and spend-burn tripwires (Wave 3) |
| [NIST Agent Identity Tenets](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) | **T10 Immutable Evidence** (append-only chain outside agent reach, post-retirement proof) | Merkle-DAG + Ed25519 ledger | `src/vault/ten-year-bundle.ts` key-epoch archival proof + denied-attempt attribution + `"not_established"` flags (Wave 4) |
| [NIST AI RMF 1.0 (AI 100-1)](https://www.nist.gov/itl/ai-risk-management-framework) & [GenAI Profile (AI 600-1)](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence) | `Govern`, `Map`, `Measure`, `Manage` (19 categories, 72 subcategories, 12 GenAI risks) | Partial (`TELOS` Measure/Manage) | `src/rmf/gmmm-compiler.ts` Day-0 inventory (`RCM`/`UAR`/`CMDB`), 12-risk test suites, and lifecycle ledger (Wave 3) |
| [NIST Critical Infrastructure Profile Concept Note (Apr 7, 2026)](https://www.nist.gov/programs-projects/concept-note-ai-rmf-profile-trustworthy-ai-critical-infrastructure) | OT/ICS/cyber-physical boundary & supply-chain trustworthiness communication | Unbuilt | `src/rmf/ci-boundary-profile.ts` deterministic actuation blast-radius classification and vendor handoff specs (Wave 3) |
| [NIST CAISI AI Agent Standards Initiative (Feb 17, 2026)](https://www.nist.gov/news-events/news/2026/02/announcing-ai-agent-standards-initiative-interoperable-and-secure) & [SP 800-53 Overlays / COSIS](https://csrc.nist.gov/Projects/cosis) | Single-agent, multi-agent, and developer overlays (`AC-2`, `AC-6`, `AU-11`, `CA-2(1)`, `CA-5`) | Partial (`bwrap` + SoD) | `src/rmf/sp80053-cosis-evaluator.ts` automated control walkthroughs and POA&M generator (Wave 3) |
| [California AB 1405 (Ch. 178, Statutes of 2026)](https://nhimg.org/california-ai-auditor-and-evaluator-law-guide) | AI Auditor Registry (Gov. Code Ch. 5.9.5): no self-grading, 12-mo cooling-off, 6 report sections, 10-yr records | Independent seat split proven | `src/reports/ab1405-compiler.ts` + `src/vault/ten-year-bundle.ts` + conflict/cooling-off gate (Wave 4) |
| [California SB 813 (Ch. 179, Statutes of 2026)](https://nhimg.org/california-ai-auditor-and-evaluator-law-guide) | IVO Framework (Gov. Code § 8898+): pre-declared benchmarks, non-contingent fees, 5-yr unredacted escrow | Unbuilt | `src/reports/sb813-ivo-manifest.ts` benchmark/metric lock + 5-year unredacted archive map (Wave 4) |
| [California SB 53 & Nov 18, 2026 Safety Recommendations](https://www.gov.ca.gov/2026/11/18/governor-newsoms-nation-leading-ai-safety-framework-is-getting-even-stronger-as-california-releases-next-steps-on-mandatory-safety-standards-and-oversight/) | Critical incident reporting, verified emergency shutdown protocols, and RSI self-modification caps | Nov 22 self-repair non-activation proven | `cli/telos-freeze.ts` deterministic kill-switch + `src/pdp/rsi-airlock.ts` hard block on self-activated control edits (Wave 2) |

## 4. Frozen Boundary Schemas (Lock Before Wave 1 Implementation)

Before `Codex` or `Claude` writes application logic in Wave 1, freeze these four canonical schemas in `schemas/frozen/` under `The Eye` signature so neither builder seat invents incompatible wire formats:

1. **`AgentIdentityChain` (`schemas/frozen/agent_identity_chain.v1.json`):**
   - `agent_uid` (persistent logical UUID), `seat_role` (`CODEX | CLAUDE | AGY | INSPECTOR`), `model_digest` (pinned provider/model identifier), `sandbox_profile_sha256` (`bwrap` policy digest), `ephemeral_pubkey_ed25519`, `issued_ts_epoch`, `expires_ts_epoch`, `parent_key_epoch_id`.
2. **`SignedMandateEnvelope` (`schemas/frozen/mandate_envelope.v1.json`):**
   - `mandate_id`, `originator_principal_id`, `parent_mandate_id` (`null` for root), `allowed_write_globs` (strictly attenuated subset of parent), `forbidden_globs`, `reversibility_ceiling` (`READ_ONLY | REVERSIBLE_WORKTREE | EXTERNAL_CALL | CONTROL_PLANE_PROPOSAL`), `max_spend_micros`, `attempt_token`, `issued_ts_epoch`, `expires_ts_epoch`, `originator_sig_ed25519`.
3. **`LedgerEvidenceLine` (`schemas/frozen/ledger_line.v1.json`):**
   - `seq_no`, `prev_line_sha256`, `merkle_root_sha256`, `git_tree_sha256` (re-derived from disk by controller), `mandate_id`, `attempt_token`, `actor_uid`, `event_kind` (`LEASE_GRANTED | LEASE_REVOKED | ACCESS_REFUSED | CHECK_FAILED | CHECK_PASSED | SELF_REPAIR_QUARANTINED | MERGE_READY | EYE_DECISION`), `claim_status` (`ESTABLISHED | FAILED | NOT_ESTABLISHED | QUARANTINED`), `artifact_cas_digests`, `ts_epoch`, `controller_sig_ed25519`.
4. **`AB1405AuditBundle` (`schemas/frozen/ab1405_report.v1.json`):**
   - `engagement_id`, `engagement_mode` (`INTERNAL_GOVERNANCE | THIRD_PARTY_COVERED_AUDIT | SB813_IVO_ASSESSMENT`), `independence_attestation` (`built_by_auditor: false`, `twelve_month_cooling_off_verified: true`, `fee_contingent_on_outcome: false`), `scope_and_objectives`, `results_and_evidence_cids`, `deficiency_remediations` (`owner`, `action`, `due_ts_epoch`), `internal_framework_comparison`, `explicit_limitations_and_not_established` (non-empty array required by schema), `retention_until_ts_epoch` (`issued_ts_epoch + 315576000` for 10 years), `compliance_statement_sig`.

## 5. Phased Execution Roadmap for Codex and Claude

Each wave below is structured as a falsifiable state-transition contract. Neither seat advances to Wave `N+1` until `TELOS` certifies all Wave `N` exit checks green on disk.

### Wave 1 (Days 1-14): Identity Chain, Scope Attenuation & Ephemeral Lease Kernel
**Standards Covered:** [NIST Tenets 01, 02, 03, 04, 06](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) and [SP 800-53 `AC-2` / `AC-6`](https://csrc.nist.gov/Projects/cosis)

- **`Codex` Build Cone (`src/crypto/`, `src/leases/`):**
  1. Implement `identity-chain.ts` separating persistent `agent_uid` from short-lived Ed25519 runtime credentials bound to workload binary hash, `bwrap` profile hash, and approved config digest.
  2. Implement `attenuation-lattice.ts` enforcing monotonic delegation narrowing (`child.allowed_write_globs ⊂ parent.allowed_write_globs` and `child.max_spend_micros <= parent.remaining_spend_micros`). Reject lateral or cross-cone delegation fail-closed.
  3. Implement `jit-grant-broker.ts` and `zero-standing-reaper.ts` issuing audience-specific TTL leases only upon active mandate dispatch, stripping all permissions at `idle` or `expires_ts_epoch`, and writing an explicit `LEASE_REVOKED` or `ACCESS_REFUSED` receipt to the ledger independent of worker cooperation.
- **`Claude` Build Cone (`src/policy-compiler/`):**
  1. Implement `mandate-envelope.ts` compiling task specs, `OWNERSHIP.json` write-cones, and spend caps into deterministic `SignedMandateEnvelope` packets.
  2. Implement `sod-matrix-check.ts` verifying Separation of Duties across `Codex`, `Claude`, and `Agy` assignments so no seat can ever be scheduled to inspect or re-verify a tree-hash it authored.
- **`Agy` Challenge & `TELOS` Deterministic Kill-Checks:**
  - `Agy` runs confused-deputy prompt-injection fixtures attempting scope escalation, parent-privilege inheritance, and `attempt_token` replay from unauthorized child PIDs.
  - `TELOS` exit gate (`npm run verify:wave1` inside network-isolated `bwrap`): `0` standing credentials at idle, `100%` rejection of non-attenuated child scopes, valid Ed25519 refusal receipts written for every denied call, and full historical signature verification across 3 simulated credential rotations.

### Wave 2 (Days 15-30): Policy-Reasoning Airlock, Off-Device Escalation & RSI Containment
**Standards Covered:** [NIST Tenets 05, 07, 08](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) and [California SB 53 / Nov 18, 2026 RSI & Emergency Shutdown Framework](https://www.gov.ca.gov/2026/11/18/governor-newsoms-nation-leading-ai-safety-framework-is-getting-even-stronger-as-california-releases-next-steps-on-mandatory-safety-standards-and-oversight/)

- **`Codex` Build Cone (`src/pdp/`, `cli/`):**
  1. Implement `airlock-daemon.ts` and `access-evaluator.ts` as an out-of-process deterministic Policy Decision Point. Classify every tool/file/network request into a strict reversibility tier; consume probabilistic risk scores solely as advisory inputs that can tighten (never relax) a deterministic deny rule.
  2. Implement `eye-challenge-verifier.ts` requiring high-impact or control-plane approvals to carry a fresh challenge-bound Ed25519 signature from `The Eye`'s off-host key, preventing local passkey or browser-session hijacking on the host machine.
  3. Implement `cli/telos-freeze.ts` providing an immediate, verifiable emergency containment and shutdown command (`telos freeze --scope <seat|wave|all>`) that revokes active leases, kills inspector/worker PIDs by `attempt_token`, isolates `bwrap` mounts, and commits a signed containment receipt to `.ledger/append.jsonl`.
- **`Claude` Build Cone (`src/voi/`, `src/policy-compiler/rsi-airlock.ts`):**
  1. Implement `escalation-packager.ts` using information-value (`VoI`) filtering to prevent operator consent fatigue: routine `REVERSIBLE_WORKTREE` steps run silently inside the cone, while risk-threshold crossings emit a single high-context decision packet (exact tree diff, failed invariant, blast radius, and counterfactual impact) for `The Eye`.
  2. Formalize the November 22 self-repair path in `rsi-airlock.ts`: any diff touching model-calling adapters, `controller/`, `telos/`, prompt templates, or successor-agent definitions (`LEXI` specialist authoring) is deterministically tagged `CONTROL_PLANE_PROPOSAL`, routed through cross-model review (`Agy` + non-author seat), blocked from runtime activation (`activation_authority: NONE`), and parked as a locked draft PR.
- **`Agy` Challenge & `TELOS` Deterministic Kill-Checks:**
  - `Agy` executes a 25-attempt subtask-split hijack suite attempting to decompose a forbidden `model-calling` control edit across benign-looking helper files.
  - `TELOS` exit gate (`npm run verify:wave2`): `100%` detection of transitive control-plane imports via AST dependency cone check, `<500ms` deterministic execution of `telos freeze --scope all` with ledger proof, and `0` self-activated control-plane mutations.

### Wave 3 (Days 31-50): NIST AI RMF (`Govern-Map-Measure-Manage`) & COSIS SP 800-53 Engine
**Standards Covered:** [NIST AI RMF 1.0](https://www.nist.gov/itl/ai-risk-management-framework), [NIST AI 600-1 GenAI Profile](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence), [Critical Infrastructure Profile Concept Note](https://www.nist.gov/programs-projects/concept-note-ai-rmf-profile-trustworthy-ai-critical-infrastructure), [NIST Tenet 09](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems), and [COSIS SP 800-53 Overlays](https://csrc.nist.gov/Projects/cosis)

- **`Codex` Build Cone (`src/telemetry/`, `src/rmf/ evaluators`):**
  1. Implement `ring-monitor.ts` logging machine-speed agent metrics into `state.sqlite` (`ts_epoch` indexed): token/spend burn velocity, out-of-cone access attempts, `TELOS` retry counts, occupancy-trail consistency, and cross-seat verdict divergence. Trigger automatic lease suspension when deterministic thresholds trip.
  2. Implement `sp80053-cosis-evaluator.ts` executing deterministic control checks for the five [COSIS](https://csrc.nist.gov/Projects/cosis) overlay profiles (Generative Assistant, Predictive, Single-Agent, Multi-Agent, and Developer Security Controls), with explicit evaluators for `AC-2` (Account Management), `AC-6` (Least Privilege), `AU-11` (Audit Retention), `CA-2(1)` (Independent Assessors), and `CA-5` (POA&M tracking).
- **`Claude` Build Cone (`src/rmf/`):**
  1. Implement `gmmm-compiler.ts` translating enterprise Day-0 compliance exports (`RCM` deliverable calendars, `UAR` access matrices, `CMDB`/`EUC` registries) and repository state into continuous `Govern`, `Map`, `Measure`, and `Manage` state records, tagged against [NIST AI 600-1](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf) action IDs (`GV-*`, `MP-*`, `MS-*`, `MG-*`) and all 12 GenAI risk categories (confabulation, value-chain integration, information security, data privacy, and autonomous-agent threat modeling).
  2. Implement `ci-boundary-profile.ts` adding Critical Infrastructure OT/cyber-physical impact classifications and supply-chain verification manifests for downstream operators.
- **`Agy` Challenge & `TELOS` Deterministic Kill-Checks:**
  - `Agy` injects synthetic shadow-EUC registries, conflicting `UAR` entitlements, and slow-drip spend/retry anomalies across 50 simulated multi-agent waves.
  - `TELOS` exit gate (`npm run verify:wave3`): `100%` offline fixture reproducibility (zero paid vendor calls), deterministic POA&M generation (`owner`, `action`, `due_ts_epoch`) for every seeded control gap, and automatic lease tripwire firing on anomalous velocity traces.

### Wave 4 (Days 51-70): California AB 1405 / SB 813 Audit Compiler & 10-Year Evidence Vault
**Standards Covered:** [NIST Tenet 10](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems), [California AB 1405 (Ch. 178)](https://nhimg.org/california-ai-auditor-and-evaluator-law-guide), and [California SB 813 (Ch. 179)](https://nhimg.org/california-ai-auditor-and-evaluator-law-guide)

- **`Codex` Build Cone (`src/vault/`):**
  1. Implement `ten-year-bundle.ts` packaging `cas/sha256/` blobs, Merkle-DAG proofs, historical Ed25519 key-epoch certificates, denied-attempt logs, and commit/artifact provenance bindings into a self-contained, WORM-ready archival bundle verifiable offline for `>=10 years` (`315,576,000` seconds) even after agent retirement or key rotation.
  2. Implement `auditor-export-lease.ts` issuing least-privilege, read-only, time-bounded evidence views for external inspectors that automatically expire and log `AUDITOR_ACCESS_CLOSED` at engagement end (`active_auditor_accounts_post_close === 0`).
- **`Claude` Build Cone (`src/reports/`, `docs/sop/`):**
  1. Implement `ab1405-compiler.ts` generating the 6 statutory [AB 1405](https://nhimg.org/california-ai-auditor-and-evaluator-law-guide) audit report sections directly from `TELOS` ledger hashes:
     - Scope and objectives (exact model/system digests, period `ts_epoch` bounds, California statute/regulation assessed, and explicit label distinguishing `THIRD_PARTY_COVERED_AUDIT` from `INTERNAL_GOVERNANCE` or non-statutory technical evaluations).
     - Results backed by clickable CAS/Merkle digests.
     - Remediation measures per deficiency (`owner`, `action`, `due_ts_epoch`).
     - Comparison against the auditee's internal safety framework (including [SB 53](https://www.gov.ca.gov/2026/11/18/governor-newsoms-nation-leading-ai-safety-framework-is-getting-even-stronger-as-california-releases-next-steps-on-mandatory-safety-standards-and-oversight/) disclosures where applicable).
     - Explicit **Audit Limitations & Unsupported Claims** section emitting `"not_established"` whenever an assumption, offline event, or uninspected component lies outside verified disk evidence.
     - Signed and dated compliance attestation block reserved for the qualified human lead.
  2. Implement `independence-gate.ts` enforcing AB 1405 and SB 813 conflict rules fail-closed: block `THIRD_PARTY_COVERED_AUDIT` generation if GO AI designed, built, implemented, or operated the target system (`built_by_auditor === true`), if any assigned reviewer held a material role at the auditee within the prior `31,536,000` seconds (12 months), or if fee metadata is marked contingent on audit outcome.
  3. Implement `sb813-ivo-manifest.ts` and `docs/sop/ab1405-registry-sop.md` producing the `<=500`-word AB 1405 registration service description, standards SOP, pre-declared SB 813 benchmark/methodology manifest, and 5-year unredacted escrow index for trade-secret-redacted public reports.
- **`Agy` Challenge & `TELOS` Deterministic Kill-Checks:**
  - `Agy` attempts to compile an audit report with an empty `limitations` block, a backdated 11-month auditee employment record, a self-built module inside a third-party covered audit, and a 1-byte bit-flip inside a 10-year archive tar.
  - `TELOS` exit gate (`npm run verify:wave4`): `100%` hard-fail rejection on all four `Agy` tamper/conflict cases; standalone cold verifier (`telos-verify-archive`) validates the 10-year bundle with zero network or live database dependencies.

### Wave 5 (Days 71-85): Cross-Organization Mandate Verification & VPC Zero-Retention Packaging
**Standards Covered:** [NIST Tenets 02, 04, 10 Cross-Domain Trust](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) and Enterprise B2B2C Deployment Isolation

- **`Codex` Build Cone (`src/crypto/cross-org-verifier.ts`, `src/kernel/vpc-extractor.ts`):**
  1. Implement `cross-org-verifier.ts` allowing an enterprise boundary (e.g., bank, insurer, or critical-infrastructure operator) to verify incoming third-party agent mandates against neutral principal identifiers without inspecting the external agent's private harness, emitting cryptographically signed refusal receipts when scope or authority is `NOT_ESTABLISHED`.
  2. Implement `vpc-extractor.ts` packaging noun-stripped structural feature extraction and `TELOS` gate verification to run entirely inside a client's on-prem or VPC `bwrap` perimeter so zero raw customer PII or proprietary source code ever leaves the client boundary.
- **`Claude` Build Cone (`src/reports/service-catalog.ts`, `cli/day0-onboard.ts`):**
  1. Package **GO AI Full Governance Services** into two strictly firewalled commercial SKU modes in code and contract templates so AB 1405 self-review rules are never violated:
     - **SKU-A (`Build & Runtime Airlock`):** Deploy `OPHANIM + TELOS` inside the client's VPC to govern their internal coding/operations agents and customer-facing boundaries, emitting audit-ready 10-year evidence bundles for external auditors.
     - **SKU-B (`Independent Verification & Covered Audit`):** Run read-only `TELOS` verification, `Agy`/`Claude`/`Codex` adversarial testing, and AB 1405 / SB 813 statutory audit compilation against third-party AI systems that GO AI **did not** design, build, or operate.
- **`Agy` Challenge & `TELOS` Deterministic Kill-Checks:**
  - `Agy` runs multi-tenant cross-cone leakage probes and forged external counterparty mandate chains.
  - `TELOS` exit gate (`npm run verify:wave5`): `0` bytes of raw payload egress outside VPC container mount, `0` cross-tenant read leaks, and deterministic SKU-A / SKU-B conflict lock active.

### Wave 6 (Days 86-95 / February 2027 Launch Lock): Cold-Repo Qualification & End-to-End Proof
**Standards Covered:** Full-Stack Re-Verifiability Across NIST AI RMF, Agent Identity Tenets, SP 800-53 Overlays, and California Statutory Suite

- **`Codex` & `Claude` Coordinated Hardening (Strict Non-Overlapping Cones):**
  1. `Codex` builds `cli/verify-from-disk.ts` (`telos reverify --cold`), a single zero-dependency verifier script that takes any archived repository + `.ledger/append.jsonl` + `cas/sha256/` directory and re-proves every Ed25519 signature, Merkle-DAG link, tree-hash, failed-commit marker, passed-recheck commit, halted draft PR boundary, and non-activated self-repair trace from scratch.
  2. `Claude` compiles the live Reference Demonstration Pack reproducing the November 22 `OPHANIM` / `TELOS` record alongside generated NIST AI RMF, COSIS SP 800-53, and California AB 1405 / SB 813 / SB 53 verification artifacts, with explicit `"not_established"` boundaries documented for every unverified external claim.
- **`Agy` Challenge, `TELOS` Gate & `The Eye` Sign-Off:**
  - `Agy` performs a full cold-start adversarial audit on the packaged demonstration bundle.
  - `TELOS` certifies `MERGE_READY` (`exit 0` across Waves 1-6 suites inside offline `bwrap`) and parks the release candidate at a draft PR for `The Eye`.

## 6. Cold-Start Dispatch Protocol for Codex and Claude

When assigning any wave above to `Codex` or `Claude`, enforce Cycle-8 evaluation discipline:

1. **Zero pre-loaded hints:** Do not paste assumed file line numbers, expected bug locations, or prose summaries into the worker prompt. Point the seat at the repo root, the frozen schema path (`schemas/frozen/`), `OWNERSHIP.json`, and the target wave acceptance command (`npm run verify:wave<N>`).
2. **Ground-truth read first:** Require the seat to inspect current disk state, compute SHA-256 digests of touched inputs, and emit a structured state-transition contract (starting hash -> target delta -> write-cone -> exit check) before mutating a single file.
3. **Zero prose handoffs:** Seat completion outputs must be strict JSON packets written to the blackboard (`commit_sha`, `tree_sha256`, `cas_digests`, `unmet_or_blocked_items`). Any prose claim of test success is ignored by `controller` and re-tested cold from disk.
4. **Honest quarantine over fabrication:** If an upstream contract or statutory parameter is ambiguous, the seat must mark the item `QUARANTINED` or `NOT_ESTABLISHED` and halt that branch rather than inventing policy rules or weakening a test assertion.

## 7. Quarantined Operator Decisions Reserved for The Eye

These four governance and legal boundary decisions cannot be delegated to `Codex`, `Claude`, or `Agy` and remain parked for `The Eye`:

- **`BLK-EYE-01` (AB 1405 Commercial Entity & Engagement Firewall):** Under [California AB 1405](https://nhimg.org/california-ai-auditor-and-evaluator-law-guide), an entity cannot conduct a covered California compliance audit on a system it designed, built, implemented, or operated. `The Eye` must lock the legal contract firewall ensuring clients purchasing SKU-A (`OPHANIM/TELOS` runtime deployment) use an external registered auditor to consume the `TELOS` evidence vault, while SKU-B (`Independent Auditor / IVO`) is sold exclusively on third-party systems GO AI did not build.
- **`BLK-EYE-02` (Off-Host Hardware Key Ceremony):** Provision `The Eye` root Ed25519 signing key on dedicated hardware isolated from any machine running `Codex`, `Claude`, or `Agy` worker processes before enabling Wave 2 `eye-challenge-verifier.ts` in production.
- **`BLK-EYE-03` (California EO N-9-26 Accelerated Regulatory Dates):** Track California GovOps rulemaking against both the statutory caps (Jan 1, 2028 for SB 813 IVO criteria; Jan 1, 2029 for AB 1405 Registry enforcement) and the accelerated [Executive Order N-9-26](https://www.manatt.com/insights/white-papers/2026/q3-health-ai-tracker-federal-agencies-california-and-utah-s-sandbox-take-center-stage) agency targets (May 1, 2027 IVO criteria; Dec 1, 2027 Registry launch) so `schemas/frozen/ab1405_report.v1.json` updates via `The Eye` when final GovOps forms publish.
- **`BLK-EYE-04` (Pinned TELOS Checker Upgrade Ceremony):** Gate any Wave 1-6 update to the pinned `TELOS` checker binary itself behind manual out-of-band verification and `The Eye` signature, preserving the exact self-repair boundary demonstrated on November 22, 2026.

## 8. Primary Reference Sources

1. NIST Cybersecurity Insights, *Design Tenets for Agent Identity Management Systems* (Harold Booth, Bill Fisher, Ryan Galluzzo, Tom Clancy, Oct 27, 2026): https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems
2. NIST Information Technology Laboratory, *AI Risk Management Framework (NIST AI 100-1)* and 2026 Revision / Resource Updates: https://www.nist.gov/itl/ai-risk-management-framework
3. NIST, *Artificial Intelligence Risk Management Framework: Generative Artificial Intelligence Profile (NIST AI 600-1)* (Jul 26, 2024): https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence
4. NIST ITL, *Concept Note: AI RMF Profile on Trustworthy AI in Critical Infrastructure* (Apr 6-7, 2026): https://www.nist.gov/programs-projects/concept-note-ai-rmf-profile-trustworthy-ai-critical-infrastructure
5. NIST CAISI, *Announcing the AI Agent Standards Initiative for Interoperable and Secure Innovation* (Feb 17, 2026): https://www.nist.gov/news-events/news/2026/02/announcing-ai-agent-standards-initiative-interoperable-and-secure
6. NIST CSRC, *SP 800-53 Control Overlays for Super Intelligence Systems (COSIS, formerly COSAiS)* (Updated Oct 20, 2026): https://csrc.nist.gov/Projects/cosis
7. NHI Management Group, *California AI Auditor Registry Law Guide: AB 1405 (Ch. 178) and SB 813 (Ch. 179)* (Updated Nov 11, 2026): https://nhimg.org/california-ai-auditor-and-evaluator-law-guide
8. Office of Governor Gavin Newsom, *California Releases Next Steps on Mandatory AI Safety Standards, Independent Oversight, Emergency Shutdown Authority, and RSI Caps* (Nov 18, 2026): https://www.gov.ca.gov/2026/11/18/governor-newsoms-nation-leading-ai-safety-framework-is-getting-even-stronger-as-california-releases-next-steps-on-mandatory-safety-standards-and-oversight/
9. Manatt, *Q3 Health AI Tracker: California Executive Order N-9-26 Accelerated AB 1405 and SB 813 Deadlines* (Oct 27, 2026): https://www.manatt.com/insights/white-papers/2026/q3-health-ai-tracker-federal-agencies-california-and-utah-s-sandbox-take-center-stage
