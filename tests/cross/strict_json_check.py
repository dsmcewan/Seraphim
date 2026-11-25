"""Cross-implementation check for strict wire-profile JSON (EYE-D-SCH1 S2 A).

Reads a JSON list of cases from stdin (each case is the hex string of wire bytes).
Prints a JSON list of {"ok": True} or {"ok": False} per case to stdout.
"""
import json
import sys

MAX_SAFE_INT = 9007199254740991
MIN_SAFE_INT = -9007199254740991


def parse_int_strict(s: str) -> int:
    if s == "-0":
        raise ValueError("-0 forbidden")
    val = int(s)
    if val > MAX_SAFE_INT or val < MIN_SAFE_INT:
        raise ValueError("integer outside safe range")
    return val


def parse_float_strict(s: str):
    raise ValueError(f"floats forbidden: {s}")


def parse_constant_strict(s: str):
    raise ValueError(f"constants forbidden: {s}")


def object_pairs_hook(pairs):
    seen = set()
    d = {}
    for k, v in pairs:
        if any(0xD800 <= ord(c) <= 0xDFFF for c in k):
            raise ValueError("lone surrogate in key")
        if k in seen:
            raise ValueError(f"duplicate key {k}")
        seen.add(k)
        d[k] = v
    return d


def check_surrogates(val):
    if isinstance(val, str):
        if any(0xD800 <= ord(c) <= 0xDFFF for c in val):
            raise ValueError("lone surrogate in string value")
    elif isinstance(val, list):
        for item in val:
            check_surrogates(item)
    elif isinstance(val, dict):
        for k, v in val.items():
            if any(0xD800 <= ord(c) <= 0xDFFF for c in k):
                raise ValueError("lone surrogate in key")
            check_surrogates(v)


def verify_wire_bytes(raw_bytes: bytes) -> bool:
    # 1. Byte-order mark check
    if raw_bytes.startswith(b"\xef\xbb\xbf"):
        return False

    # 2. Fatal UTF-8 decode
    try:
        text = raw_bytes.decode("utf-8")
    except UnicodeDecodeError:
        return False

    # 3. Python json parse with strict hooks
    try:
        val = json.loads(
            text,
            object_pairs_hook=object_pairs_hook,
            parse_int=parse_int_strict,
            parse_float=parse_float_strict,
            parse_constant=parse_constant_strict,
        )
        check_surrogates(val)
        return True
    except Exception:
        return False


def main():
    cases = json.load(sys.stdin)
    results = []
    for hex_case in cases:
        raw_bytes = bytes.fromhex(hex_case)
        ok = verify_wire_bytes(raw_bytes)
        results.append({"ok": ok})
    json.dump(results, sys.stdout)


if __name__ == "__main__":
    main()
