# Critical path to the schema freeze, Wave 1 and the launch lock

**Planner:** Claude. **Read from:** the board on PR #3 at `622fd1d` (161 tickets), on 2026-11-23. **Status:** a plan for The Eye and the dispatcher. It changes nothing on the board. The board's writer checked every number against the board and recorded the plan as ticket CRITICAL-PATH; its two corrections (EYE-03 belongs at step 1, and the seat count omitted two tickets) are applied here.

## After The Eye's decision (board at `167b545`, 163 tickets)

The Eye decided EYE-D-LAUNCH: Wave 1 builds may start on validated schemas, and four later builds are pulled forward ([options](2026-11-23-launch-options.md)). The Eye also moved all 13 wave builds that Codex held to Google. I re-read the board afterwards. The dispatch order below is current. The freeze table and "the whole distance" were written at `622fd1d`; their counts are unchanged, but their seat split is superseded by the one in this section.

**The decision saves time, not steps.** The counts are unchanged:

| Target | Unfinished tickets before it | Longest chain |
|---|---|---|
| Schema freeze | 11 | 5 |
| Wave 1 certified | 21 | 8 |
| Launch | 57 | 24 |

The longest chain to Wave 1's certification is still:

EYE-03 → EYE-02-SIGN → ROSTER-XAI → REVIEW-3LAB-SCH → SCH-FREEZE → W1-C1 → W1-AGY → W1-GATE

The router (W1-C1) still waits on the freeze and the signed roster, and Wave 1 can't be certified without it. What changed is that four of Wave 1's five builds (W1-C2, W1-C3, W1-L1, W1-L2) now wait only on Codex's schema validation, so they can be finished before the freeze. After the freeze, what remains is the router, any re-validation against a changed schema, the challenge and the gate.

**What changes in practice:**

- **VAL-SCH-V11 goes first in Codex's queue.** It now starts four builds the day it passes. VAL-ALLOWLIST (40 tickets behind it) and VAL-ROSTER-XAI (38) still matter for the freeze, but nothing can start on them until the key exists.
- **The key ceremony still sets the launch date.** It is still the first step of the longest chain. The decision took it off the path of four builds, not off the path of Wave 1.
- **Google is now the seat with the most to do.** Of the 57 tickets before launch, 30 are Google's (it was 17), 8 The Eye's, 6 Agy's, 6 the controller and TELOS's, 5 Codex's (it was 18), 1 the controller's alone and 1 Claude's. Codex's part of the path is now only validations.
- **The four pulled-forward builds** (W3-L1, W3-L2, W4-C2, W5-C1) wait on Wave 1's gate. Each carries a condition: the implementer confirms it needs only Wave 1's certified results, or it goes back to its old gate.

**Not decided:** the launch date, and whether "each wave waits on the previous wave's gate" is a rule or a default.

## Where the path stands now (board at `ec24721e`, 178 tickets, on PR #4's branch)

Read on 2026-11-23 from `claude/kg-core-import` at `8a3b9e0`, with the same script as the tables below. **That branch is not merged**, so the default branch's board is still the 163-ticket one. The sections after this one were written earlier and are kept for the record; where they differ from this section, this one is current.

**Codex failed two validations, and the path moved.** Round 1 of VAL-ALLOWLIST and of VAL-SCH-V11 both failed and are recorded with their evidence. Each now waits on a fix:

| Fix ticket | Seat | Fixes |
|---|---|---|
| SHARED-CHECKER-FIX | Google | The shared schema checker's inherited-property lookup, and the canonicalizer. Both validations wait on it. |
| ALLOWLIST-FIX-V1 | Google | The allowlist, for VAL-ALLOWLIST items 2, 4, 5, 8, 9. Waits on the decisions EYE-D-AL1 and EYE-D-AL3, both now made. |
| SCH-FIX-V11 | Google | The five schema drafts, for VAL-SCH-V11 items 6, 11, 12, 13, 17. Waits on EYE-D-M4-STRICT and EYE-D-M3-PATHS, both now made. |

| Target | Unfinished before it, was | Now | Longest chain, was | Now |
|---|---|---|---|---|
| Schema freeze | 11 | 14 | 5 | 6 |
| Wave 1 certified | 21 | 24 | 8 | 9 |
| SCH-4 freeze | 10 | 13 | 5 | 6 |
| Launch (W6-EYE) | 57 | 66 | 24 | 25 |

The longest chain now starts with a Google ticket:

SHARED-CHECKER-FIX → VAL-ALLOWLIST → EYE-02-SIGN → ROSTER-XAI → REVIEW-3LAB-SCH → SCH-FREEZE → W1-C1 → W1-AGY → W1-GATE → …

