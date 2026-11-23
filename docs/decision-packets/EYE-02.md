# Decision packet: EYE-02, the provider roster

**Board ticket:** EYE-02 (BLK-EYE-02), state `ready`. Board at `commit:b9dde4a5…3425`. **Decides:** The Eye only (roadmap v1.1 section 7).

## The question

Which model labs go into the first signed `router/allowlist.json`, and on what terms? v1.1 section 7 says the file names four things:
- the approved frontier endpoints;
- the VPC open-weight digests;
- the minimum cross-lab quorum;
- each vendor's zero-data-retention terms.

## What it unblocks

- **Directly:**
  - **W1-C1**, the dynamic model broker. It also waits on SCH-FREEZE.
  - **COORD-LIVE-ROUTING**, which is blocked because there is "no approved cohort or budget".
- **Transitively:** 34 tickets, the whole of Waves 1 to 6.

## Facts

- **The seats already span three labs:** Codex runs on OpenAI, Claude on Anthropic and Agy on Google. The cross-lab rule says no lab reviews its own lab's work, so three labs is the smallest roster that gives every builder a challenger from a different lab.
- **No VPC open-weight checkpoint exists yet**, so there is no digest to list.
- **No provider keys are present in this cloud runtime.** OPENAI, ANTHROPIC, GEMINI/GOOGLE and XAI are all `false` (names and booleans only). Live routing needs keys held by the credential-brokering proxy (W1-C1), never by seats.
- **The roster can't be signed yet.** No schema exists for `router/allowlist.json`; it isn't one of the five. And The Eye's signing key comes from **EYE-03**, the key ceremony, which hasn't happened. So EYE-02 can settle the *content* now, but the signature waits on EYE-03.

## Options

| | Roster | What changes |
|---|---|---|
| **A** | **OpenAI, Anthropic, Google.** Quorum: build plus review needs 2 distinct labs, and the challenger is a lab other than the builder's. xAI and VPC are added later, each by a signed amendment. Zero retention is required for every vendor, attested by The Eye. | I draft an allowlist schema and the file as a proposal, and Codex validates both. EYE-02 is marked decided (content); the signature waits on EYE-03. Then W1-C1 waits only on SCH-FREEZE. |
| B | All four frontier labs (adding xAI), still with no VPC. | Same as A, plus an xAI adapter enters W1-C1's scope. It needs an xAI key and contract terms that don't exist yet. |
| C | Minimum: two labs only, OpenAI and Anthropic. | Agy (Google) has no approved lab, so no challenge seat can run under the roster. That breaks every wave's Agy ticket. |
| D | Defer until EYE-03 is done and an allowlist schema is frozen. | Nothing moves. W1-C1 and live routing stay blocked. |

## Recommendation: A

It matches the seats you already run, it meets the cross-lab rule with one lab to spare, and it adds nothing without a key or a contract behind it.

Zero retention is a contract fact no seat can verify, so The Eye attests it. Write each vendor's terms as a reference (agreement name and date), not as a claim the router checks.

**To decide, say:** "EYE-02: option A" (or B, C or D), plus any change, e.g. "add xAI". I'll record it on the board and draft the allowlist proposal and schema for Codex.
