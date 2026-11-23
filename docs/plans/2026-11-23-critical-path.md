# Critical path to the schema freeze, Wave 1 and the launch lock

**Planner:** Claude. **Read from:** the board on PR #3 at `622fd1d` (161 tickets), on 2026-11-23. **Status:** a plan for The Eye and the dispatcher. It changes nothing on the board. The board's writer checked every number against the board and recorded the plan as ticket CRITICAL-PATH; its two corrections (EYE-03 belongs at step 1, and the seat count omitted two tickets) are applied here.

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

Codex has 16 validations ready. Only five are on the path to anything else:

| Order | Validation | Tickets behind it | Why |
|---|---|---|---|
| 1 | VAL-ALLOWLIST | 44 | On the freeze path; the roster signature waits on it |
| 2 | VAL-ROSTER-XAI | 42 | On the freeze path; the three-lab review waits on it |
| 3 | VAL-SCH-V11 | 39 | On the freeze path; closes four schema tickets |
| 4 | VAL-GATE | 32 | Wave 1's certification waits on the gate |
| 5 | VAL-SCH4-SPLIT | 17 | Wave 4's audit compiler waits on it |

The other 11 (VAL-CONES, VAL-COACH, VAL-RESEARCH-CHECKER, STRICT-JSON, VAL-BOARD-TOOL-FIELDS, VAL-ENGINE-FIX, VAL-REFLECT, VAL-REFLECT-2, VAL-RESEARCH-OPT, VAL-SEAT-AB, VAL-KG) each unblock one ticket or none. They can wait until the five above are done without delaying the freeze.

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
