# xAI's data terms: what the public documentation says, read 2026-11-24

**Ticket:** `RES-XAI-TERMS`. **Read by:** the METR session with plain `curl`, then re-fetched by the board's writer. **Status:** a reading of public documentation by two Claude sessions. Not validated by another lab. It changes nothing: the amendment and its README are untouched.

**The company is named "SpaceXSI" on these pages, not xAI.** The sentences below quote the pages as served.

## The pages

| Page | HTTP | Bytes | SHA-256 | Read how |
|---|---|---|---|---|
| `https://docs.x.ai/developers/faq/security.md` | 200 | 12,917 | `bf7e4d4bfc1c6b8ff1dc0600ee14a4528296266394db1801ca4f30675d799578` | METR, then the board's writer: the hash matches |
| `https://docs.x.ai/build/enterprise.md` | 200 | 12,698 | `293a82de2c28c9067056f5f3ad9b47b017cfaf9ce78aa5c927fdcb1799fb9ec7` | METR, then the board's writer: the hash matches |
| `https://docs.x.ai/console/faq/security` (HTML) | 200 | 351,940 (METR), 351,896 (board's writer) | `81d5227249f38b31018d6cf4e2eb9a4c158a55840a372694044da143605e4fe3` (METR), `3bb7614e9c2ff2dd70a83ba2f4f8be74975b13d6445db4e7815ca3f756c57933` (board's writer) | METR read it; the board's writer got a different length and hash from a dynamic page, and read only the two `.md` pages' passages |

`https://x.ai/legal/terms-of-service-enterprise` and `https://x.ai/api/changelog` return HTTP 403 from xAI's Cloudflare edge to plain `curl` (the METR session; the block page is 5,654 bytes). They were not read.

## The three claims the amendment's README marks NOT_ESTABLISHED

1. **"Console enablement by a team admin": SUPPORTED, with a qualifier.** `developers/faq/security.md`: "**Self-serve:** Where available, a team admin can turn it on or off directly from the xAI Console. When enabled, it applies to every API key on the team." And "**Applied at a team level:** If enabled, ZDR is team-wide." `build/enterprise.md`: "ZDR is enforced at the team level." The qualifier is "where available".
2. **"No retention of user content after processing": CONTRADICTED FOR THE DEFAULT, supported under ZDR.** Same page: "By default, all API requests and responses are stored on our servers (encrypted at rest) for 30 days for auditing purposes in the event of suspected abuse or misuse. SpaceXSI does not train on this data, and it is automatically deleted after 30 days." And "SpaceXSI never trains on your API inputs or outputs without your explicit permission." Under ZDR: "ZDR ensures that API request inputs ... and outputs ... are never persisted to disk. The 30-day audit retention described above does not apply to ZDR-enabled teams." METR also quotes: "For most customers, we do not recommend enabling ZDR", because ZDR disables features that depend on stored data, including the stateful Responses API, Files and Collections, and the Batch API. (That last quote is METR's; the board's writer's re-read covered the passages above.)
3. **"Personal data only through the zero-retention API, other use a material breach": NOT ESTABLISHED.** The board's writer searched the two `.md` pages for "personal data" and "breach" and found neither. METR reports the same for the console FAQ. The wording presumably comes from the enterprise terms of service, which are blocked.

## What follows

- **Unless the owner's xAI team has ZDR switched on, every request sent to xAI has been stored on xAI's servers for 30 days, and xAI says it does not train on it.** That covers all the sends in `xai-sends.md`. Nobody in this group can see whether ZDR is on: it is a console setting on the owner's team. It is a question for The Eye (`EYE-Q-ZDR`).
- The amendment's design already makes ZDR a condition The Eye attests (`zero_retention.agreement_ref` must be set before xAI can be `APPROVED`), so the amendment is not wrong. What the pages show is that the README's claim that xAI "retains no user content after processing" holds only for a ZDR team, and the README should say so when it is next edited (it is pinned by `VAL-ROSTER-XAI`, so that edit needs a re-pin).
- `EYE-D-QUORUM` Q4 A stands and is now better grounded: nothing beyond the named attachments goes to xAI.
- Claim 3, and the terms themselves, still need the enterprise terms page. The routes left are the owner saving it from their own console, or a seat whose network xAI's edge does not block.

## What was not read

The enterprise terms of service, the API changelog, and any signed agreement. Nothing here is legal advice, and nothing here accepts any term.
