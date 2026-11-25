#!/usr/bin/env python3
"""usage: decode_receipts.py EVENTS_RAW.txt OUTDIR HOST_SHA256 -> OUTDIR/receipts.tgz and OUTDIR/files/ (verifies the digest)"""
import json,re,sys,base64,hashlib,os,subprocess
raw_path,out,want=sys.argv[1:4]
t=open(raw_path).read(); d=None
for l in t.split("\n"):
    l=l.strip()
    if l.startswith("{"):
        try: d=json.loads(l); break
        except Exception: pass
def find(o):
    if isinstance(o,dict):
        for k,v in o.items():
            if k in("data","events") and isinstance(v,list): return v
            r=find(v)
            if r: return r
    elif isinstance(o,list):
        for v in o:
            r=find(v)
            if r: return r
ev=find(d); uses={};res={}
for e in ev:
    for k in("assistant","user"):
        if k in e:
            cont=e[k]["internal_anthropic_catchall"]["message"]["content"]
            if isinstance(cont,str): continue
            for c in cont:
                if not isinstance(c,dict): continue
                if c.get("type")=="tool_use": uses[c["id"]]=(e["created_at"],c["input"].get("command",""))
                if c.get("type")=="tool_result":
                    cc=c["content"]
                    if isinstance(cc,list): cc="".join(x.get("text","") if isinstance(x,dict) else str(x) for x in cc)
                    res[c["tool_use_id"]]=cc
parts={}
for i,(ts,cmd) in uses.items():
    m=re.search(r"receipts\.b64\.part-(\d+)",cmd)
    if m and re.match(r"\s*cat\s",cmd) and i in res:
        parts[int(m.group(1))]="\n".join(l for l in res[i].split("\n") if not re.match(r"^[0-9a-f]{64}\s+/tmp/",l))
b64="".join("".join(parts[k].split()) for k in sorted(parts))
raw=base64.b64decode(b64); got=hashlib.sha256(raw).hexdigest()
os.makedirs(out,exist_ok=True); open(out+"/receipts.tgz","wb").write(raw)
print("parts",sorted(parts),"bytes",len(raw),"sha256",got,"MATCH" if got==want else "MISMATCH (host: "+want+")")
if got==want:
    os.makedirs(out+"/files",exist_ok=True); subprocess.run(["tar","-xzf",out+"/receipts.tgz","-C",out+"/files"],check=True)
