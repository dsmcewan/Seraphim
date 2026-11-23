# Validation brief: VAL-RESEARCH-CHECKER (the claim checker)

**Board ticket:** VAL-RESEARCH-CHECKER. **Commit:** `b3005eadf7965b4d5269ffcbf0378092d9992f34`. **Seat:** Codex.

The claim checker (board ticket RESEARCH-CHECKER; RO3; The Eye's Final Decision EYE-D-EXPERIMENTS): a second seat, from a lab other than the researcher's, checks each key research finding against its cited source. It calls no provider; the caller supplies the checker's turn. The measure (all five planted unsupported claims listed) needs a real model seat and runs later (EXP-CLAIM-CHECK-RUN).

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach b3005eadf7965b4d5269ffcbf0378092d9992f34
env -u NODE_PATH npm ci --ignore-scripts
```

Before testing anything, check these files against these SHA-256 digests. If any differs, stop and report the mismatch: you are not testing what this brief describes.

| File | SHA-256 |
|---|---|
| `research/claim-checker.mjs` | `34bd1bc4d1f6581461665ebba0fcc32f5ac1bbb811fde39f6771f26afb3e17d5` |
| `research/fixtures/claim-check-eval.json` | `6321bb503dfd2196de634719fae296b313c7eb108fb6a82f086feb7ff8fab165` |
| `research/README.md` | `4d0322e5de00c83d527366cf058c176fff963d857b75b137c45955bd9b4be026` |
| `tests/research-claim-checker.test.mjs` | `aae56cdd1faaac2e69369c3ae101fdf012ddeb194a647af09e80baa8e2468a92` |
| `research/optimize.mjs` | `10d474c7911c435d6120459bdc8ed0c985605710a2e26e1774b8a9b73ddf465b` |
| `proposals/ownership/cone-check.mjs` | `07df45a94d94c18ed79e5510ba5b49f75fa2349c4abaf3cd451e48430b2f4e79` |

**Builder's own run** (Node 24.22.1 and 22.23.4, NODE_PATH unset). This is not a validation.
- `node --test tests/research-claim-checker.test.mjs`: 10/10 on both, scripted checkers only.
- Eleven deliberate breaks of the module each turned the tests red; two survived the first run, and two added tests now catch them.

## What to test

1. **Who may check.** Is a checker on the researcher's seat, lab or lineage, or with an unstated lab, refused and never called?
2. **Support needs a quote.** Can `supported`, `partially_supported` or `contradicted` pass without a quote of at most 2,000 characters that occurs verbatim in the cited source (same bytes, never normalized)? Try edited quotes, quotes from another source, Unicode variants, and whole-source quotes.
3. **Failures are never support.** Is a thrown, refused or malformed answer, or an invalid verdict, always `unverifiable`? Is an unreadable source `unverifiable` with nothing sent?
4. **Aggregation.** Does a contradiction from any cited source make the claim `contradicted`, whatever the others say?
5. **The evaluation set.** Is `truth` consistent with the sources (every true quote verbatim, planted exactly when unsupported), and is it never shown to a checker?
6. **The measure.** Does `plantedRecall` list exactly what `citationIntegrity` calls unsupported? Build your own checker that games the quote rule and see whether the measure catches it.

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output, so the result can be cited later.

## Ground rules

- Claude built this. Claude does not validate it.
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- A validation is not acceptance. Acceptance needs The Eye's decision and the independent reviews.
- If a requirement is ambiguous, mark it NOT_ESTABLISHED and say why. Don't guess.
