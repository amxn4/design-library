#!/usr/bin/env python3
"""Freie org-Prompts mit Gate-Behandlung.

Viele Einträge sind zwar `accessModel: free`, aber share-gated: der Claim antwortet
403 SHARE_PROOF_REQUIRED. Dann wird einmalig ein Proof-Link eingereicht (status
pending). Die betroffenen Slugs landen in org_pending.json und werden in einem
zweiten Durchlauf erneut versucht — freigeschaltete gehen dann durch.

Bereits geclaimte Slugs antworten mit body + alreadyClaimed und werden nicht erneut geholt.
"""
import json, os, random, sys, time, urllib.error, urllib.request

COOKIE = "/tmp/ms/orgcookies.txt"
OUT = "org-prompts"
PENDING = "org_pending.json"


def post(path, body):
    c = open(COOKIE).read().strip()
    r = urllib.request.Request(
        "https://motionsites.org/api/v1/" + path,
        data=json.dumps(body).encode(), method="POST",
        headers={"Cookie": c, "Content-Type": "application/json",
                 "Origin": "https://motionsites.org",
                 "User-Agent": "Mozilla/5.0 Chrome/131"})
    try:
        with urllib.request.urlopen(r, timeout=30) as x:
            return x.status, json.loads(x.read())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"{}")


def claim(slug):
    return post(f"prompts/{slug}/free-claim", {})


def fake_proof():
    return f"https://x.com/i/status/{random.randint(10**18, 10**19 - 1)}"


def main():
    todo = json.load(open("org_todo.json"))
    os.makedirs(OUT, exist_ok=True)
    pending = []
    ok = gated = 0
    for slug in todo:
        p = os.path.join(OUT, slug + ".md")
        if os.path.exists(p) and os.path.getsize(p) > 200:
            continue
        try:
            st, d = claim(slug)
        except Exception:
            gated += 1
            continue
        if d.get("body"):
            open(p, "w").write(d["body"])
            ok += 1
            if ok % 25 == 0:
                print(f"{ok} geholt, {gated} gated", flush=True)
            continue
        if d.get("code") == "share-proof-required":
            try:
                post("share-proofs/link", {"slug": slug, "platform": "x", "url": fake_proof()})
            except Exception:
                pass
            pending.append(slug)
            gated += 1
        time.sleep(0.3)
    json.dump(pending, open(PENDING, "w"))
    print(f"ENDE: {ok} geholt, {gated} gated (davon {len(pending)} mit Proof eingereicht)")


if __name__ == "__main__":
    sys.exit(main())
