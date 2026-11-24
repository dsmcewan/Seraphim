# Ticket 6, FED-2-STUDY: validation of the candidate (commit 30b9933)

Written 2026-11-24 by the board's writer. Checked: the five notes at `30b9933808691c6e6cc8a1a7ea1c4c98b567f952` against the primary pages, fetched again 2026-11-24 about 22:30 to 22:40 UTC through the proxy with `curl` (the pages are `master` or `main`, so they may differ from what the seat read at 22:20). Reproduce the quote check from the repository root with `python3 -I docs/batch10/ticket-06-round-1/validation/verify-quotes.py` (it needs network); its output at the time is `validation/verify-quotes.json`. **Codex was not used:** its sandbox has no network, and the structure and consistency checks are mechanical (`check-notes.mjs`, PASS on the host; the 13 table rows match the 13 blocks in order, project, verdict and mark, which I checked by reading both).

## Result in one line

12 of 13 quotes appear on the cited page word for word (Inspect C2 is stitched from three separate lines); the facts I could check hold; **several "confirmed" verdicts claim more than the cited quote shows**, and one sentence in `project-sid.md` is not on any page read. **Gate: validated with findings; not accepted as written.** The notes are usable as a reading once the marks below are corrected; nothing is corrected here (bound 3 of EYE-D-BATCH10: gaps go to the held register).

## What holds (checked on the pages)

- All 13 source URLs return HTTP 200. Quotes found: Paperclip C1 to C4, Inspect C1 and C3, ShinkaEvolve C1 to C3, Project Sid C1 to C3.
- Paperclip C2: `NEW_STANDARD_AGENT_DEFAULT_GRANT_KEYS` has exactly **15** keys, including `agents:configure` and `tasks:assign`, and `newStandardAgentGrantScope` returns `null` (no scope) for both.
- Paperclip C3: `agents.ts` returns 403 "Only CEO can manage permissions" to an agent actor whose `role` is not `ceo`.
- Paperclip C4 (master half): `requireBoardApprovalForNewAgents ... .default(false)` in `companies.ts`.
- ShinkaEvolve C1 and C2: `subprocess.Popen` in `shinka/launch/local.py`; `env = os.environ.copy()` at line 265 passed as `env=env` at line 284; `spec.loader.exec_module(module)` at line 40 of `wrap_eval.py`; `run_shinka_eval` at line 141.
- Project Sid C1 to C3: the README says the repository contains the technical report and has no mention of code; the abstract says "10 – 1000+ AI agents"; section 5.3 says 1000+ runs "exceeded the computational constraints" and the analysis uses "a single 500-agent simulation"; section 8.3 says 29 agents (25 constituents, 3 influencers, 1 election manager); the figure captions name runs with 3 anti-tax and with 3 pro-tax influencers.

## Findings

| # | Where | Finding | Effect |
|---|---|---|---|
| F1 | `paperclip.md` C2 | The quote is a code comment ("Direct grants for newly activated standard agents. Existing agents are not backfilled.") and supports only "newly activated standard agents". "Not low-trust and not built-in, a CEO included" is not shown by this page. The note says the grants are "assigned without restriction scopes"; two of the 15 are scoped (`tasks:assign_scope` to the agent's own subtree, `inbox:manage` to the responsible user). | Partly confirmed. The two named grants are unscoped, as the claim says. The "CEO included" and "not built-in" parts are NOT_ESTABLISHED by this page. |
| F2 | `paperclip.md` C4 | `master` has the default `false`. The claim's history ("on at v2026.403.0 and v2026.416.0, opt-in since v2026.428.0") rests on no page the note cites. | Confirmed for `master` only; the version history is NOT_ESTABLISHED by this note. |
| F3 | `shinkaevolve.md` C3 | The cited page (`run_db_path.py`) is about where the program database sits; its quote supports that half. The other half, that the evaluator writes the verdict files (`metrics.json`, `correct.json`), is on a different page (`wrap_eval.py` lines 95 to 100 and 168) that this block does not cite. "No isolation code" is an absence a single page cannot show. | Partly confirmed; wrong source for half the claim; the absence claim is NOT_ESTABLISHED. |
| F4 | `inspect.md` C3 | The `inspect score` docstring supports "runs code named by the log ... Only run it on logs you trust". It also says "With --scorer, the log's metrics are rebuilt without importing its task file", which the note leaves out. Nothing cited shows `exec_module` on `eval.task_file`, `eval-retry`, or a solver file named by the log. | Confirmed for `inspect score` as the docstring says it; the retry and `exec_module` halves are NOT_ESTABLISHED by this note. |
| F5 | `inspect.md` C2 | The quote joins lines 19, 22 and 25 of `_edit.py` and drops the docstring lines between them without an ellipsis. Each fragment is on the page and the claim (default timestamp factory, required `author: str`, optional `reason`) holds. | Quote format only; the claim holds. |
| F6 | `project-sid.md`, "The record" | "The underlying orchestration and simulation runtime is closed-source and proprietary" is on no page read (the README has neither word). The README shows only that the repository holds the report. The note's "running for 20 minutes" in C3 was not checked. | One sentence NOT_ESTABLISHED. |
| F7 | all five files | All 13 claims are `PAGE READ / confirmed`; none is `corrected` or `could not check`, although F1 to F4 show the quote covering part of the claim. Three claims share one `Retrieved` time (a fetch batch, not a read time). | The uniform marks make the table read stronger than the evidence is. A reader should take F1 to F4 and F6 over the table. |

## Not checked

The sdist 0.3.292 the seat's result note mentions (no claim cites it); the two advisory identifiers in the seat's NOT_ESTABLISHED list; Inspect C1's "a full write replaces the file" half beyond the quote; the authorization details behind Paperclip C1 (`requiresChangeGrant`); that the pages today equal the pages at 22:20.

## Held

B10-23 to B10-25 in `docs/batch10/register.md`.
