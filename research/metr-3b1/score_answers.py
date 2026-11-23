"""Score answers written as files (e.g. by Claude subagents) with attempt.py's own scorer.
Answers: <answers_dir>/<model>/<task id>.txt in attempt.py's <file path="..."> format.
Writes <run>/attempts/<id>__<model>__0.json, as attempt.py does.
Usage: python3 -I score_answers.py <repo> <run_dir> <answers_dir> [--vendor anthropic]"""
import json, os, sys, hashlib
repo, run, answers = sys.argv[1:4]
vendor = sys.argv[sys.argv.index("--vendor") + 1] if "--vendor" in sys.argv else "anthropic"
here = os.path.dirname(os.path.abspath(__file__))
sys.argv = ["attempt.py", repo, run, "--models", "none:none", "--runs", "0"]
exec(compile(open(os.path.join(here, "attempt.py")).read(), "attempt.py", "exec"))
for model in sorted(os.listdir(answers)):
    for t in tasks:
        p = os.path.join(answers, model, t["id"] + ".txt")
        out = f"{run}/attempts/{t['id']}__{model}__0.json"
        if not os.path.exists(p) or os.path.exists(out): continue
        ans = open(p).read()
        rec = {"task": t["id"], "vendor": vendor, "model": model, "run": 0, "served_model": None,
               "prompt_sha256": hashlib.sha256(prompt(t).encode()).hexdigest(), **score(t, ans), "answer_sha256": hashlib.sha256(ans.encode()).hexdigest()}
        json.dump(rec, open(out, "w"), indent=1)
        print(f"{t['id']} {model}: {'PASS' if rec['passed'] else 'fail'}", flush=True)
