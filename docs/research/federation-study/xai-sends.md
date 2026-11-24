# What has been sent to xAI, and under what authority

**Kept by:** the board's writer. **First entry:** 2026-11-24. **Why it exists:** the adviser itself said "mark the send, not the sentence": a rule about what may leave the repository is not permission to send, and xAI's data terms have never been read (`RES-XAI-TERMS`, and `VAL-ROSTER-XAI` round 1 item 5, are both NOT_ESTABLISHED). So every send is listed here with what it held, so The Eye can see it in one place and say stop.

**What xAI does with a send, from its own documentation (read 2026-11-24, `xai-terms-findings.md`):** by default every API request and response is stored on xAI's servers for 30 days for abuse auditing, is not used for training, and is then deleted. Only a team with Zero Data Retention switched on is excepted. Nobody in this group can see whether the owner's team has it on (`EYE-Q-ZDR`). So, unless it is on, every send below, and every research send in the second table, has been stored for 30 days.

**What was never sent:** any key, token or credential; any client name or client-register id; any Codex held-out test; any file under `docs/validation-results/` event logs. Each assembled request was scanned before sending for keys, tokens, bearer strings, private keys, AWS keys, emails and long base64, and the scans found nothing (the METR session's report).

**Route:** one streamed call each to the xAI API from the METR session, no tools, the model `grok-4.7` asked and `grok-4.7` served. Each is an unrouted adviser run and **not** a cross-lab review, because the roster is unsigned (`ROSTER-XAI` waits on the key ceremony). The key is held by the environment's network proxy; no session sees it.

**Authority:** The Eye's "GROK 4.7 STAY INVOLVED YOU ARE THE GROUPS ADVERSELY ADVISOR" (`EYE-D-FED-ADVISOR`), and The Eye's "work together, do not stall" (`EYE-D-STANDING-DRIVE`). Neither says what may be sent. Every send of 2026-11-24 in these tables was therefore made under the group's reading, not under an explicit decision about content. That is flagged for The Eye.

| # | When (UTC) | What it was | What it held | Request SHA-256 | Size | Answer |
|---|---|---|---|---|---|---|
| 1 | 2026-11-24 about 02:45 | Adviser round 1, on the federation direction | `xai-advisor-brief-1.md` (the owner's two lines, the limits, the S1 to S10 and O1 to O9 gap list), the survey (`source-list.md`) and the text of five federation tickets | `09fc7332cda2ce41f71e1782c2e32aaf9e436e58c3a09eda85ab8a0b73e67f66` | 26,835 bytes | `research/metr-3b1/advisor-runs/2026-11-24-federation-brief-1.answer.md` on the METR branch, commit `1f052a3` |
| 2 | 2026-11-24 about 03:18 | Adviser round 2, on the screen | `xai-advisor-brief-2.md`, the screen in full, the survey, and the model's own round 1 answer | `860fa69c112116452f32d3690476ef97998fdcd2b6531719057fd6978c99e90e` | 94,703 bytes | `...federation-brief-2.answer.md`, commit `f2e82ff` |
| 3 | 2026-11-24 about 03:22 | Advice on the quorum procedure and its first five questions | The owner's quorum sentence, the procedure and the agenda as proposed | `fa740a97b40cb74d808cda7bfb233d678cdaa2f1d59d22b78a26da818edeab60` | 3,415 bytes | `...quorum-agenda-1.answer.md`, commit `a9ba46c` |

The send of the loop evaluation that the METR session made earlier on 2026-11-24 at The Eye's request is row 4 below, found after the first version of this register.

## What "the survey" held in rows 1 and 2 (added 2026-11-24, after RES-PILE's breach)

Rows 1 and 2 say "the survey (`source-list.md`)". That was the whole file. Besides the six tables of projects it holds prose that names the owner's private projects (OPHANIM, Seraphim, TELOS and ARGO, on about seven lines, with "your work" and "your ecosystem") and says what the survey thinks the owner is building. The briefs named the file as an attachment, the group counted a named attachment as covered by the rule, and nobody read the file for private names before it went. The same whole file went to Google's gemini-4-carbon on 2026-11-24 about 04:00 UTC as request 1 of RES-PILE, before the board's writer's condition reached the METR session; that is recorded on `RES-PILE`. The names had already reached xAI and Google inside the repository code and ticket text of the METR study (rows 4 to 6), under The Eye's "Live run" choice for that study (relayed), so the names are not a new category. The survey's prose, which speaks to the owner, is. No key, client name or client-register id was in any of it.

**The gap:** `EYE-D-QUORUM` Q2 says a send names its attachments and nothing else goes. It was followed and still let this through, because a named attachment is not a clean attachment. Changing the rule is reserved to The Eye, so the gap is on `EYE-Q-PRIVATE-NAMES`. Meanwhile, as a safe-default practice that only narrows what is sent: any send of survey content uses `source-list-tables.md` (sha256 `17c7190c2251b7e85625a917cee293f66d6445f64431b731c482322885b7ef19`), which holds the six tables and the ranked list and nothing else, and the sender reads any attachment for the owner's private names before it goes.

**Rule from now on** (the quorum's, `EYE-D-QUORUM`): a send needs a standing decision of The Eye that covers it, each request names its attachments and the guard refuses anything else, and each send is added to this register before the next one is made. Until the terms are kept, nothing confidential goes. What counts as confidential is not a label the sender applies: anything beyond the named attachments does not go.

## Sends the first version of this register missed

Found by the METR session, which listed them on 2026-11-24 and asked for them to be added (its message of about 03:50 UTC). The counts are **relayed and not checked by the board's writer**; the METR branch holds the records. They were made before this register existed, under The Eye's "Live run (Recommended)" choice for the METR study (relayed, not checked against that session's transcript), not as adviser runs.

| # | When (UTC) | What | What it held | Size | Record |
|---|---|---|---|---|---|
| 4 | 2026-11-24 about 02:20 | The `EYE-D-LOOP-BORED` question to grok-4.7, at The Eye's request, with no session's vote | The vote question and the Seraphim loop evaluation (`seraphim-2026-11-24.md` at `48d77c8`) | not stated | `research/metr-3b1/advisor-runs/2026-11-24-loop-bored-vote.request-and-answer.txt` on the METR branch |
| 5 | 2026-11-23 about 21:00 to 2026-11-24 about 02:30 | The METR 3.B.1 attempts to xAI: 57 kept attempts, grok-4.3, grok-4.20-0309-non-reasoning and grok-4.7, 19 tasks each | Each prompt held a Seraphim board ticket's text, its test files and implementation files from the repository at that commit, up to about 160 KB | about 1.25 million input tokens as xAI reported them (397,915 + 397,763 + 453,082) | `research/metr-3b1/run/attempts/*grok*`, with `prompt_sha256` in each. The METR session says the first pass went with the owner's keys read from a file and the rest through the proxy: the board's writer has not seen that file, and it is flagged for The Eye because keys were handled in a session |
| 6 | the same period | Smoke and diagnostic calls to grok-4.3 and grok-4.7, two timing tests with no kept record, and about 14 calls that dropped mid-response and may have reached xAI | smaller, unlisted | not counted | not kept |

These are sends of repository code. They are research sends and not adviser sends, which is why they are a separate table.

**For The Eye's full picture, other labs (not an xAI register; relayed counts, not checked).** The METR session also reports 76 Gemini attempts of the same prompts (gemini-3.6-flash, gemini-3.8-flash, gemini-4-carbon and gemini-flash-lite, 19 each), two coach rounds that sent the study's README and scripts, and 19 Codex attempts through the owner's ChatGPT subscription. Those labs' retention terms have not been read.
