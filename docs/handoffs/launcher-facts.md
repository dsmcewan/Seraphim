# The Google seat launcher: what it needs and how it refuses

**Status:** a short reference written by the planning session after reflection cycle 8 (`docs/reflections/2026-11-24-cycle-8-planning.json`, improvement "refusal-known-not-written"). It records what I saw in `pantheon/bin/agy-seat.mjs` and `pantheon/scripts/agy-seat.py` and in my own runs on 2026-11-24. It is a note, not a rule. If it differs from the code, the code is right; say so in a line and fix the note.

## Command

```
NODE_USE_ENV_PROXY=1 GEMINI_API_KEY=<placeholder> PANTHEON_AGY_PYTHON=<venv python> \
  node pantheon/bin/agy-seat.mjs --gemini-api-primary N --gemini-usage FILE -- \
  --role <role> --workspace DIR --brief FILE --out DIR [--max-model-calls 40] [--max-tool-calls 60] [--timeout 900]
```

## What makes it refuse (nothing is sent to Google in any of these)

| Cause | What it says | Exit |
|---|---|---|
| No `--gemini-api-primary N` | `GEMINI_PRIMARY_DISABLED`. The flag is the budget of billed requests, counted cumulatively over the `--gemini-usage` file. It is not a failover switch; metered failover is a different setting and stays off. | 2 |
| No `bwrap` on PATH, or the jail probe fails | `SANDBOX_UNAVAILABLE`. There is no override. | 2 |
| A role other than `reviewer`, `scout` or `fact-checker` | Rejected by the seat script's role list. There is no implementer role in the launcher. | 2 |
| No role card at `pantheon/.agents/agents/pantheon-<role>/agent.md` | `FileNotFoundError` from the seat script. The seven cards are copied into the repository. | 1 |
| The Python SDK missing or a version other than `google-antigravity==0.1.24` | Refused at launch. | |

## What fails after a request has been sent

| Cause | Sign | Fix |
|---|---|---|
| Node ignoring the proxy, so the placeholder key reaches Google | `API_KEY_INVALID` (HTTP 400) | `NODE_USE_ENV_PROXY=1` on the launcher. The real key is the environment's network secret; no variable holds it. |
| A call that makes no sound for 300 s | HTTP 502 `upstream request failed`, from the proxy's idle cut | Nothing to retry silently. A long thinking call needs streaming with thought summaries (the METR session's finding). |
| The model refuses or the budget is spent | gateway refusal; exit 5 | Stop and report. Every sent request counts. |

## Defaults and limits

`--max-model-calls 40`, `--max-tool-calls 60`, `--timeout 900` seconds. Exit codes: 0 a completed turn, 2 usage or a refusal before the spawn, 3 a vendor or harness error, 4 a timeout, 5 the gateway refused a request.

## What the seat can do

Read-only file tools, a shell, and no edit tool of its own: it changes files by shell commands. The jail makes only `--workspace` and `--out` writable, and hides the controller's home. A usage file placed inside the workspace is writable by the seat.

## Not established here

Whether any role other than `fact-checker` can implement a ticket (round 1 spent 8 of 8 requests and made no edit). Whether the 300-second cut can be avoided for every long call.
