# VAL-GATE validation · Codex

Tested commit `e9b7ae27ea402ae20318b348138988fcad2cd1ab` offline with Node `22.23.4` and Git `2.43.0`. All three digests matched before testing. The tracked suite passed 14/14 with file-backed child-process I/O, and the private held-out suite passed 2/2. The working tree had no tracked changes.

| File | SHA-256 read from disk |
|---|---|
| `proposals/acceptance-gate/gate.mjs` | `00d72ede9b89022dd67bf25fb9e541cd82540553d7754163014104ebce559015` |
| `proposals/acceptance-gate/README.md` | `56f147b58f287f3c6499d0f538e40f583cc5b9beaa2375386f5432dd76036643` |
| `tests/acceptance-gate.test.mjs` | `f185adaa65f7c527ae4a6b2fbddeb5e4d832fe9f00011dabedc41dca0079fb2d` |

| Item | Result | Evidence |
|---|---|---|
| 1. Tree hash | **FAIL** | Git parity held for executable bits, symlinks, empty directories, directory sorting, a non-UTF-8 name, and `.git` exclusion. A FIFO returned `UNSUPPORTED_FILE`. Parity failed when `.gitignore` excluded a file. |
| 2. Signature | **PASS** | Decision bytes matched `schemas/drafts/signed-bytes.mjs` with `seraphim.acceptance.decision/v1` as the `$id`. The required refusal cases left the log byte-identical. |
| 3. Replay | **FAIL** | Ordinary edits, interior deletion, reordering, duplication, and a foreign signer were refused in the tested cases. Archive replay refused missing and altered trees. Plain replay accepted a valid prefix after tail deletion, contrary to the brief’s requirement to refuse **any** deletion. |
| 4. Interruption | **PASS** | A torn line blocked acceptance and replay with `TORN_TAIL`. Recovery removed exactly the incomplete suffix. A held lock returned `LOCKED`, and mutation between hashes returned `CANDIDATE_CHANGED`. |
| 5. Checkpoints | **PASS** | The CLI’s line count and head matched the log. Shorter and divergent logs returned the specified codes, and a grown log verified. Foreign, edited, and unprefixed signatures were refused. Signature swaps in both directions returned `BAD_SIGNATURE`. |
| 6. Limits | **FAIL** | The README correctly describes unsigned timestamps and the need for an externally retained checkpoint. Its claim that no line can be forged overstates the guarantee. The decision signature authenticates `ACCEPT` and the tree hash. Plain replay cannot establish that the gate itself appended the line or re-derived the tree. The pinned key is a caller-supplied trust input. The checkout documents the EYE-03 dependency. The live ceremony and key status are **NOT_ESTABLISHED** offline. |

**Reproductions**

- **Tree hash.** In a fresh SHA-256 Git repository, create `.gitignore` containing `ignored.txt` and create `ignored.txt` containing `scratch`, both newline-terminated. Run `git add -A` and compare `git write-tree` with `node proposals/acceptance-gate/gate.mjs tree DIR`. Git returned `311dd2e5b3c4aa285911583b0b2162b0937e07b214a9bd1bbb5c574ce620b1c4`. The gate returned `a9a32907e546db2ef2a6cbd66523cd40659ebf6548cf153b876acc005e9d14b22`.
- **Replay and limits.** The tracked test `checkpoint: lines cut off the end pass the chain and are refused against The Eye's signed checkpoint` verifies that plain CLI replay exits `0` after the final complete line is removed. Replay with the retained checkpoint returns `LOG_BEHIND_CHECKPOINT`. For line provenance, `verifyLog` verifies the embedded decision and compares the recorded tree hash to it. A filesystem re-derivation occurs only when an archive resolver is supplied. No new acceptance without a matching pinned-key `ACCEPT` was established for the tested key and fixtures.

**Evidence**

- Raw run output SHA-256 `9551779df7fe0e80ed3e27144baee1ecbcf77a9d640490243fe41410feed09ce`. The transcript includes the initial sandbox I/O failures and the successful rerun.
- Private held-out test SHA-256 `6b6fc1cbbe72264ed5742f3e1fa585e66351bdcca7d3478aec64d9abdae651ee`, 4,932 bytes.

The gate remains an inert proposal with `activation_authority: NONE`.