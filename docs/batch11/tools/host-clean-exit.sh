#!/usr/bin/env bash
# End a host's job with a clean working tree, keeping what was in it.
#
# Why: a cloud session's stop hook asks it to commit and push whenever its tree has uncommitted or untracked files.
# A host is told NOT to commit a seat's unfinished edit or the staged dispatch files, so it refuses, the hook asks
# again at the end of the next turn, and the host refuses again (batch 10: the ticket 2 and ticket 10 hosts, several
# turns each). The hook is right to ask and the host is right to refuse; the tree should not be dirty at the end.
#
# This saves everything uncommitted to KEEP (a directory OUTSIDE the repository) and then restores the tree:
#   KEEP/uncommitted.diff   tracked changes, staged and unstaged, against HEAD (binary-safe)
#   KEEP/untracked.txt      the untracked paths, one per line
#   KEEP/untracked/...      the untracked files themselves, moved with their paths
# Afterwards `git status --porcelain` prints nothing. It commits nothing, pushes nothing and deletes nothing.
# Usage: scripts/host-clean-exit.sh KEEP        (run from the repository; exit 0 clean, 1 could not, 2 usage)
set -u
keep=${1:-}
[[ -n $keep ]] || { echo "usage: host-clean-exit.sh KEEP_DIR (outside the repository)" >&2; exit 2; }
root=$(git rev-parse --show-toplevel 2>/dev/null) || { echo "host-clean-exit: not in a git repository" >&2; exit 2; }
mkdir -p "$keep" || exit 2
keep=$(cd "$keep" && pwd -P); rootp=$(cd "$root" && pwd -P)
case "$keep/" in "$rootp"/*) echo "host-clean-exit: KEEP must be outside the repository ($rootp)" >&2; exit 2;; esac
cd "$root" || exit 1
git diff --binary HEAD > "$keep/uncommitted.diff" || exit 1
git ls-files --others --exclude-standard > "$keep/untracked.txt" || exit 1
while IFS= read -r f; do
  [[ -n $f ]] || continue
  mkdir -p "$keep/untracked/$(dirname "$f")" && mv -- "$f" "$keep/untracked/$f" || exit 1
done < "$keep/untracked.txt"
git reset -q --hard HEAD || exit 1
left=$(git status --porcelain)
if [[ -n $left ]]; then echo "host-clean-exit: the tree is still not clean:" >&2; echo "$left" >&2; exit 1; fi
echo "clean; kept $(grep -c '^diff --git' "$keep/uncommitted.diff") changed file(s) and $(grep -c . "$keep/untracked.txt") untracked file(s) in $keep"
