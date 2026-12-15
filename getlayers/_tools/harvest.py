#!/usr/bin/env python3
"""GetLayers inventory harvester (anonymous).
Produces /workspace/getlayers-rip/_inventory/<category>.json with every live entry
(id, title, tier, all metadata fields from the payload) plus authoritative live counts.
Gradients are paged through getGradientGroupsAction. Action IDs are re-extracted live.
"""
import json, os, re, time
import urllib.request

BASE = "https://www.getlayers.ai"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "raw"); INV = os.path.join(ROOT, "_inventory"); LOG = os.path.join(ROOT, "logs")
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
CATS = ["templates", "3d-scenes", "sections", "backgrounds", "gradients", "tools"]
CATKEY = {"templates": "template", "3d-scenes": "3d_scene", "sections": "section", "backgrounds": "background"}


def req(url, data=None, headers=None, timeout=45):
    h = {"User-Agent": UA, "Accept": "text/html", "Accept-Language": "en-US,en;q=0.9"}
    h.update(headers or {})
    body = data.encode() if isinstance(data, str) else data
    r = urllib.request.Request(url, data=body, headers=h)
    with urllib.request.urlopen(r, timeout=timeout) as resp:
        return resp.status, resp.read().decode("utf-8", "replace")


def flight_decode(html):
    segs = re.findall(r'self\.__next_f\.push\(\[1,"(.*?)"\]\)</script>', html, flags=re.S)
    return "".join(segs).encode().decode("unicode_escape", "replace")


def json_objects(txt):
    dec = json.JSONDecoder(); out = []; seen = set()
    for m in re.finditer(r'\{"id":"[A-Za-z0-9._-]{1,80}","title":', txt):
        try:
            o, _ = dec.raw_decode(txt[m.start():])
        except Exception:
            continue
        if not isinstance(o, dict) or "id" not in o or o["id"] in seen:
            continue
        seen.add(o["id"]); out.append(o)
    return out


def action_ids():
    chunk_re = re.compile(r'/_next/static/chunks/[A-Za-z0-9._~-]+\.js')
    chunks = set()
    for p in ["/", "/templates", "/3d-scenes", "/sections", "/backgrounds", "/gradients", "/tools"]:
        try:
            st, html = req(BASE + p)
        except Exception as e:
            print("chunk scan fail", p, e); continue
        chunks.update(chunk_re.findall(html))
    pairs = {}
    os.makedirs(os.path.join(ROOT, "js"), exist_ok=True)
    for c in sorted(chunks):
        fn = os.path.join(ROOT, "js", c.rsplit("/", 1)[-1])
        if not os.path.exists(fn):
            try:
                st, js = req(BASE + c, headers={"Accept": "*/*"})
            except Exception:
                continue
            open(fn, "w", encoding="utf-8", errors="replace").write(js)
        else:
            js = open(fn, encoding="utf-8", errors="replace").read()
        for m in re.finditer(r'createServerReference\)\("([0-9a-f]{40,42})"[^)]{0,220}?"([A-Za-z0-9_]+)"\)', js):
            pairs.setdefault(m.group(2), m.group(1))
    return pairs, len(chunks)


def search_totals(aid):
    st, body = req(BASE + "/", data='["a"]', headers={
        "Next-Action": aid, "content-type": "text/plain;charset=UTF-8",
        "accept": "text/x-component", "Origin": BASE, "Referer": BASE + "/"})
    obj = json.loads(body.split("1:", 1)[1])
    return {g["key"]: g["total"] for g in obj["groups"]}


def harvest_html(cat):
    fn = os.path.join(RAW, "live_%s.html" % cat)
    if not os.path.exists(fn):
        st, html = req(BASE + "/" + cat)
        open(fn, "w", encoding="utf-8", errors="replace").write(html)
    html = open(fn, encoding="utf-8", errors="replace").read()
    return [i for i in json_objects(flight_decode(html)) if i.get("category") == CATKEY[cat]]


def harvest_tools():
    html = open(os.path.join(RAW, "live_tools.html"), encoding="utf-8", errors="replace").read()
    out = {}
    for m in re.finditer(r'<a class="tmos-tile" href="/tools/([a-z0-9-]+)"><img', html):
        slug = m.group(1); after = html[m.end():m.end() + 2200]
        lab = re.search(r'tmos-label">([^<]+)<', after)
        prev = re.search(r'tool-previews%2F([^&]+)', after)
        out.setdefault(slug, {"id": slug, "category": "tool", "slug": slug, "title": lab.group(1) if lab else None,
                              "previewPoster": "/tool-previews/" + prev.group(1) if prev else None})
    return list(out.values())


def harvest_gradients(aid):
    out = {}; meta = {}
    for tier in ["", "Premium", "Free"]:
        page = 1
        while page <= 60:
            payload = json.dumps([{"natures": [], "q": "", "tier": tier, "page": page}])
            st, body = req(BASE + "/gradients", data=payload, headers={
                "Next-Action": aid, "content-type": "text/plain;charset=UTF-8",
                "accept": "text/x-component", "Origin": BASE, "Referer": BASE + "/gradients"})
            obj = json.loads(body.split("1:", 1)[1])
            meta[tier or "all"] = {k: obj.get(k) for k in ("page", "pageSize", "total", "totalGradients", "hasMore")}
            for it in obj.get("items", []):
                out.setdefault(it["id"], it)
            if not obj.get("hasMore") or not obj.get("items"):
                break
            page += 1; time.sleep(0.4)
    return list(out.values()), meta


def main():
    os.makedirs(INV, exist_ok=True); os.makedirs(LOG, exist_ok=True)
    pairs, nchunks = action_ids()
    json.dump(pairs, open(os.path.join(LOG, "action_ids_live.json"), "w"), indent=1)
    print("live chunks scanned:", nchunks, "actions:", len(pairs))
    counts = search_totals(pairs["searchLibraryAction"]) if "searchLibraryAction" in pairs else {}
    print("authoritative totals:", counts)
    summary = {"totals": counts, "action_ids": pairs, "categories": {}}
    for cat in CATS:
        if cat == "gradients":
            items, meta = harvest_gradients(pairs["getGradientGroupsAction"])
            summary["categories"][cat] = {"live_count": len(items), "meta": meta}
        elif cat == "tools":
            items = harvest_tools(); summary["categories"][cat] = {"live_count": len(items)}
        else:
            items = harvest_html(cat); summary["categories"][cat] = {"live_count": len(items)}
        json.dump(items, open(os.path.join(INV, cat + ".json"), "w"), ensure_ascii=False, indent=1)
        print(cat, "inventory", len(items), "search_total", counts.get(CATKEY.get(cat, cat)))
    json.dump(summary, open(os.path.join(INV, "_summary.json"), "w"), indent=1, ensure_ascii=False)


if __name__ == "__main__":
    main()
