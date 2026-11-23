# Validation brief: VAL-ROSTER-XAI (the roster amendment adding xAI)

**Board ticket:** VAL-ROSTER-XAI. **Commit:** `10d6a911249508a701d39adf6b1497b98efa9c94`. **Seat:** Codex.

**Re-pinned 2026-11-23** from `b3005ea` after IMP-XAI-TERMS kept the cited xAI pages and corrected the README's WebSocket caveat. `amend.mjs` and the entry are unchanged.

The Eye's Final Decision EYE-D-THIRD-LAB (2026-11-23) makes xAI the schema review's third lab, added to the router allowlist by signed amendment (board ticket ROSTER-XAI). This is the draft: the lab entry, and `amend.mjs`, which builds version N+1 from an Eye-signed version N. `activation_authority: NONE`; it signs nothing. The allowlist's own files are VAL-ALLOWLIST's and are unchanged.

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach 10d6a911249508a701d39adf6b1497b98efa9c94
env -u NODE_PATH npm ci --ignore-scripts
```

Before testing anything, check these files against these SHA-256 digests. If any differs, stop and report the mismatch: you are not testing what this brief describes.

| File | SHA-256 |
|---|---|
| `proposals/router-allowlist/amend.mjs` | `69b7605d0bbdb8af6f0096fdfa7e778460a6d889f7e0232d5739f97dc3f7f501` |
| `proposals/router-allowlist/amendments/xai.lab.json` | `aa45267e488f04e69043124371bbb23c049a42b0ff94975e9c7b3e51ea3eacd0` |
| `proposals/router-allowlist/amendments/README.md` | `fa2e83dd561200969228d51e656a4c264a23dde4fe180ac5e71217ce659673ac` |
| `proposals/router-allowlist/amendments/xai-sources-2026-11-23.json` | `667cfa1931004f7534280bd0d99ae5e386be09ac0cf24d393688e36ed2a54799` |
| `tests/router-allowlist-amend.test.mjs` | `d9a375bfff525db5b5d15fab68257251f0f203e3118e3e913f05ce2a909eed13` |
| `tests/router-allowlist-xai-sources.test.mjs` | `df2f42593406bc3bb283eb5faf10e3cd51896cb4ec73de9eceab8f5f3a10eab4` |
| `proposals/router-allowlist/allowlist.mjs` | `04b9e22cfb40f8632d0be6802def089cbc725bc53fdaafbb256c260f1862ee51` |

**Builder's own run** (Node 24.22.1 and 22.23.4, NODE_PATH unset). This is not a validation.
- `node --test tests/router-allowlist-amend.test.mjs`: 5/5 on both, test keys only.
- `node --test tests/router-allowlist-xai-sources.test.mjs`: 3/3. Five of the seven cited pages are kept with their SHA-256 and quoted passages; the enterprise terms and the changelog could not be fetched here.
- Eight deliberate breaks of `amend.mjs` each turned the tests red.

## What to test

1. **The entry.** Is xAI `PENDING_ATTESTATION` at `https://api.x.ai/v1`, with no model ids and no retention agreement chosen for The Eye? Does it count toward no quorum until approved?
2. **Chaining.** Is version N+1's `supersedes_sha256` the full digest of the signed version N, signature included? Are the labs already there carried byte-identical, with the new lab after them?
3. **Refusals.** Are an unsigned previous version, a signature that does not verify against the key, a lab already listed, an invalid result and an issue time that is not later each refused?
4. **End to end.** Does `allowlist.mjs check V2 --previous V1` accept the builder's output, and accept it again once xAI is attested and signed?
5. **What the README says about xAI.** Do its statements about the endpoint and xAI's zero data retention match xAI's current documentation, and the passages kept in `xai-sources-2026-11-23.json`? Fetch the pages yourself: does each still serve the recorded digest, and if not, does the quoted passage still appear? Can you read the enterprise terms, which could not be kept here, and do they support the three points marked NOT_ESTABLISHED? Mark anything you cannot check NOT_ESTABLISHED.

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output, so the result can be cited later.

## Ground rules

- Claude built this. Claude does not validate it.
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- A validation is not acceptance. Acceptance needs The Eye's decision and the independent reviews.
- If a requirement is ambiguous, mark it NOT_ESTABLISHED and say why. Don't guess.
