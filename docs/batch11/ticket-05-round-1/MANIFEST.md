# Ticket 5 of 10: STRICT-JSON, round 1 (builder role): receipts

Written by the board writer on 2026-11-25 from the host's printed receipts. A record, not an instruction. Nothing here is accepted or validated.

| Item | Value |
|---|---|
| Recipe commit | `471a5291f768f6afb7a70706a3a7dbf041f3656f` (`docs/dispatch/STRICT-JSON-round-1/`) |
| Base the seat worked at | `68106067bd103ee20ca8783e3266d30ae217c354` |
| Host | session `session_01Kw7DEewdoGtHgZAmDLoz4a` on `env_018EvYCWEFM9S6s49Zz9L1yK` (created by the Ophanim session) |
| Role / model | `--role builder`, requested `gemini-3.7-flash`, served `gemini-3.8-flash` on all 15 requests (B11-10) |
| Seat result | exit 0, stop reason `StopReason.UNSPECIFIED` (a normal end), 13 tool calls (create test file, run, create reader, create Python twin, run, three `view_file` of the README, two README edits, the combined test run, commit, packet), 378.6 s; **one commit** `4d5e1ef0fbabac43276381447ba45c8681347953` on `batch11/STRICT-JSON`, four files, all in the cone (544 insertions, 1 deletion), pushed by the host once |
| Requests | 15: **request 1 failed upstream after charge** (`PANTHEON_UPSTREAM_FAILED`, 112 s, 14,004 thinking tokens, charged and counted) and 14 answered (status 200); the seat went on. Totals in `result.json`: 35,472 thinking and 11,074 output tokens against the 200,000 budget |
| Gate | `candidate-gate.json`: ok (one commit over the base, four paths, in the cone, nothing uncommitted) |
| Host checks (`runs/`, each exit 0 under `run-detached.sh`) | ticket tests 10 of 10 (the Node reader and the Python twin agree on every case); `npm test` Node 22.23.5: 314 + 337 (all pass, none skipped); Node 24.22.3: the same |
| Board writer's reproduction | worktree at the candidate: the ticket tests pass 10 of 10. The ticket's mutation measure ("removing each refusal in turn makes a test fail"): **5 of 8 turn a test red** (`-0`, duplicate key, lone high surrogate, non-fatal UTF-8 decode, integer range) and **3 do not** (the fraction refusal, the exponent refusal and the byte-order-mark refusal removed one at a time leave all 10 tests green). The scanner's syntax errors refuse those three inputs anyway, and the tests assert only that the read is refused, not by which refusal (B11-20). Not run: the lone low surrogate refusal, the NFC/NFD round trip |
| Archive | `receipts.tgz` 94,905 bytes, sha256 `2f8f5bcc48f5455eee7463fdcd754ab7911aab9ea518358c0f656c781e8e40ae` (printed by the host on its own labelled line before the parts), 9 base64 parts; reassembled by the board writer from the host's printed output, digest equal to the host's |
| Pack script | the generator's fix held: `pack-receipts.sh` ran as written, exit 0 |
| Key scan | the host's scan found nothing; the board writer's scan of these files and the ledger found nothing |
| Clean exit | `host-clean-exit.sh /tmp/keep-ticket5` exit 0 ("clean; kept 0 changed file(s) and 14 untracked file(s)"), `git status` empty |
| Ledger | `docs/batch11/gemini-usage.STRICT-JSON.jsonl` (15 rows) and `.outcomes.jsonl` (15 lines), copied from the receipts |
| Draft pull request | Seraphim#19 (draft, not for merge), opened by the board writer |

## Against the ticket

The measure: "every case passes in Node and Python; removing each refusal in turn makes a test fail; npm test green on Node 22 and 24". **Met in part**: every case passes in Node and Python, and `npm test` is green on both Node versions; removing each refusal in turn makes a test fail for five of the eight refusals the board writer tried and not for three (the fraction, the exponent and the byte-order mark). The reader itself is a hand-written scanner that refuses before `JSON.parse`; its code was read by the board writer and looks right for the cases the ticket lists. Not accepted and not validated. VAL-SCH-V11's brief, if it pins `schemas/drafts/README.md`, needs re-pinning.
