#!/usr/bin/env bash
# Run one long command detached, bounded and watched, so a session's shell never holds it.
#
# Why (batch 10's register): a long foreground run was killed with its shell (B10-8, twice); a full disk ended a run
# silently (B10-3) and filled again from a runaway test (B10-41); checks were started on a tree that spawned about a
# thousand processes (B10-42). Each fix was written down per recipe and re-derived by hand. This is the one wrapper.
#
# It refuses to start below a free-disk floor; runs the command in its own session with a time limit; writes a
# heartbeat line every few seconds (time, live processes, free MB); kills the whole session if it passes the process
# cap or the disk floor; and always leaves NAME.done holding the exit code and, if it was stopped, why.
#
# Usage: scripts/run-detached.sh NAME SECONDS -- COMMAND [ARG...]
#   RUN_OUT (default ${TMPDIR:-/tmp}/seraphim-runs, outside any repository)   where NAME.out, NAME.beat and NAME.done are written
#   RUN_DISK_FLOOR_MB (2048)    refuse to start, and stop a run, below this much free space on RUN_OUT and TMPDIR
#   RUN_MAX_PROCS (200)         stop a run whose session holds more live processes than this
#   RUN_BEAT_S (5)              seconds between heartbeats
# Returns at once, printing the three paths. Wait with:  until [ -f "$RUN_OUT/NAME.done" ]; do sleep 2; done
# Exit codes in NAME.done: the command's own; 124 time limit; 137 stopped by the guard (the reason follows on the line).
# 143 the watcher itself was signalled (TERM, INT, HUP). If the watcher is killed outright (KILL) no .done is written:
# a heartbeat file that has stopped growing with no .done means that.
# Must never: run in the caller's foreground, leave a child behind after .done is written, or write outside RUN_OUT.
set -u
name=${1:-}; secs=${2:-}; sep=${3:-}
if [[ -z $name || ! $secs =~ ^[0-9]+$ || $sep != -- || $# -lt 4 || $name == */* ]]; then
  echo "usage: run-detached.sh NAME SECONDS -- COMMAND [ARG...]" >&2; exit 2
fi
shift 3
out=${RUN_OUT:-${TMPDIR:-/tmp}/seraphim-runs}; floor=${RUN_DISK_FLOOR_MB:-2048}; maxp=${RUN_MAX_PROCS:-200}; beat=${RUN_BEAT_S:-5}
mkdir -p "$out" || exit 2
free_mb() { df -Pm "$1" 2>/dev/null | awk 'NR==2 {print $4}'; }
low_disk() { local d m; for d in "$out" "${TMPDIR:-/tmp}"; do m=$(free_mb "$d"); if [[ -n $m && $m -lt $floor ]]; then echo "$d has ${m} MB free, under the floor of ${floor} MB"; return 0; fi; done; return 1; }
if why=$(low_disk); then echo "run-detached: refused to start $name: $why" >&2; exit 3; fi
rm -f "$out/$name.done" "$out/$name.beat"; : > "$out/$name.out"

export RUN_NAME=$name RUN_SECS=$secs RUN_OUT_DIR=$out RUN_FLOOR=$floor RUN_MAXP=$maxp RUN_BEAT=$beat
setsid nohup bash -c '
  out=$RUN_OUT_DIR; name=$RUN_NAME
  free_mb() { df -Pm "$1" 2>/dev/null | awk "NR==2 {print \$4}"; }
  # THE WATCHER ITSELF BEING STOPPED STILL LEAVES A .done: on TERM, INT or HUP it kills the session and says so. The
  # traps are set BEFORE the command starts, so a signal that arrives early is not lost (the first version set them
  # after, and a signal in that gap killed the watcher with no .done). A KILL cannot be caught: then there is no .done,
  # and the heartbeat file going quiet is the sign. The watcher leads its session (setsid), so the session id is $$.
  sid=$$; why=""
  stopped() { echo "run-detached: the watcher was signalled ($1)" >> "$out/$name.out"; for p in $(pgrep -s "$sid"); do [ "$p" != "$$" ] && kill -KILL "$p" 2>/dev/null; done; echo "143 stopped: the watcher received $1" > "$out/$name.done"; exit 143; }
  trap "stopped TERM" TERM; trap "stopped INT" INT; trap "stopped HUP" HUP
  timeout --kill-after=10 "$RUN_SECS" "$@" >> "$out/$name.out" 2>&1 &
  job=$!
  while kill -0 "$job" 2>/dev/null; do
    procs=$(pgrep -s "$sid" | wc -l); mb=$(free_mb "$out"); tmb=$(free_mb "${TMPDIR:-/tmp}")
    echo "$(date -u +%FT%TZ) procs=$procs free_mb=$mb tmp_free_mb=$tmb" >> "$out/$name.beat"
    if [ "$procs" -gt "$RUN_MAXP" ]; then why="stopped: $procs live processes, over the cap of $RUN_MAXP"; fi
    for m in "$mb" "$tmb"; do if [ -n "$m" ] && [ "$m" -lt "$RUN_FLOOR" ]; then why="stopped: $m MB free, under the floor of $RUN_FLOOR MB"; fi; done
    if [ -n "$why" ]; then
      echo "run-detached: $why" >> "$out/$name.out"
      for p in $(pgrep -s "$sid"); do [ "$p" != "$$" ] && kill -KILL "$p" 2>/dev/null; done
      echo "137 $why" > "$out/$name.done"; exit 137
    fi
    sleep "$RUN_BEAT" & wait $! 2>/dev/null
  done
  wait "$job"; code=$?
  for p in $(pgrep -s "$sid"); do [ "$p" != "$$" ] && kill -KILL "$p" 2>/dev/null; done
  echo "$code" > "$out/$name.done"
' run-detached "$@" > /dev/null 2>&1 < /dev/null &
disown 2>/dev/null || true
echo "started $name (limit ${secs}s, cap ${maxp} processes, floor ${floor} MB)"
echo "out:  $out/$name.out"
echo "beat: $out/$name.beat"
echo "done: $out/$name.done"
