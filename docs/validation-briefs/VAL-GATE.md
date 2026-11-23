# Validation brief: VAL-GATE (the acceptance gate proposal)

**Board ticket:** VAL-GATE. **Commit:** `60ea6add0e35b7b3db29028d80ef11a35009a1d0`. The gate files are unchanged since `1d4ed87`. **Seat:** Codex.

`proposals/acceptance-gate/` is an inert proposal with `activation_authority: NONE`. It accepts a candidate only when the candidate's tree hash, re-derived from disk, matches a decision that says ACCEPT and is Ed25519-signed by the one pinned key, and the acceptance log verifies end to end. The rule and its limits are in its README.

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach 60ea6add0e35b7b3db29028d80ef11a35009a1d0
env -u NODE_PATH npm ci --ignore-scripts      # typescript 5.9.3, pinned; nothing from a global NODE_PATH
```

Before testing anything, check the files below against these SHA-256 digests (`sha256sum <files>`). If any differs, stop and report the mismatch: you are not testing what this brief describes.

| File | SHA-256 |
|---|---|
| `proposals/acceptance-gate/gate.mjs` | `10eb95aa2a3f6b618c66c6e34eab67ff72b5990d78b08337e7b5aee8cf6fc196` |
| `proposals/acceptance-gate/README.md` | `aa5c8adb53e6a97ddacb5bf365b811355b3bcd8aedc3a961ae15c4ac75233aef` |
| `tests/acceptance-gate.test.mjs` | `172c00766c3d2acedd54500dae99c9a26474958e16fccbc72e080450fa42b178` |

**Builder's own run here (Node 22.23.5, git 2.43.0):** `node --test tests/acceptance-gate.test.mjs` gives 12/12. Ten deliberate breaks of `gate.mjs` each failed it (listed in the README). This is not a validation.

## What to test

1. **Tree hash.** `node proposals/acceptance-gate/gate.mjs tree DIR` equals `git write-tree` in a fresh `git init --object-format=sha256` repository after `git add -A`, on trees of your own choosing. Include:
   - executable bits and symlinks;
   - empty directories, which Git omits;
   - Git's rule of sorting a directory's name as if it ended in `/`;
   - a name that is not valid UTF-8;
   - a `.git` entry, which is excluded.

   A FIFO or other special file must be refused.
2. **Signature.** Only an RFC 8785 canonical decision, without `sig_ed25519`, signed by the **pinned** key verifies. Each of these must be refused, and must leave the log byte-identical:
   - a different key, or a key file whose key does not hash to the pin;
   - any edit to a signed field;
   - an extra unsigned field;
   - a `REFUSE` decision;
   - a tree mismatch.
3. **Replay.** `replay` refuses:
   - any edit, deletion, reordering or duplication of a log line;
   - a decision from a foreign signer.

   With `--archive DIR`, it also refuses an accepted tree that is missing from the archive, or that differs from it.
4. **Interruption.**
   - A torn final line (a crash mid-append) never counts.
   - Acceptance and replay both refuse with `TORN_TAIL` until `recover` removes exactly that line.
   - A held lock refuses with `LOCKED`.
   - A candidate that changes between the two hashes refuses with `CANDIDATE_CHANGED`.
5. **Limits.** The README states the gate's limits: lines are unsigned, `accepted_ts_epoch` is unsigned, and no Eye key exists yet. Are those limits complete and honest? Name any way to get a line accepted without the pinned key's ACCEPT over the exact tree.

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output, so the result can be cited later.

## Ground rules

- Claude built this. Claude does not validate it.
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- A validation is not acceptance. Acceptance needs the gate, The Eye's signed decision, and the independent reviews.
- If a requirement is ambiguous, mark it NOT_ESTABLISHED and say why. Don't guess.
