"""Python's verdict on strings against JSON Schema patterns (EXP-PYTHON-GRAMMAR, EYE-D-REFLECT-3).

Reads [{"pattern": P, "strings": [S, ...]}, ...] as JSON on stdin and writes [[bool, ...], ...]: whether
re.search(P, S) matches, which is how Python's jsonschema applies "pattern". Run with python3 -I.
"""
import json
import re
import sys


def main():
    cases = json.load(sys.stdin)
    out = []
    for case in cases:
        rx = re.compile(case["pattern"])
        out.append([rx.search(s) is not None for s in case["strings"]])
    json.dump(out, sys.stdout)


if __name__ == "__main__":
    main()
