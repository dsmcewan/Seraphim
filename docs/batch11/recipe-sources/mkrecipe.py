#!/usr/bin/env python3
"""Generate one dispatch recipe (docs/dispatch/<KEY>-round-<N>/) for batch 11.

usage: mkrecipe.py SPEC.json OUTDIR

SPEC.json keys:
  key, round, base, batch ("batch11"), floor (ledger rows already counted), required_commits [sha...],
  cone [paths: files, or dirs ending in "/"], cone_reading (text or ""), ticket_tests (list of shell commands, each
  run on the host after the seat), flag (text for the ground rules, or ""), seat_plan_file (markdown), sources
  [paths read from the base with git show], extra_sections [{"title","body"}], and the ticket text fields are read
  from the board status JSON given as BOARD_JSON (env).

The shell scripts are transformed from the batch 10 v3 recipe (run-seat.sh, pack-receipts.sh); run-checks.sh is new:
it first runs the candidate gate (cone, committed, nothing uncommitted) and only then the suites, each through
run-detached.sh (process cap, disk floor, heartbeat).
"""
import json, os, re, subprocess, sys

TEMPLATE_DIR = os.environ.get("RECIPE_TEMPLATE", "/tmp/claude-0/-home-user/8bfef60b-3756-55f3-89df-0ca9a5198fa7/scratchpad/recipes-keep/BUG-REPLAY-BASE-round-1-v3")
BOARD = os.environ.get("BOARD_JSON", "/tmp/claude-0/-home-user/8bfef60b-3756-55f3-89df-0ca9a5198fa7/scratchpad/status9.json")
REPO = os.environ.get("REPO", "/home/user/seraphim-kg")

spec = json.load(open(sys.argv[1]))
out = sys.argv[2]
os.makedirs(out, exist_ok=True)
key, rnd, base, batch = spec["key"], spec["round"], spec["base"], spec["batch"]
slug = key.lower()
name = f"{key}-round-{rnd}"
batchnum = re.sub(r"\D", "", batch)
usage_rel = spec.get("usage_rel", f"docs/{batch}/gemini-usage.jsonl")
cap = spec.get("cap", 240)
seat_timeout = spec.get("seat_timeout", 840)
max_out = spec.get("max_output_tokens")


def git_show(rev_path):
    return subprocess.run(["git", "-C", REPO, "show", rev_path], capture_output=True, text=True, check=True).stdout


def blob(path):
    return subprocess.run(["git", "-C", REPO, "rev-parse", f"{base}:{path}"], capture_output=True, text=True, check=True).stdout.strip()


def find_ticket():
    d = json.load(open(BOARD))
    for g in d["groups"].values():
        for x in g:
            if x.get("key") == key:
                return x
    raise SystemExit(f"ticket {key} not on the board snapshot")


def as_list(v):
    if v is None:
        return []
    return v if isinstance(v, list) else [v]


def bullets(v):
    return "\n".join(f"- {x}" for x in as_list(v))


# ---------------------------------------------------------------- brief.md
t = find_ticket()
p = t.get("plan") or {}
parts = []
parts.append("Read [AGENTS.md](../../../AGENTS.md) first.\n")
parts.append(f"Base commit `{base}`.\n")
parts.append(f"# {key}\n")
parts.append(f"Codex dispatches Google's implementer seat for ticket {spec['ordinal']} of 10 under EYE-D-BATCH{batchnum}.\n")
rules = [
    "Stay inside the write cone.",
    "Never touch `controller/`, `telos/`, `src/router/`, `router/allowlist.json`, `OWNERSHIP.json`, or `schemas/frozen/`.",
    "Nobody validates their own work. Leave validation and acceptance to the independent seats.",
    "No secrets in any file.",
    "No model identifier in a commit message.",
]
if spec.get("flag"):
    rules.append(spec["flag"])
parts.append("## Ground rules\n\n" + "\n".join(f"- {r}" for r in rules) + "\n")
parts.append("## SEAT PLAN\n\n" + open(spec["seat_plan_file"]).read().strip() + "\n")
parts.append("## Title\n\n" + t["title"] + "\n")
if t.get("detail"):
    parts.append("## Detail\n\n" + t["detail"] + "\n")
if t.get("exit_check"):
    parts.append("## Exit check\n\n" + t["exit_check"] + "\n")
