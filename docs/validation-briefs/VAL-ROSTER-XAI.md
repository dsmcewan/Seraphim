# Validation brief: VAL-ROSTER-XAI (the roster amendment adding xAI)

**Board ticket:** VAL-ROSTER-XAI. **Commit:** `b3005eadf7965b4d5269ffcbf0378092d9992f34`. **Seat:** Codex.

The Eye's Final Decision EYE-D-THIRD-LAB (2026-11-23) makes xAI the schema review's third lab, added to the router allowlist by signed amendment (board ticket ROSTER-XAI). This is the draft: the lab entry, and `amend.mjs`, which builds version N+1 from an Eye-signed version N. `activation_authority: NONE`; it signs nothing. The allowlist's own files are VAL-ALLOWLIST's and are unchanged.

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach b3005eadf7965b4d5269ffcbf0378092d9992f34
env -u NODE_PATH npm ci --ignore-scripts
```

Before testing anything, check these files against these SHA-256 digests. If any differs, stop and report the mismatch: you are not testing what this brief describes.

| File | SHA-256 |
|---|---|
| `proposals/router-allowlist/amend.mjs` | `69b7605d0bbdb8af6f0096fdfa7e778460a6d889f7e0232d5739f97dc3f7f501` |
| `proposals/router-allowlist/amendments/xai.lab.json` | `aa45267e488f04e69043124371bbb23c049a42b0ff94975e9c7b3e51ea3eacd0` |
| `proposals/router-allowlist/amendments/README.md` | `c011038038149286f0af37e7ec0a272a93ea2f28be2aa6827fb43cd0bd826876` |
| `tests/router-allowlist-amend.test.mjs` | `d9a375bfff525db5b5d15fab68257251f0f203e3118e3e913f05ce2a909eed13` |
| `proposals/router-allowlist/allowlist.mjs` | `04b9e22cfb40f8632d0be6802def089cbc725bc53fdaafbb256c260f1862ee51` |

**Builder's own run** (Node 24.22.1 and 22.23.4, NODE_PATH unset). This is not a validation.
- `node --test tests/router-allowlist-amend.test.mjs`: 5/5 on both, test keys only.
- Eight deliberate breaks of `amend.mjs` each turned the tests red.

## What to test

1. **The entry.** Is xAI `PENDING_ATTESTATION` at `https://api.x.ai/v1`, with no model ids and no retention agreement chosen for The Eye? Does it count toward no quorum until approved?
2. **Chaining.** Is version N+1's `supersedes_sha256` the full digest of the signed version N, signature included? Are the labs already there carried byte-identical, with the new lab after them?
3. **Refusals.** Are an unsigned previous version, a signature that does not verify against the key, a lab already listed, an invalid result and an issue time that is not later each refused?
4. **End to end.** Does `allowlist.mjs check V2 --previous V1` accept the builder's output, and accept it again once xAI is attested and signed?
5. **What the README says about xAI.** Do its statements about the endpoint and xAI's zero data retention match xAI's current documentation? Mark anything you cannot check NOT_ESTABLISHED.

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output, so the result can be cited later.

## Ground rules

- Claude built this. Claude does not validate it.
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- A validation is not acceptance. Acceptance needs The Eye's decision and the independent reviews.
- If a requirement is ambiguous, mark it NOT_ESTABLISHED and say why. Don't guess.
