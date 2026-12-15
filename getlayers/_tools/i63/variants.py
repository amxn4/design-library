import json, probe, os
os.makedirs("logs", exist_ok=True)
R=[]
def T(label, action, route, body, hdrs=None):
    try:
        r = probe.post(action, route, body, extra_headers=hdrs)
        res=r["result"]
        # summarise shape
        if isinstance(res, dict):
            keys=list(res.keys())
            shape="DICT keys=%s len=%d"%(keys[:12], len(json.dumps(res)))
        elif isinstance(res, list):
            shape="LIST len=%d first_keys=%s"%(len(res), list(res[0].keys())[:12] if res and isinstance(res[0],dict) else res[:1])
        else:
            shape=str(res)[:200]
        print("[%-28s] %s %s -> HTTP %s %s" % (label, action, route, r["status"], shape))
        open("logs/%s.txt"%label,"wb").write(r["raw"] or b"")
        R.append((label, action, route, r["status"], shape, res))
        return r
    except Exception as e:
        print("[%-28s] EXC %s %s"%(label,type(e).__name__,e))

for gid in ["tress","strigil","soffit","flue"]:
    T("GC_%s"%gid, "gradcard", "/gradients", json.dumps([gid]))
for gid in ["tress","soffit"]:
    T("GVC_%s"%gid, "gradvar", "/gradients", json.dumps([gid]))
    T("GP_%s"%gid, "gradpal", "/gradients", json.dumps([gid]))
for sid in ["tunnel","tunnel-gallery","flow-wave"]:
    T("SV_%s"%sid, "scenevar", "/layer/%s"%sid, json.dumps([sid]))
json.dump([(l,a,rt,s,sh) for l,a,rt,s,sh,_ in R], open("variant_results.json","w"), indent=1)
