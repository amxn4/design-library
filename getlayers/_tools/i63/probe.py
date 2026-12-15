import json, time, urllib.request, urllib.error
BASE = "https://www.getlayers.ai"
ACT = {
    "compose":  "4044e30ed45cc38d35d88a503444ab98db19be293e",
    "bg":       "703c9e41921a8e565819b12faabf10d3609e1b3f04",
    "grad":     "60e5ddfe2fe0289480b9fafd8e6cc22d9fba3da36f",
    "dl":       "609da789edf6a178c9da6186ef8c48ff284069c58b",
    "scenevar": "40b812057f3964659dba1d961334c9938acb820cf2",
    "gradcard": "40857e811f86ebf1af877ab79e8fc5545aca4ef4ff",
    "gradvar":  "40b01f90dafe4e034c79e95aa27a4e26bbd7b2704d",
    "gradpal":  "402666cd26ebb3e0b8b45862fea05d4e5ac669f3fb",
    "gradgroups":"7f2502dd44bd9b13d8d2b9cf7129706e00030d74a7",
    "scenepp":  "404efe86ed938d44427c9146e655d0c910c437a637",
    "quota":    "4010131df2db40eb1e6dd44a4749930a26c63e8ff4",
    "search":   "4090fc94cd3d280b47d9fc0c3047ba2b7a0c8a5ec0",
}
FP = "Europe/Berlin|1920x1080x24|de-DE,de,en|Linux x86_64|8|8"

def post(action, route, body, extra_headers=None, timeout=45, cookies=None):
    h = {"Next-Action": ACT[action], "content-type": "text/plain;charset=UTF-8",
         "accept": "text/x-component", "Origin": BASE, "Referer": BASE + route,
         "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
         "Accept-Language": "de-DE,de;q=0.9,en;q=0.8"}
    if extra_headers: h.update(extra_headers)
    if cookies: h["Cookie"] = cookies
    data = body if isinstance(body, bytes) else (body if isinstance(body, str) else json.dumps(body)).encode()
    req = urllib.request.Request(BASE + route, data=data, headers=h, method="POST")
    t0 = time.time(); status=None; hdrs={}; raw=b""
    try:
        resp = urllib.request.urlopen(req, timeout=timeout)
        status = resp.status; raw = resp.read(); hdrs = dict(resp.headers)
    except urllib.error.HTTPError as e:
        status = e.code; raw = e.read(); hdrs = dict(e.headers)
    dt = time.time() - t0
    txt = raw.decode("utf-8", "replace"); result=None
    for line in txt.split("\n"):
        if line.startswith("1:"):
            try: result = json.loads(line[2:])
            except Exception: result = line[2:][:500]
            break
    return {"status": status, "bytes": len(raw), "secs": round(dt,2),
            "ctype": hdrs.get("content-type") or hdrs.get("Content-Type"), "action": action, "route": route,
            "body_sent": data.decode("utf-8","replace") if len(data)<400 else data[:400].decode("utf-8","replace"),
            "result": result, "raw": raw}

def summ(r):
    res = r["result"]
    if isinstance(res, dict) and "_apiError" in res:
        e=res["_apiError"]; return '{} {} -> HTTP {} ERR {}: {}'.format(r["action"],r["route"],r["status"],e.get("code"),e.get("message"))
    if isinstance(res, dict) and "prompt" in res:
        p=res["prompt"]; return '{} {} -> HTTP {} PROMPT len={} : {}'.format(r["action"],r["route"],r["status"],len(p) if isinstance(p,str) else "?",str(p)[:200])
    if isinstance(res, list):
        return '{} {} -> HTTP {} LIST len={} first={}'.format(r["action"],r["route"],r["status"],len(res),str(res[:1])[:200])
    if res is None:
        return '{} {} -> HTTP {} NULL'.format(r["action"],r["route"],r["status"])
    return '{} {} -> HTTP {} OTHER {}'.format(r["action"],r["route"],r["status"],str(res)[:250])
