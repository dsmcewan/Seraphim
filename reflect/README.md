# Self-reflection and specialized builder teams

```
activation_authority: NONE
```

The owner asked on 2026-11-23 for self-reflection to be built in, with specialized builder teams that ask what they could improve and what alternatives they could research and try. `reflect/reflect.mjs` is that. Nothing calls it automatically yet.

## The teams

A team is a specialty: the paths it builds and what it is expected to know. `teamOf(path)` and `teamsFor(paths)` say whose work a change is.

| Team | Builds | Specialty |
|---|---|---|
| `schemas` | `schemas/` and its tests | Record formats and their signed bytes |
| `gate` | `proposals/acceptance-gate/` | Acceptance and tamper evidence |
| `ownership` | `proposals/ownership/`, `proposals/router-allowlist/` | Who may write and review what; the provider roster |
| `graph` | `graph/`, `board/`, `scripts/`, `docs/dashboard/` | The knowledge graph, the board and the dashboard |
| `research` | `research/`, `docs/research/` | How research teams are run and measured |
| `seats` | `coach/`, `seats/`, `reflect/` | Coaching, rotation, A/B tests of models, reflection |

The copied OPHANIM code belongs to no team, because it is not rebuilt here.

## A reflection

When a piece of work ends, the team that built it answers two questions in a short packet:

1. **What could we improve, and what in this work shows it?**
2. **What alternatives could we research and try, and how would each be tested?**

| Rule | Detail |
|---|---|
| **An improvement needs evidence** | It names what happened in this work (a test that caught something late, a deliberate break that survived, a stale output) and what to change. "We should be more careful" is refused. |
| **An alternative needs a test** | It names the approach, why it might be better, the measure that would show it, a bounded cost (hours, a day or days) and the paths it would touch. |
| **Three kinds of alternative** | `model`: another model in the seat. `approach`: another way to build it. `research`: a question to investigate first. |
| **Short** | At most 5 improvements, 3 alternatives and 3 things that went well. |
| **It says what it could not verify** | A reflection is the team's own report, so its claims are for a coach from another lab, or The Eye, to weigh. |
| **Members merge** | When several members reflect on one piece of work, the same point counts once and names who raised it. |

## From alternatives to experiments

`experimentsFrom(reflection)` turns each alternative into an experiment proposal, cheapest first:

| Kind | Runs as |
|---|---|
| `model` | A seat A/B test (`seats/ab.mjs`): the incumbent is kept unless the challenger's lead is established |
| `research` | A research team under the effort rule (`research/optimize.mjs`) |
| `approach` | A spike: a throwaway build, kept or discarded on the stated measure |

Every proposal carries `activation_authority: NONE`. A reflection changes nothing by itself. An alternative that touches the control plane (`controller/`, `telos/`, `src/router/`, `router/allowlist.json`, `OWNERSHIP.json`, `schemas/frozen/`) is marked `CONTROL_PLANE_PROPOSAL` and needs The Eye.

```sh
node reflect/reflect.mjs check docs/reflections/2026-11-23.json
```

## The first reflections

[docs/reflections/2026-11-23.json](../docs/reflections/2026-11-23.json) holds one reflection per team on the work of 2026-11-23, written by the builder from what actually happened. Together they give 11 improvements and 11 experiment proposals. One proposal is a control-plane proposal: a shared cone in `OWNERSHIP.json`.

## The second cycle

[docs/reflections/2026-11-23-cycle-2.json](../docs/reflections/2026-11-23-cycle-2.json) covers the work that ended after the first reflections: the schemas team's SCH-REV-3, SCH-REV-4 and fuzz target; the ownership team's xAI amendment; the research team's claim checker; and the graph team's engine fixes, board tool and depth fix. The seats and gate teams had no work end, so they have no reflection.

The cycle gives 13 improvements and 8 experiment proposals, none on the control plane. Each improvement cites a commit, a file or a line, so a coach from another lab can check it.

The first file is a record its test pins, so this cycle has its own file rather than being added to the first. That settles RF5 for now: one file per cycle, named by its day.

The cycle's main finding is about coordination. The owner had to prompt three times for work that no team owns: taking ready tickets, keeping the validation briefs current, and writing the handoffs. Coordination work has no team here, so no reflection covered it until this one, which records it under the graph team.

## The third cycle

[docs/reflections/2026-11-23-cycle-3.json](../docs/reflections/2026-11-23-cycle-3.json) is the first reflection required by RF1. It reflects on EYE-D-REFLECT-2's delivery before that delivery went for review: three improvements and three experiments, all kept ([results](../docs/reflections/2026-11-23-cycle-2-experiments.md)). It adds 8 improvements and 4 experiment proposals.

## Tests

`tests/reflect.test.mjs` has 7 tests. Fifteen deliberate breaks turned the first five red. Two more turned the sixth red: an empty `unverified` list, and a vague change.

## Open choices for The Eye

| # | Question | Draft choice |
|---|---|---|
| RF1 | When a reflection is required | **Decided (EYE-D-REFLECT-2): at the end of every delivery, before it goes for review.** The check-in carries it. |
| RF2 | Who picks which experiments run | The Eye, or a coach from another lab. A team proposes and does not approve its own experiments. |
| RF3 | Whether one seat can be a "team" | Today every team is the same builder seat with a different specialty. Real teams need more than one model seat per specialty, which needs the router (Wave 1). |
| RF4 | Detecting vague improvements | A short pattern refuses the commonest empty phrases. It can't judge whether evidence is true; a coach can. |
| RF5 | Where reflections are kept | `docs/reflections/`, one file per day. The ledger is the intended home once it exists. |
