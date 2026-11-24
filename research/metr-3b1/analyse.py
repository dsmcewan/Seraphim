"""Score attempts and fit METR 3.B.1's measures on Seraphim's tasks.
Inputs: <run>/tasks.json, <run>/lifecycle.json, and attempts as <run>/attempts/<id>__<model>__<k>.json
(each with "passed"). Method, after METR's Appendix B and F:
  - per model, logistic regression of success on log2(human minutes) -> 50% time horizon;
  - excess success of a task = observed success - success its length predicts, averaged over models
    whose 50% horizon is within 8x of the task's time;
  - cost relative to length = cost / cost predicted from a log-log fit on time (all tasks);
  - slope of excess success on log2(relative cost), and R2;
  - split at the median relative cost; horizons on each half, per model.
Usage: python3 -I analyse.py <run_dir> [--exclude-tasks a,b] [--exclude-models m,n]"""
import json, glob, sys, math, collections
import numpy as np

RUN = sys.argv[1]
def opt(name): return set(sys.argv[sys.argv.index(name) + 1].split(",")) if name in sys.argv else set()
XT, XM = opt("--exclude-tasks"), opt("--exclude-models")
tasks = {t["id"]: t for t in json.load(open(f"{RUN}/tasks.json")) if t["usable"] and t["id"] not in XT}
life = {r["id"]: r for r in json.load(open(f"{RUN}/lifecycle.json"))}
att = collections.defaultdict(list)
for f in glob.glob(f"{RUN}/attempts/*.json"):
    a = json.load(open(f))
    if "passed" in a and a["task"] in tasks and a["model"] not in XM: att[(a["task"], a["model"])].append(1.0 if a["passed"] else 0.0)
models = sorted({m for _, m in att})
ids = sorted(tasks)
S = {(i, m): np.mean(att[(i, m)]) for i in ids for m in models if att[(i, m)]}
T = {i: life[i]["human_minutes"] for i in ids}; C = {i: life[i]["lifecycle_usd"] for i in ids}

def logistic(x, y, ridge=0.1):
    """success ~ sigmoid(a + b*x), Newton with a small ridge on b. x is centred before the ridge is applied (so the
    penalty does not drag the intercept and bias the horizon), and the fit is returned in uncentred terms. An all-pass
    or all-fail model has no horizon: horizon() returns inf for it, and estimable() says so."""
    x = np.asarray(x, float); mu = x.mean(); xc = x - mu
    X = np.c_[np.ones(len(xc)), xc]; w = np.zeros(2)
    for _ in range(100):
        p = 1 / (1 + np.exp(np.clip(-X @ w, -500, 500))); g = X.T @ (y - p) - np.array([0, ridge * w[1]])
        H = -(X.T * (p * (1 - p))) @ X - np.diag([1e-9, ridge]); step = np.linalg.solve(H, g); w -= step
        if np.max(np.abs(step)) < 1e-8: break
    return np.array([w[0] - w[1] * mu, w[1]])
def horizon(w): return 2 ** (-w[0] / w[1]) if w[1] < 0 else float("inf")
def estimable(w, ys): return w[1] < 0 and 0 < float(np.mean(ys)) < 1
MAXH = 10 * max(life[i]["human_minutes"] for i in life)   # a horizon past 10x the longest task is extrapolation, not a measure
def shown(h): return f"{h:8.1f} min" if math.isfinite(h) and h <= MAXH else ("  out of range" if math.isfinite(h) else "      not est.")
def ols(x, y):
    b, a = np.polyfit(x, y, 1); r2 = 1 - np.sum((y - a - b * x) ** 2) / np.sum((y - np.mean(y)) ** 2); return a, b, r2

if XT or XM: print("excluded tasks:", sorted(XT) or "none", "| excluded models:", sorted(XM) or "none")
print(f"attempts: {sum(len(v) for v in att.values())} over {len(ids)} tasks x {len(models)} models\n")
print(f"{'task':9} {'min':>4} {'cost$':>6}  " + " ".join(f"{m[:7]:>7}" for m in models))
for i in sorted(ids, key=lambda i: T[i]):
    print(f"{i:9} {T[i]:4} {C[i]:6}  " + " ".join(f"{S.get((i, m), float('nan')):7.2f}" for m in models))

