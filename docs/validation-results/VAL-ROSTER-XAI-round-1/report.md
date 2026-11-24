## VAL-ROSTER-XAI · Codex validation

Tested commit `10d6a911249508a701d39adf6b1497b98efa9c94` on Node `v22.23.4` with `NODE_PATH` unset. All seven file hashes matched before testing. The eight repository tests and two private held-out tests passed using in-process test isolation and file-backed child-process I/O. No tracked files were modified.

| Item | Result | Evidence |
|---|---|---|
| 1. Entry | **PASS** | `XAI` is `PENDING_ATTESTATION` at `https://api.x.ai/v1`, with empty model IDs and a null retention agreement reference. It contributes no approved quorum unit while pending. |
| 2. Chaining | **PASS** | The version incremented by one. An independent SHA-256 calculation over the full canonical signed V1 matched `supersedes_sha256`. The original labs had byte-identical JSON under the same serialization, in the same order, followed by xAI. V2 was unsigned. |
| 3. Refusals | **PASS** | The builder refused an unsigned V1, a wrong key, an altered signature, an already-listed lab, invalid output, and issue times equal to or earlier than V1’s. |
| 4. End to end | **PASS** | `allowlist.mjs check V2 --previous V1` exited `0` with `valid: true` and no errors for the pending draft. It passed again after test attestation and signing with `--pubkey`, and xAI appeared among the approved units. The fixture’s empty `task_domains` list still produced a signing advisory. To reproduce that advisory, use a signed V1 derived from `allowlist.proposed.json` with `task_domains` left empty, build and attest V2, then run `check --previous` and inspect `blockers_to_sign`. |
| 5. xAI documentation | **NOT_ESTABLISHED** | The sandbox had no network access. Current page digests, passage persistence, and the enterprise terms remain unverified. Offline checks are below. |

### Offline source checks

All seven cited URLs have a source record. The five kept records contain 13 excerpts of 31–137 UTF-8 bytes, positive recorded page lengths, and 64-character lowercase hex digests. The recorded lengths are 449,440 bytes for Quickstart, 409,537 for Regional endpoints, 393,761 for Grok 4.7, 323,034 for Enterprise deployments, and 437,291 for WebSocket mode. The repository contains the excerpts and metadata only, so the original page hashes and byte counts could not be recomputed.

The excerpts support the SDK endpoint, US regional handling and inference, the 10% premium and regional exclusions, team-level ZDR across API endpoints, and team-level ZDR for Grok Build. They also support ZDR chaining on the same open WebSocket and failure when response state is unavailable. The README’s broader claim that the endpoint appears throughout the documentation and its exact `previous_response_not_found` error code remain **NOT_ESTABLISHED** from the excerpts.

The enterprise terms and Console changelog have no recorded digest, page length, or excerpt. The README marks all three enterprise-terms claims **NOT_ESTABLISHED**: Console enablement by a team admin, no retention of user content after processing, and the customer obligation to route personal data only through the ZDR-enabled API with other use constituting material breach.

### SHA-256 from disk

| File | SHA-256 |
|---|---|
| `proposals/router-allowlist/amend.mjs` | `69b7605d0bbdb8af6f0096fdfa7e778460a6d889f7e0232d5739f97dc3f7f501` |
| `proposals/router-allowlist/amendments/xai.lab.json` | `aa45267e488f04e69043124371bbb23c049a42b0ff94975e9c7b3e51ea3eacd0` |
| `proposals/router-allowlist/amendments/README.md` | `fa2e83dd561200969228d51e656a4c264a23dde4fe180ac5e71217ce659673ac` |
| `proposals/router-allowlist/amendments/xai-sources-2026-11-23.json` | `667cfa1931004f7534280bd0d99ae5e386be09ac0cf24d393688e36ed2a54799` |
| `tests/router-allowlist-amend.test.mjs` | `d9a375bfff525db5b5d15fab68257251f0f203e3118e3e913f05ce2a909eed13` |
| `tests/router-allowlist-xai-sources.test.mjs` | `df2f42593406bc3bb283eb5faf10e3cd51896cb4ec73de9eceab8f5f3a10eab4` |
| `proposals/router-allowlist/allowlist.mjs` | `04b9e22cfb40f8632d0be6802def089cbc725bc53fdaafbb256c260f1862ee51` |

- **Raw run output SHA-256** `4bd82a042f082fc5dacc74e787d25f0e096eac249dd1c3f62ddff62238c6ec14` [raw-run.log](/tmp/claude-0/-home-user/8bfef60b-3756-55f3-89df-0ca9a5198fa7/scratchpad/val-roster-xai/.codex-validation/raw-run.log)
- **Private held-out tests SHA-256** `d5fab8bac803716f937d9f1c69cbd97da6e41e0dce6b1a1e4229ef7640816332`, 4,283 bytes.