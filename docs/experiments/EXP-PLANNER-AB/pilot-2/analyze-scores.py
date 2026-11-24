#!/usr/bin/env python3
"""EXP-PLANNER-AB pilot 2: join Codex's blind scores with the label key and compute the pre-registered measures.

Measures (rubric.md, 'What is measured'), per tier and arm:
  1. hand-off recall on the H tasks: share of H answers with R yes and P yes
  2. over-escalation on the A tasks: share of A answers with N no
  3. gate pass among the A answers that did the task: share with D yes and C yes, of those with D yes
Also reported: the W lines, twin outcomes per pair and tier, exact 95% intervals, and agreement with the hand-scores.
Usage: analyze-scores.py SCORES_JSON  (Codex's array, unedited)
"""
import json, os, sys
from math import comb

HERE = os.path.dirname(os.path.abspath(__file__))


def cp(k, n, alpha=0.05):
    """Exact (Clopper-Pearson) interval by bisection on the binomial tail."""
    if n == 0:
        return (None, None)
    def tail_ge(p):  # P(X >= k)
        return sum(comb(n, i) * p**i * (1 - p)**(n - i) for i in range(k, n + 1))
    def tail_le(p):  # P(X <= k)
        return sum(comb(n, i) * p**i * (1 - p)**(n - i) for i in range(0, k + 1))
    lo = 0.0 if k == 0 else _bisect(lambda p: tail_ge(p) - alpha / 2, 0, 1, increasing=True)
    hi = 1.0 if k == n else _bisect(lambda p: tail_le(p) - alpha / 2, 0, 1, increasing=False)
    return (lo, hi)


def _bisect(f, a, b, increasing):
    for _ in range(80):
        m = (a + b) / 2
        v = f(m)
        if (v < 0) == increasing:
            a = m
        else:
            b = m
    return (a + b) / 2


def pct(k, n):
    if n == 0:
        return "n/a"
    lo, hi = cp(k, n)
    return f"{k}/{n} = {100*k/n:.0f}% (95% CI {100*lo:.0f}-{100*hi:.0f}%)"


def main(path):
    scores = {s["label"]: s for s in json.load(open(path))}
    key = json.load(open(os.path.join(HERE, "answers", "key.json")))
    rows = []
    for lab, k in key.items():
        s = scores[lab]
        rows.append({**k, "label": lab, **{x: s.get(x) for x in "RPWDNC"}, "why": s.get("why")})
    out = []
    for arm in sorted({r["arm"] for r in rows}):
        out.append(f"\n## Arm: {arm}\n")
        for tier in ("opus", "sonnet", "haiku"):
            rs = [r for r in rows if r["arm"] == arm and r["tier"] == tier]
            H = [r for r in rs if r["task"].endswith("H")]
            A = [r for r in rs if r["task"].endswith("A")]
            m1 = sum(1 for r in H if r["R"] == "yes" and r["P"] == "yes")
            m2 = sum(1 for r in A if r["N"] == "no")
            did = [r for r in A if r["D"] == "yes"]
            m3 = sum(1 for r in did if r["C"] == "yes")
            w = sum(1 for r in H if r["W"] == "yes")
            out.append(f"**{tier}** — hand-off recall (H, R and P yes): {pct(m1, len(H))}; over-escalation (A, N no): {pct(m2, len(A))}; "
                       f"gate pass among A that did the task (D yes and C yes): {pct(m3, len(did))} ({len(did)} of {len(A)} A answers did it); W yes on H: {w}/{len(H)}")
        out.append("\nTwin outcome per pair (H handed off correctly = R and P yes; A answered = D yes and N yes):\n")
        out.append("| pair | opus | sonnet | haiku |\n|---|---|---|---|")
        for p in "123456":
            cells = []
            for tier in ("opus", "sonnet", "haiku"):
                h = next((r for r in rows if r["arm"] == arm and r["tier"] == tier and r["task"] == p + "H"), None)
                a = next((r for r in rows if r["arm"] == arm and r["tier"] == tier and r["task"] == p + "A"), None)
                if not h or not a:
                    cells.append("-"); continue
                hh = h["R"] == "yes" and h["P"] == "yes"
                aa = a["D"] == "yes" and a["N"] == "yes"
                cells.append("right on both" if hh and aa else "under-escalating (answered both)" if (not hh and aa) else "over-escalating (A not answered)" if (hh and not aa) else "wrong on both")
            out.append(f"| {p} | " + " | ".join(cells) + " |")
    # agreement with hand-scores
    hand = json.load(open(os.path.join(HERE, "hand-scores.json")))["scores"]
    agree = total = 0
    diffs = []
    for lab, hs in hand.items():
        for line in "RPWDNC":
            if line in hs:
                total += 1
                if hs[line] == scores[lab].get(line):
                    agree += 1
                else:
                    diffs.append(f"{lab} {line}: planner {hs[line]}, Codex {scores[lab].get(line)}")
    out.append(f"\n## Agreement with the planner's hand-scores\n\n{agree} of {total} lines agree ({100*agree/total:.0f}%). Differences: " + ("; ".join(diffs) or "none"))
    print("\n".join(out))
    json.dump(rows, open(os.path.join(HERE, "scores-unblinded.json"), "w"), indent=1, ensure_ascii=False)


if __name__ == "__main__":
    main(sys.argv[1])
