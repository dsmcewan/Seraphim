"""Live attempts: each model writes a task's implementation files; the commit's own tests score it.
Keys are never read here: the session's network proxy injects each host's saved credential, so a
placeholder goes in the header. Usage:
  python3 -I attempt.py <repo> <run_dir> [--models m1,m2] [--tasks id1,id2] [--runs N] [--dry]"""
import json, os, re, subprocess, sys, time, shutil, urllib.request, urllib.error, argparse, hashlib

ap = argparse.ArgumentParser()
ap.add_argument("repo"); ap.add_argument("run")
ap.add_argument("--models", default="openai:gpt-6-luna,openai:gpt-6-sol,openai:gpt-6.1-sol,google:gemini-3.6-flash,google:gemini-4-carbon,xai:grok-4.3,xai:grok-4.7")
ap.add_argument("--tasks", default=""); ap.add_argument("--keys-file", default="", help="JSON {env:{OPENAI_API_KEY,...}}; never printed. Without it the network proxy must add the key."); ap.add_argument("--runs", type=int, default=3); ap.add_argument("--dry", action="store_true")
A = ap.parse_args()
REPO, RUN = A.repo, A.run
tasks = [t for t in json.load(open(f"{RUN}/tasks.json")) if t["usable"] and (not A.tasks or t["id"] in A.tasks.split(","))]
os.makedirs(f"{RUN}/attempts", exist_ok=True)

def show(c, f):
    r = subprocess.run(["git", "show", f"{c}:{f}"], cwd=REPO, capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else None

IMPORT = re.compile(r"""(?:import|from)\s*(?:[^'"]*from\s*)?['"](\.{1,2}/[^'"]+)['"]""")
PATHREF = re.compile(r"""["'`]([A-Za-z0-9_.\-]+/[A-Za-z0-9_./\-]+\.(?:json|mjs|js|py|md))["'`]""")
CAP_FILE, CAP_TOTAL = 60000, 250000
def context_files(t):
    """What the task gives: the commit's tests and test helpers; the implementation files as they stood at
    the parent; and, read-only at the parent, files the tests, helpers or code name by relative import or
    by repo path (including the reference implementation's imports, as an engineer would find them)."""
    c, p = t["commit"], t["commit"] + "^"
    tests = {f: show(c, f) for f in t["tests"] + t.get("test_helpers", [])}
    starting = {f: show(p, f) for f in t["impl"]}
    sources = list(tests.items()) + [(f, show(c, f)) for f in t["impl"]] + [(f, s) for f, s in starting.items() if s]
    extra, total = {}, 0
    for f, src in sources:
        cands = [os.path.normpath(os.path.join(os.path.dirname(f), r)) for r in IMPORT.findall(src or "")] + PATHREF.findall(src or "")
        for q in cands:
            if q in tests or q in starting or q in extra or q == "PROVENANCE.json": continue
            s = show(p, q)
            if s is None or len(s) > CAP_FILE or total + len(s) > CAP_TOTAL: continue
            extra[q] = s; total += len(s)
    return tests, starting, extra

def prompt(t):
    tests, starting, extra = context_files(t)
    out = ["You are implementing a change in a Node.js (ES modules) repository. Make the tests pass.",
           "\n## The ticket(s)\n" + json.dumps(t["brief"], indent=1),
           "\n## Tests that score you, and their helpers (run with `node --test` on " + ", ".join(t["tests"]) + "; you pass only if every test passes)"]
    out += [f'<file path="{f}">\n{s}\n</file>' for f, s in tests.items()]
    out.append("\n## Files you must write, as they stand now (EMPTY means the file does not exist yet)")
    out += [f'<file path="{f}">\n{s if s is not None else "EMPTY"}\n</file>' for f, s in starting.items()]
    if extra:
        out.append("\n## Other files they import (read-only)")
        out += [f'<file path="{f}">\n{s}\n</file>' for f, s in extra.items()]
    out.append("\n## Answer\nReturn the COMPLETE new contents of every file you must write (" + ", ".join(t["impl"]) +
               '), each as <file path="...">...</file>, with nothing else inside the tags. Do not write any other file.')
    return "\n".join(out)

KEYS = json.load(open(A.keys_file)).get("env", {}) if A.keys_file else {}
def key(name): return KEYS.get(name) or "placeholder"
CA = os.environ.get("SSL_CERT_FILE") or "/root/.ccr/ca-bundle.crt"
import ssl
CTX = ssl.create_default_context(cafile=CA) if os.path.exists(CA) else None
def post(url, body, headers):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={"content-type": "application/json", **headers})
    with urllib.request.urlopen(req, timeout=900, context=CTX) as r: return json.load(r)

def sse(url, body, headers):
    """POST and yield each server-sent event's JSON."""
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={"content-type": "application/json", "accept": "text/event-stream", **headers})
    with urllib.request.urlopen(req, timeout=900, context=CTX) as r:
        for raw in r:
            line = raw.decode("utf-8", "replace").strip()
            if line.startswith("data:") and line[5:].strip() not in ("", "[DONE]"):
                yield json.loads(line[5:])

