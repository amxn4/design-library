import json,subprocess,concurrent.futures,sys,collections,os
ROOT="/workspace/getlayers-rip"
m=json.load(open(os.path.join(ROOT,"_tools","assetmap.json")))
urls=sorted({a["url"] for x in m for a in x["assets"]})
print("unique urls",len(urls),flush=True)
def head(u):
    r=subprocess.run(["curl","-sSI","--max-time","25","-A","Mozilla/5.0","-o","/dev/null",
        "-w","%{http_code}|%{content_type}|%{size_download}|%{header_json}",u],capture_output=True,text=True)
    try:
        code,ct,sz,hj=r.stdout.rsplit("|",3)
        hd=json.loads(hj)
        cl=hd.get("content-length",[None])[0]
        return {"url":u,"code":code,"ct":ct,"cl":int(cl) if cl else None}
    except Exception as e:
        return {"url":u,"code":"ERR","ct":None,"cl":None,"err":str(e)[:80],"raw":r.stdout[:120]}
res=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=32) as ex:
    for i,r in enumerate(ex.map(head,urls)):
        res.append(r)
        if (i+1)%1000==0: print("..",i+1,flush=True)
json.dump(res,open(os.path.join(ROOT,"_tools","survey.json"),"w"))
cnt=collections.Counter((x["code"],(x["ct"] or "").split(";")[0]) for x in res)
tot=sum(x["cl"] for x in res if x["cl"])
print("BYTES total",tot, "=%.1f GB"%(tot/1e9))
for k,v in sorted(cnt.items(),key=lambda t:-t[1]): print(k,v)
bad=[x for x in res if x["code"] not in ("200","206")]
print("non200",len(bad))
for x in bad[:30]: print(" ",x["code"],x["ct"],x["url"])
