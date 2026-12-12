#!/usr/bin/env python3
"""Paid-Prompt-Volltexte aus oeffentlichen GitHub-Mirrors holen.

Die Prompts liegen dort als .txt in data/catalog-text/ (Repo A) bzw. als JSON mit
Feld prompt_text (Repo B). Beide Repos sind MIT/Unlicense.

Qualitaetsgate zweistufig, weil ein stumpfes Marker-Gate echte Prosa-Prompts toetet:
  Stufe 1 (Pflicht): >= MINSIZE Bytes
  Stufe 2 (Treffer): >= 3 von 5 Markern ODER (>= 2 Label-Zeilen UND imperativer Start)
Aussortiertes geht nach <base>/paid-suspect, nicht in den Muell.

Aufruf: harvest-mirrors.py [--base DIR]
Exit 0 = durchgelaufen.
"""
import json, os, re, subprocess, sys

REPOS = [
    "chenjun198711/MotionSites-Prompts-Free",   # MIT, data/catalog-text/*.txt
    "xianxian-sensen/motionsites-prompts",      # Unlicense, JSON mit prompt_text
]
MINSIZE = 150
MARKERS = [
    r"(?i)font|typeface|googleapis",
    r"#[0-9a-fA-F]{3,8}|rgba?\(|hsl\(",
    r"^(##+|###)\s|\b(section|layout|navbar|hero|footer)\b",
    r"(?i)react|tailwind|shadcn|framer",
    r"@layer|backdrop-filter|\bpx-\d|\bbg-\w|clamp\(",
]
IMPERATIVE = re.compile(
    r"^(build|create|design|make|develop|craft|implement|write|construct)\b", re.I)
LABEL = re.compile(r"^\s*([A-Z][A-Za-z /&-]{2,30}):")
HTML_HINT = re.compile(r"(?i)<!doctype html|<html|<body")


def arg(name, default):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def sh(*cmd, cwd=None):
    return subprocess.run(cmd, cwd=cwd, capture_output=True, text=True)


def classify(text):
    """-> ('ok' | 'suspect:grund')"""
    if len(text) < MINSIZE:
        return "suspect:klein"
    if HTML_HINT.search(text[:400]) and text.count("<div") > 12:
        return "suspect:html-artefakt"
    hits = sum(1 for m in MARKERS if re.search(m, text, re.M))
    if hits >= 3:
        return "ok"
    labels = sum(1 for line in text.split("\n")[:80] if LABEL.match(line))
    if labels >= 2 and IMPERATIVE.match(text.strip()):
        return "ok"
    return "suspect:zu-wenig-marker"


def main():
    base = arg("--base", "/workspace/motionsites")
    paid = set(x for x in open(os.path.join(base, "paid.txt")).read().split("\n") if x)
    ok_dir = os.path.join(base, "paid-prompts")
    sus_dir = os.path.join(base, "paid-suspect")
    extra_dir = os.path.join(base, "extra-prompts")
    for d in (ok_dir, sus_dir, extra_dir):
        os.makedirs(d, exist_ok=True)

    work = os.path.join(base, "_repos")
    os.makedirs(work, exist_ok=True)
    placed = 0
    for repo in REPOS:
        name = repo.split("/")[1]
        dest = os.path.join(work, name)
        if not os.path.isdir(dest):
            r = sh("git", "clone", "--depth", "1", "--filter=blob:none", "--sparse",
                   f"https://github.com/{repo}.git", dest)
            if r.returncode != 0:
                print(f"clone {repo} fehlgeschlagen: {r.stderr.strip()[:120]}")
                continue
            sh("git", "sparse-checkout", "set", "data/catalog-text", cwd=dest)
        # Quellen: txt-Baum und (falls vorhanden) JSON-Felder
        items = {}
        txtdir = os.path.join(dest, "data", "catalog-text")
        if os.path.isdir(txtdir):
            for f in os.listdir(txtdir):
                if f.endswith(".txt"):
                    items[f[:-4]] = open(os.path.join(txtdir, f), errors="ignore").read()
        for jf in ("motionsites_all_prompts.json", "motionsites_premium_prompts.json",
                   "prompts-full.json"):
            p = os.path.join(dest, jf)
            if os.path.exists(p):
                try:
                    arr = json.load(open(p))
                except Exception:
                    continue
                for row in arr if isinstance(arr, list) else []:
                    i = row.get("id") or row.get("slug")
                    t = row.get("prompt_text") or row.get("prompt")
                    if i and t:
                        items.setdefault(i, t)
        print(f"{repo}: {len(items)} Texte im Mirror")
        for i, text in items.items():
            verdict = classify(text)
            if verdict == "ok":
                target = ok_dir if i in paid else extra_dir
            else:
                target = sus_dir
            fp = os.path.join(target, i + ".md")
            if not os.path.exists(fp) or os.path.getsize(fp) < len(text):
                open(fp, "w").write(text)
            placed += 1
    print(f"verarbeitet: {placed} Texte -> {ok_dir} / {extra_dir} / {sus_dir}")
    print(f"in paid-prompts: {len([f for f in os.listdir(ok_dir) if f.endswith('.md')])}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
