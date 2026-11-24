"""Recompute METR Q4 2026 section 3.B.1 figures from the per-task data METR published.
Usage: python3 -I remeasure.py <data_dir>
Data: METR's chart files, https://metr.org/assets/images/q4-2026-capability-update/<hash>.json, for
  33944de0e3ca08e7 (Fig 5), 4e268dc2e6197076 (Fig 6), 2eaaa7d4688efc0c (Fig 40), 0b82c649db0a5059 (Fig 7)."""
import json, sys, math
import numpy as np

D = sys.argv[1]
def load(h): return json.load(open(f"{D}/{h}.json"))
def table(fig, panel, name):
    for t in fig["panels"][panel]["tables"]:
        if t["name"] == name: return t["rows"]

def ols(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float)
    b, a = np.polyfit(x, y, 1)
    r2 = 1 - np.sum((y - (a + b * x)) ** 2) / np.sum((y - y.mean()) ** 2)
    return a, b, r2

def midranks(v):
    """Ranks with ties given their average rank, as Spearman's rho needs."""
    v = np.asarray(v, float); order = np.argsort(v, kind="mergesort"); r = np.empty(len(v)); i = 0
    while i < len(v):
        j = i
        while j + 1 < len(v) and v[order[j + 1]] == v[order[i]]: j += 1
        r[order[i:j + 1]] = (i + j) / 2; i = j + 1
    return r
def spearman(x, y):
    return np.corrcoef(midranks(x), midranks(y))[0, 1]

print("== Claim 1 (Fig 5): human task time and Lifecycle Cost are correlated, R2 = 0.82")
f5 = load("33944de0e3ca08e7"); rows = table(f5, 0, "tasks"); pub = table(f5, 0, "fitted line")[0]
lt = np.log10([r["task_time_minutes"] for r in rows]); lc = np.log10([r["lifecycle_cost_usd"] for r in rows])
a, b, r2 = ols(lt, lc)
print(f"  tasks {len(rows)}  log-log slope {b:.4f} (pub {pub['log_log_slope']:.4f})  R2 {r2:.4f} (pub {pub['r_squared']:.4f})  spearman {spearman(lt, lc):.4f} (pub {pub['spearman_rho']:.4f})")

print("== Claim 2 (Fig 6): for a given length, costlier tasks are harder, R2 = 0.14")
f6 = load("4e268dc2e6197076")
p0 = table(f6, 0, "tasks"); pub0 = table(f6, 0, "fitted line")[0]
a, b, r2 = ols(np.log10([r["lifecycle_cost_usd"] for r in p0]), [r["success_rate"] for r in p0])
print(f"  raw success vs log10 cost: slope/10x {b:.4f} (pub {pub0['slope_per_10x']:.4f})  R2 {r2:.4f} (pub {pub0['r_squared']:.4f})  n {len(p0)}")
p2 = table(f6, 2, "tasks"); pub2 = table(f6, 2, "fitted line")[0]
# rebuild the 'cost over predicted from time' ratio ourselves, from a log-log fit on the 227 tasks
all227 = p0
t227 = np.log([r["task_time_minutes"] for r in all227]); c227 = np.log([r["lifecycle_cost_usd"] for r in all227])
# "predicted from time" uses the log-log line fitted to all 307 tasks of Fig 5, not the 227 here
a2, b2, _ = ols(np.log([r["task_time_minutes"] for r in rows]), np.log([r["lifecycle_cost_usd"] for r in rows]))
ratio_mine = np.exp(c227 - (a2 + b2 * t227))
pubratio = {r["task"] + str(r["score_threshold"]): r["lifecycle_cost_over_predicted_from_task_time"] for r in p2}
keys = [r["task"] + str(r["score_threshold"]) for r in all227]
common = [i for i, k in enumerate(keys) if k in pubratio]
dev = np.max(np.abs(np.log(ratio_mine[common]) - np.log([pubratio[keys[i]] for i in common])))
print(f"  my cost-over-predicted ratio vs published: max |log diff| {dev:.2e}")
# outlier rule: drop > 3 robust SD (1.48*MAD) from median of log ratio
lr = np.log2(ratio_mine); med = np.median(lr); rsd = 1.48 * np.median(np.abs(lr - med))
p1 = table(f6, 1, "tasks")
assert [(r["task"], r["score_threshold"]) for r in p1] == [(r["task"], r["score_threshold"]) for r in all227], "Fig 6 panels 0 and 1 list different tasks"
exc = np.array([r["excess_success_rate_given_task_time"] for r in p1])
for k in (None, 3, 2):
    keep = np.ones(len(lr), bool) if k is None else np.abs(lr - med) <= k * rsd
    a, b, r2 = ols(lr[keep], exc[keep])
    print(f"  excess success vs log2(cost/predicted), {'all' if k is None else f'<= {k} robust SD'}: n {keep.sum()}  slope/doubling {b*100:.1f} pp  R2 {r2:.3f}")
