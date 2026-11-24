# What was sent to Google for RES-PILE

**Kept by:** the METR session. **Route:** Gemini `streamGenerateContent` with Google Search grounding and thought summaries, through the environment's network proxy (it adds the key; no session sees it). **Budget:** 6 requests, stated to the board's writer; no retries, none topped up. Each request is kept exactly as sent in `run/*.request.txt`, and its SHA-256 below is of those bytes.

**A breach, reported to the board's writer and recorded on RES-PILE and EYE-Q-PRIVATE-NAMES.** Request 1 sent the whole `source-list.md` at `6431cbc`, which carries the survey's opening and closing paragraphs, its ranking and its citations, and names the owner's private projects (OPHANIM 2 times, Seraphim 3, TELOS 2, ARGO 3, "your work" 1, "your ecosystem" 1). The condition that only project names and one-line ambitions may go (RES-PILE condition 2) reached this session after the run had started. Requests 2 to 6 carry no private names: the four Hydrogen requests hold only Carbon's domain entries and fixed instructions (scanned before they were sent), and request 6 holds the domains and the four reports (scanned after it was sent). Later sends use `strip-pile.mjs`, or the board's `source-list-tables.md`.

Request 1 placed all 43 projects in four domains, so the four Hydrogen requests follow Carbon's split.

| Request | Asked | Served | Bytes | SHA-256 of what was sent | Time | Answer |
|---|---|---|---|---|---|---|
| 1-carbon-domains | gemini-4-carbon | gemini-4-carbon | 13278 | `252f49cea96d76f9f8c5c061cb20a0ed02b755fc7d048673533dc476ef4bb824` | 292 s | `1-carbon-domains.json` |
| 2-hydrogen-d1 | gemini-4-hydrogen | gemini-4-hydrogen | 3324 | `2c163663efed518ca4d436d1914c94e8765ed9bd5d6fd510681d8807aa9c049e` | 196 s | `2-hydrogen-d1.json` |
| 2-hydrogen-d2 | gemini-4-hydrogen | gemini-4-hydrogen | 3263 | `0608ad8f5555b535cdedb68ce9411bd9ecd1d8d348ce7a05a1feacc6674c1b84` | 328 s | `2-hydrogen-d2.json` |
| 2-hydrogen-d3 | gemini-4-hydrogen | gemini-4-hydrogen | 3060 | `fd197be8ccde5eca401608720508fd3c626b2aaf76fcc9c5b18af9ae6e612ac1` | 164 s | `2-hydrogen-d3.json` |
| 2-hydrogen-d4 | gemini-4-hydrogen | gemini-4-hydrogen | 3161 | `d566f4ce1ce8415259ca15cdaefb244dde2ec1b45f348c66c3555cb34dec5ce9` | 195 s | `2-hydrogen-d4.json` |
| 3-carbon-common | gemini-4-carbon | gemini-4-carbon | 201076 | `ece997737ecab70a599d564564793c06f5dad665834dc09068f91f613abb682c` | 506 s | `3-carbon-common.json` |