if t.get("dispatch_note"):
    parts.append("## Board note\n\n" + t["dispatch_note"] + "\n")
if p.get("goal"):
    parts.append("## Goal\n\n" + p["goal"] + "\n")
if p.get("constraints"):
    parts.append("## Constraints\n\n" + (p["constraints"] if isinstance(p["constraints"], str) else bullets(p["constraints"])) + "\n")
if p.get("files"):
    parts.append("## Files\n\n" + bullets(p["files"]) + "\n")
tests = p.get("tests_first") or p.get("acceptance_tests_first")
if tests:
    parts.append("## Tests to write first\n\n" + (tests if isinstance(tests, str) else bullets(tests)) + "\n")
cone_body = bullets(spec["cone"])
if spec.get("cone_reading"):
    cone_body += "\n\n" + spec["cone_reading"]
parts.append("## Write cone\n\n" + cone_body + "\n")
if p.get("measure"):
    parts.append("## Measure\n\n" + p["measure"] + "\n")
if p.get("send_back"):
    parts.append("## Send back\n\n" + p["send_back"] + "\n")
for field, title in (("planned_by", "Planned by"), ("planned_on", "Planned on")):
    if p.get(field):
        parts.append(f"## {title}\n\n{p[field]}\n")
if p.get("not_established"):
    parts.append("## NOT_ESTABLISHED\n\n" + (p["not_established"] if isinstance(p["not_established"], str) else bullets(p["not_established"])) + "\n")
if p.get("notes"):
    parts.append("## Dispatch notes\n\n" + (p["notes"] if isinstance(p["notes"], str) else bullets(p["notes"])) + "\n")
if p.get("team") and not spec.get("omit_team"):
    parts.append("## Team\n\n" + p["team"] + "\n")
for sec in spec.get("extra_sections", []):
    parts.append(f"## {sec['title']}\n\n{sec['body'].strip()}\n")
for path in spec["sources"]:
    body = git_show(f"{base}:{path}")
    ext = path.rsplit(".", 1)[-1] if "." in path else ""
    fence = "````" if "```" in body else "```"
    parts.append(f"## {path} ({blob(path)})\n\n{fence}{ext}\n{body.rstrip(chr(10))}\n{fence}\n")
brief = "\n".join(parts)
open(os.path.join(out, "brief.md"), "w").write(brief)

# ---------------------------------------------------------------- run-seat.sh and pack-receipts.sh
def sub(text):
    text = text.replace("BUG-REPLAY-BASE-round-1", name)
    text = text.replace("f4f5c7bb4e687959a90413a90afb7795e360bb43", base)
    text = text.replace("docs/batch10/", f"docs/{batch}/")
    text = text.replace("ledger_floor=120", f"ledger_floor={spec['floor']}")
    text = text.replace(f"docs/{batch}/gemini-usage.jsonl", usage_rel)
    text = text.replace("--gemini-api-primary 240", f"--gemini-api-primary {cap}")
    text = text.replace("/ 240\\n", f"/ {cap}\\n").replace("(( 240 - used < 40 ))", f"(( {cap} - used < 40 ))")
    text = text.replace("timeout --kill-after=2 840", f"timeout --kill-after=2 {seat_timeout}").replace("a 840-second limit", f"a {seat_timeout}-second limit")
    text = text.replace("seraphim-bug-replay-base", f"seraphim-{slug}")
    text = text.replace("EYE-D-BATCH10", f"EYE-D-BATCH{batchnum}")
    text = text.replace("--role fact-checker", f"--role {spec.get('role', 'fact-checker')}")
    return text


seat = sub(open(os.path.join(TEMPLATE_DIR, "run-seat.sh")).read())
if max_out:
    assert "--max-model-calls 40" in seat
    seat = seat.replace("--max-model-calls 40", f"--max-model-calls 40 --max-output-tokens {max_out}")
# distinct status for "too few requests remain": 7, so the seat's own exit 3 is not mistaken for it (B10-43)
seat = seat.replace("  printf 'Fewer than 40 requests remain (nothing spent)\\n'\n  exit 3", "  printf 'Fewer than 40 requests remain (nothing spent)\\n'\n  exit 7")
# required history commits
req = spec.get("required_commits", [])
loop_old = re.search(r"for commit in .*?; do\n", seat, re.S).group(0)
loop_new = "for commit in " + " \\\n              ".join(req) + "; do\n" if req else "for commit in $(printf ''); do\n"
seat = seat.replace(loop_old, loop_new)
open(os.path.join(out, "run-seat.sh"), "w").write(seat)

