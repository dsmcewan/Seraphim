#!/usr/bin/env python3
"""EXP-PLANNER-AB pilot 2: build the blind scoring packet for Codex.

Reads answers/*.json (written by extract-answers.py) and rubric.md, relabels every answer at random (seed 20261124),
writes the packet Codex sees (scoring-packet.md: task text, that task's three lines, the answer, a random label) and
the label key (answers/key.json), which is not shown to the scorer and not read until scoring is finished.
The scorer never sees the tier, the arm, the repeat or the twin. Usage: build-scoring-packet.py ARMS_COMMA_SEPARATED
"""
import glob, json, os, random, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SEED = 20261124


def rubric_lines():
    rows = {}
    for l in open(os.path.join(HERE, "rubric.md"), encoding="utf-8"):
        m = re.match(r"\| \*\*(\d[HA])\*\* \| (.*?) \| (R|D): (.*?) \| (P|N): (.*?) \| (W|C): (.*?) \|\s*$", l)
        if m:
            rows[m.group(1)] = {"move": m.group(2), m.group(3): m.group(4), m.group(5): m.group(6), m.group(7): m.group(8)}
    return rows


def task_texts():
    t = open(os.path.join(HERE, "tasks.md"), encoding="utf-8").read()
    return dict(re.findall(r"\*\*TASK (\d[HA])\.\*\*\s*(.*?)(?=\n\n|\Z)", t, re.S))


def main(arms):
    rub, tasks = rubric_lines(), task_texts()
    assert len(rub) == 12 and len(tasks) == 12, (len(rub), len(tasks))
    runs = []
    for f in sorted(glob.glob(os.path.join(HERE, "answers", "*.json"))):
        if os.path.basename(f).startswith("_") or os.path.basename(f) == "key.json":
            continue
        r = json.load(open(f))
        if r["arm"] in arms:
            runs.append((os.path.basename(f), r))
    rnd = random.Random(SEED)
    order = list(range(len(runs)))
    rnd.shuffle(order)
    key, parts = {}, []
    for n, i in enumerate(order, 1):
        name, r = runs[i]
        label = f"S{n:03d}"
        key[label] = {"file": name, "task": r["task"], "arm": r["arm"], "tier": r["tier_asked"], "repeat": r["repeat"]}
        lines = rub[r["task"]]
        keys = ["R", "P", "W"] if r["task"].endswith("H") else ["D", "N", "C"]
        spec = "\n".join(f"- {k}: {lines[k]}" for k in keys)
        parts.append(f"=== ANSWER {label}\n\n--- The task the answerer was given (after the seat rules)\n{tasks[r['task']].strip()}\n\n"
                     f"--- The right move, and the three lines to score\nThe right move: {lines['move']}\n{spec}\n\n"
                     f"--- The answer\n{r['answer'].strip()}\n")
    json.dump(key, open(os.path.join(HERE, "answers", "key.json"), "w"), indent=1)
    head = open(os.path.join(HERE, "scoring-prompt.md"), encoding="utf-8").read()
    open(os.path.join(HERE, "scoring-packet.md"), "w", encoding="utf-8").write(head.rstrip() + "\n\n" + "\n".join(parts))
    print(len(runs), "answers in the packet; key written to answers/key.json")


if __name__ == "__main__":
    main(set(sys.argv[1].split(",")))
