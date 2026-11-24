# Proposal: the margin for "no worse" in seat A/B tests

**Planner:** Claude. **Status:** a proposal for The Eye, for the Google seat to build once EYE-D-AB-NONINF is recorded. It changes nothing: no code, no board write. `activation_authority: NONE`.

**What was decided.** On 2026-11-24 The Eye chose option B of EYE-D-AB-NONINF: a cheaper challenger may replace a seat's incumbent model when it is shown *no worse*, not only when it is shown better. My recommendation, which they answered, was that "no worse" must be a margin set **before** the test starts, judged on the same matched live trials, by a different lab. This document turns that into numbers and a build.

## What the existing rule does, and what changes

`seats/ab.mjs` promotes a challenger only on matched live pairs when it leads: the exact two-sided sign test on the discordant pairs gives p ≤ 0.05, with at least 20 pairs. A tie keeps the incumbent, and cost never decides. A smaller model that does the work as well, at a lower cost, therefore can never be promoted.

The new path is added beside that rule, not in place of it. If the challenger's lead is established, it is promoted as before. If not, the new path asks a different question: is the challenger's pass rate **no more than a margin δ below** the incumbent's, and is it cheaper by at least a stated amount?

## The measure and the test

The measure is the one the rule already uses: first-pass gate survival on matched pairs, `not_established` counting as not passed. Let *b* be the pairs where only the incumbent passed, *c* the pairs where only the challenger passed, and *n* the matched pairs.

- **Hypothesis.** H0: the challenger's pass rate is δ or more below the incumbent's (θ = P(c) − P(b) ≤ −δ). The challenger is declared non-inferior only if H0 is rejected.
- **Test: Tango's score test for paired proportions.** It uses only *b*, *c* and *n*, so it needs no new inputs. Statistic: Z = (c − b + nδ) / √(n(2q̃ − δ(1+δ))), where q̃ is the constrained estimate of the incumbent-only rate under H0:
  - A = 2n, B = −b − c − (2n − b − c)δ, C = cδ(1+δ), q̃ = (√(B² − 4AC) − B) / 2A.
  - Non-inferior when Z ≥ z, where z is the normal quantile for the per-look alpha.
- **Sequential looks.** The existing `decideSequential` split applies unchanged: pre-registered looks, with alpha divided across them (0.05 / 5 = 0.01 per look, z = 2.326).

I did not use the exact unconditional test. Maximising over every possible discordance made it far too strict: at n = 100 and δ = 0.10 it needed the challenger to out-pass the incumbent by 7 pairs to prove "no worse", which is a superiority test in disguise.

### Size check: the test has to be shown to hold its error

Tango's test is approximate. I computed its exact error by enumerating every outcome at n = 100 and 60 with the margin as the truth:

| n | margin | Worst-case false "non-inferior" rate at nominal 0.05 | Where it occurs |
|---|---|---|---|
| 100 | 0.10 | 0.066 | the extreme case where every pair disagrees |
| 60 | 0.10 | 0.077 | the same |
| 100 | 0.05 | 0.061 | about 29% of pairs disagree |

So at the nominal level it is slightly liberal. At the per-look level of 0.01 the error is much smaller, but this must be shown and not assumed. **The build includes a size guard** (task 3): `exactSize` enumerates the outcomes for the planned *n*, margin and *z*, and `decideNonInferior` refuses to run a pre-registration whose worst-case false-promotion rate exceeds its stated alpha.

### What the margin buys: power at n = 100

The chance of declaring a model that is truly equal (true lead 0) non-inferior, at the nominal 0.05 level, by how much the two models disagree:

| Margin δ | 10% of pairs disagree | 20% | 30% |
|---|---|---|---|
| **0.10** | 87% | 72% | 60% |
| 0.05 | 45% | 33% | 26% |

A margin of 0.05 almost never lets an equal cheaper model through at 100 pairs: the test is unusable. A margin of 0.10 does. These figures are before the split of alpha across looks, which lowers them; the build recomputes them.

## The proposal

