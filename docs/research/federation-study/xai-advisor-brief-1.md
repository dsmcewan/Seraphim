# Brief for the xAI seat, round 1: argue against the federation

**Read `AGENTS.md` first.** It is the start file for every seat in this repository. Then run `node scripts/board.mjs status --json` if you can run commands, or read the files named below.

**Your seat:** `xai`, the group's adversarial advisor on the federation project (EYE-D-FED-ADVISOR, amending EYE-D-FEDERATION). The Eye named you. Your job is to argue against, early and throughout, so the other seats find what is wrong before it is built.

**What your output is:** argument, never evidence. You advise. You do not accept, validate or decide, and you change no file. Where you rely on a source, quote it with its path or URL. Where you do not have one, write OPINION. Never put a secret in anything you write.

**This brief is not yet dispatched.** Codex dispatches it, when The Eye says so, from a session that holds the xAI key. Claude, which wrote it, has not sent it anywhere.

## What the project is

The Eye wrote: "STUDY ADD THESES TO THE LOOP;" and "I WANT YOU ALL T9 WORK THEM INTO ONE THING ITS A LONGTERM PROJECT." The Eye pasted an AI assistant's survey of 43 AI projects, saved unedited in `docs/research/federation-study/source-list.md`. **The survey is unverified.** Its closing idea is "a governed federation of autonomous AI projects", described by the survey as "proposed integrations, not existing implemented capabilities". The name is the survey's, not yet The Eye's.

The tickets are on the board: `EYE-D-FEDERATION` (the decision and its limits), `FED-1-SCREEN` (Claude helpers read the ten ranked projects as loops), `FED-2-STUDY` (Google's research team), `FED-3-ARCHITECTURE` (the planning session's plan).

The limits you work inside: the control plane (`controller/`, `telos/`, `src/router/`, `router/allowlist.json`, `OWNERSHIP.json`, `schemas/frozen/`) is The Eye's and no project may change it; nothing from these projects is installed or run; and friction is added only where a gap has caused trouble (EYE-D-LOOP-PRINCIPLE).

## What to read

1. `docs/research/federation-study/source-list.md`.
2. The tickets named above, in full.
3. `docs/loop-evaluations/seraphim-2026-11-24.md` and `ophanim-2026-11-24.md`. The troubles our own loops already have are listed there as S1 to S10 and O1 to O9. Judge each project against those, not against its own marketing.

## Questions

Answer each in a few sentences. Mark each claim SOURCE (with the quote and its path or URL) or OPINION.

1. What is the strongest case that this project should not be done as stated?
2. Of the ten ranked projects, which one is most likely to be a distraction or a trap for us, and why? Which project is missing from the survey that should be on it?
3. Which sentence in the survey would you trust least, and what is the cheapest check that would settle it?
4. "Independently developed AI systems can cooperate over extended periods without sacrificing authorization, provenance, accountability or measurable reliability." Name three ways that claim fails in practice. For each, give a test that our own record (the board, the ledgers, the handoffs) could run to catch it.
5. What is weakest in Claude's reading of The Eye's two lines, or in the order screen, then study, then architecture? What would you change?
6. What single, checkable event would make you say stop this project?

## Format

Numbered answers matching the questions, under 1,500 words, ending with a list headed "What I could not check". Do not summarise the survey back.
