#!/usr/bin/env python3
"""Resumable parallel asset downloader for getlayers categories.
Reads _tools/assetmap.json + survey.json, downloads to <cat>/assets/<rel>,
appends one JSON line per finished file to _dl/results_<cat>.jsonl (atomic per line),
skips files that already exist with the expected size."""
import json, os, subprocess, sys, threading, time, collections, concurrent.futures

ROOT = "/workspace/getlayers-rip"
DL = os.path.join(ROOT, "_dl")
os.makedirs(DL, exist_ok=True)
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
EXPECT = {".webp": "image/webp", ".mp4": "video/mp4", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif"}

lock = threading.Lock()
written = {}
bytes_done = [0]

def load_survey():
    p = os.path.join(ROOT, "_tools", "survey.json")
    if not os.path.exists(p):
        return {}
    return {r["url"]: r for r in json.load(open(p))}

def log(cat, rec):
    with lock:
        with open(os.path.join(DL, "results_%s.jsonl" % cat), "a") as f:
            f.write(json.dumps(rec) + "\n")
            f.flush()
        written[cat] = written.get(cat, 0) + 1
        bytes_done[0] += rec.get("bytes") or 0

def fetch(url, dest, known_cl):
    tmp = dest + ".part"
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    if os.path.exists(dest):
        sz = os.path.getsize(dest)
        if sz > 0 and (known_cl is None or sz == known_cl):
            return {"fetched": False, "bytes": sz, "code": "CACHED", "ct": None}
        os.remove(dest)
    cmd = ["curl", "-sS", "--max-time", "300", "--retry", "2", "--retry-delay", "1",
           "-A", UA, "-o", tmp, "-w", "%{http_code}|%{content_type}|%{size_download}", url]
    r = subprocess.run(cmd, capture_output=True, text=True)
    out = (r.stdout or "").strip().split("|")
    code = out[0] if out and out[0] else ("ERR" if r.returncode else "0")
    ct = out[1] if len(out) > 1 else ""
    size = int(out[2]) if len(out) > 2 and out[2].isdigit() else 0
    if code in ("200", "206") and size > 0 and os.path.exists(tmp):
        os.replace(tmp, dest)
        return {"fetched": True, "bytes": size, "code": code, "ct": ct}
    if os.path.exists(tmp):
        try: os.remove(tmp)
        except OSError: pass
    return {"fetched": False, "bytes": 0, "code": code, "ct": ct, "err": (r.stderr or "")[:200]}

def main():
    cats = sys.argv[1:] or ["templates", "3d-scenes", "sections", "backgrounds", "gradients"]
    amap = json.load(open(os.path.join(ROOT, "_tools", "assetmap.json")))
    survey = load_survey()
    jobs = []
    for ent in amap:
        if ent["category"] not in cats:
            continue
        for a in ent["assets"]:
            jobs.append((ent["category"], ent["id"], a))
    # dedupe by (cat, rel)
    seen = set(); uniq = []
    for c, i, a in jobs:
        k = (c, a["rel"])
        if k in seen: continue
        seen.add(k); uniq.append((c, i, a))
    print("jobs", len(uniq), flush=True)
    done_counter = collections.Counter()

    def work(j):
        cat, eid, a = j
        sv = survey.get(a["url"]) or {}
        code = str(sv.get("code") or "")
        if code in ("404", "403", "401", "410", "451"):
            log(cat, {"category": cat, "entry": eid, "class": a["class"], "url": a["url"], "rel": a["rel"],
                      "http_status": code, "content_type": sv.get("ct"), "bytes": 0, "fetched": False})
            return
        dest = os.path.join(ROOT, a["rel"])
        res = fetch(a["url"], dest, sv.get("cl"))
        if res.get("code") == "CACHED":
            return  # already logged by the run that fetched it; keep the original GET record
        expect = EXPECT.get(os.path.splitext(a["rel"])[1].lower())
        ct_ok = (res.get("ct") or "").split(";")[0].strip() == expect if expect else None
        log(cat, {"category": cat, "entry": eid, "class": a["class"], "url": a["url"], "rel": a["rel"],
                  "http_status": res["code"], "content_type": res.get("ct"), "content_type_expected": expect,
                  "content_type_ok": ct_ok, "bytes": res["bytes"], "fetched": res["fetched"]})

    with concurrent.futures.ThreadPoolExecutor(max_workers=24) as ex:
        futs = [ex.submit(work, j) for j in uniq]
        for i, f in enumerate(concurrent.futures.as_completed(futs)):
            f.result()
            if (i + 1) % 200 == 0:
                print("done %d/%d files, %.2f GB" % (i + 1, len(uniq), bytes_done[0] / 1e9), flush=True)
    print("ALL DONE", dict(done_counter), "count", dict(written), "bytes", bytes_done[0], flush=True)

if __name__ == "__main__":
    main()