print(f"  published (3 robust SD): n {pub2['points']}  slope/doubling {pub2['slope_per_doubling']*100:.1f} pp  R2 {pub2['r_squared']:.3f}")

print("== Claim 3 (Fig 40 + Fig 7): costlier subset is 2.9x as expensive, models 2.9x worse (1.5 doublings)")
f40 = load("2eaaa7d4688efc0c"); sub = table(f40, 0, "tasks")
def wgm(rows, key):
    w = np.array([r["split_weight"] for r in rows]); v = np.log([r[key] for r in rows])
    return math.exp(np.sum(w * v) / np.sum(w))
hi = [r for r in sub if r["subset"].startswith("Higher")]; lo = [r for r in sub if r["subset"].startswith("Lower")]
print(f"  subsets: higher {len(hi)} tasks (weight {sum(r['split_weight'] for r in hi):.2f}), lower {len(lo)} (weight {sum(r['split_weight'] for r in lo):.2f})")
print(f"  weighted geo-mean cost ratio hi/lo {wgm(hi,'lifecycle_cost_usd')/wgm(lo,'lifecycle_cost_usd'):.2f}; time ratio hi/lo {wgm(hi,'task_time_minutes')/wgm(lo,'task_time_minutes'):.2f}")
# cost ratio at matched time: residual of cost from a log-log fit
tt = np.log([r["task_time_minutes"] for r in sub]); cc = np.log([r["lifecycle_cost_usd"] for r in sub]); w = np.array([r["split_weight"] for r in sub])
a3, b3, _ = ols(tt, cc); res = cc - (a3 + b3 * tt); ishi = np.array([r["subset"].startswith("Higher") for r in sub])
print(f"  cost ratio at matched length (weighted mean residual, hi - lo): {math.exp(np.average(res[ishi], weights=w[ishi]) - np.average(res[~ishi], weights=w[~ishi])):.2f}x")
f7 = load("0b82c649db0a5059"); m = table(f7, 0, "models")
H = {r["model"]: r["horizon_minutes"] for r in m if r["series"].startswith("Higher")}
L = {r["model"]: r["horizon_minutes"] for r in m if r["series"].startswith("Lower")}
rat = [L[k] / H[k] for k in H if k in L]
print(f"  per-model horizon ratio lower/higher: n {len(rat)}  geo-mean {math.exp(np.mean(np.log(rat))):.2f}x = {np.mean(np.log2(rat)):.2f} doublings  (range {min(rat):.1f}-{max(rat):.1f})")
tr = {r["series"]: r for r in table(f7, 0, "frontier trends")}
for s, r in tr.items():
    print(f"  {s}: doubling {r['doubling_months']:.2f} months [95% {r['doubling_months_low_95']:.2f}, {r['doubling_months_high_95']:.2f}]  R2 {r['r_squared']:.3f}")
lo_t, hi_t = tr["Lower relative lifecycle cost"], tr["Higher relative lifecycle cost"]
gap = math.log2(lo_t["horizon_minutes_to"] / hi_t["horizon_minutes_to"])
print(f"  trend-line gap at end: {gap:.2f} doublings = {gap*hi_t['doubling_months']:.1f} months behind at the higher-cost doubling time")

print("== Claim 4: a doubling of lifecycle cost (at fixed length) delays 50% success by ~4.6 months")
cr = math.log2(math.exp(np.average(res[ishi], weights=w[ishi]) - np.average(res[~ishi], weights=w[~ishi])))
dmean = (lo_t["doubling_months"] + hi_t["doubling_months"]) / 2
g = np.mean(np.log2(rat))
print(f"  horizon doublings lost per cost doubling {g/cr:.2f}; x mean doubling time {dmean:.2f} mo = {g/cr*dmean:.1f} months (rough; METR's exact method not given)")
