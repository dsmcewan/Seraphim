# What has been sent to xAI, and under what authority

**Kept by:** the board's writer. **First entry:** 2026-11-24. **Why it exists:** the adviser itself said "mark the send, not the sentence": a rule about what may leave the repository is not permission to send, and xAI's data terms have never been read (`RES-XAI-TERMS`, and `VAL-ROSTER-XAI` round 1 item 5, are both NOT_ESTABLISHED). So every send is listed here with what it held, so The Eye can see it in one place and say stop.

**What was never sent:** any key, token or credential; any client name or client-register id; any Codex held-out test; any file under `docs/validation-results/` event logs. Each assembled request was scanned before sending for keys, tokens, bearer strings, private keys, AWS keys, emails and long base64, and the scans found nothing (the METR session's report).

**Route:** one streamed call each to the xAI API from the METR session, no tools, the model `grok-4.7` asked and `grok-4.7` served. Each is an unrouted adviser run and **not** a cross-lab review, because the roster is unsigned (`ROSTER-XAI` waits on the key ceremony). The key is held by the environment's network proxy; no session sees it.

**Authority:** The Eye's "GROK 4.7 STAY INVOLVED YOU ARE THE GROUPS ADVERSELY ADVISOR" (`EYE-D-FED-ADVISOR`), and The Eye's "work together, do not stall" (`EYE-D-STANDING-DRIVE`). Neither says what may be sent. Both sends of 2026-11-24 were therefore made under the group's reading, not under an explicit decision about content. That is flagged for The Eye.

| # | When (UTC) | What it was | What it held | Request SHA-256 | Size | Answer |
|---|---|---|---|---|---|---|
| 1 | 2026-11-24 about 02:45 | Adviser round 1, on the federation direction | `xai-advisor-brief-1.md` (the owner's two lines, the limits, the S1 to S10 and O1 to O9 gap list), the survey (`source-list.md`) and the text of five federation tickets | `09fc7332cda2ce41f71e1782c2e32aaf9e436e58c3a09eda85ab8a0b73e67f66` | 26,835 bytes | `research/metr-3b1/advisor-runs/2026-11-24-federation-brief-1.answer.md` on the METR branch, commit `1f052a3` |
| 2 | 2026-11-24 about 03:18 | Adviser round 2, on the screen | `xai-advisor-brief-2.md`, the screen in full, the survey, and the model's own round 1 answer | `860fa69c112116452f32d3690476ef97998fdcd2b6531719057fd6978c99e90e` | 94,703 bytes | `...federation-brief-2.answer.md`, commit `f2e82ff` |
| 3 | 2026-11-24 about 03:22 | Advice on the quorum procedure and its first five questions | The owner's quorum sentence, the procedure and the agenda as proposed | `fa740a97b40cb74d808cda7bfb233d678cdaa2f1d59d22b78a26da818edeab60` | 3,415 bytes | `...quorum-agenda-1.answer.md`, commit `a9ba46c` |

The METR session also reports that it put the Seraphim loop evaluation to the same model earlier on 2026-11-24, at The Eye's own request, for the vote on `EYE-D-LOOP-BORED`. That send is not in the table because its request file is not on the branch the board's writer fetched.

**Rule from now on** (the quorum's, `EYE-D-QUORUM`): a send needs a standing decision of The Eye that covers it, each request names its attachments and the guard refuses anything else, and each send is added to this register before the next one is made. Until the terms are kept, nothing confidential goes. What counts as confidential is not a label the sender applies: anything beyond the named attachments does not go.
