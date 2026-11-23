# Validation brief: VAL-CONES (seat powers and write-cones, roadmap v1.1)

**Board ticket:** VAL-CONES. **Commit:** `b3005eadf7965b4d5269ffcbf0378092d9992f34`. **Seat:** Codex. **Source:** roadmap v1.1, section 2.

`proposals/ownership/` is an inert proposal (`activation_authority: NONE`) of `OWNERSHIP.json`, which is The Eye's to install, plus `cone-check.mjs`. `cone-check.mjs` checks a seat's changes against its write cone and checks reviews against the cross-lab rule.

**Re-pinned 2026-11-23** from `60ea6ad`. Only `proposals/ownership/README.md` changed: it records, under O1, the three workable variants the shared-cone experiment found (The Eye's choice; the proposal file is unchanged).

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach b3005eadf7965b4d5269ffcbf0378092d9992f34
env -u NODE_PATH npm ci --ignore-scripts      # typescript 5.9.3, pinned; nothing from a global NODE_PATH
```

Before testing anything, check the files below against these SHA-256 digests (`sha256sum <files>`). If any differs, stop and report the mismatch: you are not testing what this brief describes.

| File | SHA-256 |
|---|---|
| `proposals/ownership/OWNERSHIP.proposed.json` | `cf94f16c67ed2b30d70634dcce24d9b568f6bd4b047153c6a6f7738bff7a6e86` |
| `proposals/ownership/cone-check.mjs` | `07df45a94d94c18ed79e5510ba5b49f75fa2349c4abaf3cd451e48430b2f4e79` |
| `proposals/ownership/README.md` | `1e82c5447de2432509fb58e499627beffc451e59bd1c18543682df4e4ce27e70` |
| `tests/ownership.test.mjs` | `250b93cd27123f59a4bdf5f3a5d3d53efbe13a14b7556c0e13ad55d79e77de16` |
| `docs/roadmap/OPHANIM_SERAPHIM_GOVERNANCE_ROADMAP_v1.1.md` (the source) | `23e7f78a42a481e061be4ec30510ecee79fa133c72f23906f05341440c24ea9e` |

**Builder's own run here (Node 22.23.5):** `node --test tests/ownership.test.mjs` gives 12/12. Eight deliberate breaks of the v1 rules and four of the v1.1 rules each failed it. This is not a validation.

## What to test

1. **The table.** `OWNERSHIP.proposed.json` matches the v1.1 section 2 table entry for entry: every seat's write and forbidden paths, `router/allowlist.json` for The Eye, and `src/router/` for CODEX only.
2. **Cone checks** (`node proposals/ownership/cone-check.mjs cone --seat S --base A --head B` on commit ranges you build). The tool must:
   - give the forbidden entry precedence over a write entry;
   - deny by default;
   - refuse a write to the control plane by any seat but The Eye;
   - refuse any path that leaves the repository;
   - accept only additions from AGY, under its attempt token;
   - check a rename as both its deletion and its addition.
3. **Router lock.** A model seat's change under `src/router/`, `controller/`, `telos/` or `router/allowlist.json` is classified `CONTROL_PLANE_PROPOSAL`, even inside CODEX's own cone.
4. **Cross-lab review** (`review --author A --reviewer R --author-lab L1 --reviewer-lab L2`):
   - the same lab, or the same stated weight lineage, gives `PROVIDER_MONOCULTURE`;
   - a missing or unknown lab gives `LAB_UNKNOWN`, refused rather than assumed;
   - only The Eye may approve.
5. **Malformed ownership files.** Any file that could widen a cone is refused at load: allow-by-default, a missing or extra seat, a model seat in the control plane, overlapping model cones, a model seat that may approve, or an entry outside the repository.
6. **The open questions.** Say whether the list is complete. In particular, check the README's finding that 176 of 182 paths in this repository belong to no seat under default deny. That figure was measured before v1.1 and before the knowledge graph landed, so re-measure it at this commit.

## Known issues the builder found while writing this brief

These are left unfixed so the digests above stay the ones under test:
- **The open questions disagree.** `OWNERSHIP.proposed.json` `open` has O1–O6, O8 and O9. The README lists O1–O7. The README's O7 (that the gate proposal belongs under `proposals/self-repair/`) is missing from the JSON, and the README lacks O8 and O9.
- **The README's test count is stale.** It says `tests/ownership.test.mjs` has 10 tests and lists 8 deliberate breaks. The file now has 12 tests, and 4 v1.1 breaks were added.

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output, so the result can be cited later.

## Ground rules

- Claude built this. Claude does not validate it.
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- A validation is not acceptance. Acceptance needs the gate, The Eye's signed decision, and the independent reviews.
- If a requirement is ambiguous, mark it NOT_ESTABLISHED and say why. Don't guess.
