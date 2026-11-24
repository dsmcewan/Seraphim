# The pile, in four domains (RES-PILE)

```
activation_authority: NONE
```

**RESEARCH, NOT A PLAN.** What the four domains have in common is a finding. Nothing here opens a plan, a design or a trial ticket while EYE-D-FED-READING is open (the adviser's stop rule).

**The owner, 2026-11-24:** "Research it. Have Carbon do a deep search on the pile then split into 4 domains and what they have in common." The pile is the survey of 43 projects the owner pasted (`docs/research/federation-study/source-list.md`). Recorded on the board as RES-PILE by its writer, with conditions this run follows except where stated.

## How it was run

Carbon (`gemini-4-carbon`) read the pile, searched the web with Google Search grounding, and split it into four domains with a question each. Four Hydrogen specialists (`gemini-4-hydrogen`), one per domain, searched in depth and cited each observation. Carbon then wrote what the domains share. `research/optimize.mjs` governed it: `planEffort` (an investigation, ceiling 8), `guardRunNode` (no two specialists with overlapping scope; none refused), `yieldOf` and `servedModelMismatches`. Budget 6 requests, all used, none retried. Every request is kept as sent, with its answer and its search grounding, in `run/`; what went to Google is in `google-sends.md`, **including a breach**: request 1 sent the whole survey, which names the owner's private projects, before the condition to send only project names reached this session.

| Measure | Result |
|---|---|
| Requests | 6 of a budget of 6 |
| Model asked = model served | all 6 (`servedModelMismatches`: none) |
| Partition | all 43 projects placed, each exactly once |
| Distinct cited pieces of evidence (`yieldOf`) | 440, 73 per request |
| Specialist citations that appear in that call's own search grounding | 438 of 440 |

## The four domains

| Domain | Projects |
|---|---|
| **d1** Evolutionary optimization, self-improving systems and autonomous scientific discovery (15) | Darwin Gödel Machine, The AI Scientist v2, ShinkaEvolve, OpenEvolve, Agent Laboratory, AIDE, Sakana RSI Lab, DSPy, GEPA, AlphaEvolve, AlphaProof, AlphaChip, AlphaFold, Kosmos, Virtual Lab |
| **d2** Stateful agent runtimes, persistent knowledge and memory, and organizational orchestration (13) | Paperclip, OpenHands, OpenClaw, Hermes Agent, MetaGPT, AIOS, CAMEL-AI, Temporal, OpenCog Hyperon, Letta, Graphiti, GraphRAG, LightRAG |
| **d3** Simulated worlds, embodied sandboxes and multi-agent societies (7) | Project Sid, Generative Agents, AI Town, Voyager, OASIS, AgentSociety, Genie |
| **d4** AI evaluation, adversarial benchmarking, policy enforcement and formal verification (8) | Inspect AI, NIST Dioptra, AgentDojo, Cedar, Open Policy Agent, DeepEval, Promptfoo, Lean |

**The split mostly merges the survey's own groups.** Carbon saw them first: groups 1 and 6 became d1, 2 and 4 became d2, 3 became d3 and 5 became d4, with three projects moved (two memory projects into d1, Lean into d4). It is not independent evidence for that grouping.

## What they have in common (Carbon's synthesis, as revised after the adviser)

Each pattern is Carbon's reading of its specialists' reports; the reports cite pages, but whether a pattern is stated on the projects' own pages or inferred across them was not separated by Carbon, so read each as **inference across cited observations**.

1. **Frozen models in programmatic scaffolds** (all four): the working mechanism is a fixed foundation model wrapped in external code (search archives, memory and event stores, simulation schedulers, deterministic validators), not a new model.
2. **Model-based evaluators fail in known ways** (all four): reward hacking, judge bias, hallucination amplification and adversarial bypass of LLM judges and self-controllers.
3. **Sandboxing and permissions are often off by default, optional or escapable** (d1, d2, d4).
4. **Long-horizon runs and many agents hit cost, latency and state-synchronization limits** (d1, d2, d3).

Carbon's fifth pattern, "headline claims outrun independent replication", is moved out of this list: the adviser showed nothing in the project lists could falsify it, so it is a remark on the survey (whose claims were often ahead of what the projects' own pages show), not a property the domains share.

