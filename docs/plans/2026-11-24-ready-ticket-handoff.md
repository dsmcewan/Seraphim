# Plan: a hand-off line for every ready ticket, in the dashboard and in the workflow

**Planner:** Claude. **Status:** a plan for the board's writer and The Eye. It builds nothing and writes nothing to the board. `activation_authority: NONE`.

**Why.** The Eye asked, on the Horizon dashboard, "if these are ready, where is the hand-off to assign?" A ready ticket names a seat but nothing says who sends it there or what happens next.

## What exists

- The page now shows a "Hand-off" line for each ready ticket. It was added to the published page only, as text derived from the ticket's seat. It is not in `scripts/build-dashboard.mjs`, so the next `npm run dashboard` rebuild would lose it.
- The real hand-off is Codex's dispatch (EYE-D-SEATS), then the board's writer records the claim on the ticket, then the seat works it. That rule lives in people's heads and in the start file, not on the ticket.

## Proposal (the same rule in three places)

One rule, written once: for a ready ticket, `handoff(ticket)` returns who dispatches it and the next step.

| Ticket's seat | Hand-off |
|---|---|
| The Eye | nothing to assign; the decision goes on the board when decided |
| Codex | Codex dispatches and claims it; the writer records the claim; the validation runs |
| unassigned | needs a seat first; then Codex dispatches |
| any other seat | Codex dispatches it to that seat; the writer records the claim; the seat works it |

1. **Dashboard generator.** Put `handoff()` in `scripts/build-dashboard.mjs` (or a module it imports) and emit the line into the page, so a rebuild keeps it.
2. **Navigator.** `./nav ticket KEY` prints the same line for a ready ticket, from the same function.
3. **Dispatch workflow.** A ready ticket with no seat is listed as "needs a seat" in the board status, and a dispatch brief begins with the ticket's hand-off line.

Tests first: one test per row of the table, and a test that the page and `nav ticket` print the same text.

## Seats

Google implements, Codex validates, Claude accepts or rejects, The Eye decides. Files: `scripts/build-dashboard.mjs`, the navigator, and tests only. `scripts/build-dashboard.mjs` is a ticketed file, so the writer puts the ticket on the board first.

## Not settled

- Whether "workflows" also means the Workflow tool's scripts. I read it as the repository's own dispatch process. Tell me if you meant the other.
- The board has no "dispatched" state. Recording a claim today is a note on the ticket. A real state would be a board schema change, which is The Eye's.

## Measure (added 2026-11-24)

- **Number:** ready tickets whose detail shows a hand-off line, of all ready tickets, read from the built page and from `./nav ticket KEY`.
- **Done when:** it is every ready ticket in both places, the two texts are equal for each, and a rebuild (`npm run dashboard`) keeps the line.
- **A problem when:** any ready ticket has no line, the page and `nav` differ, or a ready ticket has no seat for more than 1 day.
