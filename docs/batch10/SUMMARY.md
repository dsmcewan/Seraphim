# EYE-D-BATCH10: summary

Written 2026-11-25 by the board's writer (the Claude planning seat), when the tenth declared ticket settled. A record, not an instruction. Posted on Seraphim issue #6 as the directive's bound 6 asks. Every row points at receipts in this directory; nothing here is accepted or merged (acceptance is The Eye's).

| # | Ticket ID | Frozen SHA / Draft PR | Suite & Lint | Gate Status | Open Register ID |
|---|---|---|---|---|---|
| 1 | SHARED-CHECKER-FIX | `1a610bbd980a2e222978ae2ee97d61cd961eeb8f` / Seraphim#7 | ticket tests 9 of 9; `npm test` 300 and 337 pass on Node 22 and 24; 10,000-case fuzz 0 disagreements (host and board writer). Lint: none exists | Codex: 5 PASS, 3 FAIL (items 4, 5, 6; item 6 is a sandbox limit), 2 NOT_ESTABLISHED. **Not accepted** | B10-14, B10-15, B10-16 (B10-6 to B10-13 process) |
| 2 | SCH-FIX-V11 | none (no candidate) | host baseline on the unchanged base: 296 and 337 pass. Lint: none | **Not met**: the seat searched 25 times and wrote nothing; nothing to validate | B10-17, B10-18, B10-19 |
| 3 | ALLOWLIST-FIX-V1 | none (no candidate) | host baseline: ticket tests 10 of 10, outside checks 8 of 8, 296 and 337 pass. Lint: none | **Not met**: 3 requests, none answered (502, 502, upstream failure) | B10-20, B10-21 |
| 4 | VAL-SCH-V11 (round 2) | none | not run | **Unclaimed**: validates ticket 2's fix, which never returned | none |
| 5 | VAL-ALLOWLIST (round 2) | none | not run | **Unclaimed**: validates ticket 3's fix, which never returned | none |
| 6 | FED-2-STUDY | `30b9933808691c6e6cc8a1a7ea1c4c98b567f952` / Seraphim#8 | notes' structure check PASS; `npm test` 296 and 337 pass on Node 22 and 24. Lint: none | Board writer's check against the primary pages: 12 of 13 quotes verbatim; findings F1 to F7. **Not accepted as written** | B10-23 to B10-26 |
| 7 | SCH-4-ENGAGEMENT-REF | `c3da92353d71065e14c7fb2faddae4b0844e8231` / Seraphim#9 | ticket tests 15 of 15; `npm test` 301 and 337 pass on Node 22 and 24; fuzz 0 disagreements. Lint: none | Measure met; validated on its own item (ticket 8, item 11 PASS). **Not accepted** | B10-27, B10-28, B10-29, B10-30 |
| 8 | VAL-SCH4-SPLIT | validated `c3da923` (no new commit); `docs/validation-results/VAL-SCH4-SPLIT-gate-round-1/` | Codex's own runs; board writer's reproduction: tests 15 of 15, `npm test` 301 and 337 on Node 22 and 24, fuzz 0. Lint: none | Codex: 8 PASS, 3 FAIL (items 5, 8, 9: the SCH-4 draft's verifier and checker). **The SCH-4 draft does not pass** | B10-31 to B10-35 |
| 9 | DECISION-CLASH-FLAG | `6c8722900f853ae95544a245b655c5967c46a9b9` / Seraphim#12 | ticket tests 4 of 4; **`npm test` 299 of 300 on Node 22 and 24: FAIL** (the board replay test: the new check refuses existing imports). Lint: none | **Measure not met. Not accepted** | B10-36, B10-37, B10-38 |
| 10 | BUG-REPLAY-BASE | none (no candidate; an uncommitted edit that recurses) | the seat's recursive test made every check job hit its 600 s timeout (`run-checks.sh` was launched in error): no result. Lint: none | **Not met**: first request cut at 300 s, harness killed; nothing to validate | B10-39 to B10-43 |

## The count

- **Ten declared, eight touched, two unclaimed.** Tickets 4 and 5 could not start (they validate fixes that never came back); the directive gives no refund and no swap, so they stay unclaimed and are reported so.
- **Gemini requests: 126 of the 240 cap** (ticket 1: 47, ticket 2: 26, ticket 3: 3, ticket 6: 28, ticket 7: 9, ticket 9: 7, ticket 10: 6; tickets 4, 5 and 8 spent none). 114 remain. Metered failover was off in every dispatch. (The count is the batch ledger's; it does not include the free key probes, which spend nothing, or any request made by sessions outside this batch.)
- **Outcomes by seat result:** 4 candidates returned (tickets 1, 6, 7, 9), none accepted. **Two meet their stated measure** (tickets 1 and 7). **Ticket 6 meets the structural part of its measure** (the host's check of the notes) **but not its last clause**, "Validation by Codex of a sample of the claims", which was not run (Codex has no network; the board writer checked instead, with findings). **Ticket 9 fails its measure** (`npm test` is not green). 3 dispatches returned no candidate (2, 3, 10); 1 validation (ticket 8: 8 PASS, 3 FAIL).
- **Open register:** 43 held items, B10-1 to B10-43, none closed (`docs/batch10/register.md`).
- **There is no lint script** in this repository; nothing was run under that name.
- **Nothing was merged by the board writer, and every pull request is a draft:** #7, #8, #9 and #12; none is mergeable as it stands (tickets 1, 6 and 7 have findings, ticket 9 fails its measure).

## Notes for the evaluation (not decisions)

- Why requests time out, and other methods: `docs/batch10/research-timeouts.md` (duration is 2.6 s plus 6.61 ms per generated token; 300 s is about 45,000 tokens; three requests were cut at 300.2 to 300.5 s; brief size is not the cause; "keep your reasoning short" had no visible effect). None applied.
- Open questions for the owner: whether writing a dispatch recipe is "coaching" under EYE-D-COACH (B10-31); whether the METR session's gateway keepalive (draft PR #10) is applied (B10-28, B10-39); what a further batch's tickets and caps are (none are named).
- Host and tooling lessons are in the register (B10-6 to B10-13, B10-36, B10-40 to B10-43).
