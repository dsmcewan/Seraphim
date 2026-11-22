"""Validate records against a schema with Python jsonschema (Draft 2020-12), a second implementation beside the
Node checker. Reads [{"name", "record"}] as JSON on stdin; prints {name: valid} as JSON. Schema validity
itself is checked first. Run with `python3 -I` so nothing is imported from the working directory."""
import json
import sys

from jsonschema import Draft202012Validator

schema = json.load(open(sys.argv[1], encoding="utf-8"))
Draft202012Validator.check_schema(schema)
validator = Draft202012Validator(schema)
cases = json.load(sys.stdin)
print(json.dumps({c["name"]: validator.is_valid(c["record"]) for c in cases}))
