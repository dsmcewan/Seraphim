#!/usr/bin/env bash
set -euo pipefail

dispatch="$PWD/docs/dispatch/DECISION-CLASH-FLAG-round-2"
trap 'status=$?; printf "pack-receipts.sh exit %s\n" "$status"; printf "%s\n" "$status" > "$dispatch/pack-receipts.sh.done"' EXIT
base=68106067bd103ee20ca8783e3266d30ae217c354
usage="$PWD/docs/batch11/gemini-usage.DECISION-CLASH-FLAG.jsonl"
outcomes="$usage.outcomes.jsonl"

printf 'Loading the seat output directory\n'
IFS= read -r out < "$dispatch/.seat-out-dir"
[[ -d "$out" && "${out##*/}" == output ]]
receipt_dir=${out%/*}
git merge-base --is-ancestor "$base" HEAD

pattern='AIza[0-9A-Za-z_-]{20,}|sk-proj-[A-Za-z0-9_-]{20,}|xai-[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,}'
scan_file() {
  local file=$1 count status=0
  count=$(LC_ALL=C grep -ac -E "$pattern" -- "$file") || status=$?
  if (( status > 1 )); then
    return "$status"
  fi
  if (( count > 0 )); then
    LC_ALL=C grep -an -E "$pattern" -- "$file" | cut -d: -f1 |
      while IFS= read -r line; do printf '%s:%s\n' "$file" "$line"; done
    matched=1
  fi
}

printf 'Scanning output files\n'
cd "$out"
manifest=$(mktemp "$receipt_dir/scratch/scan.XXXXXXXX")
find . ! -type d ! -type f -print -quit > "$manifest"
if [[ -s "$manifest" ]]; then
  printf 'Receipt output contains a non-regular entry\n'
  exit 6
fi
find . -type f -print0 > "$manifest"
matched=0
while IFS= read -r -d '' file; do
  scan_file "$file"
done < "$manifest"
if (( matched )); then
  exit 6
fi

printf 'Recording the workspace diff and status\n'
cd - >/dev/null
staging=$(mktemp -d "$receipt_dir/scratch/pack.XXXXXXXX")
git diff --no-ext-diff --binary "$base" > "$staging/git-diff.txt"
git status --short --untracked-files=all > "$staging/git-status.txt"
cp -- "$usage" "$outcomes" "$staging/"
scan_file "$staging/gemini-usage.DECISION-CLASH-FLAG.jsonl"
scan_file "$staging/gemini-usage.DECISION-CLASH-FLAG.jsonl.outcomes.jsonl"
scan_file "$staging/git-diff.txt"
scan_file "$staging/git-status.txt"
if (( matched )); then
  exit 6
fi

printf 'Creating receipts.tgz\n'
tar -C "$out" -cf "$staging/receipts.tar" .
tar -C "$staging" -rf "$staging/receipts.tar" \
  gemini-usage.DECISION-CLASH-FLAG.jsonl gemini-usage.DECISION-CLASH-FLAG.jsonl.outcomes.jsonl git-diff.txt git-status.txt
gzip -9n -c "$staging/receipts.tar" > "$staging/receipts.tgz"

printf 'Splitting the encoded archive into 15000-byte parts\n'
cd "$staging"
base64 -w 76 receipts.tgz | split -b 15000 -d -a 2 --numeric-suffixes=1 - receipts.b64.part-
files=(receipts.tgz gemini-usage.DECISION-CLASH-FLAG.jsonl gemini-usage.DECISION-CLASH-FLAG.jsonl.outcomes.jsonl git-diff.txt git-status.txt receipts.b64.part-*)
mv -- "${files[@]}" "$receipt_dir/"
cd "$receipt_dir"
printf 'Receipt files in %s\n' "$receipt_dir"
for file in "${files[@]}"; do
  sha256sum -- "$file"
  printf '%s bytes %s\n' "$(wc -c < "$file")" "$file"
done
for part in receipts.b64.part-*; do
  printf '%s: cat %q\n' "$part" "$receipt_dir/$part"
done
