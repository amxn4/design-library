import json, probe, os
FP=probe.FP
def T(label, action, route, body):
    try:
        r = probe.post(action, route, body)
        print("[%-26s] %-7s -> HTTP %s %s" % (label, action, r["status"], probe.summ(r).split('-> ',1)[-1]))
        open("logs/%s.txt"%label,"wb").write(r["raw"] or b"")
        return r
    except Exception as e:
        print("[%-26s] EXC %s %s"%(label,type(e).__name__,e))

# quota variants
T("Q1_quota_empty", "quota", "/", "[]")
T("Q2_quota_fp", "quota", "/", json.dumps([FP]))
T("Q3_quota_obj", "quota", "/", json.dumps({"clientSignals":FP}))
# compose with an explicit uiTemplateKey on premium (maybe key gates differently)
T("U1_relay_tplkey", "compose", "/layer/relay", json.dumps([{"layerId":"relay","uiTemplateKey":"hero-a","uiTheme":"dark","clientSignals":FP}]))
# compose free layer listed as background id (cross category)
T("U2_compose_bgid", "compose", "/layer/violet-bloom-cap", json.dumps([{"layerId":"violet-bloom-cap","uiTemplateKey":None,"clientSignals":FP}]))
