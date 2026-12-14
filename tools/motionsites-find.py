#!/usr/bin/env python3
"""Sucht ein bestimmtes Design in der lokalen MotionSites-Sammlung.

Das ist der Einstieg, wenn jemand sagt "bau mir <Design-Name>": erst hier fragen,
nie blind suchen. Findet ueber ID, Titel, Teiltreffer und Volltext, sagt auch,
ob das Design existiert, ob es frei oder paid ist und ob es noch fehlt.

Aufruf: find.py "suchbegriff" [--base DIR] [--fulltext]
Exit 0 = mindestens ein Volltext-Treffer (baubar), 1 = nur Katalog-Treffer, 2 = nichts.
"""
import json, os, re, sys

BASE = "/workspace/motionsites"


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def norm(s):
    return re.sub(r"[^a-z0-9]+", "", s.lower())


def main():
    q = " ".join(a for a in sys.argv[1:] if not a.startswith("--")).strip()
    if not q:
        print("Aufruf: find.py \"suchbegriff\"")
        return 2
    base = arg("--base", BASE) or BASE
    nq = norm(q)

    cat = {}
    cpath = os.path.join(base, "catalog.json")
    if os.path.exists(cpath):
        for p in json.load(open(cpath)).get("prompts", []):
            cat[p["id"]] = p

    # 1) Katalog-Treffer (ID, Titel, Teilstring)
    cat_hits = []
    for pid, p in cat.items():
        if nq in norm(pid) or nq in norm(p.get("title", "")):
            cat_hits.append((pid, p.get("title"), p.get("is_free"), 100))
        elif nq and (nq in norm(pid) or norm(pid) in nq):
            cat_hits.append((pid, p.get("title"), p.get("is_free"), 60))

    # 2) Dateien in der Sammlung
    dirs = ["paid-prompts", "free-prompts", "extra-prompts", "paid-org", "late-prompts"]
    files = {}
    for d in dirs:
        p = os.path.join(base, d)
        if not os.path.isdir(p):
            continue
        for f in os.listdir(p):
            if f.endswith(".md") and f != "INDEX.md":
                files[f[:-3]] = os.path.join(p, f)

    found = {}
    for pid, title, free, score in cat_hits:
        found[pid] = {"id": pid, "title": title, "free": free,
                      "file": files.get(pid), "score": score, "via": "katalog"}
    for pid, path in files.items():
        if nq and (nq in norm(pid) or norm(pid) in nq):
            f = found.setdefault(pid, {"id": pid, "title": cat.get(pid, {}).get("title"),
                                       "free": cat.get(pid, {}).get("is_free"),
                                       "file": path, "score": 70, "via": "datei"})
            f["file"] = path

    # 3) Optional Volltextsuche
    if "--fulltext" in sys.argv:
        pat = re.compile(re.escape(q), re.I)
        for pid, path in files.items():
            if pid in found:
                continue
            try:
                txt = open(path, errors="ignore").read()
            except Exception:
                continue
            if pat.search(txt):
                found[pid] = {"id": pid, "title": cat.get(pid, {}).get("title"),
                              "free": cat.get(pid, {}).get("is_free"), "file": path,
                              "score": 40, "via": "volltext"}

    if not found:
        print(f"KEIN Treffer fuer \"{q}\".")
        print("Naechster Schritt: auf motionsites.ai suchen und die ID pruefen, "
              "oder fetch-free.py / harvest-mirrors.py nachziehen.")
        return 2

    res = sorted(found.values(), key=lambda r: -r["score"])
    baubar = [r for r in res if r["file"] and os.path.getsize(r["file"]) >= 150]
    for r in res:
        state = "VORHANDEN" if r in baubar else ("LEER/KURZ" if r["file"] else "FEHLT")
        herkunft = "" if not r["file"] else f" -> {r['file']}"
        art = "frei" if r["free"] else ("paid" if r["free"] is False else "?")
        print(f"{state:10s} {r['id']:24s} {str(r['title'])[:30]:30s} {art:5s} [{r['via']}]{herkunft}")

    print()
    if baubar:
        print(f"{len(baubar)} baubar. Datei direkt lesen, nicht neu holen.")
        return 0
    print("Katalog kennt das Design, aber der Volltext fehlt hier noch.")
    print("-> fetch-free.py (wenn frei) oder harvest-mirrors.py (wenn paid) laufen lassen.")
    return 1


if __name__ == "__main__":
    sys.exit(main())
