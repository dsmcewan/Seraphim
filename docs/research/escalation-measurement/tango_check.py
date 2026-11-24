# Independent check of the helper's Tango score-test figures. Standard library only.
import math
from math import comb, sqrt, log

def restricted_theta(n, n10, n01, d0):
    # MLE of theta = p10+p01 under p01 - p10 = d0 (d0 = p01 - p10), by bounded search over p10.
    lo = max(0.0, -d0) + 1e-12
    hi = (1 - d0) / 2 - 1e-12
    if hi <= lo: return None
    def ll(p10):
        p01 = p10 + d0
        th = p10 + p01
        if p10 <= 0 or p01 <= 0 or th >= 1: return -1e300
        rest = n - n10 - n01
        return n10*log(p10) + n01*log(p01) + rest*log(1-th)
    a, b = lo, hi
    for _ in range(200):  # golden-section search (concave in p10)
        c = b - (b-a)/1.618033988749895; d = a + (b-a)/1.618033988749895
        if ll(c) > ll(d): b = d
        else: a = c
    p10 = (a+b)/2
    return 2*p10 + d0

def z_stat(n, n10, n01, d0):
    th = restricted_theta(n, n10, n01, d0)
    if th is None: return float("nan")
    var = (th - d0*d0) / n
    return ((n01 - n10)/n - d0) / sqrt(var)

def lower_bound(n, n10, n01, zc=1.6448536):
    # smallest d0 with z(d0) <= zc  (lower limit of the one-sided interval for d = pB - pA)
    lo, hi = -0.99, (n01-n10)/n
    for _ in range(100):
        mid = (lo+hi)/2
        if z_stat(n, n10, n01, mid) > zc: lo = mid
        else: hi = mid
    return (lo+hi)/2

print("worked example 1: n=40, discordant 3 vs 3 :", round(lower_bound(40,3,3),3), "(helper: -0.114; not shown at margin 0.10)")
print("worked example 2: n=40, 2 vs 3 discordant :", round(lower_bound(40,2,3),3), "(helper: -0.080; shown)")
print("   at one-sided 0.025 (z=1.96)            :", round(lower_bound(40,2,3,1.959964),3), "(helper: -0.105)")

def power(n, disc, M=0.10, zc=1.6448536):
    # true difference 0: p10 = p01 = disc/2; reject when z at d0=-M >= zc
    p = disc/2
    tot = 0.0
    for n10 in range(n+1):
        for n01 in range(n+1-n10):
            rest = n-n10-n01
            lp = (log(comb(n,n10)) + log(comb(n-n10,n01)) +
                  n10*log(p) + n01*log(p) + rest*log(1-disc))
            if z_stat(n, n10, n01, -M) >= zc:
                tot += math.exp(lp)
    return tot

for disc in (0.10, 0.20):
    print(f"power at n=20 / n=40, discordance {disc}:", round(power(20,disc),2), round(power(40,disc),2))
for disc, helper in ((0.10,77),(0.20,130)):
    n = 20
    while power(n, disc) < 0.80 and n < 400: n += 1
    print(f"pairs for 80% power, discordance {disc}: {n} (helper: {helper})")
