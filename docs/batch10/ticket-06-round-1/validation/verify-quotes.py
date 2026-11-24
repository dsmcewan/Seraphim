import re, subprocess, sys, json, hashlib, os
repo = "."  # run from the repository root
commit = "30b9933808691c6e6cc8a1a7ea1c4c98b567f952"
out = {}
cache = {}
def norm(s):
    return re.sub(r"\s+", " ", s).strip()
def fetch(u):
    if u in cache: return cache[u]
    p = subprocess.run(["curl","-sSL","--max-time","30","-w","\n%{http_code}",u],capture_output=True,text=True)
    body, _, code = p.stdout.rpartition("\n")
    cache[u] = (code, body)
    return cache[u]
rows = []
for proj in ["paperclip","inspect","shinkaevolve","project-sid"]:
    txt = subprocess.run(["git","-C",repo,"show",f"{commit}:docs/research/federation-study/fed-2/{proj}.md"],capture_output=True,text=True).stdout
    for blk in re.split(r"(?m)^### ", txt)[1:]:
        head = blk.splitlines()[0]
        cn = head.split(":")[0]
        f = lambda k: (re.search(rf"(?m)^{k}: (.*)$", blk) or [None,""])[1]
        src, quote, mark, verdict = f("Source"), f("Quote").strip().strip('"'), f("Mark"), f("Verdict")
        code, body = fetch(src)
        q = norm(quote).rstrip(".…")
        found = norm(q) in norm(body)
        # also try ignoring quote marks differences
        rows.append(dict(project=proj, claim=cn, src=src, http=code, bytes=len(body), sha=hashlib.sha256(body.encode()).hexdigest()[:12], mark=mark, verdict=verdict, quote_words=len(quote.split()), quote_found=found, quote=quote[:90]))
json.dump(rows, open("verify-quotes.json","w"), indent=1)
for r in rows:
    print(f"{r['project']:13} {r['claim']:3} http={r['http']} bytes={r['bytes']:6} found={r['quote_found']!s:5} words={r['quote_words']:2} {r['mark']}/{r['verdict']}  {r['src'].split('/main/')[-1].split('/master/')[-1][:60]}")
