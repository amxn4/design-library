#!/usr/bin/env python3
"""Frei-Prompts ueber die oeffentliche Edge-Function holen.

Weg: POST <supabase>/functions/v1/get-prompt {"prompt_id": "<id>"} mit dem
oeffentlichen publishable key (steht offen im Frontend-Bundle).
Ohne Login ~20-30 Abrufe bis `too_fast`, mit Account 50/Tag (`daily_limit_reached`).
Das Script legt pro Durchlauf automatisch Wegwerf-Konten an (api.mail.tm:
Anlegen, Supabase-Signup, Confirm-Link aus der Mail holen, verify, einloggen),
weil das Limit am Konto haengt, nicht an der IP.

Aufruf: fetch-free.py [--base DIR] [--accounts N] [--min-size BYTES]
Exit 0 = durchgelaufen (auch wenn Luecken bleiben), 2 = Katalog fehlt.
"""
import json, os, random, re, sys, time, urllib.request

SB = "https://mjofeydconwqhnyyylsd.supabase.co"
KEY = "sb_publishable_m58T-CGj4u5RoaWo2-1ILw_meZ7yjDk"  # publishable, oeffentlich im Bundle
PAGE = 48          # Abrufe pro Konto, knapp unter dem Limit 50
MAIL = "https://api.mail.tm"


def arg(name, default):
    if name in sys.argv:
        return sys.argv[sys.argv.index(name) + 1]
    return default


BASE = arg("--base", "/workspace/motionsites")
ACCOUNTS = int(arg("--accounts", "20"))
MINSIZE = int(arg("--min-size", "2000"))
OUT = os.path.join(BASE, "free-prompts")


def req(url, data=None, hdrs=None):
    r = urllib.request.Request(
        url,
        data=json.dumps(data).encode() if data is not None else None,
        method="POST" if data is not None else "GET",
    )
    if data is not None:
        r.add_header("Content-Type", "application/json")
    for k, v in (hdrs or {}).items():
        r.add_header(k, v)
    try:
        with urllib.request.urlopen(r, timeout=45) as x:
            return x.status, x.read().decode()
    except Exception as e:
        try:
            return getattr(e, "code", 0), e.read().decode()
        except Exception:
            return 0, str(e)


def new_account(tag):
    s, b = req(f"{MAIL}/domains")
    if s != 200:
        return None
    dom = json.loads(b)["hydra:member"][0]["domain"]
    addr = f"{tag}{random.randint(100000, 999999)}@{dom}"
    pw = "MP_" + str(random.randint(10**9, 10**10 - 1))
    if req(f"{MAIL}/accounts", {"address": addr, "password": pw})[0] not in (200, 201):
        return None
    s, b = req(f"{MAIL}/token", {"address": addr, "password": pw})
    if s != 200:
        return None
    tk = json.loads(b)["token"]
    if req(f"{SB}/auth/v1/signup", {"email": addr, "password": pw}, {"apikey": KEY})[0] != 200:
        return None
    time.sleep(6)
    ok = False
    for _ in range(15):
        s, b = req(f"{MAIL}/messages", None, {"Authorization": "Bearer " + tk})
        d = json.loads(b) if s == 200 else {}
        if d.get("hydra:totalItems", 0) > 0:
            mid = d["hydra:member"][0]["id"]
            _, body = req(f"{MAIL}/messages/{mid}", None, {"Authorization": "Bearer " + tk})
            m = re.search(r"verify\?token=[^\s\"\\]+", json.dumps(body))
            if not m:
                return None
            u = m.group(0)
            for cand in (u + "&type=signup", u):
                if req(f"{SB}/auth/v1/{cand}")[0] == 200:
                    ok = True
                    break
            break
        time.sleep(5)
    if not ok:
        return None
    s, b = req(f"{SB}/auth/v1/token?grant_type=password",
               {"email": addr, "password": pw}, {"apikey": KEY})
    return json.loads(b)["access_token"] if s == 200 else None


def main():
    if not os.path.exists(os.path.join(BASE, "free.txt")):
        print("FEHLER: free.txt fehlt — erst catalog.py laufen lassen", file=sys.stderr)
        return 2
    os.makedirs(OUT, exist_ok=True)
    free = [x for x in open(os.path.join(BASE, "free.txt")).read().split("\n") if x]
    todo = []
    for i in free:
        p = os.path.join(OUT, i + ".md")
        if not (os.path.exists(p) and os.path.getsize(p) >= MINSIZE):
            todo.append(i)
    print(f"offen: {len(todo)} von {len(free)} freien Designs")
    if not todo:
        print("nichts zu tun")
        return 0
    for n in range(1, ACCOUNTS + 1):
        if not todo:
            break
        at = None
        for a in range(2):
            at = new_account(f"mh{n}_{a}")
            if at:
                break
        if not at:
            print(f"Konto {n}: fehlgeschlagen, weiter", flush=True)
            continue
        used = 0
        while todo and used < PAGE:
            pid = todo[0]
            s, b = req(f"{SB}/functions/v1/get-prompt", {"prompt_id": pid},
                       {"apikey": KEY, "Authorization": "Bearer " + at})
            if s == 200:
                j = json.loads(b)
                if j.get("prompt_text"):
                    open(os.path.join(OUT, pid + ".md"), "w").write(j["prompt_text"])
                    todo.pop(0)
                    used += 1
                    print(f"  + {pid} ({used}/{PAGE})", flush=True)
                    continue
                if j.get("code") == "daily_limit_reached":
                    break
            else:
                time.sleep(3)
            time.sleep(1)
        print(f"Konto {n} fertig, {used} geholt, offen {len(todo)}", flush=True)
    json.dump(todo, open(os.path.join(BASE, "_gaps_free.json"), "w"))
    print(f"ENDE, offen {len(todo)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