pack = sub(open(os.path.join(TEMPLATE_DIR, "pack-receipts.sh")).read())
# the template names the ledger copies "gemini-usage.jsonl" in four later lines; with a per-ticket ledger they carry its basename (B11-11)
pack = pack.replace("gemini-usage.jsonl", os.path.basename(usage_rel).replace(".jsonl", "") + ".jsonl") if usage_rel != f"docs/{batch}/gemini-usage.jsonl" else pack
open(os.path.join(out, "pack-receipts.sh"), "w").write(pack)

# ---------------------------------------------------------------- run-checks.sh
cone_args = " ".join(f"--cone {c}" for c in spec["cone"])
ticket_jobs = "\n".join(
    f'start_job ticket-tests-{i + 1} 600 {cmd}' for i, cmd in enumerate(spec["ticket_tests"])
)
checks = f'''#!/usr/bin/env bash
set -euo pipefail

dispatch="$PWD/docs/dispatch/{name}"
trap 'status=$?; rm -f scripts/candidate-gate.mjs; printf "run-checks.sh exit %s\\n" "$status"; printf "%s\\n" "$status" > "$dispatch/run-checks.sh.done"' EXIT
base={base}
tools="$PWD/docs/{batch}/tools"

printf 'Loading the seat output directory and test environment\\n'
IFS= read -r out < "$dispatch/.seat-out-dir"
mapfile -t settings < "$out/check-environment.txt"
[[ ${{settings[0]}} == "$base" ]] || {{ printf 'Wrong base in the seat receipt\\n'; exit 2; }}
git merge-base --is-ancestor "$base" HEAD
export PATH="${{settings[1]}}"
node24=${{settings[2]}}
node22_version=$(node -v)
node24_version=$("$node24" -v)
printf 'Node 22 %s, Node 24 %s\\n' "$node22_version" "$node24_version"
[[ "$node22_version" == v22.* && "$node24_version" == v24.* ]]

# The candidate gate (a copy of scripts/candidate-gate.mjs from the reviewed pull request 13 head) is put in place only for
# this run. It refuses an empty candidate, a path outside the write cone and an uncommitted change to a tracked file; in any
# of those cases the suites are NOT run on the seat's tree (batch 10, B10-42: a recursive uncommitted test).
install -m 644 "$tools/candidate-gate.mjs" scripts/candidate-gate.mjs
gate_status=0
node scripts/candidate-gate.mjs --base "$base" {cone_args} --skip-suite > "$out/candidate-gate.json" 2> "$out/candidate-gate.err" || gate_status=$?
printf 'Candidate gate exit %s\\n' "$gate_status"
cat "$out/candidate-gate.json"
# The two batch ledger files are tracked at the base and the seat's run appends to them, so the gate lists them as
# uncommitted changes. They are expected to change: drop them from that reason (ticket 1's first host run, B11-6).
if (( gate_status != 0 )); then
  filtered=$(node -e '
    const fs = require("node:fs");
    const ledgers = new Set(process.argv.slice(2));
    let v; try {{ v = JSON.parse(fs.readFileSync(process.argv[1], "utf8")); }} catch {{ console.log("unreadable verdict"); process.exit(0); }}
    const rest = [];
    for (const r of v.reasons ?? []) {{
      const m = /^uncommitted changes to tracked files: (.*)$/.exec(r);
      if (!m) {{ rest.push(r); continue; }}
      const other = m[1].split(", ").filter(p => !ledgers.has(p));
      if (other.length) rest.push("uncommitted changes to tracked files: " + other.join(", "));
    }}
    console.log(rest.join("; "));
  ' "$out/candidate-gate.json" "{usage_rel}" "{usage_rel}.outcomes.jsonl") || filtered="gate verdict could not be read"
  printf 'Gate reasons after ignoring the two ledger files: %s\\n' "${{filtered:-none}}"
  [[ -z "$filtered" ]] && gate_status=0
fi
if (( gate_status != 0 )); then
  printf 'The candidate gate refused: the suites were not run on this tree\\n'
  exit 4
fi

mkdir -p "$out/runs"
export RUN_OUT="$out/runs" RUN_DISK_FLOOR_MB="${{RUN_DISK_FLOOR_MB:-1024}}" RUN_MAX_PROCS=300
names=()
start_job() {{
  local job=$1 secs=$2
  shift 2
  printf 'Starting %s\\n' "$job"
  bash "$tools/run-detached.sh" "$job" "$secs" -- "$@" || {{ printf 'Refused to start %s\\n' "$job"; exit 5; }}
  names+=("$job")
}}

{ticket_jobs}
start_job npm-test-node22 600 env -u NODE_PATH npm test
start_job npm-test-node24 600 env -u NODE_PATH PATH="${{node24%/*}}:$PATH" npm test

printf 'Waiting for all host check jobs (limit 650 s)\\n'
deadline=$((SECONDS + 650))
for job in "${{names[@]}}"; do
  until [[ -f "$RUN_OUT/$job.done" ]]; do
    (( SECONDS < deadline )) || break
    sleep 2
  done
done
result=0
for job in "${{names[@]}}"; do
  if [[ -f "$RUN_OUT/$job.done" ]]; then
    read -r status why < "$RUN_OUT/$job.done" || true
  else
    status=missing; why="no .done by the deadline"
  fi
  label=
  [[ "$status" == 124 ]] && label=' TIMEOUT'
  [[ "$status" == 137 ]] && label=" STOPPED BY GUARD: $why"
  printf '%s exit %s%s\\n' "$job" "$status" "$label"
  # Node 22 prints TAP and Node 24 prints the spec reporter.
  grep -E '^[[:space:]]*(# (tests|pass|fail)([[:space:]]|$)|not ok([[:space:]]|$)|ℹ (tests|pass|fail)([[:space:]]|$)|✖)' "$RUN_OUT/$job.out" || :
  tail -n 3 "$RUN_OUT/$job.out" || :
  tail -n 1 "$RUN_OUT/$job.beat" 2>/dev/null || :
  if [[ "$status" != 0 && $result == 0 ]]; then result=1; fi
done
exit "$result"
'''
open(os.path.join(out, "run-checks.sh"), "w").write(checks)

