#!/usr/bin/env python3
"""Deckungsmessung: welche Katalog-IDs liegen als Volltext vor?

Zaehlt nur Dateien >= MINSIZE Bytes. Trennt frei/paid, damit die Zahlen ehrlich bleiben.
Exit 0 immer, ausser der Katalog fehlt.
"""
import json, os, sys

MINSIZE = int(os.environ.get("MIN_SIZE", "150"))
BASE = os.environ.get("MS_BASE", "/workspace/motionsites")
DIRS = ["free-prompts", "paid-prompts", "extra-prompts", "paid-org", "late-prompts"]


def main():
    free = [x for x in open(f"{BASE}/free.txt").read().split("\n") if x]
    paid = [x for x in open(f"{BASE}/paid.txt").read().split("\n") if x]
    have = {}
    for d in DIRS:
        p = os.path.join(BASE, d)
        if not os.path.isdir(p):
            continue
        for f in os.listdir(p):
            if not f.endswith(".md") or f == "INDEX.md":
                continue
            fp = os.path.join(p, f)
            if os.path.getsize(fp) >= MINSIZE:
                have[f[:-3]] = d
    fh = [i for i in free if i in have]
    ph = [i for i in paid if i in have]
    tot = len(free) + len(paid)
    print(f"frei  : {len(fh):4d} / {len(free)}")
    print(f"paid  : {len(ph):4d} / {len(paid)}")
    print(f"GESAMT: {len(fh)+len(ph):4d} / {tot}  ({100*(len(fh)+len(ph))/tot:.1f} %)")
    gaps = [i for i in paid if i not in have]
    json.dump(gaps, open(f"{BASE}/_gaps_paid.json", "w"))
    fg = [i for i in free if i not in have]
    json.dump(fg, open(f"{BASE}/_gaps_free.json", "w"))
    print(f"offene paid-Luecken: {len(gaps)} (in _gaps_paid.json)")
    print(f"offene frei-Luecken: {len(fg)} (in _gaps_free.json)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
