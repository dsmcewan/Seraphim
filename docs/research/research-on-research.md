# Research on research: key terms and patterns from seven sources

The owner asked on 2026-11-23 for the seven sources behind `research/optimize.mjs` to be read for their key terms and patterns, and for those to be used in the files.

**How they were read.** All seven were fetched and read in full on 2026-11-23: source 1 by a web reader, and sources 2 to 7 downloaded as HTML and read as text. The text conversion stripped every formula, so formulas below come from the papers' prose only. Figures were not read. Each summary was produced by a reader that used the source alone.

**What this is not.** These are other people's results on other systems. None was measured on the Carbon team, which has not run.

## Sources

1. Anthropic, [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) (2025)
2. Cemri et al., [Why Do Multi-Agent LLM Systems Fail?](https://arxiv.org/abs/2503.13657v2) (the MAST taxonomy)
3. [LiveResearchBench](https://arxiv.org/html/2510.14240v4)
4. [Dr. Bench](https://arxiv.org/abs/2510.02190)
5. [DREAM: Deep Research Evaluation with Agentic Metrics](https://arxiv.org/html/2602.18940v1)
6. [Not Worth Another Token: Marginal Value Estimation for Efficient Deep Research Agents](https://arxiv.org/abs/2608.08389)
7. Shimomoto, [I tried an Opus orchestrator and killed it](https://dev.to/shimo4228/i-tried-an-opus-orchestrator-and-killed-it-the-roi-of-multi-agent-systems-1f7g)

## Key terms

| Term | Source | Meaning |
|---|---|---|
| Orchestrator-worker pattern | 1 | "a lead agent coordinates the process while delegating to specialized subagents that operate in parallel" |
| Subagent compression | 1 | A subagent explores in its own context and condenses "the most important tokens" for the lead |
| Breadth-first query | 1 | A question with several independent directions. This is where multi-agent teams do best. |
| "Game of telephone" | 1 | Findings degrade when copied through the lead's context. The fix is to store outputs and pass references. |
| MAST | 2 | A taxonomy of 14 failure modes in 3 categories, from 200+ runs |
| Step repetition (FM-1.3) | 2 | "Unnecessary reiteration of previously completed steps". The most common failure, at 17.14%. |
| Unaware of termination conditions (FM-1.5) | 2 | Not knowing when to stop (9.82%) |
| Premature termination (FM-3.1) | 2 | Stopping before the objective is met (7.82%) |
| Fail to ask for clarification (FM-2.2) | 2 | Guessing when information is unclear (11.65%) |
| Citation errors E1, E2, E3 | 3 | E1 invalid link, E2 irrelevant link, E3 a claim its source does not support |
| Citation Association | 3 | Whether each factual claim carries a source at all |
| Claim Attribution (CA) | 5 | Cited claims divided by verifiable claims |
| Citation Faithfulness (CF) | 5 | Whether the cited source, when fetched, supports the claim |
| Citation Integrity (CI) | 5 | The harmonic mean of CA and CF |
| "Citation-Alignment Fallacy" | 5 | A citation can support a claim that is false or outdated |
| Contribution/Token | 4 | "information density per token" |
| Marginal value | 6 | "how much new, useful information each contributes beyond what is already collected" |
| Pre-retrieval, post-retrieval and pre-synthesis pruning | 6 | The three points where low-value work can be cut |

## Patterns, and what each changed here

| Pattern | Source | In the files |
|---|---|---|
| **A delegation needs four things:** "an objective, an output format, guidance on the tools and sources to use, and clear task boundaries". A short instruction caused duplicated work. | 1 | The team already demands a question, scope, tools, bounds, expected evidence and a reason. Added to the coordinator's brief: state what is *not* the specialist's job (`PRACTICE`). |
| **Effort tiers:** a fact gets "1 agent with 3-10 tool calls"; a comparison gets "2-4 subagents with 10-15 calls each"; complex research gets more than 10 subagents. An early agent spawned 50 subagents for a simple query. | 1 | `planEffort` already set the number of specialists. Added tool-call tiers (`TOOL_CALLS`): a fact's coordinator gets 10, and a comparison's specialists get 15 each. The guard lowers a bound and never raises one. |
| **Search broad, then narrow.** Long, specific queries returned little. | 1 | A `SEARCH` line in the brief. |
| **Stop when the evidence is enough.** Agents kept going "when they already had sufficient results". Step repetition and not knowing when to stop make up 27% of failures. | 1, 2 | A `STOP` line in the brief. The overlap refusal already blocks repeated delegations. |
| **Ask, don't guess** (FM-2.2). | 2 | An `UNCLEAR` line: record it in `unresolved`. |
| **Stop a round that adds nothing.** Early steps surface the core facts. Cutting low-value expansion early saved up to 73% of tokens for about 2% quality. Late cuts saved 0 to 2.5%. *Where* you cut matters more than the scoring rule. | 6 | `marginalStop`: advise stopping when the last billed round added fewer new pieces of evidence than a threshold (default 1). The effort rule and overlap refusal are the early cuts, made before anything is billed. |
| **Token use explains most of the result** (80% of variance on one benchmark). Multi-agent runs use about 15 times the tokens of a chat. | 1, 4 | `yieldOf` now reports tokens and pieces per 1,000 tokens, beside pieces per request. |
| **A citation is not proof.** One system cited often (CA 75–80) while its sources rarely supported the claim (CF 10–20). Most citation errors are E3. Swapping in 15 well-cited false claims left an older score unchanged. | 3, 5 | `citationIntegrity` computes CA, CF and CI from a checker's verdicts and lists the unsupported claims. The team's controller already prevents E1, since a source must have been read. **The checker itself is not built.** |
| **Check which model actually answered.** Subagents meant to be one model ran as a cheaper one, unnoticed. | 7 | `servedModelMismatches` lists nodes whose serving model differs from the one asked for, or is unknown. The team already records both. |
| **Restrict who may end the work, and cap the rounds.** Letting only a verifier terminate, with an iteration cutoff, raised one system's accuracy from 25.0 to 40.6. Structural changes beat prompt changes. | 2 | Already so: only the coordinator says `satisfied`, a "satisfied" with no evidence fails, and rounds are bounded. Nothing added. |
| **A verifier is "not a silver bullet".** Superficial checks miss errors. Check the high-level objective as well as the details. | 2 | Noted for the claim checker (RO3). Not built. |
| **Multi-agent pays only for high-value, parallel work.** One team scored 8% better for 2 times the cost and 9 times the time; the orchestrator re-reading every subagent's full output was 94% of the cost. | 1, 7 | The effort rule sends a fact to one agent. The team already passes the coordinator bounded findings, not full reports. |
| **Evaluate blind, against a rubric.** About 20 queries is enough to start. One judge call scoring 0.0–1.0 plus pass or fail was the most consistent. Criteria: factual accuracy, citation accuracy, completeness, source quality, tool efficiency. A single holistic rating agreed with humans less than 60% of the time. | 1, 3, 7 | Not built. This would be the way to tune the thresholds here (RO2). |

## How the MAST failure modes map to the team

| Failure mode (share of failures) | What guards against it |
|---|---|
| FM-1.3 Step repetition (17.14%) | Overlap refusal; the team's own duplicate-question refusal |
| FM-2.6 Reasoning-action mismatch (13.98%) | Nothing here. A claim checker would catch the part that shows up as an unsupported finding. |
| FM-2.2 Fail to ask for clarification (11.65%) | The `UNCLEAR` line; the report's `unresolved` list |
| FM-1.1 Disobey task specification (10.98%) | The team refuses a report or delegation that breaks its contract |
| FM-1.5 Unaware of termination conditions (9.82%) | The `STOP` line; round and request bounds; `marginalStop` |
| FM-3.1 Premature termination (7.82%) | "Satisfied" with no evidence fails. `marginalStop` needs two billed rounds before it advises stopping. |
| FM-3.2 and FM-3.3 No, incomplete or incorrect verification (13.48%) | Only cited-source checking. **This is the largest gap.** |

## What the sources do not settle

- **No threshold here is measured.** The 80% overlap threshold, the tool-call tiers and `min_new_pieces` are starting values. Source 6 says thresholds are task-dependent.
- **Stopping early can lose minority evidence.** Source 6 warns pruning "may discard contradictory evidence, minority viewpoints, or important caveats".
- **Scores depend on the judge.** In source 6 the same setup scored 91.50 or 47.67 depending on the judge model.
- **Source 1's figures are its authors' own internal results** (for example +90.2% over a single agent), with no independent replication found.
- **Source 2 has an internal inconsistency:** one system's baseline is given as 33.33%, as 25.0 and as "75% failure".