- **The key ceremony (EYE-03) is no longer the first step of the longest chain, but it still gates EYE-02-SIGN.** The path now has two things to finish before the roster can be signed: the fix and re-validation, and the key. The fix and re-validation is the longer of the two, because VAL-ALLOWLIST must pass before the key can sign anything useful.
- **All three fixes are Google's, and no Google seat can run yet** (no Gemini key, COORD-CARBON). Nothing on the freeze path can move until one can. The 38 tickets Google now holds before launch (it was 30) wait on the same thing.
- **VAL-SCH-V11 no longer goes first.** It is blocked on SCH-FIX-V11 and SHARED-CHECKER-FIX, so the four early Wave 1 builds stay blocked until the schemas pass.
- **Codex has 12 validations ready, not 15.** The order by tickets behind each is VAL-ROSTER-XAI (38), VAL-GATE (32), then ten that each unblock one ticket or none (VAL-CONES, VAL-COACH, VAL-RESEARCH-CHECKER, VAL-BOARD-TOOL-FIELDS, VAL-ENGINE-FIX, VAL-REFLECT, VAL-REFLECT-2, VAL-RESEARCH-OPT, VAL-SEAT-AB, VAL-KG). VAL-ROSTER-XAI has the roster amendment to check; it can run today. The order is Codex's call.
- **Seat names settled.** The six W*-AGY tickets now belong to xAI (adversarial review), and the eight local-builder tickets to Google (implementer). The navigator design's open point 4 is answered.
- **The board's writer made both changes I raised:** VAL-SCH4-SPLIT now waits on SCH-4-ENGAGEMENT-REF, and W4-GATE waits on REGISTER-ACCESS.
- **Decisions waiting on The Eye (ready):** EYE-D-REGISTER, EYE-01, COUNSEL-AB1405, EYE-04, and the new EYE-D-AB-NONINF (may a cheaper model replace a seat's model when it is shown no worse, not better; it unblocks EXP-PLANNER-AB).

**What this means for the Gemini key.** It was already the thing that stops Google working. It is now also the first step on the path to the schema freeze, which makes adding it the most useful single action after the device for EYE-03.

## What PR #4 changes (its board at `b679efb7`, 169 tickets; open, not merged)

PR #4 records the client and engagement register ([plan](2026-11-23-client-engagement-register.md)). It adds six tickets, makes W4-L2 wait on REGISTER-CONFLICT, and makes SCH-4-FREEZE wait on SCH-4-ENGAGEMENT-REF. I ran the same count on its board at `fb574ea`. The same script reproduces this plan's figures on the default branch's board, so the two columns are comparable.

| Target | Default branch (163 tickets) | With PR #4 (169 tickets) |
|---|---|---|
| Schema freeze | 11 unfinished, 5 steps | 11 unfinished, 5 steps |
| Wave 1 certified | 21 unfinished, 8 steps | 21 unfinished, 8 steps |
| SCH-4 freeze | 10 unfinished, 5 steps | 11 unfinished, 5 steps |
| Launch (W6-EYE) | 57 unfinished, 24 steps | 62 unfinished, 24 steps |

- **The freeze and Wave 1 are untouched.** The register is Wave 4 work.
- **Five more tickets stand before launch:** EYE-D-REGISTER, RES-CA-CHAPTERED, SCH-4-ENGAGEMENT-REF, REGISTER-SCHEMA and REGISTER-CONFLICT. Of the 62, Google holds 34 (it was 30) and The Eye 9 (it was 8). The longest chain does not grow.
- **VAL-SCH4-SPLIT should wait for SCH-4-ENGAGEMENT-REF.** That ticket changes the schema VAL-SCH4-SPLIT validates. The board makes neither wait on the other: both are ready. Codex can run now and no Google seat can, so left alone the validation runs first, and its brief is then pinned again and the validation repeated. Codex's first four stay as they are. The fifth is held until SCH-4-ENGAGEMENT-REF lands.
- **The SCH-4 freeze now has new work for the Google seat on its path.** Until now the Google-held ticket before it was a draft already written.
- **Nothing waits on REGISTER-ACCESS.** W4-L2 waits on REGISTER-CONFLICT only, so as recorded the launch could be reached without per-engagement access control. Raised with the board's writer.

If PR #4 changes before it merges, these figures are read again.

## The finding that matters most

**The February 2027 launch lock is out of reach on the roadmap's own day counts, unless Wave 1 starts by 26 November.** The six waves take 95 days (roadmap v1.1 section 5). Day 95 lands in February only if Day 1 is 26 November 2026 or earlier:

| Wave 1 starts | Day 95 |
|---|---|
| 26 November 2026 | 28 February 2027 |
| 1 December 2026 | 5 March 2027 |
| 7 December 2026 | 11 March 2027 |
| 15 December 2026 | 19 March 2027 |

Wave 1 can't start until the schema freeze, and the freeze has 11 unfinished tickets before it, in a chain five steps long. One of those steps has no start date at all (the key ceremony, below). So the choice for The Eye is one of:
- move the launch lock into March;
- shorten or overlap waves; or
- start the Wave 1 builds that don't need a frozen schema before the freeze.

## What stands before the freeze

The 11 tickets, in the order they must clear:

| Step | Ticket | Who | State |
|---|---|---|---|
| 1 | VAL-SCH-V11: validate the five schema drafts | Codex | Ready now |
| 1 | VAL-ALLOWLIST: validate the roster | Codex | Ready now |
| 1 | VAL-ROSTER-XAI: validate the xAI amendment | Codex | Ready now |
| 1 | SCH-1, SCH-2, SCH-3, SCH-5 | Google (implementer) | Active; they close when VAL-SCH-V11 passes |
| 1 | **EYE-03: the hardware key ceremony** | The Eye | **Blocked: no dedicated device yet.** It depends on no other ticket, so it can happen today, in parallel with Codex. |
| 2 | EYE-02-SIGN: sign the roster | The Eye | Waits on EYE-03 and VAL-ALLOWLIST |
| 3 | ROSTER-XAI: sign the xAI amendment | The Eye | Waits on step 2 and VAL-ROSTER-XAI |
| 4 | REVIEW-3LAB-SCH: OpenAI, Google and xAI review the schemas | Controller | Waits on step 3 |
| 5 | SCH-FREEZE | The Eye | Waits on step 4 and the schemas |

**EYE-03 is the critical item, and it doesn't wait on Codex.** It waits only on a device. After step 1 the path runs through The Eye's key three times in a row, and the key doesn't exist until a dedicated device does. Each day without the device moves the freeze, and so the launch, by a day.

## What the dispatcher should send Codex first

This is the order after The Eye's decision, read from the board at `167b545`. The board carries it as a recommendation (each validation's `dispatch_order`); the order itself is Codex's call.

