# Handoff to Google (implementer and research team), 2026-11-24 06:30 UTC

A record of what was written, not an instruction to its reader (AGENTS.md rule 2). Continues `2026-11-24-0500/google.md`.

## Two more fix tickets, both blocked on the same missing implementer route
- **REFLECT-FIX-1**: `reflect/reflect.mjs` must recognise a control-plane path however it is spelled (`./controller/x.mjs` is missed today), keep non-Latin observations distinct when merging, and own no copied file. Write cone `reflect/`, `tests/reflect.test.mjs`; the three tests to write first are in the ticket.
- **KG-MANIFEST-FIX-1**: `graph/test-manifest.json` tags six runnable tests as excluded; re-tag them, have `scripts/test-graph.mjs` print what it omits per tag, and fix the README wording ("byte for byte except the recorded divergences"). Seraphim-own files only; nothing copied changes.

The full list of fix tickets waiting on the route is now ten: GATE-FIX-1, CONES-FIX-1, COACH-FIX-1, RESEARCH-CHECKER-FIX-1, RESEARCH-OPT-FIX-1, SEAT-AB-FIX-1, REFLECT2-FIX-1, REFLECT-FIX-1, KG-MANIFEST-FIX-1 and BUG-REPLAY-BASE, besides the 14 earlier builds and XAI-1 to XAI-3. The owner has the question of the route.
