# Research optimization

```
activation_authority: NONE
```

Three rules for the Carbon research team (a `gemini-4-carbon` coordinator with `gemini-4-hydrogen` specialists), requested by the owner on 2026-11-23. The team's own code is a byte-identical copy of OPHANIM's and is not edited. These rules wrap the session runner the caller hands to it. Nothing calls this module yet.

They come from published work on multi-agent research; see [the sources](../docs/research/carbon-frontier-labs.md#sources).

| # | Rule | How |
|---|---|---|
| 1 | **Effort fits the question.** A single fact gets no specialists. A comparison gets one per subject. An investigation gets up to the coordinator's ceiling. | `planEffort({kind, subjects, ceiling})` gives the limit and a line for the coordinator's brief. The rule only ever lowers the ceiling (8 for Carbon). |
| 2 | **No two specialists do the same work.** A specialist whose question and scope repeat one already admitted is refused. | `overlapRefusal`: overlapping scope and at least 80% of the same words. Questions that name different subjects of the comparison are never duplicates. |
| 3 | **Measure yield.** Distinct pieces of evidence per billed request, per round and in total. | `yieldOf(nodes)`, from the team's own node records. A piece is one claim from one source at one version. Failed nodes add nothing. |

`guardRunNode(runNode, plan)` enforces rules 1 and 2. A refused specialist fails with `EFFORT_RULE` or `DUPLICATE_DELEGATION` **before its session starts**, so no request is sent and nothing is billed. The coordinator is never refused.

## Added from the seven sources

The sources were then read in full: [key terms and patterns](../docs/research/research-on-research.md). From them:

| Addition | What it does |
|---|---|
| Tool-call tiers | A fact's coordinator gets at most 10 tool calls; a comparison's specialists get 15 each. The guard lowers a bound and never raises one. |
| Practice lines in the brief | Four lines for the coordinator: what a delegation states, search broad then narrow, stop when answered, record what is unclear. |
| Yield per token | `yieldOf` also reports tokens and evidence per 1,000 tokens. |
| `marginalStop` | Advises stopping when the last billed round added fewer new pieces of evidence than a threshold. It needs two billed rounds. |
| `servedModelMismatches` | Lists nodes answered by a model other than the one asked for. |
| `citationIntegrity` | Claim Attribution, Citation Faithfulness and their harmonic mean, from a checker's verdicts. The checker is not built. |

## What building it found

- Per-lab questions that differ only in the lab's name share most of their words. A first version refused them as duplicates, which would have blocked the comparison the owner asked for. Hence the subject rule in rule 2.
- The team records each node more than once (admitted, then settled). A first version of the yield counted requests twice. Each member now counts once, by its last record.

## Tests

`tests/research-optimize.test.mjs` has 7 tests. One runs the real team code with scripted sessions: of six delegations, four are admitted (one per lab), one is refused as a duplicate and one by the effort rule, with nothing billed for either. Twenty-seven deliberate breaks each turned the tests red.

## Open choices

| # | Question | Draft choice |
|---|---|---|
| RO1 | Who declares a question's kind | The caller, before the team runs. A coordinator can't raise it. |
| RO2 | The 80% threshold | A starting value, with no run data behind it. Rule 3's yield figures are what would tune it. |
| RO3 | A second seat checking each key claim against its source | Not built. `citationIntegrity` measures its verdicts once it exists. The sources make this the largest gap: verification failures are 13% of all failures, and most citation errors are unsupported claims. |
| RO4 | `marginalStop` is advice | The caller decides whether to stop the team. Stopping early can lose contradicting evidence, so the default only stops a round that added nothing. |
| RO5 | A blind evaluation set | Not built. About 20 questions scored against a rubric would be the way to tune RO2. |
