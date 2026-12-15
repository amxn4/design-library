import json, probe, os, urllib.request
FP=probe.FP
def T(label, action, route, body, cookies=None, hdrs=None):
    try:
        r = probe.post(action, route, body, extra_headers=hdrs, cookies=cookies)
        print("[%-30s] %-7s -> HTTP %s %s" % (label, action, r["status"], probe.summ(r).split('-> ',1)[-1]))
        open("logs/%s.txt"%label,"wb").write(r["raw"] or b"")
        return r
    except Exception as e:
        print("[%-30s] EXC %s %s"%(label,type(e).__name__,e))

# ---- tier override injection in body ----
T("O1_compose_tier","compose","/layer/relay",json.dumps([{"layerId":"relay","uiTemplateKey":None,"clientSignals":FP,"tier":"Free"}]))
T("O2_compose_isPremium", "compose","/layer/relay",json.dumps([{"layerId":"relay","uiTemplateKey":None,"clientSignals":FP,"isPremium":False,"plan":"free"}]))
T("O3_compose_onlyid","compose","/layer/relay",json.dumps([{"layerId":"relay"}]))
T("O4_compose_numid","compose","/layer/relay",json.dumps([{"layerId":123,"uiTemplateKey":None,"clientSignals":FP}]))
T("O5_grad_tier_free","grad","/gradients",json.dumps(["tress",{"uiTheme":"dark","clientSignals":FP,"tier":"Free","params":{"colors":{},"values":{}}}]))
T("O6_grad_flat","grad","/gradients",json.dumps(["tress",{"tier":"Free"},{"uiTheme":"dark","clientSignals":FP,"params":{"colors":{},"values":{}}}]))
T("O7_bg_tier_free","bg","/layer/violet-bloom-cap",json.dumps(["violet-bloom-cap",{"uiTemplateKey":None,"uiTheme":None,"tier":"Free"},FP]))
T("O8_dl_kind","dl","/layer/relay",json.dumps(["relay",FP,{"kind":"prompt"}]))
T("O9_dl_extra_obj","dl","/layer/relay",json.dumps(["relay",FP,"prompt"]))

# ---- fresh session: GET page to collect cookies, then POST ----
print("\n=== fresh session (cookie jar) ===")
import http.cookiejar
cj = http.cookiejar.CookieJar()
op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
try:
    op.open(urllib.request.Request("https://www.getlayers.ai/layer/soda", headers={"User-Agent":"Mozilla/5.0"}), timeout=30).read()
    ck = "; ".join("%s=%s"%(c.name,c.value) for c in cj)
    print("cookies:", ck[:300])
    r = probe.post("compose","/layer/soda",json.dumps([{"layerId":"soda","uiTemplateKey":None,"clientSignals":FP}]), cookies=ck)
    print("[fresh-session compose] ->", r["status"], probe.summ(r).split('-> ',1)[-1])
    open("logs/fresh_session.txt","wb").write(r["raw"] or b"")
except Exception as e:
    print("fresh session EXC", type(e).__name__, e)
