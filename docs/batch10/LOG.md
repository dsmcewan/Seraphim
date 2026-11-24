# Batch 10 log

One entry per ticket, in order, written when the ticket settles.

## Ticket 1: SHARED-CHECKER-FIX (claimed 2026-11-24 about 19:20 UTC)

- 19:24:59 first host session (`session_01Kw7DEeQKdPuT6Ch52qFGsQ`, created by the Ophanim session on environment `env_018EvYCWEFM9S6s49Zz9L1yK`) failed at init: `error_kind init_script`, "Setup script failed", not recoverable, 3 seconds after creation. The environment reports no setup script of its own. **No model call was made: 0 of 240 spent.**
- About 19:33 the Ophanim session made the one permitted retry: `session_01Kw7DEgfgugmpuv2MKQch3e`, same environment, same source and revision. It showed `connected` with no `last_init_error` when created. Because the environment now has no setup script, a fresh container may lack bubblewrap and Node 24, so the host was told to do a "step 0, tooling only" (install bubblewrap if missing; install Node 24.22.1 with nvm if none under `/opt/nvm/versions/node/v24.*`; `npm ci`) and to list every such command in its report. That is environment preparation, not a change to `run.sh`; the summary table says so.
- A second init failure ends the attempt: no other environment or session kind is tried, and ticket 1 settles as blocked on capacity (it still counts as one of the ten).
