# ALLOWLIST-FIX-V1: one contradiction in the plan, and the proposed edit

**From:** the planning session, author of the plan (2026-11-23). **For:** the board's writer, who holds the board. This changes nothing on the board; it is a proposed edit to the ticket's plan text, found on rereading it for Batch 10 (reflection cycle 8, improvement "own-plan-contradiction").

## The contradiction

The plan's write cone lists four files: `proposals/router-allowlist/router_allowlist.v1.json`, `allowlist.mjs`, `README.md` and `tests/router-allowlist.test.mjs`. Its notes say that if the acceptance gate cannot be imported without widening the cone, the seat should "record the head in a hash-chained file beside the allowlist". That file is outside the cone, so following the fallback breaks the cone the audit checks.

## Proposed edit

1. **Remove the fallback.** Replace the note with: if the gate's log cannot be imported or used without touching a file outside the four, the seat stops on the AL1 rollback test, reports it as NOT_ESTABLISHED with the reason, and finishes the other five tests. The cone is then not widened by the seat.
2. **Add two checks outside the cone.** `allowlist.mjs` is imported by `amend.mjs`, and `tests/router-allowlist-amend.test.mjs` and `tests/router-allowlist-xai-sources.test.mjs` pin it (VAL-ROSTER-XAI items 1 to 4 passed on them). The recipe runs both before the change and after; an unexpected red there is a stop with a receipt, not an edit, because those files are outside the cone.
3. **Say what the ticket cannot do.** The seat may be unable to finish all six tests in 40 model calls. Report an unfinished ticket as unfinished; do not raise the cap.

## Why not widen the cone instead

A cone is checked after the run by listing changed paths. A fallback that writes an unlisted file produces a finding the owner must overrule. Stopping and reporting costs one test and keeps the audit clean.
