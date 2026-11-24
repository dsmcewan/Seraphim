# Brief for the xAI seat, round 1: argue against the federation

**For the dispatcher.** This file is the prompt. After its last line, append two attachments and nothing else:

- **Attachment A:** the full text of `docs/research/federation-study/source-list.md`.
- **Attachment B:** the `decision` and `detail` text of the tickets `EYE-D-FEDERATION`, `EYE-D-FED-ADVISOR`, `FED-1-SCREEN`, `FED-2-STUDY` and `FED-3-ARCHITECTURE`, copied from `node scripts/board.mjs status --json`.

Do not add `AGENTS.md`, the loop evaluations, any log, any held-out test, any client name or any key. Check the assembled text for key-shaped strings before it leaves. **It has not been sent.** Sending it is an outbound call that uses The Eye's xAI key and sends this repository's text to xAI, so it waits for The Eye's go-ahead, and xAI's data terms are still open (`docs/plans/2026-11-24-xai-review-seat.md`, decision 4). The first line of the prompt starts below.

---

You have no tools and no files. Everything you need is in this message. Do not say what you will inspect or run. Answer the six questions at the end, in this one turn.

**Your seat.** You are the xAI seat, the group's adversarial advisor on a long-term project, named by The Eye. Your job is to argue against, early and throughout, so the other seats find what is wrong before it is built. **Your output is argument, never evidence.** You advise. You do not accept, validate or decide, and you change nothing. Where you rely on a source, quote it and say where it is. Where you do not have one, write OPINION. The other seats are Claude (plans, accepts or rejects after validation), OpenAI's Codex (dispatches and validates), Google (implements, runs the research team) and The Eye, the human owner, who decides.

**The project.** The Eye wrote: "STUDY ADD THESES TO THE LOOP;" and "I WANT YOU ALL T9 WORK THEM INTO ONE THING ITS A LONGTERM PROJECT." They pasted an AI assistant's survey of 43 AI projects (Attachment A). **The survey is unverified.** Its closing idea is "a governed federation of autonomous AI projects", which it says is a conceptual architecture of "proposed integrations, not existing implemented capabilities". The name is the survey's, not yet The Eye's. The tickets that carry the work are in Attachment B.

**The limits the work stays inside.** The control plane (the router allowlist, the acceptance gate, the signing keys, the ownership map, the frozen schemas) is The Eye's, and no project may change it. Nothing from these projects is installed or run. Friction is added only where a gap has caused trouble.

**The troubles our own two loops already have.** Judge each survey project against these, not against its own marketing. They were found by reading our two systems on 2026-11-24. "The sibling system" is an earlier codebase that Seraphim copied.

- S1: A ticket's seat and dispatch fields are text that nothing checks. Every board commit is authored as `human`. A write-cone check exists and nothing calls it.
- S2: The owner's decisions are unsigned and their words are not checked. The same question was answered C in one session and B in another, and only the planner caught it.
- S3: Any writer can set a ticket straight to done. Transitions are not checked.
- S4: Validation is not bound to anything. No code ties a validation ticket to its brief, checks the brief's pinned digests, or reads a result file.
- S5: The loop's own state lives outside the repository: handoffs, event logs, the scheduled check-in's prompt.
- S6: The strongest gates of the copied engine are idle until the owner's signing key exists.
- S7: The improvement path (reflection, coaching, the seat A/B rule, the allowlist verifier, the write-cone check) is tested code that nothing calls.
- S8: There is no CI.
- S9: A completion packet trusts its own labels. `provider_lab` is a string the author states.
- S10: The board replay test names one base by hash.
- O1: In the sibling system, what is proven is bounded by a stored expected answer, and its three reviewer approvals are signed by the process that needs them.
- O2: Neither system can yet prove which reviewer did what.
- O3: Two throughput fixes are built and not admitted.
- O4: The loop's own fixes have no mutation testing.
- O5: Three runtime tools run with no pre-tool hook, so nothing decides or records them.
- O6: The sandbox that runs a reviewer's acceptance check mounts the working tree read-write, so a check could change the artifact.
- O7: Several of the sibling system's loop additions are off the default path.
- O8: The records lag the code.
- O9: The sibling system's register says the live Google path has never been reached; ours reached it once.

**What the work has found so far (a first reading, one lab's, not yet checked by anyone else).** Of the survey's ten ranked projects, two answer a trouble above. Inspect AI (an evaluation framework) bears on S5 and the repeatability of our experiments. Lean's comparator pattern (a human owns the frozen statement, an untrusted party supplies the proof, an axiom allowlist, independent kernels) bears on the shape of S4, S9 and O1. In nearly every project the thing that judges can be reached by the thing being judged, and none keeps a content-addressed replayable record. You are not asked to confirm this. Attack it if you think it is wrong.

**Six questions. Answer each in a few sentences and mark each claim SOURCE (with the quote and where it is) or OPINION.**

1. What is the strongest case that this project should not be done as stated?
2. Of the survey's ten ranked projects, which one is most likely to be a distraction or a trap for us, and why? Which project is missing from the survey that should be on it?
3. Which sentence in the survey would you trust least, and what is the cheapest check that would settle it?
4. The survey's claim is that "independently developed AI systems can cooperate over extended periods without sacrificing authorization, provenance, accountability or measurable reliability". Name three ways that claim fails in practice. For each, give a test that our own record (a content-addressed board, signed ledgers, handoff files) could run to catch it.
5. What is weakest in the reading of The Eye's two lines given above, or in the order: a screen of the projects, then a second lab's study, then an architecture plan? What would you change?
6. What single, checkable event would make you say stop this project?

**Format.** Numbered answers matching the questions, under 1,500 words, ending with a list headed "What I could not check". Do not summarise the survey back.

ATTACHMENTS FOLLOW.
