# Ticket 6 of 10: EYE-SIGN-BYTES, round 1 (builder role): receipts

Written by the board writer on 2026-11-25 from the host's printed receipts. A record, not an instruction. Nothing here is accepted or validated.

| Item | Value |
|---|---|
| Recipe commit | `226e8d6ee76656384533cd2377cd181d0694c03c` (`docs/dispatch/EYE-SIGN-BYTES-round-1/`) |
| Base the seat worked at | `68106067bd103ee20ca8783e3266d30ae217c354` |
| Host | session `session_01Kw7DEgj2L1XHpjCypVVj3o` on `env_018EvYCWEFM9S6s49Zz9L1yK` (created by the Ophanim session) |
| Role / model | `--role builder`, requested `gemini-3.7-flash`, served `gemini-3.8-flash` on all 19 requests (B11-10) |
| Seat result | exit 0, stop reason `StopReason.UNSPECIFIED` (a normal end), 18 tool calls, 327.1 s; **one commit** `468b372968ba4456ffb249b8ae05b3be9871089e` on `batch11/EYE-SIGN-BYTES`, three files, all in the cone (352 insertions, 14 deletions), pushed by the host once |
| Requests | 19 admitted, 19 answered (status 200), none refused, none failed after charge. Totals in `result.json`: 31,104 thinking and 11,677 output tokens against the 200,000 budget; 1,405,341 prompt tokens, 1,294,062 of them cached |
| Gate | `candidate-gate.json`: ok (one commit over the base, three paths, in the cone, nothing uncommitted) |
| Host checks (`runs/`, each exit 0 under `run-detached.sh`) | ticket tests 3 of 3; `npm test` Node 22.23.5: 307 + 337 (all pass, none skipped); Node 24.22.3: the same. Signer: `/usr/bin/openssl` 3.0.13 is on the host PATH, so the signature test took its `openssl pkeyutl -rawin` branch (inferred from the PATH by the host; the test log does not print it) |
| Board writer's reproduction | scratch worktree at the candidate: the three tests pass; `tests/router-allowlist.test.mjs` and `tests/acceptance-gate.test.mjs` (24 tests) still pass; the gate's own signed bytes equal the shared `schemas/drafts/signed-bytes.mjs` bytes for a sample decision and checkpoint. Seven mutations, each caught: the ticket's named one (bytes without the domain line) turns tests (a) and (b) red in `allowlist.mjs` and in the gate's decision path and test (a) red in the gate's checkpoint path; skipping validation in each of the three paths turns test (c) red; writing a checkpoint with the decision's bytes turns test (a) red. `git merge-tree` of this candidate with the ALLOWLIST-FIX-V1 candidate reports a content conflict in `allowlist.mjs` (B11-25) |
| Archive | `receipts.tgz` 93,198 bytes, sha256 `bfa8dabbf311c9639b6420d47490877020a6c29fb5ff25b80d8e0647332c4cae` (printed by the host on its own labelled line before the parts), 9 base64 parts; reassembled by the board writer from the host's printed output, digest equal to the host's |
| Pack script | `pack-receipts.sh` ran as written, exit 0 |
| Key scan | the host's scan found nothing; the board writer's scan of these files and the ledger found nothing |
| Clean exit | `host-clean-exit.sh /tmp/keep-ticket6` exit 0 ("clean; kept 0 changed file(s) and 14 untracked file(s)"), `git status` empty |
| Ledger | `docs/batch11/gemini-usage.EYE-SIGN-BYTES.jsonl` (19 rows) and `.outcomes.jsonl` (19 lines), copied from the receipts |
| Draft pull request | Seraphim#21 (draft, not for merge), opened by the board writer |

## Against the ticket

The measure: the three acceptance tests pass (the bytes equal `signedBytes`, a signature over them passes the allowlist check and `verifyDecision` while a signature over the bytes without the domain line fails, a record that does not match its schema is refused and no file is written), the second acceptance test turns red when the command writes the bytes without the domain line, and `npm test` is green on Node 22 and 24. **Met as stated**: the host's checks all exit 0, and the named mutation and six more each turn a test red. Held (B11-25): the candidate conflicts with the ALLOWLIST-FIX-V1 candidate in `allowlist.mjs`; `allowlist.mjs`'s `check` argument parsing changed shape and its header usage line was not updated; test (b) does not sign a checkpoint; and the validation briefs that pin the two source files need re-pinning. Not accepted and not validated.
