# Results of the "hours" experiments from the first reflections

The Eye asked on 2026-11-23 for the four experiments costed at hours to be run. Each was judged on the measure its reflection stated.

| Experiment | Measure | Result | Outcome |
|---|---|---|---|
| `schemas/ajv`: use Ajv as the Node checker | Identical verdicts to the hand-written checker on every existing case; no keyword silently ignored | 1,161 cases (111 valid, 1,050 invalid), **0 disagreements**. Ajv refuses unknown keywords and formats. | **Kept as a third check**, not as a replacement: `tests/schemas-ajv.test.mjs` compiles every schema under Ajv in strict mode. Replacing the checker would mean rewriting the tests that match its messages, for no change in any verdict. |
| `ownership/parsed-url`: check each endpoint URL by parsing it | Every URL the pattern refuses is still refused; a URL whose parsed form differs from its text is refused | **Found real gaps.** The pattern admits `0x7f.0.0.1` and `127.1` (both parse as `127.0.0.1`), `010.010.010.010` (parses as `8.8.8.8`), `:443` and `:00443` (dropped by the parser) and ports that can't exist. | **Kept.** `urlRefusal` in the allowlist verifier, with tests. Raw IP addresses are refused too (new open choice AL9). |
| `ownership/shared-cone`: a shared cone for unowned paths | Every path owned; no model seat on the control plane | Today **8 of 886** tracked paths are owned. A literally shared cone is **refused by the verifier's own rule**. Three other variants reach 886 of 886. | **Discarded as proposed.** The three workable variants are recorded under O1 in `proposals/ownership/README.md`. The proposal file is unchanged; the choice is The Eye's. |
| `graph/rebuild-on-write`: rebuild the dashboard on every board write | After any board import, `build-dashboard --check` reports current | The board tool now rebuilds after a write to this repository's board. Confirmed on the import that recorded these results. | **Kept.** A test board elsewhere rebuilds nothing, and `SERAPHIM_NO_DASHBOARD=1` skips it. The published page still needs republishing. |

Two of the four found something the builder had not known: the URL gaps, and that the shared cone can't be expressed. Seven experiments remain, costed at a day or more.