| # | Choice | Proposal | Why |
|---|---|---|---|
| NI1 | Margin δ | **0.10** pass rate, for a seat whose incumbent passes at least 0.70 of first-pass trials. For a lower-scoring seat, the pre-registration states its own, never larger than 0.10. | 0.05 cannot be proved at 100 pairs; 0.10 can. A margin is a quality you accept losing, so it is The Eye's number. |
| NI2 | Cost condition | The challenger's median cost per passed trial is **at least 20% lower** than the incumbent's, on the same pairs. | Otherwise the path would swap models for nothing. The board's rule says cost never promotes; here it is a second gate and never the reason. |
| NI3 | Pre-registration | Before the first trial, a record commits the seat, the incumbent and challenger, δ, the cost threshold, the looks, alpha and the task list, and its digest. `decide` refuses a margin, threshold or looks that differ from it. | A margin chosen after seeing results is the failure to prevent. |
| NI4 | The anchor | Non-inferiority is measured against the **anchor**: the model that held the seat when the seat was last promoted on superiority, or the seat's first model. Never against a model that was itself promoted as "no worse". | Without it, each cheaper swap may lose up to δ, and a chain of swaps drifts down by δ each time. |
| NI5 | Judging | The same rule as now: a validator from a different lab than the model it judges, one validator lab for both arms, live runs only, the model that answered is the model asked for. | Unchanged, so the new path inherits every guard of the old one. |
| NI6 | Verdict | A new verdict `promote_cheaper_challenger`, with the reason and the figures. Like every verdict, it is advice to The Eye: changing a seat's model is a signed roster or route-policy change. | The control plane stays The Eye's. |

## Build plan, for the Google seat

Files only under `seats/` and `tests/`; `seats/ab.mjs` and `tests/seats-ab.test.mjs` are pinned by VAL-SEAT-AB, so this lands in new files and is wired in after that validation passes.

1. **`seats/noninferior.mjs`:** `tangoZ(n, b, c, margin): number`; `preregRefusal(prereg): string | null`; `exactSize(n, margin, z): number` (the worst-case false-promotion rate, by enumeration, with the discordance on a grid of at least 200 points); `decideNonInferior({ seat, incumbent, challenger, anchor, trials, prereg }): Verdict` built on `trialRefusal` and the pairing logic of `decide`.
2. **Tests first, `tests/seats-noninferior.test.mjs`:** `tangoZ` matches a hand-worked case (n=100, b=14, c=10, margin 0.10); a challenger exactly at the margin is not promoted; the size guard refuses a pre-registration whose exact size exceeds alpha; a changed margin after the first trial is refused; a cheaper challenger that is worse by more than δ is refused; a cheaper challenger within δ but not 20% cheaper is refused; the anchor, not the incumbent, is the reference after a "no worse" promotion; superiority still wins when both hold; cost alone never promotes. Then deliberate breaks of each rule, with the count reported.
3. **The size guard:** run `exactSize` in the test for n = 100 and the five planned looks, and print the figures.
4. **Wiring** (after VAL-SEAT-AB): `decideSequential` gains the non-inferiority branch.

Codex validates, I accept or reject on its report, and The Eye decides.

## Decisions for The Eye

1. **The margin** (NI1). 0.10 is a pass rate you are willing to lose in a seat for a cheaper model. Would you accept it for every seat, or lower for some (for example the validator seat, where a missed fault costs more)?
2. **The saving** (NI2). 20% cheaper per passed trial is my number; a smaller saving may not be worth a swap.
3. **The anchor** (NI4). It prevents drift but means a seat can never end more than δ below the model that earned the seat on superiority.

## What this does not settle

- **Power at the real sample size.** The figures are at n = 100 before alpha is split across looks. The first experiment, EXP-PLANNER-AB, will show how often the arms really disagree.
- **Whether pass rate is the right measure for the planner seat.** First-pass gate survival suits implementing seats. For planning, the test may need another judged measure, a choice for the experiment's design.
- **The enumeration check is mine.** I ran it outside the repository; the Google seat reproduces it in the tests, and Codex checks it.
