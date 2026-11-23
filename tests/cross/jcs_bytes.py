"""A second, independent construction of the EYE-D-SIGBYTES B signed bytes, beside schemas/drafts/signed-bytes.mjs.
Reads [{"name", "schema_id", "sig_field", "record"}] as JSON on stdin; prints {name: sha256 hex of the bytes, or
"REFUSED"} as JSON. Valid only for records whose object keys are ASCII, where Python's code-point key order equals
RFC 8785's UTF-16 order; the caller keeps to that. Run with `python3 -I`."""
import hashlib
import json
import sys


def canonical(v):
    if v is None or isinstance(v, bool) or isinstance(v, str):
        return json.dumps(v, ensure_ascii=False)
    if isinstance(v, int):
        if abs(v) > 2**53 - 1:
            raise ValueError("unsafe integer")
        return str(v)
    if isinstance(v, float):
        raise ValueError("fractional number")
    if isinstance(v, list):
        return "[" + ",".join(canonical(x) for x in v) + "]"
    if isinstance(v, dict):
        if any(not k.isascii() for k in v):
            raise ValueError("non-ASCII key: outside this checker's scope")
        return "{" + ",".join(json.dumps(k) + ":" + canonical(v[k]) for k in sorted(v)) + "}"
    raise ValueError(type(v).__name__)


out = {}
for c in json.load(sys.stdin):
    rest = {k: v for k, v in c["record"].items() if k != c["sig_field"]}
    try:
        data = ("seraphim-sig-v1\n" + c["schema_id"] + "\n" + canonical(rest)).encode("utf-8")
        out[c["name"]] = hashlib.sha256(data).hexdigest()
    except ValueError:
        out[c["name"]] = "REFUSED"
print(json.dumps(out))