def call(vendor, model, text):
    t0 = time.time()
    if vendor == "openai":
        j = post("https://api.openai.com/v1/responses", {"model": model, "input": text}, {"authorization": "Bearer " + key("OPENAI_API_KEY")})
        out = "".join(c.get("text", "") for o in j.get("output", []) if o.get("type") == "message" for c in o.get("content", []))
        u = j.get("usage", {}); served = j.get("model"); tin, tout = u.get("input_tokens"), u.get("output_tokens")
    elif vendor == "xai":   # streamed, so a long think does not leave the connection idle and cut
        out, u, served = [], {}, None
        for ev in sse("https://api.x.ai/v1/chat/completions", {"model": model, "stream": True, "stream_options": {"include_usage": True},
                      "messages": [{"role": "user", "content": text}]}, {"authorization": "Bearer " + key("XAI_API_KEY")}):
            served = ev.get("model") or served; u = ev.get("usage") or u
            for c in ev.get("choices", []): out.append((c.get("delta") or {}).get("content") or "")
        out = "".join(out); tin, tout = u.get("prompt_tokens"), u.get("completion_tokens")
    elif vendor == "google":   # streamed (alt=sse), for the same reason
        out, u, served = [], {}, None
        for ev in sse(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:streamGenerateContent?alt=sse",
                      {"contents": [{"role": "user", "parts": [{"text": text}]}],
                       # thought summaries stream while the model thinks, so the connection never sits idle long
                       # enough for the network proxy to cut it; they are dropped from the answer below
                       "generationConfig": {"thinkingConfig": {"includeThoughts": True}}}, {"x-goog-api-key": key("GEMINI_API_KEY")}):
            served = ev.get("modelVersion") or served; u = ev.get("usageMetadata") or u
            for c in ev.get("candidates", []):
                out += [q.get("text", "") for q in (c.get("content") or {}).get("parts", []) if not q.get("thought")]
        out = "".join(out); tin, tout = u.get("promptTokenCount"), u.get("candidatesTokenCount")
    else: raise ValueError(vendor)
    return out, {"served_model": served, "input_tokens": tin, "output_tokens": tout, "seconds": round(time.time() - t0, 1)}

FILE = re.compile(r'<file path="([^"]+)">\n?(.*?)\n?</file>', re.S)
WT_TAG = A.models.replace(",", "+")[:60]
def score(t, answer):
    files = {p: s for p, s in FILE.findall(answer)}
    wrote = [p for p in files if p in t["impl"]]
    wt = f"{RUN}/wt-score-" + re.sub(r"[^A-Za-z0-9.-]", "_", WT_TAG)
    subprocess.run(["git", "worktree", "remove", "--force", wt], cwd=REPO, capture_output=True); shutil.rmtree(wt, ignore_errors=True)
    subprocess.run(["git", "worktree", "add", "--detach", wt, t["commit"]], cwd=REPO, capture_output=True, check=True)
    try:
        os.symlink(f"{REPO}/node_modules", f"{wt}/node_modules")
        for f in t["impl"]:                       # start from the parent state, then apply the answer
            s = show(t["commit"] + "^", f); p = f"{wt}/{f}"
            if f in files: os.makedirs(os.path.dirname(p), exist_ok=True); open(p, "w").write(files[f])
            elif s is None: os.remove(p)
            else: open(p, "w").write(s)
        base = {"files_written": wrote, "files_ignored": [p for p in files if p not in t["impl"]]}
        try:
            r = subprocess.run(["node", "--test", "--test-reporter=dot", *t["tests"]], cwd=wt, capture_output=True, text=True, timeout=300,
                               env={**os.environ, "SERAPHIM_NO_DASHBOARD": "1"})
        except subprocess.TimeoutExpired:   # a hung test is a failed attempt, not an error
            return {"passed": False, "timed_out": True, **base, "log_tail": "tests did not finish within 300 s"}
        return {"passed": r.returncode == 0, **base, "log_tail": (r.stdout + r.stderr)[-800:]}
    finally:
        subprocess.run(["git", "worktree", "remove", "--force", wt], cwd=REPO, capture_output=True)

for spec in A.models.split(","):
    vendor, model = spec.split(":", 1)
    for t in tasks:
        text = prompt(t)
        for k in range(A.runs):
            path = f"{RUN}/attempts/{t['id']}__{model}__{k}.json"
            if os.path.exists(path) and "passed" in json.load(open(path)): continue   # a scored attempt; errors are retried
            if A.dry: print(f"DRY {t['id']} {model} run {k}: prompt {len(text)} chars"); break
            rec = {"task": t["id"], "vendor": vendor, "model": model, "run": k, "prompt_sha256": hashlib.sha256(text.encode()).hexdigest()}
            try:
                ans, meta = call(vendor, model, text); rec.update(meta); rec["answer"] = ans
                json.dump(rec, open(path + ".partial", "w"), indent=1)   # keep the answer even if scoring breaks
                rec.update(score(t, ans)); os.remove(path + ".partial")
            except urllib.error.HTTPError as e:
                rec["error"] = f"HTTP {e.code}: {e.read()[:400].decode(errors='replace')}"
            except Exception as e:
                rec["error"] = repr(e)[:400]
            json.dump(rec, open(path, "w"), indent=1)
            print(f"{t['id']} {model} run {k}: {'ERROR ' + rec['error'][:120] if 'error' in rec else ('PASS' if rec['passed'] else 'fail')}", flush=True)
            if "error" in rec and any(k in rec["error"] for k in ("401", "403", "blocked", "API_KEY_INVALID", "API key not valid")):
                os.remove(path); sys.exit(f"stopping: {vendor} credential or network refused")
