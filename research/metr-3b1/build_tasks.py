"""Build test-scored tasks from Seraphim board tickets and check each scorer.
A task = one commit that completed a ticket. The model gets the ticket text, the test files at that
commit, and the implementation files as they stood at the parent (absent if new); it must write them.
Scorer = run the commit's changed test files; pass iff exit 0.
Check: the reference (the commit's own files) must pass, and the starting state must fail.
Usage: python3 -I build_tasks.py <repo> <board.json> <outdir>"""
import json, os, subprocess, sys, shutil

REPO, BOARD, OUT = sys.argv[1:4]
WT = os.path.join(OUT, "wt")
os.makedirs(OUT, exist_ok=True)

def git(*a, cwd=REPO, check=True):
    r = subprocess.run(["git", *a], cwd=cwd, capture_output=True, text=True)
    if check and r.returncode: raise RuntimeError(r.stderr)
    return r.stdout

items = [i for g in json.load(open(BOARD))["groups"].values() for i in g]
by_commit = {}
for i in items:
    ev = i.get("evidence") or {}
    c = ev.get("commit") or ev.get("candidate_commit")
    if not c: continue
    r = subprocess.run(["git", "rev-parse", "-q", "--verify", c + "^{commit}"], cwd=REPO, capture_output=True, text=True)
    if r.returncode: continue
    by_commit.setdefault(r.stdout.strip(), []).append(i)

def is_test_runner(f): return f.endswith(".test.mjs") or (f.startswith("tests/") and f.endswith(".py") and "/cross/" not in f)
def is_impl(f, tests):
    return (f not in tests and not f.startswith(("board/", "tests/", "docs/")) and "/tests/" not in f
            and f.endswith((".mjs", ".js", ".json", ".py")) and f not in ("package-lock.json", "package.json", "PROVENANCE.json"))

def run_tests(files, cwd):
    node = [f for f in files if f.endswith(".mjs")]
    r = subprocess.run(["node", "--test", "--test-reporter=dot", *node], cwd=cwd, capture_output=True, text=True,
                       timeout=600, env={**os.environ, "SERAPHIM_NO_DASHBOARD": "1"})
    return r.returncode == 0, (r.stdout + r.stderr)[-1500:]

tasks = []
for commit, tix in by_commit.items():
    changed = git("diff", "--name-only", commit + "^", commit).split()
    runners = [f for f in changed if is_test_runner(f) and f.endswith(".mjs")]
    impl = [f for f in changed if is_impl(f, runners)]
    if not runners or not impl: continue
    if os.path.exists(WT): git("worktree", "remove", "--force", WT, check=False); shutil.rmtree(WT, ignore_errors=True)
    git("worktree", "add", "--detach", WT, commit)
    if os.path.exists(os.path.join(REPO, "node_modules")): os.symlink(os.path.join(REPO, "node_modules"), os.path.join(WT, "node_modules"))
    ref_ok, ref_log = run_tests(runners, WT)
    parent = {}
    for f in impl:
        r = subprocess.run(["git", "show", f"{commit}^:{f}"], cwd=REPO, capture_output=True, text=True)
        parent[f] = r.stdout if r.returncode == 0 else None
        p = os.path.join(WT, f)
        if parent[f] is None: os.remove(p)
        else: open(p, "w").write(parent[f])
    base_ok, base_log = run_tests(runners, WT)
    helpers = [f for f in changed if f not in runners and ("/tests/" in "/" + f) and f.endswith((".mjs", ".js", ".json", ".py"))]
    t = {
        "id": commit[:8], "commit": commit, "tickets": [x["key"] for x in tix],
        "brief": [{k: x.get(k) for k in ("key", "title", "detail", "next", "exit_check", "standards") if x.get(k)} for x in tix],
        "message": git("log", "-1", "--format=%B", commit).strip(),
        "tests": runners, "test_helpers": helpers, "impl": impl, "impl_new": [f for f in impl if parent[f] is None],
        "lines_changed": sum(int(a) + int(b) for a, b, *_ in (l.split("\t") for l in git("diff", "--numstat", commit + "^", commit, "--", *impl).splitlines()) if a != "-"),
        "reference_passes": ref_ok, "baseline_fails": not base_ok,
        "usable": ref_ok and not base_ok,
    }
    if not t["usable"]: t["why_not"] = ("reference fails: " + ref_log[-400:]) if not ref_ok else "starting state already passes"
    tasks.append(t)
    print(f"{t['id']} {','.join(t['tickets'])[:60]:60} impl {len(impl)} +-{t['lines_changed']:5}  ref {'PASS' if ref_ok else 'FAIL'}  start {'pass' if base_ok else 'fail'}  -> {'USABLE' if t['usable'] else 'drop'}", flush=True)
git("worktree", "remove", "--force", WT, check=False)
json.dump(tasks, open(os.path.join(OUT, "tasks.json"), "w"), indent=1)
print(f"{sum(t['usable'] for t in tasks)} usable of {len(tasks)}")
