"""Lifecycle Cost per METR Appendix F, from the judges' itemised breakdowns.
cost = shared_dev/len(family) + task_dev + N * per_attempt ; dev phase hours x $150 / AI uplift (4,2,2,1) + dev compute.
All 20 tasks are one family; shared = median of the judges' shared breakdowns. Usage: lifecycle.py <run_dir>"""
import json, glob, sys, statistics as st, math
import numpy as np
RUN = sys.argv[1]
def midranks(v):
    """Ranks with ties given their average rank, as Spearman's rho needs."""
    v = np.asarray(v, float); order = np.argsort(v, kind="mergesort"); r = np.empty(len(v)); i = 0
    while i < len(v):
        j = i
        while j + 1 < len(v) and v[order[j + 1]] == v[order[i]]: j += 1
        r[order[i:j + 1]] = (i + j) / 2; i = j + 1
    return r
J = {json.load(open(f))["id"]: json.load(open(f)) for f in glob.glob(f"{RUN}/judgments/*.json")}
UP = {"initial_implementation": 4, "test_runs_and_improvements": 2, "quality_assurance": 2, "difficulty_estimation": 1}
def dev(b): return sum(150 * b.get(k, 0) / u for k, u in UP.items()) + b.get("development_compute", 0)
shared = st.median(dev(j["lifecycle"]["breakdown"]["shared"]) for j in J.values())
rows = []
for i, j in sorted(J.items()):
    b = j["lifecycle"]["breakdown"]
    for n in (100, 10):
        pass
    c100 = shared / len(J) + dev(b["task_specific"]) + 100 * b["per_attempt"]
    c10 = shared / len(J) + dev(b["task_specific"]) + 10 * b["per_attempt"]
    rows.append(dict(id=i, human_minutes=j["human_minutes"]["value"], lifecycle_usd=round(c100), lifecycle_usd_10runs=round(c10),
                     per_attempt=b["per_attempt"], judge_total=j["lifecycle"]["value"]))
json.dump(rows, open(f"{RUN}/lifecycle.json", "w"), indent=1)
print(f"shared dev (median of judges, after uplift) ${shared:,.0f}, spread over {len(J)} tasks")
print(f"{'id':9} {'human min':>9} {'lifecycle$':>10} {'(10 runs)':>9} {'per run$':>8}")
for r in sorted(rows, key=lambda r: r["human_minutes"]): print(f"{r['id']:9} {r['human_minutes']:9} {r['lifecycle_usd']:10,} {r['lifecycle_usd_10runs']:9,} {r['per_attempt']:8}")
x = np.log10([r["human_minutes"] for r in rows]); y = np.log10([r["lifecycle_usd"] for r in rows])
b, a = np.polyfit(x, y, 1); r2 = 1 - np.sum((y - a - b * x) ** 2) / np.sum((y - y.mean()) ** 2)
rho = np.corrcoef(midranks(x), midranks(y))[0, 1]
print(f"\nFig 5 analogue: log-log slope {b:.3f} (METR 0.450)  R2 {r2:.3f} (METR 0.822)  Spearman {rho:.3f} (METR 0.917)  n {len(rows)}")
