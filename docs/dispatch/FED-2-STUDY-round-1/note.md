# FED-2-STUDY round 1 host notes

This is the first dispatch of FED-2-STUDY under EYE-D-BATCH10. The template is `docs/dispatch/ALLOWLIST-FIX-V1-round-1/`, descended from `docs/dispatch/SHARED-CHECKER-FIX-round-3/`. The earlier live run recorded seven model calls and green host checks. The later runs recorded 25 repository searches with no edits and a first request cut after 300 seconds without output. Use the proxy-enabled host, a Node 22 release that honors `NODE_USE_ENV_PROXY`, and working bubblewrap namespaces.

From the repository root in a fresh checkout, set `recipe` to the board writer's recipe commit. Stage the six dispatch files and both batch ledger files from that commit.

```bash
set -o pipefail
base=f4f5c7bb4e687959a90413a90afb7795e360bb43
dispatch=docs/dispatch/FED-2-STUDY-round-1
usage=docs/batch10/gemini-usage.jsonl
outcomes="$usage.outcomes.jsonl"
git checkout --detach "$base" &&
  git archive "${recipe:?Set recipe to the recipe commit}" -- "$dispatch" "$usage" "$outcomes" |
  tar -xf -
```

The pinned base predates both ledger files. The staged versions have 76 admitted requests and 77 outcome lines, and `ledger_floor=76` is set in `run-seat.sh`. Run `sha256sum "$usage" "$outcomes"` and compare both digests before launch.

| File | SHA-256 |
|---|---|
| `docs/batch10/gemini-usage.jsonl` | `abaa3ea2a72f6d12bda17bcc15cd7fbca67752864829ab593c82b41d3680e6d4` |
| `docs/batch10/gemini-usage.jsonl.outcomes.jsonl` | `435462acf995dc143ed13554f7ac095c3419e122a36228b7727ea4e2615e171f` |

If the host already holds newer shared ledgers, preserve their contents and use those. An admitted request counts even when it fails. The cap is 240 for the batch, with up to 40 model calls for this launch. Failover is off.

From the repository root, launch one script at a time:

```bash
dispatch=docs/dispatch/FED-2-STUDY-round-1
setsid nohup bash "$dispatch/run-seat.sh" > "$dispatch/run-seat.sh.out" 2>&1 &
# After run-seat.sh.done appears, read its status and check the preflight/seat receipt.
setsid nohup bash "$dispatch/run-checks.sh" > "$dispatch/run-checks.sh.out" 2>&1 &
# After run-checks.sh.done appears, read its status and keep all check logs.
setsid nohup bash "$dispatch/pack-receipts.sh" > "$dispatch/pack-receipts.sh.out" 2>&1 &
```

Issue each launch separately. Use short `tail` calls on the corresponding `.out` and `cat` on the corresponding `.done`. A missing `.done` is not a success. A nonzero seat status or a transport failure ends the seat attempt with receipts. Do not relaunch it. If preflight stops before writing the check environment, skip the check launch and preserve the preflight output. Packing can still run if `.seat-out-dir` exists. Check failures are evidence and do not prevent packing.

The host first probes the Paperclip README URL after the history checks. A missing HTTP status line stops preflight with exit 8 before the seat launches. Each setup step run through the timeout wrapper gets 240 seconds. The seat gets 840 seconds and commits with explicit `-c` identity flags because the jail has no Git identity. The host checks run concurrently with a 600-second timeout per job. The host Python venv, when needed, stays outside the archived output. Retrieve parts with the printed `cat` commands, concatenate in numeric order, and base64-decode to reproduce the archive SHA-256. The usage ledgers and Git evidence travel inside `receipts.tgz`. After receipt review, push only if the branch has exactly one commit over the base and the commit adds exactly the five new write-cone files.

```bash
branch=batch10/FED-2-STUDY
[[ $(git branch --show-current) == "$branch" ]] &&
  git merge-base --is-ancestor "$base" "$branch" &&
  [[ $(git rev-list --count "$base..$branch") == 1 ]] &&
  diff -u <(printf 'A\t%s\n' \
    docs/research/federation-study/fed-2/{claims,inspect,paperclip,project-sid,shinkaevolve}.md) \
    <(git diff --name-status --no-renames "$base" "$branch") &&
  git push origin "$branch"
```

Issue the push once. Do not open a pull request.

## Source extraction

The ticket section was generated from `node scripts/board.mjs status --json` by recursively selecting `.. | objects | select(.key == "FED-2-STUDY")` and rendering the title, detail, exit check and all plan field values directly.

From the repository root, use these commands to reproduce the source blocks appended after the board text. The screen cuts start at the named paragraph or heading and end before the next heading. The helper cuts select only starting pointers for the four projects.

```bash
set -euo pipefail
base=f4f5c7bb4e687959a90413a90afb7795e360bb43
screen=docs/research/federation-study/screen.md
blob=$(git rev-parse "$base:$screen")
for title in 'How to read the evidence marks' '2. Paperclip' '3. Inspect AI' \
             '5. ShinkaEvolve' '7. Project Sid (Altera)'; do
  range=$(git show "$base:$screen" | awk -v title="$title" '
    index($0, "**" title ".**") == 1 { print NR; next }
    $0 == "### " title { start = NR; next }
    start && /^#/ { print start "-" NR - 1; start = 0 }
  ')
  printf '\n## %s (%s, lines %s)\n\n````markdown\n' "$screen" "$blob" "$range"
  git show "$base:$screen" | sed -n "${range/-/,}p"
  printf '````\n'
done

while read -r name lines; do
  path="docs/research/federation-study/helper-notes/$name.md"
  blob=$(git rev-parse "$base:$path")
  printf '\n## %s (%s, lines %s)\n\n````markdown\n' "$path" "$blob" "$lines"
  git show "$base:$path" | awk -v lines="$lines" '
    BEGIN { split(lines, selected, ","); for (i in selected) keep[selected[i]] = 1 }
    NR in keep
  '
  printf '````\n'
done <<'POINTERS'
v5a-paperclip 1,3,24,45,84,113,155,175
v5b-inspect 9,12,13,14,15,16,17,23,25
v5c-shinka-sid-dgm 13,17,18,20,24,54,58,61
POINTERS
```

## NOT_ESTABLISHED

- Whether the seat's jail can reach the primary pages. The host probe uses the host's network path.
- Whether 25 fetches and five notes fit within 40 model calls.
- The screen's own limits still apply. It is a reading awaiting independent validation.
- This dispatch covers only step 1 of the ticket's order. The lighter local fixes and studies beyond the four projects remain outside this dispatch.
