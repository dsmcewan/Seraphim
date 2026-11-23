# EYE-D-LAUNCH: options for the launch date

**Planner:** Claude. **Read from:** the board on PR #3 at `978ad37`, and roadmap v1.1. **For:** The Eye's decision EYE-D-LAUNCH. A plan only: it changes nothing.

## Decided

The Eye decided on 2026-11-23: **"EYE-D-LAUNCH: option 1 plus the pull-forwards"**.

- **Option 1 is on.** A Wave 1 build may start once Codex has validated the schemas it uses, before the freeze: W1-C2, W1-L2, W1-C3 and W1-L1. W1-C1 still waits on the signed roster.
- **The three pull-forwards are on:** W3-L1 and W3-L2, W4-C2, and W5-C1 may start on Wave 1's results.
- **Not decided:** the date (Options 3 and 4), and full wave overlap, which was not chosen. The Eye added that it's not a big deal, which I take to be about the date.

The decision was sent to the board's writer to record; this file is the plan it was made from.

It follows [the critical-path plan](2026-11-23-critical-path.md). The waves take 95 days, so a February lock needs Wave 1 to start by 26 November. The freeze that Wave 1 waits on is not close: it runs through the key ceremony (EYE-03), which has no device yet.

## How many days have to be found

Each row assumes Wave 1 starts the day the freeze happens.

| Freeze on | Day 95 | Days to recover for 28 February |
|---|---|---|
| 30 November | 4 March | 4 |
| 7 December | 11 March | 11 |
| 14 December | 18 March | 18 |
| 21 December | 25 March | 25 |

There are four ways to find days. They can be combined.

## Option 1: start some Wave 1 builds before the freeze

**The rule today.** Roadmap v1.1 section 4 says to freeze the five schemas "before `Codex` or `Claude` writes Wave 1 code". So this option changes a roadmap rule, which is why it is The Eye's.

**What it would mean.** A build may start once Codex has validated the schemas it uses (VAL-SCH-V11), without waiting for the key ceremony, the roster signatures and the three-lab review. It builds against the validated schema's digest. If the frozen digest differs, the build is re-validated against the change.

| Wave 1 build | Schemas it uses | Could start early? | Why |
|---|---|---|---|
| W1-C2 identity chain | SCH-1 | **Yes, lowest risk** | One schema, and the one validated most often |
| W1-L2 separation-of-duties check | SCH-1 | **Yes, lowest risk** | One schema; the rule itself already exists as a proposal (`cone-check.mjs`) |
| W1-C3 leases and attenuation | SCH-2, SCH-3 | Yes, moderate risk | SCH-2 changed most this week (globs, typed ids, tokens) |
| W1-L1 mandate compiler | SCH-2, SCH-5 | Yes, moderate risk | Two schemas, both revised twice |
| W1-C1 router and proxy | SCH-1, SCH-5, the signed roster, provider keys | **No** | It also waits on the signed roster (EYE-02), which needs the key. Only its adapters could be stubbed. |

**What it saves:** up to the whole wait between VAL-SCH-V11 passing and the freeze, for four of the five builds. That wait is exactly the key-ceremony delay, so this option takes the device off the critical path for most of Wave 1.

**What it costs:** rework if the three-lab review changes a schema. The review is by OpenAI, Google and xAI, and none of them has seen the drafts as a reviewer. SCH-1 is the least likely to change, SCH-2 the most.

**What it doesn't change:** Wave 1 still can't be certified (W1-GATE) before the freeze, the signed roster and the gate's activation.

## Option 2: overlap the waves

**The rule today.** On the board, every wave's builds wait on the previous wave's gate. I could not find that sentence in roadmap v1.1's text; the board carries it from the first import. So The Eye should confirm whether it is a rule or a default.

**What it would mean.** Wave N+1's builds start when Wave N's builds are validated, without waiting for Wave N's adversarial challenge and gate certification.

**What it saves:** the challenge-and-certification time at each of the five hand-overs. The board doesn't record how long that is. If it is 2 to 3 days per wave, this recovers 10 to 15 days.

**What it costs:**
- A wave is built on one that hasn't survived its challenge. If the challenge finds a flaw, both waves rework.
- It weakens the property the product sells: that nothing proceeds on uncertified work.

**Where it is safest.** Judging from the ticket titles alone (an implementer should confirm), some later builds depend on Wave 1 far more than on the wave just before them:

| Build | Board says it waits on | What it appears to need |
|---|---|---|
| W3-L1 compiler of governance exports, W3-L2 boundary profile | Wave 2's gate | The schemas and Wave 1's records |
| W4-C2 auditor export lease | Wave 3's gate | Wave 1's leases |
| W5-C1 cross-organization verifier | Wave 4's gate | Wave 1's mandates |

Pulling those forward shortens the path without building on uncertified work from the wave before.

## Option 3: lock a smaller release in February

Wave 5 is cross-organization mandates and commercial packaging (15 days). It also waits on EYE-01, the commercial entity decision, which is still open. Locking Waves 1 to 4 plus the cold-disk qualification in February, and shipping Wave 5 after, recovers 15 days:

| Freeze on | Day 95 without Wave 5 |
|---|---|
| 30 November | 17 February |
| 7 December | 24 February |
| 14 December | 3 March |

**What it costs:** the February release has no cross-organization verification and no packaged products. Wave 6's proof pack would cover four waves.

## Option 4: move the lock

Accept a March lock, set from the day the freeze actually happens plus 94 days. Nothing is compressed and no rule changes.

**What it costs:** the date. Whether any outside date depends on February isn't on the board. EYE-04 (the rulemaking sync, which carries the statutory dates) is still open, and it should be read before this option is chosen.

## What the options don't fix

- **One validator.** 18 of the 57 tickets before launch are Codex's, and 34 tickets already wait for review. Starting builds earlier fills that queue faster. None of the options adds validating capacity.
- **The seats on the Wave 1 tickets.** The board still lists Codex as the builder of W1-C1 to W1-C3. Under EYE-D-SEATS, Codex dispatches and validates and Google implements. Either those tickets move to Google, or Wave 1 has the validator building three of its five parts.
- **Durations are unknown.** The board records order, not time. Every date here assumes the roadmap's day counts hold.

## Recommendation

**Option 1 for the four builds that can start, plus the three pull-forwards in Option 2, and decide the date (Option 3 or 4) once the freeze date is known.**

- Option 1 removes the key-ceremony delay from most of Wave 1 at a bounded cost: rework against a changed schema digest, which the validator would catch.
- The pull-forwards shorten the path without building on unchallenged work.
- Full overlap (the rest of Option 2) trades away the thing the product is meant to prove, so I'd leave it out.
- Options 3 and 4 depend on a date nobody can name until the device exists.

The first step is the same under every option: **the device for EYE-03.**
