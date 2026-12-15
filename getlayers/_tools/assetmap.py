#!/usr/bin/env python3
"""Build canonical asset URL map for all layer categories from _inventory/*.json"""
import json, os, re
ROOT = "/workspace/getlayers-rip"
INV = os.path.join(ROOT, "_inventory")
CATS = [("templates","templates.json"),("3d-scenes","3d-scenes.json"),
        ("sections","sections.json"),("backgrounds","backgrounds.json"),("gradients","gradients.json")]
FIELDS = ("image","posterVideo","posterVideoPreview","mockupDesktop","mockupMobile","figmaPreview")

def local_rel(category, url):
    p = re.sub(r"^https?://[^/]+/","",url)
    p = re.sub(r"^[^/]+/","",p)
    p = re.sub(r"[?#].*$","",p)
    p = p.replace("..","_")
    return "%s/assets/%s" % (category,p)

def collect():
    out=[]
    for cat,fn in CATS:
        data=json.load(open(os.path.join(INV,fn)))
        for e in data:
            assets=[]
            for f in FIELDS:
                u=e.get(f)
                if isinstance(u,str) and u.startswith("http"):
                    assets.append({"class":f,"url":u,"rel":local_rel(cat,u)})
            c=e.get("controller")
            if isinstance(c,dict) and isinstance(c.get("videoUrl"),str):
                assets.append({"class":"controller","url":c["videoUrl"],"rel":local_rel(cat,c["videoUrl"])})
            for v in (e.get("variants") or []):
                vid=v.get("id") or e["id"]
                for f in ("poster","heroVideo","previewVideo","image"):
                    u=v.get(f)
                    if isinstance(u,str) and u.startswith("http"):
                        assets.append({"class":"variant.%s"%f,"url":u,"rel":local_rel(cat,u),"variant_id":vid})
            out.append({"category":cat,"id":e["id"],"assets":assets})
    return out

if __name__=="__main__":
    m=collect()
    json.dump(m,open(os.path.join(ROOT,"_tools","assetmap.json"),"w"))
    n=sum(len(x["assets"]) for x in m)
    print("entries",len(m),"asset refs",n)
    from collections import Counter
    c=Counter(a['rel'] for x in m for a in x['assets'])
    print("unique rel paths",len(c))
