# The coaching in OPHANIM, and how the METR session applies it

```
activation_authority: NONE
```

**A WORKING PRACTICE FOR ONE SESSION, NOT A RULE FOR THE GROUP.** The owner asked the METR session on 2026-11-24 to "review coaching that was done in Ophanim repo and apply going forward". This page is the review and the practice this session follows from now on. It changes no board record, no seat and no other session's work.

**Read at:** OPHANIM `main` at `5366b0d`: `docs/planning/` (LESSONS, FUNDAMENTALS, PLANNING_COACH, CLASS_PROTOCOL, LEARNING_PROGRESS, the two class evaluations and the stop package), all dated 2026-11-16. The class records and packages were read in part; the two evaluations in full.

## What the coaching was

A six-phase course in what a plan requires, with OPHANIM as the learner, a planning coach, a lesson planner, an independent evaluator and a coordinator who writes the record. It began from an owner correction: "You are not planning for an actual project you are learning what a plan requires."

**How far it got: phase 1 of 6 was never passed.** Two classes ran, both on phase 1 (frame the problem). The independent evaluator returned `needs_revision` both times, and the course then stopped by its own rule instead of retrying. Phases 2 to 6 were not attempted.

| Class | What the learner got right | What it got wrong |
|---|---|---|
| Lesson 1 | Stated the outcome without picking a method | Did not say the task was a learning exercise, not real work. Listed missing facts without saying how any of them changes whether the outcome is met. Wrote "the agreed slot" when the facts said only that people were available |
| Remedial 1 | Outcome, and the boundary of what it may do | Reasoning through one unknown, it treated a second unknown as settled: "if the request is rejected, the printed schedule stands", when whether the schedule is current was a separate open fact |

## What it teaches

From `LESSONS.md` and the two evaluations:

1. **Find the level of the task first.** Learning a method, planning a project and doing the work are different tasks. Check that the answer fits the request before checking that it is correct.
2. **State what counts as success in observable terms, and the boundary of what is permitted,** before choosing a method.
3. **An unknown matters only if a value of it changes the outcome.** Name the unknown, its possible values and what each would change. A list of gaps is not that.
4. **Do not let one unknown settle another.** Keep each open fact open until its own evidence arrives.
5. **Do not upgrade a fact.** "Available" is not "agreed"; "ran" is not "validated".
6. **Every step needs a consumer.** Say what uses its output and what fails without it. More tickets, documents or agents are not a measure of quality.
7. **Coached is not unassisted.** A result reached after a hint is recorded as coached. Whoever taught or wrote the answer does not judge it.
8. **A judgment names what would overturn it.** The evaluations end with a list of falsifiers.
9. **Stop instead of looping.** When a bounded retry leaves a criterion unmet, record the stop and what would reopen it. `no_change` and `insufficient_evidence` are valid results.
10. **Leave the next step written down:** where things stand, the next action, who does it, what blocks it.

## Where this session fell short of it today

- **Level of the task (1).** "Diagnose and repair" and "Assign to Ophanim" each had more than one reading. This session picked one and acted. The batch's own log records the same fault (held item B10-5).
- **Upgrading a fact (5).** The first write-up of the gateway fix said its receipts were from Node 24; they were from Node 22. The METR README said "no effect either way" where the data showed only "none detected"; Codex's review caught it.
- **One unknown settling another (4).** The METR README said the task faults "bias toward no effect". The faults were known; their direction was not.
- **A consumer for each step (6).** The environment variable this session added had no consumer that had been tested: no host had run that path, and it changed the path of a dispatch in flight until the board's writer worked around it.

## What this session does from now on

1. Before acting on an instruction with more than one reading, write the reading taken and what was not taken, in one line, in the reply. Where the next step spends money, changes shared state or cannot be undone, ask first.
2. Before a method, write the observable result that would count as done.
3. For each "not established" item, say which outcome it would change. Drop the ones that change nothing.
4. Report a number or a version only from the output that produced it, read in the same turn.
5. Before changing shared state, name what consumes the change and whether that path has run.
6. Mark every result with who checked it: this session, the same lab, or another lab. A fix this session wrote is not judged by this session.
7. End a judgment with what would overturn it.
8. After one failed retry, stop and report, with what would reopen it.
9. End each piece of work with the next step and its owner.

## Limits

- This is a reading of documents. Nothing here was tested, and no second seat has read it.
- The course never got past phase 1, so phases 2 to 6 are untested as teaching; items 6 to 10 above rest on the course's design and lessons, not on a class that ran.
- Whether these practices change this session's results is not measured.

**What would overturn this reading:** a later record in OPHANIM showing phase 1 passed or the course resumed; or the class records, read in full, showing the learner's errors were other than the evaluations state.
