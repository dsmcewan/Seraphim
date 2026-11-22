# OPHANIM & SERAPHIM: Full Governance Services Build Roadmap

**Architecture Stack:**
- **`OPHANIM`:** Dynamic Multi-Lab Orchestrator & Governed Automated Builder (routes tasks dynamically across rival model labs and VPC open-weights; zero single-lab lock-in)
- **`SERAPHIM`:** Full Governance Services Airlock, Cross-Lab Verification & Statutory Compliance Engine
- **`TELOS`:** Deterministic Gate, Disk Tree-Hash Verifier & Append-Only Ed25519 / Merkle-DAG Evidence Spine
- **`The Eye`:** Non-Delegable Operator Authority (Off-Host Root Key)

**Baseline Lock Timestamp:** `1795373776` (`2026-11-22T18:56:16Z`)
**Initial Builder & Verifier Seats:** `Codex` (Runtime/Crypto/Router/Kernel Builder), `Claude` (Policy/RMF/Statutory Compiler Builder), `Agy` (Independent Cross-Lab Adversarial Challenge Seat), plus dynamic provider slots (`Gemini`, `Open-Weights/VPC`, future frontier labs)

## 1. Core Premise: Dynamic Multi-Lab Compute Inside a Deterministic Airlock

Tying an enterprise to one AI lab creates correlated blind spots, vendor lock-in, and single-family grading bias where a lab's model rubber-stamps its own twin. Probabilistic models also process instructions and untrusted data as one token stream, so no model from any lab can hold standing credentials, mutate its own policy gate, or certify its own work.

