# Validation brief: VAL-RESEARCH-OPT (the research optimization module)

**Board ticket:** VAL-RESEARCH-OPT. **Commit:** `b3005eadf7965b4d5269ffcbf0378092d9992f34`. **Seat:** Codex.

Research optimization for the Carbon team (board ticket RESEARCH-OPT): the effort rule, overlap refusal and yield, built around the team's code, which is a byte-identical copy of OPHANIM's and is not edited. `activation_authority: NONE`. Its README now also documents the claim checker, which has its own brief (VAL-RESEARCH-CHECKER).

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach b3005eadf7965b4d5269ffcbf0378092d9992f34
env -u NODE_PATH npm ci --ignore-scripts
```

Before testing anything, check these files against these SHA-256 digests. If any differs, stop and report the mismatch: you are not testing what this brief describes.

| File | SHA-256 |
|---|---|
| `research/optimize.mjs` | `10d474c7911c435d6120459bdc8ed0c985605710a2e26e1774b8a9b73ddf465b` |
| `research/README.md` | `4d0322e5de00c83d527366cf058c176fff963d857b75b137c45955bd9b4be026` |
| `tests/research-optimize.test.mjs` | `e26258518d8f5cb1373f016655f25dc0d3e68a5ebd6728b77a3e21328366c3b6` |
| `docs/research/research-on-research.md` | `855243e7d0c58f27a2fcf21960e0ff69ce4337015449826217aa3f1e8493c1d5` |
| `pantheon/src/antigravity/research.mjs` | `10a05d43cbc08b08dd828ef99e30d91c310d39b428f0464d19f138f2f0d1f38a` |

**Builder's own run** (Node 24.22.1 and 22.23.4, NODE_PATH unset). This is not a validation.
- `node --test tests/research-optimize.test.mjs`: 7/7 on both; one test runs the real team code with scripted sessions.
- Twenty-seven deliberate breaks of the module each turned the tests red (board ticket RESEARCH-OPT).

## What to test

1. **The effort rule.** Does `planEffort` only ever lower the coordinator's ceiling: none for a fact, one per subject for a comparison, up to the ceiling for an investigation?
2. **No overlap.** Is a specialist whose question and scope repeat an admitted one refused **before its session starts**, with nothing sent or billed? Are questions naming different subjects of a comparison never duplicates? Is the coordinator never refused?
3. **The guard.** Does `guardRunNode` fail a refused specialist with `EFFORT_RULE` or `DUPLICATE_DELEGATION`, and leave the copied team code untouched?
4. **Tool-call tiers.** Is a bound only ever lowered (10 for a fact's coordinator, 15 for a comparison's specialists)?
5. **Yield.** Does `yieldOf` count each member once, by its last record; add nothing for a failed node; and report null rather than a number when nothing was billed?
6. **Advice only.** Does `marginalStop` need two billed rounds, and only advise? Does `servedModelMismatches` list every node answered by a model other than the one asked?
7. **Citation integrity.** Do `citationIntegrity`'s Claim Attribution, Citation Faithfulness and harmonic mean match the definitions in `docs/research/research-on-research.md` (source 5)?
8. **The sources.** Where you can reach them, does `docs/research/research-on-research.md` represent the seven sources fairly? Mark any you cannot reach NOT_ESTABLISHED.

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output, so the result can be cited later.

## Ground rules

- Claude built this. Claude does not validate it.
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- A validation is not acceptance. Acceptance needs The Eye's decision and the independent reviews.
- If a requirement is ambiguous, mark it NOT_ESTABLISHED and say why. Don't guess.
