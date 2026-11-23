# Acceptance gate (proposal)

```
activation_authority: NONE
```

This is a proposal, built by the Claude seat at the owner's request. The roadmap puts the acceptance gate in the Controller + TELOS write-cone (`controller/`, `.ledger/`), which no model seat may write. Control-plane changes stop as inert proposals until The Eye activates them. Nothing in Seraphim calls this gate, and it holds no trusted key. Codex validates it; The Eye decides whether, where and with which key it runs.

## The rule it enforces

A candidate is accepted only when all four of these hold. Each is checked at acceptance and again on every replay.

1. **Tree hash from disk.** The candidate's tree hash is re-derived from the bytes on disk. A seat's report of the hash is never used.
2. **A matching ACCEPT decision.** A decision record names exactly that tree hash and says `ACCEPT`.
3. **The pinned key signed it.** The decision is signed with Ed25519 by the one trusted public key, pinned by its key id. A different key file with the same name is refused.
4. **The log verifies.** The acceptance log it extends verifies end to end: every line, the chain, every signature, and no torn tail.

If anything is missing, malformed or mismatched, the result is a typed refusal and the log is left byte-identical. The tree is hashed a second time immediately before the append, so a candidate that changes during the check is refused.

## Definitions

| | |
|---|---|
| **Tree hash** | Git's tree object id in a SHA-256 repository, over the directory as it is on disk, excluding `.git` entries. It equals `git init --object-format=sha256 && git add -A && git write-tree` when no ignore rules apply. Regular files are `100644`, or `100755` if the owner execute bit is set. Symlinks are `120000` (the link text). Empty directories are omitted, as Git omits them. Any other file type is refused. Names are taken as bytes. |
| **Decision** (`seraphim.acceptance.decision/v1`) | Exactly `schema`, `subject`, `tree_sha256`, `decision` (`ACCEPT` or `REFUSE`), `decided_ts_epoch`, `key_id` and `sig_ed25519`. An unsigned extra field is refused. |
| **Signed bytes** | UTF-8 of `"seraphim-sig-v1\n"`, then `seraphim.acceptance.decision/v1` and `"\n"`, then the decision without `sig_ed25519` in RFC 8785 (JCS) canonical JSON. This is the rule The Eye decided for every Seraphim record (EYE-D-SIGBYTES B, 2026-11-23). It is the same rule as `schemas/drafts/signed-bytes.mjs`, with the decision schema in place of a `$id`. Only strings, safe integers, booleans, null, arrays and objects are allowed. The prefix means no other signed Seraphim record, and no signature over the bare canonical bytes (the rule before 2026-11-23), verifies as a decision. |
| **Key id** | The SHA-256 of the raw 32-byte Ed25519 public key. The key file is `seraphim.trusted-key/v1` and must hash to the pinned id. |
| **Log** (`seraphim.acceptance.log/v1`) | One canonical JSON line per accepted decision: `seq`, `prev_sha256` (the SHA-256 of the previous line, `null` on line 0), the full signed decision, the re-derived tree hash, and `accepted_ts_epoch`. The log is appended under an exclusive lock and fsynced. |

## Commands

```sh
node proposals/acceptance-gate/gate.mjs tree DIR
node proposals/acceptance-gate/gate.mjs accept --candidate DIR --decision FILE --key KEYFILE --pin KEY_ID --log LOG
node proposals/acceptance-gate/gate.mjs replay --log LOG --key KEYFILE --pin KEY_ID [--archive DIR]
node proposals/acceptance-gate/gate.mjs recover --log LOG
```

Exit codes: 0 means accepted or done, 1 means refused (with a typed `code` on stdout), and 2 means a usage error.

`replay --archive DIR` re-derives every accepted tree from `DIR/<tree_sha256>/`. A tree missing from the archive is a failure, not a pass.

**Interruption.** An append cut short leaves an incomplete last line. It never counts, and until it is dealt with, replay and acceptance both refuse with `TORN_TAIL`. `recover` removes only that incomplete line. A lock left by an interrupted run refuses with `LOCKED` until someone inspects it and removes it.

## Refusal codes

| Code | Meaning |
|---|---|
| `NO_TRUSTED_KEY` | No key is pinned, or the key file can't be read. |
| `KEY_PIN_MISMATCH` | The key file doesn't hash to the pinned key id. |
| `UNTRUSTED_KEY` | The decision names a different key. |
| `BAD_SIGNATURE` | The signature doesn't verify with the pinned key. |
| `DECISION_MALFORMED` | The decision isn't a well-formed decision record. |
| `NO_DECISION` | The decision file can't be read. |
| `DECISION_REFUSES` | The signed decision says `REFUSE`. |
| `NO_CANDIDATE` | The candidate directory doesn't exist. |
| `UNSUPPORTED_FILE` | The candidate contains a file that is not a regular file, a symlink or a directory. |
| `TREE_MISMATCH` | The tree on disk, or its archived copy, differs from the one the decision signs. |
| `CANDIDATE_CHANGED` | The candidate changed between the two hashes. |
| `LOG_INVALID` | The log fails verification. |
| `TORN_TAIL` | The log ends in an incomplete line. |
| `TREE_NOT_ARCHIVED` | Replay with `--archive` can't find an accepted tree. |
| `LOCKED` | Another acceptance is running, or one was interrupted. |

## Limits (not established by this proposal)

- **The log lines are not signed.** Each line carries a decision The Eye signed, so no line can be forged. But someone who can write the file can still delete lines from the end; removing lines from the middle or start breaks `seq` and the chain. Detecting a shortened log needs an external anchor, such as a controller-signed head or the TELOS ledger.
- **`accepted_ts_epoch` is the local clock's reading.** It is unsigned, so it is not trustworthy time evidence.
- **Checkpoints (added 2026-11-23).** The chain can't show lines cut off the end: a shorter log is still a valid chain. `gate.mjs checkpoint` prints the log's length and last-line hash for The Eye to sign, and `replay --checkpoint FILE` refuses a log that is shorter than the checkpoint (`LOG_BEHIND_CHECKPOINT`) or differs at that line (`CHECKPOINT_MISMATCH`). A checkpoint is signed under the same domain rule, with the schema `seraphim.acceptance.checkpoint/v1`. It only helps if it is kept where the log's writer can't rewrite it, and it says nothing about lines added after it.
- **No real key exists yet.** The Eye's key comes from the EYE-03 hardware key ceremony. Until a key id is pinned, every acceptance is refused with `NO_TRUSTED_KEY`.
- **The tree hash covers the directory it is given.** Which directory is "the candidate" (for example, a clean `git archive` of a commit) is the caller's choice and must be fixed in policy.
- **Not tested here:** behaviour across separate processes racing for the lock, beyond the lock file itself, and a real power loss rather than a simulated torn append.

## Tests

`tests/acceptance-gate.test.mjs` has 12 tests. They cover:
- the tree hash against real `git write-tree` in a SHA-256 repository, including executable bits, symlinks, empty directories, Git's directory sort order, a `.git` entry and a name that is not valid UTF-8;
- every refusal code above, each leaving the log byte-identical;
- log tampering;
- archive replay;
- a torn tail and recovery from it;
- a failure just before the append, and a held lock;
- the CLI exit codes.

Ten deliberate breaks of the gate each turned the suite red:
- the signature check removed;
- the tree comparison removed;
- the second hash removed;
- the chain check removed;
- the executable bit ignored;
- Git's directory sort rule removed;
- torn-tail detection removed;
- archive re-hashing removed;
- the key pin not enforced;
- a `REFUSE` decision treated as `ACCEPT`.
