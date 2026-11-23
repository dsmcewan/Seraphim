"""A second RFC 6962 Merkle Tree Hash, written apart from schemas/drafts/merkle.mjs (EYE-D-SCH3 L2 A).

Reads a JSON list of cases from stdin; each case is a list of leaves as hex. Prints a JSON list of the roots as hex.
"""
import hashlib
import json
import sys


def mth(leaves):
    if not leaves:
        return hashlib.sha256(b"").digest()
    if len(leaves) == 1:
        return hashlib.sha256(b"\x00" + leaves[0]).digest()
    k = 1
    while k * 2 < len(leaves):
        k *= 2
    return hashlib.sha256(b"\x01" + mth(leaves[:k]) + mth(leaves[k:])).digest()


cases = json.load(sys.stdin)
json.dump([mth([bytes.fromhex(x) for x in case]).hex() for case in cases], sys.stdout)
