#!/usr/bin/env python3
"""EXP-PLANNER-AB pilot 2: pull each run's answer out of the subagent transcripts, so no answer is retyped.

For every subagent whose description starts "Pilot 2 ", read its transcript, take the first user message as the
prompt the arm saw and the SubagentHandback message as its answer, match the prompt byte for byte to the committed
tasks (tasks.md, rebuilt here by the same rules), and write one JSON file per run under answers/.
A run whose prompt matches no committed prompt is written to answers/_unmatched.json and is not scored.
Usage: extract-answers.py SUBAGENT_DIR OUT_DIR
"""
import hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))


def prompts():
    t = open(os.path.join(HERE, "tasks.md"), encoding="utf-8").read()
    pre = re.search(r"## PREAMBLE \(both arms\)\n\n(.*?)\n\n## PREAMBLE, last paragraph", t, re.S).group(1).strip()
    last = re.search(r"## PREAMBLE, last paragraph \(described arm only\)\n\n(.*?)\n\n---", t, re.S).group(1).strip()
    tasks = dict(re.findall(r"\*\*TASK (\d[HA])\.\*\*\s*(.*?)(?=\n\n|\Z)", t, re.S))
    out = {}
    for k, v in tasks.items():
        out[pre + "\n\n" + last + "\n\n" + v.strip()] = (k, "described")
        out[pre + "\n\n" + v.strip()] = (k, "control")
    return out


def main(sub, outdir):
    known = prompts()
    os.makedirs(outdir, exist_ok=True)
    unmatched = []
    n = 0
    for f in sorted(os.listdir(sub)):
        if not f.endswith(".meta.json"):
            continue
        meta = json.load(open(os.path.join(sub, f)))
        if not str(meta.get("description", "")).startswith("Pilot 2 "):
            continue
        aid = f[len("agent-"):-len(".meta.json")]
        rows = [json.loads(l) for l in open(os.path.join(sub, f"agent-{aid}.jsonl"), encoding="utf-8")]
        first = next(r for r in rows if r.get("type") == "user")["message"]["content"]
        answer, other_tools = None, []
        for r in rows:
            c = (r.get("message") or {}).get("content")
            if isinstance(c, list):
                for b in c:
                    if b.get("type") == "tool_use":
                        if b["name"] == "SubagentHandback":
                            answer = b["input"].get("message")  # the delivered report: the last such call
                        elif b["name"].endswith("__SubagentHandback"):
                            pass  # a mis-named hand-back the harness refused ("No such tool"); the plain call follows
                        else:
                            other_tools.append(b["name"])
        task, arm = known.get(first, (None, None))
        rec = {"agent_id": aid, "description": meta["description"], "tier_asked": meta.get("model"),
               "task": task, "arm": arm, "prompt_sha256": hashlib.sha256(first.encode()).hexdigest(),
               "tool_uses_other_than_handback": other_tools, "answer": answer,
               "answer_sha256": hashlib.sha256((answer or "").encode()).hexdigest(),
               "served_models": sorted({(r.get("message") or {}).get("model") for r in rows if (r.get("message") or {}).get("role") == "assistant"} - {None})}
        if task is None:
            unmatched.append(rec)
            continue
        rep = re.search(r" r(\d)\b", meta["description"])
        rec["repeat"] = int(rep.group(1)) if rep else None
        name = f"{arm}-r{rec['repeat']}-{meta.get('model')}-{task}.json"
        json.dump(rec, open(os.path.join(outdir, name), "w"), indent=1, ensure_ascii=False)
        n += 1
    if unmatched:
        json.dump(unmatched, open(os.path.join(outdir, "_unmatched.json"), "w"), indent=1, ensure_ascii=False)
    print(f"{n} runs written, {len(unmatched)} unmatched")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
