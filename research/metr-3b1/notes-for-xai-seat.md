# What the METR run found about calling xAI (for the xAI seat plan)

```
activation_authority: NONE
```

The owner pointed this session at [the xAI seat plan](../../docs/plans/2026-11-24-xai-review-seat.md) (624d576). That plan seats the build to Google, with Codex validating and Claude accepting, so this session builds none of it. These are the facts the METR run (sections 3 and 4 of [the README](README.md)) found on 2026-11-23 and 24 about calling xAI from this environment. Each one bears on a task.

| Fact | Evidence | Bears on |
|---|---|---|
| **The network proxy cuts a connection that is silent for 300 s**, not a request that runs long. A streamed call that keeps sending ran 523 s and finished. | Gemini calls failed with HTTP 502 at exactly 300.3 s, and streaming without thought summaries still failed. With thought summaries streaming (longest gap 50 s) the same call finished. `attempt.py` at 4da5d12. | XAI-1: the launcher should stream. A long review that is not streamed will fail at 300 s. |
| **grok-4.7 streams its reasoning.** A 275 s call sent 1,716 events, the longest gap 4 s. | Streamed test on task e9b7ae27, 2026-11-24. | XAI-1: streaming alone keeps an xAI review alive. |
| **The key reaches grok-4.7**, which the plan's model list leaves out. | `/v1/models` on 2026-11-23 listed grok-4.3, 4.5, 4.6, 4.7, grok-4.20-0309-reasoning, -non-reasoning and -multi-agent-0309. | Decision 1, which model reviews. |
| **grok-4.7 answers a one-turn coding task as an agent and stops**: "I'll inspect the board engine…", with no file. Asked a plain question with no tools (the EYE-D-LOOP-BORED vote), it answered in full. | 13 of its 19 METR answers held no file. Its vote answer is in this session's records. | XAI-2: the role card should say the reviewer has no tools and must answer in the result format in one turn. XAI-4 should check this on the model chosen. |
| **The proxy adds the key to a placeholder header** for `api.x.ai` and for Gemini (`x-goog-api-key`). | Calls with `Bearer placeholder` succeeded; the network secrets list showed its hosts. | XAI-1: the plan's "no variable holds the key" holds. Note the secret list was briefly on the wrong hosts (api.xai.com, api.google.com) on 2026-11-23. |
| **Results need two scorer guards** that the METR scorer lacked at first: a hung test is a fail, not an error, and the answer is kept before scoring. | 69f2fa8. A grok-4.3 answer hung its tests for 600 s. | XAI-4: running a finding's reproduction can hang too. |
| **A reviewer's output must be checked against the reference**, or a copy passes as a find. | METR answers were compared with the reference fixes (most 5% to 40% alike). | XAI-4: a planted fault "found" by quoting the fix commit is not a find. Keep fix commits out of the brief. |

Nothing here changes the plan's design. It only adds evidence for XAI-1, XAI-2, XAI-4 and decision 1.