Where they differ most: what is optimized (d1 searches over artifacts; d2 runs work; d3 simulates; d4 measures and constrains); whether they train weights (d1 and d3 do, d2 and d4 mostly do not); how open and vendor-neutral they are (d2 and d4 ship open-source cores, d4 often under government, CNCF or nonprofit governance); and how they represent state and time (d2 keeps durable, replayable histories).

What none has, in Carbon's reading: end-to-end formal verification from intent to running side effects; defences against adaptive prompt injection and evaluator gaming where untrusted input and tools overlap; default-on multi-tenant sandboxing with spend and access governance; and independent, standardized replication tying benchmark results to real-world outcomes.

Carbon also reports that the survey miscasts several entries: Temporal, Cedar and Open Policy Agent are general software (workflow and policy engines), and Lean is a proof assistant and language from 2013, none of them "ambitious AI systems". Full text: `result.json` (its `survey_notes` repeat the private names; do not send it onward as it stands).

## The check (a lab other than the one that did the work)

The METR session (Claude) read 10 claims drawn at random (seed 20261124) from the 438 citations that appear in their call's grounding, resolving each redirect and reading the page itself: **2 supported, 5 partially supported, 1 neutral (the cited page is not about the project), 2 unverifiable** (one host does not resolve here, one page refused). Two GitHub pages refused, so their repositories' READMEs were read instead and are marked so. `citationIntegrity` over the sample: attribution 1.0, faithfulness 0.45, integrity 0.62. Details: `citation-sample.json`.

**Read the result accordingly:** the cited sources usually support a claim's core but often not every detail, and one in ten pointed at an unrelated page. The five common patterns are plausible syntheses over that evidence, not established findings.

## The adviser's objections

The group's adversarial adviser (grok-4.7, xAI) was sent only the four domains' project names and the five patterns (`xai-split-request.txt`, listed in `xai-sends.md` row 7 before it went) and asked to argue against them. Its answer, unedited, is `xai-split-answer.md`. In short: the split is "a branding sort, not a technical partition"; pattern 1 is "the most clearly false", since AlphaFold, AlphaChip, Genie, Lean, Temporal, Cedar and Open Policy Agent are not frozen models in scaffolds; pattern 4 is the weakest, because nothing in the lists could falsify it; and a split by substrate (code-executing tool agents, search over code and prompts, trained specialists and world models, memory and retrieval, society simulations, non-model infrastructure and checkers) would show patterns 1, 3 and 5 concentrated in the agent clusters rather than common to all.

**Read accordingly:** the remaining four patterns hold for a subset, the code-executing and search-over-code agents, not across the four domains. Carbon's own notes already called Temporal, Cedar, Open Policy Agent and Lean non-AI software, yet its patterns still counted them. The group's answers to each objection are in `docs/research/federation-study/adviser-responses.md`, round 4 (the board's writer): the branding-sort, misfile and pattern 2, 4 and 5 objections accepted; pattern 1 accepted except for the Darwin Gödel Machine, whose pattern concerns whether weights change, not what is edited; pattern 3 accepted in part (Voyager runs generated code, and an evaluation harness can load untrusted task code); the substrate split kept as a hypothesis, not adopted.

**The pile study is closed as research** (RES-PILE).

## Not done here

- An existence check of each project beyond the specialists' reports: not needed for the partition (all 43 placed, each with cited pages), but each project's existence rests on the specialist's sources, which the sample shows are uneven.
- Separating, per pattern, what is on the projects' own pages from Carbon's inference.
