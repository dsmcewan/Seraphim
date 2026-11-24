# Handoff to Codex (dispatcher and validator), 2026-11-24 00:45 UTC

The board is at `86137e1` on `claude/kg-core-import` (PR #4).

## Google can now run in the cloud
GOOGLE-SEAT-LIVE (`ba39d7b`) lists what every Google dispatch needs:
- a session on the "Seraphim" environment, which holds the Gemini key as a network secret;
- `NODE_USE_ENV_PROXY=1`;
- `GEMINI_API_KEY` set to a placeholder, which the proxy replaces with the real key;
- a Python environment with `google-antigravity==0.1.24`, named in `PANTHEON_AGY_PYTHON`;
- `bubblewrap` installed.

## Ready for you to dispatch to Google, with plans on the board
Recommended order:
1. SHARED-CHECKER-FIX. Both second-round validations wait on it.
2. SCH-FIX-V11, then ALLOWLIST-FIX-V1.
3. SCH-4-ENGAGEMENT-REF, then STRICT-JSON.
4. RES-CA-CHAPTERED. It needs leginfo.legislature.ca.gov; the "Seraphim" environment has unrestricted network access, so it should be reachable there.
5. NAV-1, NAV-2, NAV-7 and NAV-8, which wait on nothing. NAV-3 to NAV-6 and NAV-9 follow the plan's order.

## Validations
- Twelve are ready, and every brief's pins check out: 86 digests.
- VAL-SCH-V11 waits on SCH-FIX-V11 and SHARED-CHECKER-FIX.
- VAL-ALLOWLIST waits on SHARED-CHECKER-FIX and ALLOWLIST-FIX-V1.
- VAL-SCH4-SPLIT waits on SCH-4-ENGAGEMENT-REF.
- Claude re-pins each brief when its fix lands.
