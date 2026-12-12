#!/usr/bin/env python3
"""Breite Runde über alle noch unbearbeiteten Autoren mit hinterlegter Domain.

Pro Autor: Manifest finden (`/r/registry.json`, `/r/index.json`, `/registry.json`),
Item-Liste lesen, dann fuer jeden gesuchten Slug `<domain>/r/<slug>.json` holen und
`files[].content` speichern. Fehlversuche kosten nur Zeit, keine Daten.
"""
import json, os, re, subprocess, sys, unicodedata
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

BASE = "/workspace/21st"
SRC = f"{BASE}/sources-sweep"
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0"
MANIFESTS = ("/r/registry.json", "/r/index.json", "/registry.json", "/r/registry/index.json")


def norm(s):
    s = unicodedata.normalize("NFKD", s.lower())
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def curl(u):
    p = subprocess.run(["curl", "-sSL", "-m", "18", "-A", UA, u],
                       capture_output=True, text=True)
    return p.stdout


def items_of(host):
    for m in MANIFESTS:
        try:
            d = json.loads(curl("https://" + host + m))
        except Exception:
            continue
        it = d.get("items") if isinstance(d, dict) else d
        if isinstance(it, list) and it:
            return {norm(i["name"]) for i in it if isinstance(i, dict) and i.get("name")}
    return set()


def one(job):
    author, slugs, url = job
    host = url.split("//")[-1].split("/")[0].split("?")[0]
    if not host or "." not in host:
        return {"author": author, "n": 0}
    names = items_of(host)
    if not names:
        return {"author": author, "host": host, "n": 0}
    n = 0
    for s in slugs:
        if s not in names:
            continue
        try:
            d = json.loads(curl(f"https://{host}/r/{s}.json"))
        except Exception:
            continue
        files = [f for f in (d.get("files") or [])
                 if isinstance(f, dict) and f.get("content")
                 and str(f.get("path", "")).endswith((".tsx", ".jsx"))]
        if not files or "export" not in files[0]["content"]:
            continue
        out = os.path.join(SRC, author)
        os.makedirs(out, exist_ok=True)
        open(os.path.join(out, s + ".tsx"), "w").write(files[0]["content"])
        n += 1
    if n:
        print(f"{author}: {n}/{len(slugs)} via {host}", flush=True)
    return {"author": author, "host": host, "n": n}


def main():
    cnt = Counter()
    for l in open(f"{BASE}/pairs.txt"):
        if "\t" in l:
            cnt[l.split("\t")[0]] += 1
    have = {x["author"] for x in json.load(open(f"{BASE}/work/matches.json"))}
    prof = {r["author"]: r for r in json.load(open(f"{BASE}/work/profiles_all.json")) if r.get("ok")}
    jobs = []
    for a, n in cnt.most_common():
        if a in have:
            continue
        r = prof.get(a) or {}
        url = r.get("website_url") or r.get("pro_referral_url")
        if not url:
            continue
        slugs = sorted(norm(x.split("\t")[1].rstrip())
                       for x in open(f"{BASE}/pairs.txt") if x.startswith(a + "\t"))
        jobs.append((a, slugs, url))
    print(f"{len(jobs)} Autoren, {sum(len(j[1]) for j in jobs)} Slugs")
    res = []
    with ThreadPoolExecutor(max_workers=8) as ex:
        for i, r in enumerate(ex.map(one, jobs), 1):
            res.append(r)
            if i % 20 == 0:
                print(f"-- {i}/{len(jobs)}", flush=True)
    json.dump(res, open(f"{BASE}/work/sweep_result.json", "w"), indent=1)
    print("gesamt:", sum(r.get("n", 0) for r in res))


if __name__ == "__main__":
    sys.exit(main())