# ---------------------------------------------------------------- note.md
ne = "\n".join(f"- **{k}.** {v}" for k, v in spec.get("not_established_extra", []))
branch = f"{batch}/{key}"
src_cmd = " ".join(spec["sources"])
cone_exclude = " ".join(f"':(exclude){c}'" for c in spec["cone"])
note = f"""# {key} round {rnd} host notes

This is ticket {spec['ordinal']} of 10 under EYE-D-BATCH{batchnum}. It follows the batch 10 recipes (docs/dispatch/BUG-REPLAY-BASE-round-1/ and the others). Use the proxy-enabled host, a Node 22 release that honors `NODE_USE_ENV_PROXY`, and working bubblewrap namespaces.

From the repository root in a fresh checkout, set `recipe` to the board writer's recipe commit. Stage the dispatch files, both batch ledger files and the three host tools from that commit.

```bash
set -o pipefail
base={base}
dispatch=docs/dispatch/{name}
usage={usage_rel}
outcomes="$usage.outcomes.jsonl"
git checkout --detach "$base" &&
  git archive "${{recipe:?Set recipe to the recipe commit}}" -- "$dispatch" "$usage" "$outcomes" docs/{batch}/tools |
  tar -xf -
```

The pinned base predates the ledger files. The `ledger_floor` is {spec['floor']}. The board writer fills in both digests below from the staged ledger files ({spec.get('ledger_rows_text', 'rows and lines as stated')}). Run `sha256sum "$usage" "$outcomes"` and compare both digests before launch. If the host already holds newer shared ledgers, preserve their contents and use those.

| File | SHA-256 |
|---|---|
| `{usage_rel}` | `{spec.get('usage_sha', 'FILL')}` |
| `{usage_rel}.outcomes.jsonl` | `{spec.get('outcomes_sha', 'FILL')}` |

An admitted request counts even when it fails. This ticket has its own ledger and a cap of {cap} requests (the batch's 240 are divided by the board writer across the tickets in flight); the seat may make up to 40 model calls and at most {max_out or 60000} output tokens (thinking included) in {seat_timeout} seconds. Failover is off.

Host tools in `docs/{batch}/tools/` are copies, byte for byte, of three scripts from the head of Seraphim pull request 13 (`cf5a853`), which is reviewed and not merged. `candidate-gate.mjs` is put in `scripts/` by `run-checks.sh` for its own run and removed after. Their digests are in `docs/{batch}/README.md`.

From the repository root, launch one script at a time:

```bash
dispatch=docs/dispatch/{name}
setsid nohup env -u PANTHEON_AGY_PYTHON bash "$dispatch/run-seat.sh" > "$dispatch/run-seat.sh.out" 2>&1 &
# After run-seat.sh.done appears, read its status and check the preflight/seat receipt.
setsid nohup bash "$dispatch/run-checks.sh" > "$dispatch/run-checks.sh.out" 2>&1 &
# After run-checks.sh.done appears, read its status and keep all check logs.
setsid nohup bash "$dispatch/pack-receipts.sh" > "$dispatch/pack-receipts.sh.out" 2>&1 &
```

Launch `run-seat.sh` with `env -u PANTHEON_AGY_PYTHON`, as above: the host's environment sets that variable, and this keeps the venv path that tickets of batch 10 ran. Issue each launch separately. Use short `tail` calls on the `.out` file and `cat` on the `.done` file; watch for `.done` with a monitor that also shows the heartbeat, not with a fixed wait. A missing `.done` is not a success.

Exit statuses of `run-seat.sh`: 2 a preflight refused (nothing spent); 3 the seat's own status; 4 required history missing; 5 less than 600 MB free; 7 fewer than 40 requests remain; 9 the free key probe was refused; 1 a transport failure was recorded. A nonzero seat status or a transport failure ends the seat attempt with receipts. Do not relaunch it. Exit statuses of `run-checks.sh`: 4 the candidate gate refused (no commit, a path outside the write cone, or an uncommitted change to a tracked file), in which case the suites are not run on the seat's tree and the gate's verdict is in `candidate-gate.json`; 5 a job was refused (disk floor); 1 a job failed or did not end. If preflight stops before writing the check environment, skip the check launch and preserve the preflight output. Packing can still run if `.seat-out-dir` exists. Check failures are evidence and do not prevent packing. Do not run `run-checks.sh` on a tree you did not get from `run-seat.sh` in this session.

Each setup step run through the timeout wrapper gets 240 seconds. The seat gets {seat_timeout} seconds and commits with explicit `-c` identity flags because the jail has no Git identity. The host checks run concurrently under `run-detached.sh` (600 seconds each, a cap of 300 processes, a disk floor of 1024 MB, a heartbeat file next to each log). The host Python venv, when needed, stays outside the archived output. Retrieve parts with the printed `cat` commands, concatenate in numeric order, and base64-decode to reproduce the archive SHA-256. The usage ledgers and Git evidence travel inside `receipts.tgz`. After receipt review, push only if the branch has exactly one commit over the base and the commit touches only the paths in the write cone.

```bash
branch={branch}
[[ $(git branch --show-current) == "$branch" ]] &&
  git merge-base --is-ancestor "$base" "$branch" &&
  [[ $(git rev-list --count "$base..$branch") == 1 ]] &&
  git diff --quiet --no-renames "$base" "$branch" -- . \\
    {cone_exclude} &&
  git push origin "$branch"
```

Issue the push once. Do not open a pull request.

## Source extraction

The ticket sections were generated from `node scripts/board.mjs status --json` at the base, selecting the ticket whose `key` is `{key}` and rendering its board fields directly. The source blocks are `git show {base}:<path>` for: {src_cmd}.

## NOT_ESTABLISHED

- **Implementation within 40 calls.** The launcher uses the single-seat `fact-checker` fallback because it has no implementer role.
- **Whether the keepalive helps.** The base includes the gateway keepalive of EYE-D-GATEWAY-KEEPALIVE. Whether a request that thinks for more than 300 seconds now survives is not established for this ticket.
- **Live execution.** Proxy substitution, upstream availability, jail behaviour, setup timing, host checks and receipt packing remain unverified for this dispatch.
- **Write cone and pins.** The Git audit covers committed, staged, unstaged and newly visible untracked paths. It cannot establish what happened to ignored files, pre-existing untracked contents, or edits restored before exit.
{ne}
"""
open(os.path.join(out, "note.md"), "w").write(note)

for f in ("run-seat.sh", "run-checks.sh", "pack-receipts.sh"):
    os.chmod(os.path.join(out, f), 0o755)
print(f"wrote {out}: brief {len(brief)} bytes")