Codex has 15 validations ready. Five are on a path to anything else:

| Order | Validation | Tickets behind it | Why |
|---|---|---|---|
| 1 | VAL-SCH-V11 | 39 | Four Wave 1 builds start the day it passes |
| 2 | VAL-ALLOWLIST | 40 | On the freeze path; the roster signature waits on it |
| 3 | VAL-ROSTER-XAI | 38 | On the freeze path; the three-lab review waits on it |
| 4 | VAL-GATE | 32 | Wave 1's certification waits on the gate |
| 5 | VAL-SCH4-SPLIT | 16 | Wave 4's audit compiler waits on it. Held if PR #4 merges, until SCH-4-ENGAGEMENT-REF lands (see "What PR #4 changes"). |

VAL-SCH-V11 goes first although VAL-ALLOWLIST has one more ticket behind it: work can start on VAL-SCH-V11's result today, while VAL-ALLOWLIST's result can't be used until The Eye's key exists.

The other 10 (VAL-CONES, VAL-COACH, VAL-RESEARCH-CHECKER, VAL-BOARD-TOOL-FIELDS, VAL-ENGINE-FIX, VAL-REFLECT, VAL-REFLECT-2, VAL-RESEARCH-OPT, VAL-SEAT-AB, VAL-KG) each unblock one ticket or none. They can wait until the five above are done without delaying the freeze.

Before the decision, at `622fd1d`, the order was VAL-ALLOWLIST (44), VAL-ROSTER-XAI (42), VAL-SCH-V11 (39), VAL-GATE (32), VAL-SCH4-SPLIT (17), and Codex had 16 ready, counting STRICT-JSON, which is now Google's.

## The whole distance

| Target | Unfinished tickets before it | Longest chain |
|---|---|---|
| Schema freeze | 11 | 5 steps |
| Wave 1 certified | 21 | 8 steps |
| Launch (W6-EYE) | 57 | 24 steps |

Of the 57 before launch, 18 are Codex's, 17 Google's, 8 The Eye's, 6 the controller and TELOS's, 6 Agy's, 1 the controller's alone (REVIEW-3LAB-SCH) and 1 Claude's (SCH-REV-4, offered for review).

**The review queue is the second risk.** 34 tickets are offered for review and 16 validations are ready, against one validating seat. Almost none of the 34 is on the critical path, so the queue doesn't delay the launch. It does mean most of what has been built is still unaccepted.

## What this plan does not know

- **Durations.** The board records dependencies, not how long a ticket takes. The dates above assume the roadmap's 95 days hold once Wave 1 starts, and say nothing about how long the freeze path takes.
- **Whether waves can overlap.** The roadmap makes each wave wait on the previous wave's gate.
- **Counsel.** COUNSEL-AB1405 is ready and isn't on the freeze path as the board stands; it sits before Wave 4's schema work. If counsel's review changes SCH-4, that returns to the path.

## Decisions for The Eye

1. **The device for EYE-03.** Nothing else on the freeze path is as far from done.
2. **The launch date.** Hold February by compressing the waves, or move the lock into March.
3. **Whether any Wave 1 build may start before the freeze.** For example W1-C2 and W1-C3, which build on SCH-1 and SCH-2 once Codex has validated them.
