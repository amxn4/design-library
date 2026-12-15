#!/usr/bin/env python3
"""Build per-category manifest.json from _inventory/*.json + _tools/assetmap.json + _dl/results_*.jsonl."""
import json, os, collections, datetime

ROOT = "/workspace/getlayers-rip"
DL = os.path.join(ROOT, "_dl")
INV = os.path.join(ROOT, "_inventory")
CATS = [("templates", "templates.json"), ("3d-scenes", "3d-scenes.json"), ("sections", "sections.json"),
        ("backgrounds", "backgrounds.json"), ("gradients", "gradients.json")]
META = ["id", "title", "category", "tags", "stack", "tier", "description", "tone", "mood", "createdAt",
        "typeTags", "keywords", "likes", "likesCount", "mediaType", "nature", "family", "hues",
        "shaderHash", "variantCount", "hasFigma", "figmaPreview", "sceneLive", "controller",
        "optimizationReport", "stackPreview", "sourceUrl"]

def load_results(cat):
    d = {}
    p = os.path.join(DL, "results_%s.jsonl" % cat)
    if not os.path.exists(p):
        return d
    for line in open(p):
        line = line.strip()
        if not line:
            continue
        try:
            r = json.loads(line)
        except Exception:
            continue
        d[(r.get("entry"), r["url"])] = r
    return d

def main():
    amap = json.load(open(os.path.join(ROOT, "_tools", "assetmap.json")))
    grand = {}
    for cat, fn in CATS:
        entries = json.load(open(os.path.join(INV, fn)))
        res = load_results(cat)
        ent_assets = {}
        for ent in amap:
            if ent["category"] == cat:
                ent_assets[ent["id"]] = ent["assets"]
        out_entries = []
        summary = collections.Counter()
        failures = []
        for e in entries:
            row = {k: e.get(k) for k in META if k in e}
            row.setdefault("sourceUrl", "https://www.getlayers.ai/layer/%s" % e["id"])
            assets = []
            for a in ent_assets.get(e["id"], []):
                r = res.get((e["id"], a["url"])) or {}
                st = r.get("http_status")
                try:
                    st = int(st)
                except (TypeError, ValueError):
                    pass
                rel_from_root = a["rel"]
                rel_from_manifest = rel_from_root[len(cat) + 1:] if rel_from_root.startswith(cat + "/") else rel_from_root
                item = {"class": a["class"], "url": a["url"],
                        "path": rel_from_manifest, "path_from_root": rel_from_root,
                        "http_status": st,
                        "content_type": r.get("content_type"),
                        "content_type_expected": r.get("content_type_expected"),
                        "content_type_ok": r.get("content_type_ok"),
                        "bytes": r.get("bytes")}
                if "variant_id" in a:
                    item["variant_id"] = a["variant_id"]
                if not r:
                    item["missing_record"] = True
                    summary["no_record"] += 1
                    failures.append({"entry": e["id"], "reason": "no download record", "url": a["url"]})
                elif st != 200:
                    summary["http_%s" % st] += 1
                    failures.append({"entry": e["id"], "status": st, "class": a["class"], "url": a["url"],
                                     "content_type": r.get("content_type")})
                else:
                    summary["ok"] += 1
                    if r.get("content_type_ok") is False:
                        summary["ct_mismatch"] += 1
                assets.append(item)
            row["assets"] = assets
            row["asset_count"] = len(assets)
            row["prompt"] = None
            row["prompt_status"] = "pending-merge"
            out_entries.append(row)
        manifest = {
            "category": cat,
            "source": "https://www.getlayers.ai/%s (anonymous, no login/payment)" % cat,
            "generated_at": datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ"),
            "counts": {"live_total": len(entries), "entries_in_manifest": len(out_entries),
                       "asset_refs": sum(len(x["assets"]) for x in out_entries)},
            "asset_verification": {
                "http_200": summary.get("ok", 0),
                "http_404": summary.get("http_404", 0),
                "http_status_other": {k: v for k, v in summary.items() if k not in ("ok", "http_404", "ct_mismatch", "no_record")},
                "content_type_mismatch": summary.get("ct_mismatch", 0),
                "no_record": summary.get("no_record", 0),
                "failures": failures,
                "method": "each URL was HEAD-probed first (survey.json) then downloaded with GET; http_status/content_type/bytes are from the GET that produced the local file",
            },
            "path_conventions": {
                "path": "relative to this manifest.json's directory (e.g. assets/foo.webp)",
                "path_from_root": "relative to /workspace/getlayers-rip",
                "files_root": "/workspace/getlayers-rip/%s/assets/" % cat,
            },
            "prompt_field_note": "prompt text is harvested by the separate prompt intents and merged; prompt_status=pending-merge until then.",
            "entries": out_entries,
        }
        path = os.path.join(ROOT, cat, "manifest.json")
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w") as f:
            json.dump(manifest, f, indent=1)
        grand[cat] = {"entries": len(out_entries), "assets": manifest["counts"]["asset_refs"],
                      "ok": summary.get("ok", 0), "404": summary.get("http_404", 0),
                      "other": {k: v for k, v in summary.items() if k not in ("ok", "http_404", "ct_mismatch", "no_record")},
                      "ct_mismatch": summary.get("ct_mismatch", 0)}
        print("%-11s entries=%3d assets=%4d ok=%4d 404=%2d other=%s ct_mismatch=%d" % (
            cat, len(out_entries), manifest["counts"]["asset_refs"], summary.get("ok", 0),
            summary.get("http_404", 0), grand[cat]["other"], summary.get("ct_mismatch", 0)))
    json.dump(grand, open(os.path.join(DL, "manifest_summary.json"), "w"), indent=1)

if __name__ == "__main__":
    main()
