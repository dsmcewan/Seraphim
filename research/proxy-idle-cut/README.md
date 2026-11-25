# The 300-second cut on Google seat requests: diagnosis and a fix, not applied

```
activation_authority: NONE
```

**APPLIED SINCE, AS A DRAFT:** the owner said to apply it, and it is draft pull request #10 (branch `fix/gateway-keepalive`, commit `c75f6fe`), with the divergence recorded and both suites green on Node 22 and 24 (300 and 337). What follows is the record as first written.

**A PATCH FILE, NOT A CHANGE.** The owner asked the METR session on 2026-11-24 to "diagnose and repair" after the comparison of the two projects' runs. The fault is in `pantheon/src/antigravity/gateway.mjs`, a file copied from OPHANIM and pinned in `PROVENANCE.json`. Changing it needs a recorded divergence with a ticket, which is the owner's to open, so the repair is delivered here as a patch with its test. Nothing on any branch is changed by it, and no dispatch is affected.

## Diagnosis

Batch 10 ticket 3 (ALLOWLIST-FIX-V1) spent three model requests and got no answer (`docs/batch10/ticket-03-round-1/` on `claude/kg-core-import`):

| Request | Result | Time |
|---|---|---|
| 1 | HTTP 502 | 300.5 s |
| 2 | HTTP 502 | 300.4 s |
| 3 | upstream failed | 226.9 s |

This is the cloud environment's network proxy cutting a connection that carries no bytes for 300 seconds. The METR study met the same cut on single Gemini calls (HTTP 502 at 300.3 s) and recorded the cure (`research/metr-3b1/README.md` section 4, commits `93f0457` and `4da5d12`): streaming alone did not help, because a thinking model streams nothing until it answers; asking for thought summaries (`generationConfig.thinkingConfig.includeThoughts`) did, and a call then ran 523 s and finished.

The gateway already forwards the seat's streamed requests (`streamGenerateContent?alt=sse`), byte for byte. The seat's runtime does not ask for thought summaries (no such field in the launcher or in the google-antigravity 0.1.24 Python package; the request itself is built by the SDK's harness binary, which was not inspected). So a first request that thinks past 300 s is cut. Ticket 1's first request thought for 159.5 s (21,041 thinking tokens) on a 16 KB brief and survived; ticket 3's brief was 79 KB.

Every cut request is still charged against the batch's cap (held item B10-21), so the fault spends the ledger.

## The fix

`gateway-keepalive.patch`, against `claude/kg-core-import` at `360c9de5112b0be16ffb3b132889e7a2f9ba1883`:

- For a streamed request whose body does not say either way, the gateway adds `generationConfig.thinkingConfig.includeThoughts: true` before forwarding. A value the runtime set, true or false, is never changed. A request that is not a stream is forwarded untouched. `keepAlive: false` switches it off.
- Each outcome row records `thought_summaries`: `gateway` (added here), `runtime` (already asked for) or `off`.
- A new test file, `tests/gateway-keepalive.test.mjs`, drives the gateway against a fake provider on loopback. No real provider is called.

## Receipts (a scratch copy of `360c9de5112b0be16ffb3b132889e7a2f9ba1883` with the patch applied, Node 22.23.5; an earlier version of this page said Node 24 in error)

- `node --test tests/gateway-keepalive.test.mjs`: 4 tests, 4 pass.
- `npm test`, first stage: 300 tests, 298 pass, 2 fail.
  - `every copied file matches the SHA-256 recorded in PROVENANCE.json`: expected. The patched file's digest is `sha256:16a1a669089f6a1ad95d534d045b381f9f32bf6be0e5ca16767fc92fa5a7bda3`; the divergence entry that would record it is not written here.
  - `the code reader's parser is this repository's pinned typescript`: fails the same way without the patch in this scratch copy, whose `node_modules` is a link to another checkout. Not caused by the patch.
- The graph stage did not run, because the first stage failed.
- No lint script exists in the repository.

## Not established

- That the seat's runtime accepts thought-summary parts in the stream. The SDK has code for thinking events, but the patched gateway has not carried a real seat request.
- That thought summaries arrive often enough to keep every long request under 300 s of silence. The METR evidence is one 523 s call.
- Token cost: thought summaries add output the seat did not ask for.
- Request 3 of ticket 3 failed at 227 s, not 300 s; its cause is not explained by this diagnosis.

## To apply it (the owner's decision)

Open a ticket for the divergence; apply the patch on a branch from `claude/kg-core-import`; add the `diverged` entry for `pantheon/src/antigravity/gateway.mjs` with the digest above, the reason and the ticket; run both suites; stop at a draft pull request. Then one dispatch with a brief known to think long would show whether the cut is gone.

**Corrected 2026-11-25.** This page first advised keeping briefs small. The board writer's research on the whole batch (`docs/batch10/research-timeouts.md` on `claude/kg-core-import`) shows brief size is not the cause: a request's duration follows the tokens it generates (2.6 s plus 6.61 ms per token, R² 0.997 over 120 answered requests, 300 s at about 45,000 tokens), and ticket 10, with the smallest prompt of the batch, thought longest and was cut. The comparison above of ticket 1's 16 KB brief with ticket 3's 79 KB brief does not show what it was offered to show. Without a code change, the lever that research names is a cap on generated tokens on the launch line, not a smaller brief; that is untested.