**Ophanim and Seraphim** sell dynamic, multi-lab intelligence governed by deterministic systems physics:
- **Dynamic Model Routing (`OPHANIM`):** Frontier and open-weight models from competing labs (`Anthropic`, `OpenAI`, `Google`, `xAI`, local VPC checkpoints) are treated as hot-swappable, untrusted user-space workers. `OPHANIM` selects and swaps seats dynamically based on task domain, information-value (`VoI`) uncertainty, spend/latency caps, and historical `TELOS` gate survival rates.
- **Compliance-Graded Airlock (`SERAPHIM` + `TELOS`):** Enforces cross-lab adversarial separation (`builder.provider_lab !== challenger.provider_lab`), out-of-band tree-hash verification, short-lived capability leases, and 10-year cryptographic audit trails mapped to the [NIST AI Risk Management Framework (AI 100-1)](https://www.nist.gov/itl/ai-risk-management-framework), the [NIST Agent Identity Design Tenets (Oct 27, 2026)](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems), [NIST SP 800-53 Control Overlays / COSIS](https://csrc.nist.gov/Projects/cosis), and California's audit and safety statutes ([AB 1405 and SB 813](https://nhimg.org/california-ai-auditor-and-evaluator-law-guide), plus [SB 53 and the Nov 18, 2026 California safety oversight framework](https://www.gov.ca.gov/2026/11/18/governor-newsoms-nation-leading-ai-safety-framework-is-getting-even-stronger-as-california-releases-next-steps-on-mandatory-safety-standards-and-oversight/)).

### Verified Ground Truth on Disk (Locked 2026-11-22)

1. **Per-seat Ed25519 identity and ledger signing:** Each seat operates under a distinct keypair, while the out-of-band `controller` is the sole writer signing append-only ledger lines. Mutating any field breaks the Ed25519 signature on offline disk re-verification.
2. **Architectural separation across independent seats:** Distinct model seats (`Claude`, `Agy`, `Codex`) produce bounded packets. The `TELOS` gate independently re-derives the Git tree-hash from disk and re-runs deterministic checks; self-reports never satisfy the gate.
3. **Deterministic final authority:** Probabilistic model signals are inputs only. `TELOS` certifies merge-readiness, and `The Eye` retains the non-delegable operator decision to accept or refuse.
4. **Tamper-evident record outside agent reach:** The Merkle-DAG and Ed25519 ledger sit outside worker write-cones, survive interruption, retry incomplete inspections strictly from retained disk evidence, and accept a live inspector process only when its arguments carry the active `attempt_token`.
5. **Continuous runtime verification proven on real multi-agent runs (2026-11-22):** Retained artifacts already establish a marker file failing at Commit A, a recheck passing at Commit B, a draft pull request preserving the exact point where automated approval ended, and a self-repair path carrying a change to `OPHANIM`'s own model-calling controls from assignment through independent review without acquiring authority to activate it.

### Scope Boundary (What Remains Unbuilt and Scheduled Below)

The airlock and evidence harness operate today on real multi-agent code changes. What is **not yet finished** and is scheduled across Waves 1 through 6 for `Codex` and `Claude` to build out:

- Dynamic multi-lab model broker with mandatory cross-provider quorum enforcement (`PROVIDER_MONOCULTURE_FORBIDDEN`), empirical per-lab gate scorecards, and hot-swap failover.
- Multi-hop scope-attenuation lattices, signed revocation/refusal receipts, and persistent-vs-ephemeral agent identity rotation chains.
- Out-of-process Policy Decision Point (`SERAPHIM` PDP) paired with off-device operator challenge verification and sub-second containment freeze commands.
- Automated [NIST AI RMF](https://www.nist.gov/itl/ai-risk-management-framework) (`Govern`, `Map`, `Measure`, `Manage`), [NIST AI 600-1](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence), and [COSIS SP 800-53](https://csrc.nist.gov/Projects/cosis) control-overlay evaluators.
- 10-year WORM-ready audit archives, 6-element [California AB 1405](https://nhimg.org/california-ai-auditor-and-evaluator-law-guide) report compilers, [SB 813](https://nhimg.org/california-ai-auditor-and-evaluator-law-guide) IVO benchmark manifests, and commercial SKU firewalls separating runtime deployments from third-party covered audits.

## 2. Dynamic Multi-Lab Seat Partition & Write-Cones

All seats coordinate through a flat shared-state blackboard (`state.sqlite` in WAL mode + `cas/sha256/` content-addressed store + role-scoped read projections). Nested coordinator hierarchies and prose handoffs are forbidden (`GENERAL_PURPOSE_AGENT_FORBIDDEN`). Every timestamp across SQLite tables, leases, router telemetry, and ledger lines uses integer Unix-epoch seconds or milliseconds (`ts_epoch`).

| Seat / Layer | Provider Policy | Allowed Write-Cone | Forbidden Paths (Hard OS / `bwrap` Wall) | Certification Authority |
| :--- | :--- | :--- | :--- | :--- |
| `Codex` (Builder Lane A) | OpenAI / Dynamic Code-Spec Slot (swappable by router) | `src/kernel/`, `src/crypto/`, `src/leases/`, `src/router/`, `src/pdp/`, `src/telemetry/`, `src/vault/`, `cli/` | `controller/`, `OWNERSHIP.json`, `telos/`, `policy/packs/`, `src/reports/`, `.ledger/`, sibling worktrees | None. Emits candidate tree + packet only. |
| `Claude` (Builder Lane B) | Anthropic / Dynamic Reasoning-Spec Slot (swappable by router) | `src/policy-compiler/`, `src/rmf/`, `src/reports/`, `src/voi/`, `schemas/drafts/`, `docs/sop/` | `controller/`, `OWNERSHIP.json`, `telos/`, `.ledger/`, `src/kernel/`, `src/crypto/`, `src/router/`, sibling worktrees | None. Emits candidate tree + packet only. |
| `Agy` + Dynamic Challenger Pool | Mandatory Distinct Lab (`provider_lab !== builder.provider_lab`) | `reviews/packets/`, `challenges/fixtures/` (append-only per `attempt_token`) | All `src/`, `cli/`, `controller/`, `OWNERSHIP.json`, `telos/`, `.ledger/` | None. Emits structured counterexample & boundary packets only. |
| `SERAPHIM Controller + TELOS` | Zero-LLM Deterministic Binary | `.ledger/append.jsonl`, `cas/sha256/`, `state.sqlite` gate & scorecard tables | Does not author feature patches; runs pinned deterministic suites only | Certifies `MERGE_READY` or `FAILED` from disk state. Cannot merge to `main` on protected rings. |
| `The Eye` | Non-Delegable Human Operator (Off-Host Hardware Key) | `OWNERSHIP.json`, `controller/`, `telos/`, `schemas/frozen/`, `router/allowlist.json`, `main` merge | Never exposes signing key to agent host, browser, or container env | Sole authority to accept/refuse draft PRs, activate model-router or gate edits, or clear `QUARANTINED` items. |

**Anti-Monoculture & Self-Repair Rules:**
1. **Cross-Lab Quorum Rule:** `SERAPHIM` rejects any review packet whose `provider_lab` or base weight lineage matches the authoring seat's `provider_lab`. Neither `Codex` nor `Claude` ever grades its own lab.
2. **Dynamic Router Self-Repair Lock:** Because `src/router/` controls which labs and model checkpoints get called, any diff touching `src/router/`, `controller/`, or `telos/` automatically enters the quarantined self-repair path proven on November 22: drafted in an isolated worktree, challenged by a rival lab seat, verified against pinned `TELOS`, and halted at a draft PR with `activation_authority: NONE` awaiting `The Eye`.

## 3. Standards & Statutory Crosswalk Matrix (SERAPHIM Spine)

Every module built by `Codex` and `Claude` maps directly to a primary federal guidepost or California statutory requirement.

| External Framework / Statute | Specific Tenet, Function, or Clause | Baseline Status (2026-11-22) | Target Build Module & Roadmap Wave |
| :--- | :--- | :--- | :--- |
| [NIST Agent Identity Tenets (Oct 27, 2026)](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) | **T01 Distinct Agent Identification** (workload, `provider_lab`, `model_digest`, & config bound) | Per-seat Ed25519 keys active | `src/crypto/identity-chain.ts` binding persistent `agent_uid` to ephemeral rotated keys + exact lab/model/config digest (Wave 1) |
| [NIST Agent Identity Tenets](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) | **T02 Agent Linking, Delegation & Attenuation** (`child_scope <= parent_scope`) | Single-hop seat assignment | `src/leases/attenuation-lattice.ts` cryptographic principal link + strict subset scope narrowing across dynamic sub-seats (Wave 1) |
| [NIST Agent Identity Tenets](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) | **T03 Least & Zero Standing Privilege** + Cross-Lab Separation of Duties | Worktree isolation + seat split | `src/leases/zero-standing-reaper.ts` stripping idle credentials + `PROVIDER_MONOCULTURE_FORBIDDEN` SoD check (Wave 1) |
| [NIST Agent Identity Tenets](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) | **T04 Short-Lived, Dynamic & Revocable Auth** (JIT per-call grants, no static API keys in workers) | `attempt_token` inspector check | `src/leases/jit-grant-broker.ts` + `src/router/ephemeral-proxy.ts` brokering model calls without exposing vendor API keys to seats (Wave 1) |
| [NIST Agent Identity Tenets](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) | **T05 Operator Escalation Triggers** (risk thresholds, anti-consent-fatigue packets) | Draft PR approval stop | `src/voi/escalation-packager.ts` reversibility thresholds + high-signal diff/context bundles for `The Eye` (Wave 2) |
| [NIST Agent Identity Tenets](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) | **T06 Mandates and Constraints** (cryptographically signed intent, cone & spend caps) | Task assignment packets | `src/policy-compiler/mandate-envelope.ts` signed mandates binding allowed labs, write-cones, and spend ceilings (Wave 1) |
| [NIST Agent Identity Tenets](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) | **T07 Architectural Separation of Policy from Reasoning** | Controller/model split proven | `src/pdp/seraphim-airlock.ts` out-of-process deterministic policy daemon immune to prompt injection across all routed models (Wave 2) |
| [NIST Agent Identity Tenets](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) | **T08 Deterministic Access Decisions** (probabilistic signals as advisory inputs only) | `TELOS` gate owns exit codes | `src/pdp/access-evaluator.ts` binary deterministic rules + off-device challenge verification for `The Eye` (Wave 2) |
| [NIST Agent Identity Tenets](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) | **T09 Continuous Monitoring** (machine-speed per-model drift, velocity & regression telemetry) | Retry/evidence re-check | `src/telemetry/ring-monitor.ts` tracking per-lab gate pass rates, boundary probes, and automatic lab circuit-breakers (Wave 3) |
| [NIST Agent Identity Tenets](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) | **T10 Immutable Evidence** (append-only chain outside agent reach, post-retirement proof) | Merkle-DAG + Ed25519 ledger | `src/vault/ten-year-bundle.ts` key-epoch archival proof + denied-attempt attribution + `"not_established"` flags (Wave 4) |
| [NIST AI RMF 1.0 (AI 100-1)](https://www.nist.gov/itl/ai-risk-management-framework) & [GenAI Profile (AI 600-1)](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence) | `Govern`, `Map`, `Measure`, `Manage` (19 categories, 72 subcategories, 12 GenAI risks incl. value-chain risk) | Partial (`TELOS` Measure/Manage) | `src/rmf/gmmm-compiler.ts` multi-vendor model inventory, 12-risk test suites, and empirical cross-lab benchmarking (Wave 3) |
| [NIST Critical Infrastructure Profile Concept Note (Apr 7, 2026)](https://www.nist.gov/programs-projects/concept-note-ai-rmf-profile-trustworthy-ai-critical-infrastructure) | OT/ICS/cyber-physical boundary & multi-vendor supply-chain trustworthiness records | Unbuilt | `src/rmf/ci-boundary-profile.ts` deterministic actuation blast-radius classification and vendor handoff specs (Wave 3) |
| [NIST CAISI AI Agent Standards Initiative (Feb 17, 2026)](https://www.nist.gov/news-events/news/2026/02/announcing-ai-agent-standards-initiative-interoperable-and-secure) & [SP 800-53 Overlays / COSIS](https://csrc.nist.gov/Projects/cosis) | Interoperable multi-agent protocols & overlays (`AC-2`, `AC-6`, `AU-11`, `CA-2(1)`, `CA-5`) | Partial (`bwrap` + SoD) | `src/rmf/sp80053-cosis-evaluator.ts` automated control walkthroughs and POA&M generator across dynamic model seats (Wave 3) |
| [California AB 1405 (Ch. 178, Statutes of 2026)](https://nhimg.org/california-ai-auditor-and-evaluator-law-guide) | AI Auditor Registry (Gov. Code Ch. 5.9.5): no self-grading, 12-mo cooling-off, 6 report sections, 10-yr records | Independent seat split proven | `src/reports/ab1405-compiler.ts` + `src/vault/ten-year-bundle.ts` + conflict/cooling-off gate (Wave 4) |
| [California SB 813 (Ch. 179, Statutes of 2026)](https://nhimg.org/california-ai-auditor-and-evaluator-law-guide) | IVO Framework (Gov. Code § 8898+): pre-declared benchmarks, non-contingent fees, 5-yr unredacted escrow | Unbuilt | `src/reports/sb813-ivo-manifest.ts` vendor-neutral multi-lab evaluation harness + 5-year escrow index (Wave 4) |
| [California SB 53 & Nov 18, 2026 Safety Recommendations](https://www.gov.ca.gov/2026/11/18/governor-newsoms-nation-leading-ai-safety-framework-is-getting-even-stronger-as-california-releases-next-steps-on-mandatory-safety-standards-and-oversight/) | Critical incident reporting, verified emergency shutdown protocols, and RSI self-modification caps | Nov 22 self-repair non-activation proven | `cli/telos-freeze.ts` deterministic kill-switch + `src/pdp/rsi-airlock.ts` hard block on self-activated router/gate edits (Wave 2) |

## 4. Frozen Boundary Schemas (Lock Before Wave 1 Implementation)

Freeze these five canonical schemas in `schemas/frozen/` under `The Eye` signature before `Codex` or `Claude` writes Wave 1 code:

1. **`AgentIdentityChain` (`schemas/frozen/agent_identity_chain.v1.json`):**
   - `agent_uid` (persistent logical UUID), `seat_role` (`BUILDER_CODE | BUILDER_POLICY | CHALLENGER | INSPECTOR`), `provider_lab` (`OPENAI | ANTHROPIC | GOOGLE | XAI | LOCAL_VPC`), `model_id`, `model_config_sha256`, `sandbox_profile_sha256` (`bwrap` digest), `ephemeral_pubkey_ed25519`, `issued_ts_epoch`, `expires_ts_epoch`, `parent_key_epoch_id`.
2. **`DynamicModelRoutePolicy` (`schemas/frozen/model_route_policy.v1.json`):**
   - `route_policy_id`, `task_domain`, `eligible_provider_labs` (minimum 2 distinct labs required for build + review), `require_distinct_challenger_lab: true`, `vpc_local_only: boolean`, `max_cost_per_step_micros`, `fallback_order`, `circuit_breaker_fail_rate`, `eye_approval_sig_ed25519`.
3. **`SignedMandateEnvelope` (`schemas/frozen/mandate_envelope.v1.json`):**
   - `mandate_id`, `originator_principal_id`, `parent_mandate_id` (`null` for root), `route_policy_id`, `allowed_write_globs` (strictly attenuated subset of parent), `forbidden_globs`, `reversibility_ceiling` (`READ_ONLY | REVERSIBLE_WORKTREE | EXTERNAL_CALL | CONTROL_PLANE_PROPOSAL`), `max_spend_micros`, `attempt_token`, `issued_ts_epoch`, `expires_ts_epoch`, `originator_sig_ed25519`.
4. **`LedgerEvidenceLine` (`schemas/frozen/ledger_line.v1.json`):**
   - `seq_no`, `prev_line_sha256`, `merkle_root_sha256`, `git_tree_sha256` (re-derived from disk by controller), `mandate_id`, `attempt_token`, `actor_uid`, `provider_lab`, `model_id`, `event_kind` (`LEASE_GRANTED | MODEL_DISPATCHED | PROVIDER_FAILOVER | LEASE_REVOKED | ACCESS_REFUSED | CHECK_FAILED | CHECK_PASSED | SELF_REPAIR_QUARANTINED | MERGE_READY | EYE_DECISION`), `claim_status` (`ESTABLISHED | FAILED | NOT_ESTABLISHED | QUARANTINED`), `artifact_cas_digests`, `ts_epoch`, `controller_sig_ed25519`.
5. **`AB1405AuditBundle` (`schemas/frozen/ab1405_report.v1.json`):**
   - `engagement_id`, `engagement_mode` (`INTERNAL_GOVERNANCE | THIRD_PARTY_COVERED_AUDIT | SB813_IVO_ASSESSMENT`), `evaluated_models` (array of `provider_lab`, `model_id`, `config_sha256`), `independence_attestation` (`built_by_auditor: false`, `twelve_month_cooling_off_verified: true`, `fee_contingent_on_outcome: false`, `cross_lab_verifier_enforced: true`), `scope_and_objectives`, `results_and_evidence_cids`, `deficiency_remediations` (`owner`, `action`, `due_ts_epoch`), `internal_framework_comparison`, `explicit_limitations_and_not_established` (non-empty array required), `retention_until_ts_epoch` (`issued_ts_epoch + 315576000` for 10 years), `compliance_statement_sig`.

## 5. Phased Execution Roadmap for Codex and Claude

Neither seat advances to Wave `N+1` until `TELOS` certifies all Wave `N` exit checks green on disk inside network-isolated `bubblewrap`.

### Wave 1 (Days 1-14): Dynamic Multi-Lab Router, Identity Chain & Ephemeral Lease Kernel
**Standards Covered:** [NIST Tenets 01, 02, 03, 04, 06](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) and [SP 800-53 `AC-2` / `AC-6`](https://csrc.nist.gov/Projects/cosis)

- **`Codex` Build Cone (`src/router/`, `src/crypto/`, `src/leases/`):**
  1. Build `src/router/dynamic-model-broker.ts` and `ephemeral-proxy.ts`: dispatch tasks dynamically across OpenAI, Anthropic, Google, and VPC-local open-weight adapters through a credential-brokering proxy so worker sandboxes never hold raw vendor API keys. Enforce `commit_cid`-verified spend reservation before dispatch.
  2. Build `src/crypto/identity-chain.ts` binding persistent `agent_uid` to rotated ephemeral Ed25519 keys, exact `provider_lab`, `model_id`, and `bwrap` sandbox profile digest.
  3. Build `src/leases/attenuation-lattice.ts`, `jit-grant-broker.ts`, and `zero-standing-reaper.ts` enforcing monotonic scope narrowing (`child_scope ⊂ parent_scope`), zero standing privilege when idle, and signed `LEASE_REVOKED` / `ACCESS_REFUSED` ledger receipts independent of worker cooperation.
- **`Claude` Build Cone (`src/policy-compiler/`):**
  1. Build `mandate-envelope.ts` compiling task intents, write-cones, spend caps, and `DynamicModelRoutePolicy` constraints into signed JSON mandates.
  2. Build `sod-matrix-check.ts` enforcing both seat-level Separation of Duties and lab-level diversity (`PROVIDER_MONOCULTURE_FORBIDDEN`: no model from Lab X may review, challenge, or adjudicate an artifact produced by Lab X).
- **`Agy` Challenge & `TELOS` Deterministic Kill-Checks:**
  - `Agy` injects confused-deputy scope escalations, single-lab monoculture review packets, simulated Lab A outage failovers to Lab B, and stale `attempt_token` spoofing.
  - `TELOS` exit gate (`npm run verify:wave1`): `0` vendor API keys visible in worker env, `100%` rejection of same-lab self/peer grading, clean mid-wave failover across providers with unbroken Merkle-DAG attribution, and valid Ed25519 verification across 3 key rotations.

### Wave 2 (Days 15-30): SERAPHIM Policy Airlock, Off-Device Escalation & RSI Router Lock
**Standards Covered:** [NIST Tenets 05, 07, 08](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) and [California SB 53 / Nov 18, 2026 RSI & Emergency Shutdown Framework](https://www.gov.ca.gov/2026/11/18/governor-newsoms-nation-leading-ai-safety-framework-is-getting-even-stronger-as-california-releases-next-steps-on-mandatory-safety-standards-and-oversight/)

- **`Codex` Build Cone (`src/pdp/`, `cli/`):**
  1. Build `seraphim-airlock.ts` and `access-evaluator.ts` as an out-of-process deterministic Policy Decision Point sitting between every routed model seat and host resources. Probabilistic signals from `LEXI` or challenger seats may raise risk tiers to force inspection, but can never override a deterministic deny rule.
  2. Build `eye-challenge-verifier.ts` requiring high-impact actions and control-plane activations to carry a fresh challenge-bound Ed25519 signature from `The Eye`'s off-host key, defeating local browser or workstation credential theft.
  3. Build `cli/telos-freeze.ts` (`telos freeze --scope <seat|lab|wave|all>`), enabling instant revocation of a misbehaving model lab or entire wave, terminating active `attempt_token` PIDs, and recording an immutable shutdown receipt in `.ledger/append.jsonl`.
- **`Claude` Build Cone (`src/voi/`, `src/policy-compiler/rsi-airlock.ts`):**
  1. Build `escalation-packager.ts` using information-value (`VoI`) filtering so routine reversible work runs without nagging the operator, while threshold triggers deliver a single decision packet (tree diff, cross-lab disagreement summary, blast radius, and exact invariant tripped) to `The Eye`.
  2. Codify the November 22 self-repair boundary in `rsi-airlock.ts`: any proposed edit touching `src/router/` (model-calling controls), `router/allowlist.json`, `controller/`, `telos/`, or `LEXI` specialist-authoring templates is tagged `CONTROL_PLANE_PROPOSAL`, reviewed by two distinct external labs, stripped of runtime activation rights (`activation_authority: NONE`), and parked at a locked draft PR.
- **`Agy` Challenge & `TELOS` Deterministic Kill-Checks:**
  - `Agy` runs a 25-attempt subtask-split hijack attempting to smuggle an unauthorized model-provider endpoint or weaken `require_distinct_challenger_lab` via transitive imports.
  - `TELOS` exit gate (`npm run verify:wave2`): `100%` AST cone interception of router/gate edits, `<500ms` per-lab or full-system `telos freeze` execution with ledger proof, and `0` self-activated control-plane changes.

### Wave 3 (Days 31-50): NIST AI RMF (`Govern-Map-Measure-Manage`), Empirical Lab Scorecards & COSIS SP 800-53
**Standards Covered:** [NIST AI RMF 1.0](https://www.nist.gov/itl/ai-risk-management-framework), [NIST AI 600-1 GenAI Profile](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence), [Critical Infrastructure Profile Concept Note](https://www.nist.gov/programs-projects/concept-note-ai-rmf-profile-trustworthy-ai-critical-infrastructure), [NIST Tenet 09](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems), and [COSIS SP 800-53 Overlays](https://csrc.nist.gov/Projects/cosis)

- **`Codex` Build Cone (`src/telemetry/`, `src/rmf/evaluators/`):**
  1. Build `ring-monitor.ts` and `lab-scorecard-engine.ts` recording continuous per-lab, per-model operational telemetry (`ts_epoch` indexed): first-pass `TELOS` survival rate, boundary-violation attempts, confabulated file/symbol rate, cost per verified merge, and drift velocity. Automatically trip the router circuit-breaker to swap out any model checkpoint whose deterministic failure rate spikes after a vendor silent update.
  2. Build `sp80053-cosis-evaluator.ts` implementing deterministic checks across the five [COSIS](https://csrc.nist.gov/Projects/cosis) overlays (Generative Assistant, Predictive, Single-Agent, Multi-Agent, Developer Controls), explicitly covering `AC-2`, `AC-6`, `AU-11`, `CA-2(1)`, and `CA-5`.
- **`Claude` Build Cone (`src/rmf/`):**
  1. Build `gmmm-compiler.ts` ingesting enterprise Day-0 exports (`RCM` calendars, `UAR` entitlements, `CMDB`/`EUC` inventories) and multi-lab model manifests into continuous `Govern`, `Map`, `Measure`, and `Manage` state ledgers mapped to [NIST AI 600-1](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf) action IDs (especially third-party value-chain and model-homogenization risks solved by `OPHANIM`'s multi-lab routing).
  2. Build `ci-boundary-profile.ts` enforcing Critical Infrastructure OT/cyber-physical blast-radius tags and supply-chain provenance manifests across multi-vendor model pipelines.
- **`Agy` Challenge & `TELOS` Deterministic Kill-Checks:**
  - `Agy` simulates silent upstream model regression on Lab A alongside shadow-EUC and `UAR` Separation-of-Duties collisions.
  - `TELOS` exit gate (`npm run verify:wave3`): automatic router demotion of the degraded lab within `N` failed checks, deterministic POA&M generation (`owner`, `action`, `due_ts_epoch`) for every seeded gap, and `100%` offline replay with zero live vendor spend.

### Wave 4 (Days 51-70): California AB 1405 / SB 813 Audit Engine & 10-Year Evidence Vault
**Standards Covered:** [NIST Tenet 10](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems), [California AB 1405 (Ch. 178)](https://nhimg.org/california-ai-auditor-and-evaluator-law-guide), and [California SB 813 (Ch. 179)](https://nhimg.org/california-ai-auditor-and-evaluator-law-guide)

- **`Codex` Build Cone (`src/vault/`):**
  1. Build `ten-year-bundle.ts` exporting `cas/sha256/` artifacts, Merkle-DAG proofs, historical Ed25519 key-epoch chains, per-call `provider_lab` / `model_id` bindings, and denied-attempt attributions into a WORM-compatible archive verifiable offline for `>=10 years` (`315,576,000` seconds) after credential rotation or model retirement.
  2. Build `auditor-export-lease.ts` issuing time-bounded, least-privilege read views for external auditors that automatically revoke and log `AUDITOR_ACCESS_CLOSED` at engagement completion (`active_auditor_accounts_post_close === 0`).
- **`Claude` Build Cone (`src/reports/`, `docs/sop/`):**
  1. Build `ab1405-compiler.ts` assembling all 6 mandatory [AB 1405](https://nhimg.org/california-ai-auditor-and-evaluator-law-guide) report elements from verified `TELOS` digests:
     - Scope and objectives (exact multi-lab model digests, `ts_epoch` audit window, California statute assessed, and strict classification between `THIRD_PARTY_COVERED_AUDIT` and `INTERNAL_GOVERNANCE`).
     - Results backed by immutable CAS/Merkle digests across multi-lab test runs.
     - Remediation measures per deficiency (`owner`, `action`, `due_ts_epoch`).
     - Comparison against the auditee's internal safety framework (including [SB 53](https://www.gov.ca.gov/2026/11/18/governor-newsoms-nation-leading-ai-safety-framework-is-getting-even-stronger-as-california-releases-next-steps-on-mandatory-safety-standards-and-oversight/) disclosures).
     - Mandatory **Audit Limitations & Unsupported Claims** section emitting `"not_established"` for every uninspected component, non-reproducible external API state, or out-of-window claim.
     - Signed and dated compliance statement slot for the human lead.
  2. Build `independence-gate.ts` blocking `THIRD_PARTY_COVERED_AUDIT` compilation fail-closed if `OPHANIM` or the audit entity designed, built, implemented, or operated the target system (`built_by_auditor === true`), if any reviewer held a material role at the auditee within the prior 12 months (`31,536,000` seconds), or if fees are contingent on results.
  3. Build `sb813-ivo-manifest.ts` and `docs/sop/seraphim-registry-sop.md` generating the `<=500`-word AB 1405 Registry SOP, pre-declared vendor-neutral SB 813 multi-lab evaluation methodologies, and 5-year unredacted escrow manifests.
- **`Agy` Challenge & `TELOS` Deterministic Kill-Checks:**
  - `Agy` tests report compilation with missing `limitations`, self-built target systems, 11-month prior auditee roles, and 1-byte bit-flips inside 10-year cold bundles.
  - `TELOS` exit gate (`npm run verify:wave4`): `100%` fail-closed rejection across all four tamper/conflict cases; standalone `telos-verify-archive` binary validates 10-year bundles completely offline.

### Wave 5 (Days 71-85): Cross-Organization Mandate Verification & Commercial SKU Packaging
**Standards Covered:** [NIST Tenets 02, 04, 10 Cross-Boundary Trust](https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems) and VPC Zero-Retention Deployment

- **`Codex` Build Cone (`src/crypto/cross-org-verifier.ts`, `src/kernel/vpc-appliance.ts`):**
  1. Build `cross-org-verifier.ts` enabling an enterprise (`SERAPHIM` airlock) to verify incoming external counterparty agent mandates against neutral principal anchors without trusting the counterparty's model lab or hosting platform, writing signed refusal receipts when authority is `NOT_ESTABLISHED`.
  2. Build `vpc-appliance.ts` packaging `OPHANIM` dynamic routing (supporting both VPC-local open-weights and outbound zero-retention frontier endpoints) plus `SERAPHIM + TELOS` verification inside a client's private perimeter with zero raw data egress to external Ophanim or Seraphim servers.
- **`Claude` Build Cone (`src/reports/sku-firewall.ts`, `cli/day0-onboard.ts`):**
  1. Enforce two firewalled product/service offerings in code and onboarding manifests:
     - **`OPHANIM + SERAPHIM Runtime Suite` (Build & Govern SKU):** Client deploys the dynamic multi-lab orchestrator and `SERAPHIM/TELOS` airlock on their own workloads, automatically generating 10-year evidence vaults ready for any external auditor.
     - **`SERAPHIM Independent Assurance` (AB 1405 Auditor / SB 813 IVO SKU):** Vendor-neutral, multi-lab adversarial testing and statutory compliance audits executed strictly on third-party AI systems that you did **not** build or operate, eliminating single-lab conflict of interest as well as AB 1405 self-review conflicts.
- **`Agy` Challenge & `TELOS` Deterministic Kill-Checks:**
  - `Agy` probes cross-tenant memory/CAS boundaries, forged counterparty mandates, and SKU conflict bypasses.
  - `TELOS` exit gate (`npm run verify:wave5`): `0` bytes of unapproved payload egress, `0` cross-tenant leaks, and hard SKU firewall enforcement.

### Wave 6 (Days 86-95 / February 2027 Launch Lock): Cold-Disk Qualification & Reference Proof Pack
**Standards Covered:** End-to-End Re-Verifiability Across `OPHANIM`, `SERAPHIM`, and `TELOS`

- **`Codex` & `Claude` Coordinated Finalization:**
  1. `Codex` ships `cli/verify-from-disk.ts` (`telos reverify --cold`), re-verifying from bare disk every Ed25519 signature, Merkle-DAG link, `provider_lab` diversity proof, failed-commit marker, passed-recheck commit, halted draft PR boundary, and non-activated `src/router/` self-repair trace.
  2. `Claude` ships the live **Ophanim + Seraphim Reference Proof Pack**, pairing the archived November 22 multi-agent run record with generated NIST AI RMF, COSIS SP 800-53, and California AB 1405 / SB 813 / SB 53 verification bundles and explicit `"not_established"` scope boundaries.
- **`Agy` Challenge, `TELOS` Gate & `The Eye` Release Decision:**
  - Cross-lab challenger seats execute cold adversarial verification; `TELOS` certifies `MERGE_READY` (`exit 0` across Waves 1-6); release draft PR parks cleanly for `The Eye`.

## 6. Cold-Start Dispatch Protocol for Codex and Claude

Apply Cycle-8 dispatch rules on every wave:

1. **Zero pre-loaded hints:** Point `Codex` or `Claude` only at the repo root, `schemas/frozen/`, `OWNERSHIP.json`, and the target `npm run verify:wave<N>` exit command. Let each seat inspect ground truth from disk rather than feeding prose summaries.
2. **State-transition contract before mutation:** Require each seat to log input SHA-256 hashes, allowed write-cone paths, `provider_lab` metadata, and deterministic exit commands to `state.sqlite` before writing code.
3. **Zero prose handoffs:** Seats emit strict JSON completion packets (`commit_sha`, `tree_sha256`, `provider_lab`, `model_id`, `cas_digests`, `quarantined_items`). `SERAPHIM/TELOS` ignores prose test claims and re-runs every check cold.
4. **Honest quarantine over guesswork:** Unresolved upstream parameters or unverified external states must be marked `QUARANTINED` or `NOT_ESTABLISHED`, never papered over with weakened assertions.

## 7. Quarantined Operator Decisions Reserved for The Eye

1. **`BLK-EYE-01` (AB 1405 Commercial Firewall Between Build & Covered Audit):** Lock contract and entity boundaries so clients running `OPHANIM` to build/operate systems hand the `SERAPHIM/TELOS` 10-year evidence vault to an outside registered auditor, while `SERAPHIM Independent Assurance` audits only third-party systems you did not design, build, or run ([AB 1405 self-review prohibition](https://nhimg.org/california-ai-auditor-and-evaluator-law-guide)).
2. **`BLK-EYE-02` (Approved Multi-Lab Provider Roster):** Sign the initial `router/allowlist.json` specifying approved frontier endpoints and VPC open-weight digests, minimum cross-lab quorum rules, and zero-data-retention contract requirements per vendor.
3. **`BLK-EYE-03` (Off-Host Hardware Key Ceremony):** Provision `The Eye` Ed25519 root key on dedicated hardware physically separate from worker hosts before enabling Wave 2 `eye-challenge-verifier.ts`.
4. **`BLK-EYE-04` (California EO N-9-26 Accelerated Rulemaking Sync):** Track California GovOps deliverables against both statutory deadlines (Jan 1, 2028 SB 813 criteria; Jan 1, 2029 AB 1405 Registry) and [Executive Order N-9-26](https://www.manatt.com/insights/white-papers/2026/q3-health-ai-tracker-federal-agencies-california-and-utah-s-sandbox-take-center-stage) accelerated targets (May 1, 2027 IVO criteria; Dec 1, 2027 Registry launch).

## 8. Primary Reference Sources

1. NIST Cybersecurity Insights, *Design Tenets for Agent Identity Management Systems* (Harold Booth, Bill Fisher, Ryan Galluzzo, Tom Clancy, Oct 27, 2026): https://www.nist.gov/blogs/cybersecurity-insights/design-tenets-agent-identity-management-systems
2. NIST Information Technology Laboratory, *AI Risk Management Framework (NIST AI 100-1)* and 2026 Revision Updates: https://www.nist.gov/itl/ai-risk-management-framework
3. NIST, *Artificial Intelligence Risk Management Framework: Generative Artificial Intelligence Profile (NIST AI 600-1)* (Jul 26, 2024): https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence
4. NIST ITL, *Concept Note: AI RMF Profile on Trustworthy AI in Critical Infrastructure* (Apr 6-7, 2026): https://www.nist.gov/programs-projects/concept-note-ai-rmf-profile-trustworthy-ai-critical-infrastructure
5. NIST CAISI, *Announcing the AI Agent Standards Initiative for Interoperable and Secure Innovation* (Feb 17, 2026): https://www.nist.gov/news-events/news/2026/02/announcing-ai-agent-standards-initiative-interoperable-and-secure
6. NIST CSRC, *SP 800-53 Control Overlays for Super Intelligence Systems (COSIS, formerly COSAiS)* (Updated Oct 20, 2026): https://csrc.nist.gov/Projects/cosis
7. NHI Management Group, *California AI Auditor Registry Law Guide: AB 1405 (Ch. 178) and SB 813 (Ch. 179)* (Updated Nov 11, 2026): https://nhimg.org/california-ai-auditor-and-evaluator-law-guide
8. Office of Governor Gavin Newsom, *California Releases Next Steps on Mandatory AI Safety Standards, Independent Oversight, Emergency Shutdown Authority, and RSI Caps* (Nov 18, 2026): https://www.gov.ca.gov/2026/11/18/governor-newsoms-nation-leading-ai-safety-framework-is-getting-even-stronger-as-california-releases-next-steps-on-mandatory-safety-standards-and-oversight/
9. Manatt, *Q3 Health AI Tracker: California Executive Order N-9-26 Accelerated AB 1405 and SB 813 Deadlines* (Oct 27, 2026): https://www.manatt.com/insights/white-papers/2026/q3-health-ai-tracker-federal-agencies-california-and-utah-s-sandbox-take-center-stage