fit = {}
print("\nper-model 50% time horizon (logistic on log2 human minutes)")
for m in models:
    xi = [i for i in ids if (i, m) in S]
    ys = np.array([S[(i, m)] for i in xi]); w = logistic(np.log2([T[i] for i in xi]), ys); fit[m] = (w, estimable(w, ys))
    print(f"  {m:8} pass {ys.mean():.2f} over {len(xi)}  horizon {shown(horizon(w))}  slope {w[1]:+.2f}  {'' if fit[m][1] else 'NOT ESTIMABLE'}")

# the cost-on-length line is fitted on every judged task, as METR fits it on all 307, not on the analysed subset
allt = sorted(life); lt = np.log([life[i]["human_minutes"] for i in allt]); lc = np.log([life[i]["lifecycle_usd"] for i in allt]); a0, b0, r2_0 = ols(lt, lc)
rel = {i: math.exp(math.log(C[i]) - (a0 + b0 * math.log(T[i]))) for i in ids}
print(f"\ncost on time (log-log, all {len(allt)} judged tasks): slope {b0:.3f}, R2 {r2_0:.3f}")

exc = {}
for i in ids:
    vals = []
    for m in models:
        w, ok = fit[m]; h = horizon(w)
        if (i, m) in S and ok and T[i] / 8 <= h <= T[i] * 8:
            pred = 1 / (1 + math.exp(-(w[0] + w[1] * math.log2(T[i])))); vals.append(S[(i, m)] - pred)
    if vals: exc[i] = np.mean(vals)
xi = sorted(exc)
print(f"\nexcess success defined on {len(xi)} of {len(ids)} tasks (models with an estimable horizon within 8x of the task's time)")
x = np.log2([rel[i] for i in xi]); y = np.array([exc[i] for i in xi])
if len(xi) < 3: print("too few tasks for a slope"); sys.exit(0)
a, b, r2 = ols(x, y)
print(f"\nexcess success vs log2(cost / cost predicted from length): n {len(xi)}  slope {b*100:+.1f} points per doubling  R2 {r2:.3f}")
print("  (METR, 219 tasks: -13.8 points per doubling, R2 0.138)")
# a permutation test, as 20 points carry little weight
rng = np.random.default_rng(0); perm = [ols(x, rng.permutation(y))[1] for _ in range(10000)]
print(f"  permutation p (two-sided, slope at least this far from 0): {np.mean(np.abs(perm) >= abs(b)):.3f}")

med = np.median([rel[i] for i in ids]); hi = [i for i in ids if rel[i] > med]; lo = [i for i in ids if rel[i] <= med]
gm = lambda v: math.exp(np.mean(np.log(v)))
print(f"\nhalves by relative cost: higher {len(hi)} tasks; cost relative to length x{gm([rel[i] for i in hi])/gm([rel[i] for i in lo]):.2f} "
      f"(raw cost x{gm([C[i] for i in hi])/gm([C[i] for i in lo]):.2f}, time x{gm([T[i] for i in hi])/gm([T[i] for i in lo]):.2f}) of lower")
for m in models:
    hs = []
    for half in (lo, hi):
        xi2 = [i for i in half if (i, m) in S]
        ys = np.array([S[(i, m)] for i in xi2]); w = logistic(np.log2([T[i] for i in xi2]), ys)
        h = horizon(w) if estimable(w, ys) else float("nan"); hs.append(h if math.isfinite(h) and h <= MAXH else float("nan"))
    r = hs[0] / hs[1] if all(math.isfinite(h) and h > 0 for h in hs) else float("nan")
    print(f"  {m:8} horizon lower-cost {shown(hs[0])}  higher-cost {shown(hs[1])}  ratio {r:.2f}")
print("  (METR: 2.90x on average over 15 models)")
json.dump({"success": {f"{i}|{m}": v for (i, m), v in S.items()}, "excess": exc, "relative_cost": rel,
           "slope_per_doubling": b, "r2": r2, "n_tasks_with_excess": len(xi)}, open(f"{RUN}/analysis.json", "w"), indent=1)
