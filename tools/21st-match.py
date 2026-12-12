#!/usr/bin/env python3
"""Zuordnung mit Pfadwissen statt nur Dateinamen.

Ein Slug zaehlt als belegt, wenn er irgendwo im Pfad steht — als Datei
(`<slug>.tsx`) oder als Verzeichnis (`<slug>/index.tsx`, `.../ui/<slug>/...`).
Seitenmuell (page.tsx, layout.tsx) wird ausgeschlossen, sonst zaehlt jedes Repo
seine eigene Website mit.
"""
import json, os, re, sys, unicodedata

BASE = "/workspace/21st"
JUNK = {"page", "layout", "loading", "error", "not-found", "template", "route",
        "index", "globals", "sitemap", "robots"}


def norm(s):
    s = unicodedata.normalize("NFKD", s.lower())
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def main():
    pairs = {}
    for l in open(f"{BASE}/pairs.txt"):
        if "\t" in l:
            a, s = l.rstrip("\n").split("\t", 1)
            pairs.setdefault(a, set()).add(norm(s))
    print(f"{len(pairs)} Autoren, {sum(len(v) for v in pairs.values())} Slugs")

    hits = []
    for sub in ("sources-reg", "sources-gh", "sources", "sources-manual", "sources-reg2", "sources-agg", "sources-fuzzy"):
        root = f"{BASE}/{sub}"
        if not os.path.isdir(root):
            continue
        for author in os.listdir(root):
            if author not in pairs:
                continue
            adir = os.path.join(root, author)
            if not os.path.isdir(adir):
                continue
            for f in os.listdir(adir):
                fp = os.path.join(adir, f)
                if not os.path.isfile(fp) or not f.endswith((".tsx", ".jsx")):
                    continue
                stem = norm(f.rsplit(".", 1)[0])
                parts = [norm(p) for p in f.rsplit(".", 1)[0].split("__")]
                if stem in JUNK:
                    continue
                # direkter Dateiname (auch mit Autor-Praefix im Slug: "autor-slug")
                if stem in pairs[author] or any(
                        stem == a2 + "-" + s or stem.removeprefix(a2 + "-") == s
                        for a2, s in [(author, x) for x in pairs[author]]):
                    hits.append({"author": author, "slug": stem, "src": fp,
                                 "bytes": os.path.getsize(fp), "from": sub, "kind": "file"})
                    continue
                # Verzeichnis-Treffer: letzter Pfadbestandteil vor index/datei
                for p in parts:
                    if p in pairs[author]:
                        hits.append({"author": author, "slug": p, "src": fp,
                                     "bytes": os.path.getsize(fp), "from": sub,
                                     "kind": "dir"})
                        break
    seen = {}
    for h in hits:
        k = (h["author"], h["slug"])
        if k not in seen or h["bytes"] > seen[k]["bytes"]:
            seen[k] = h
    json.dump(list(seen.values()), open(f"{BASE}/work/matches.json", "w"), indent=1)
    print(f"belegte Paare: {len(seen)} von {sum(len(v) for v in pairs.values())}")
    per = {}
    for h in seen.values():
        per[h["from"]] = per.get(h["from"], 0) + 1
    print(per)


if __name__ == "__main__":
    sys.exit(main())
