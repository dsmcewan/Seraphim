# What Seraphim already has, per project in the survey's top ten

**Status:** an input for FED-1-SCREEN's "what Seraphim already has that does this" column, offered by the planning session. It is not part of the screen and is no one's decision. It describes **Seraphim only**, from this repository. It says nothing about what any project actually is or does: the survey is unverified, and FED-1 checks that. Where a row says "none", the repository has nothing; it does not mean the project is useful.

| # | Project (survey's line) | What Seraphim already has nearby | Where | What it leaves out |
|---|---|---|---|---|
| 1 | Darwin Gödel Machine (governed recursive improvement) | Reflection and the self-repair idea, under a fence: a model seat may propose a change to its own cone but never to the control plane | `reflect/`, `AGENTS.md` rule 4, `proposals/ownership/` | Anything that lets an agent change its own checker. This is the fence risk for the whole study |
| 2 | Paperclip (organizational orchestration) | Seats, a dispatch record per ticket, roles per lab, a board with dependencies | the board, `AGENTS.md` seat table, `dispatch` fields | Budgets per agent as a first-class record; the board's seats are text (S1) |
| 3 | Inspect AI (independent verification) | Codex validating against a pinned brief, blind scoring, an adversarial reviewer on another lab | `docs/validation-briefs/`, `docs/validation-results/`, `seats/xai` plan | A standard evaluation runner; validation is prose and a brief, not a reusable harness |
| 4 | Graphiti (temporal knowledge graphs) | `supersedes` links on every ticket's history, a content-addressed board, the knowledge graph with provenance | `board/store/`, `graph/`, `packages/graph/` | Current-versus-superseded facts for decisions: the clash flag is the first step |
| 5 | ShinkaEvolve (candidate evolution) | Incumbent kept unless the challenger is shown better; seat A/B with a sign test; the non-inferiority proposal | `seats/ab.mjs`, `docs/plans/2026-11-24-noninferiority-margin.md` | Evolving candidates; Seraphim only compares two |
| 6 | OpenCog Hyperon (cognitive architecture) | None | | |
| 7 | Project Sid (persistent civilizations) | None in Seraphim. ARGO and OPHANIM hold the world-ledger side | outside this repository | |
| 8 | OpenHands (engineering execution) | The Google seat: a governed launcher, a budget, a jail, role cards; Codex CLI in a jail | `pantheon/bin/agy-seat.mjs`, `pantheon/.agents/` | Several backends behind one interface in this repository |
| 9 | Lean (formal verification) | Tests, deliberate breaks (mutation testing), three-implementation schema checks | `tests/`, `tests/cross/` | Proofs; checks here are tests, not formal verification |
| 10 | DSPy (evidence-driven optimization) | Reflection packets that turn lessons into experiments, the A/B decision rule | `reflect/`, `seats/ab.mjs`, `research/optimize.mjs` | Automatic prompt or pipeline optimization; experiments are run by hand |

## Three projects outside the ten that answer troubles we have had

Offered because the ranking is the survey's. These are the planner's suggestion to FED-1, for any seat to weigh.

| Project | The trouble it would answer | What Seraphim has |
|---|---|---|
| AgentDojo | Agents handed untrusted instructions: ticket text read as instructions (the confused-deputy risk behind W1-AGY) | `AGENTS.md` rule 2, `recorded()` in the navigator plan |
| Cedar / Open Policy Agent | Deterministic authorization: who may write what | `proposals/ownership/cone-check.mjs`, the allowlist verifier |
| Temporal | Work that survives a session ending: handoffs and check-ins live outside the repository (S5) | `docs/handoffs/`, scheduled tasks |
