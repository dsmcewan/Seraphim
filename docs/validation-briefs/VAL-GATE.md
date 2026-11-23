# Validation brief: VAL-GATE (the acceptance gate proposal)

**Board ticket:** VAL-GATE. **Commit:** `5784564dfb2129eabbb9b11100eb498adbcb477a`. **Seat:** Codex.

`proposals/acceptance-gate/` is an inert proposal with `activation_authority: NONE`. It accepts a candidate only when all of these hold:
- the candidate's tree hash, re-derived from disk, matches a decision that says ACCEPT;
- that decision is Ed25519-signed by the one pinned key;
- the acceptance log verifies end to end.

**This brief replaces the one written for `60ea6ad`.** Since then, under The Eye's decision EYE-D-SIGBYTES B (board ticket GATE-PREFIX), the decision is signed under the domain prefix `seraphim-sig-v1\n` + `seraphim.acceptance.decision/v1` + `\n`. A signature over the bare canonical bytes is refused.

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach 5784564dfb2129eabbb9b11100eb498adbcb477a
env -u NODE_PATH npm ci --ignore-scripts      # typescript 5.9.3, pinned; nothing from a global NODE_PATH
```

Before testing anything, check the files below against these SHA-256 digests (`sha256sum <files>`). If any differs, stop and report the mismatch: you are not testing what this brief describes.

| File | SHA-256 |
|---|---|
| `proposals/acceptance-gate/gate.mjs` | `87f8f039135558b721ad3ee4c951cd0ed3df4c09b21aaeb0fc278b330add7162` |
| `proposals/acceptance-gate/README.md` | `cd826aacdbab7ed707d791791d6052f6670954f06afbcad85ed30de7ad43eab0` |
| `tests/acceptance-gate.test.mjs` | `3c4bb9017d178ebe754051b3f114707f9526913ad44de0e731b31aa61c0b789b` |

**Builder's own run here (Node 22.23.5, git 2.43.0):** `node --test tests/acceptance-gate.test.mjs` gives 13/13. Earlier, ten deliberate breaks of `gate.mjs` each failed it (listed in the README). Now, dropping the prefix also fails it. This is not a validation.

## What to test

1. **Tree hash.** `node proposals/acceptance-gate/gate.mjs tree DIR` equals `git write-tree` in a fresh `git init --object-format=sha256` repository after `git add -A`, on trees of your own choosing. Include:
   - executable bits and symlinks;
   - empty directories, which Git omits;
   - Git's rule of sorting a directory's name as if it ended in `/`;
   - a name that is not valid UTF-8;
   - a `.git` entry, which is excluded.

   A FIFO or other special file must be refused.
2. **Signature.** Only the prefixed RFC 8785 bytes of the decision, without `sig_ed25519`, signed by the **pinned** key, verify. Each of these must be refused, and must leave the log byte-identical:
   - a signature over the bare canonical bytes;
   - a different key, or a key file whose key does not hash to the pin;
   - any edit to a signed field;
   - an extra unsigned field;
   - a `REFUSE` decision;
   - a tree mismatch.

   Check that the gate's bytes equal what `schemas/drafts/signed-bytes.mjs`'s rule gives, with `seraphim.acceptance.decision/v1` in place of a `$id`.
3. **Replay.** `replay` refuses:
   - any edit, deletion, reordering or duplication of a log line;
   - a decision from a foreign signer.

   With `--archive DIR`, it also refuses an accepted tree that is missing from the archive, or that differs from it.
4. **Interruption.**
   - A torn final line never counts.
   - Acceptance and replay both refuse with `TORN_TAIL` until `recover` removes exactly that line.
   - A held lock refuses with `LOCKED`.
   - A candidate that changes between the two hashes refuses with `CANDIDATE_CHANGED`.
5. **Limits.** The README states the gate's limits: lines are unsigned, `accepted_ts_epoch` is unsigned, and no Eye key exists until EYE-03. Are those limits complete and honest? Name any way to get a line accepted without the pinned key's ACCEPT over the exact tree.

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output, so the result can be cited later.

## Ground rules

- Claude built this. Claude does not validate it.
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- A validation is not acceptance. Acceptance needs the gate, The Eye's signed decision, and the independent reviews.
- If a requirement is ambiguous, mark it NOT_ESTABLISHED and say why. Don't guess.
