#!/usr/bin/env python3
"""Holt den Live-Katalog von motionsites.ai und trennt frei/paid.

Ausgabe: <ziel>/catalog.json (Roh), <ziel>/free.txt, <ziel>/paid.txt
Der Katalog ist oeffentlich (kein Login, kein Key) und dient als Wahrheitsquelle
fuer "welche Designs existieren ueberhaupt". Ohne ihn ist keine Deckungsmessung moeglich.
"""
import json, os, sys, urllib.request

URL = "https://motionsites.ai/api/home-catalog"


def main():
    ziel = sys.argv[1] if len(sys.argv) > 1 else "/workspace/motionsites"
    os.makedirs(ziel, exist_ok=True)
    req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        raw = r.read().decode()
    d = json.loads(raw)
    prompts = d.get("prompts") or []
    if not prompts:
        print("FEHLER: Katalog leer oder Format geaendert", file=sys.stderr)
        return 1
    open(os.path.join(ziel, "catalog.json"), "w").write(raw)
    free = [p["id"] for p in prompts if p.get("is_free")]
    paid = [p["id"] for p in prompts if not p.get("is_free")]
    open(os.path.join(ziel, "free.txt"), "w").write("\n".join(free))
    open(os.path.join(ziel, "paid.txt"), "w").write("\n".join(paid))
    print(f"Katalog: {len(prompts)} Designs | frei {len(free)} | paid {len(paid)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
