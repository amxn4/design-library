import json, probe, os
FP=probe.FP
def T(label, action, route, body):
    try:
        r = probe.post(action, route, body)
        print("[%-30s] %-9s %-22s -> HTTP %s %s" % (label, action, route, r["status"], probe.summ(r).split('-> ',1)[-1]))
        open("logs/%s.txt"%label,"wb").write(r["raw"] or b"")
        return r
    except Exception as e:
        print("[%-30s] EXC %s %s"%(label,type(e).__name__,e))

# ---- route/action confusion ----
# compose action posted to /gradients route, gradient id
T("CF1_compose_on_grad_route","compose","/gradients",json.dumps([{"layerId":"tress","uiTemplateKey":None,"clientSignals":FP}]))
# gradient action posted on /layer route w/ gradient id
T("CF2_grad_on_layer_route","grad","/layer/tress",json.dumps(["tress",{"uiTheme":"dark","clientSignals":FP,"params":{"colors":{},"values":{}}}]))
# gradient action posted with a TEMPLATE free id
T("CF3_grad_tmplid_free","grad","/gradients",json.dumps(["soda",{"uiTheme":"dark","clientSignals":FP,"params":{"colors":{},"values":{}}}]))
# gradient action with a PREMIUM template id
T("CF4_grad_tmplid_prem","grad","/gradients",json.dumps(["relay",{"uiTheme":"dark","clientSignals":FP,"params":{"colors":{},"values":{}}}]))
# compose action with a FREE gradient id (soffit) -> would it bypass gradient gate?
T("CF5_compose_gradid_free","compose","/layer/soffit",json.dumps([{"layerId":"soffit","uiTemplateKey":None,"clientSignals":FP}]))
# compose action with a PREMIUM gradient id (tress)
T("CF6_compose_gradid_prem","compose","/layer/tress",json.dumps([{"layerId":"tress","uiTemplateKey":None,"clientSignals":FP}]))
# bg action with a template id
T("CF7_bg_tmplid_free","bg","/layer/soda",json.dumps(["soda",{"uiTemplateKey":None,"uiTheme":None},FP]))
T("CF8_bg_tmplid_prem","bg","/layer/relay",json.dumps(["relay",{"uiTemplateKey":None,"uiTheme":None},FP]))
# gradient prompt with a variant id (soffit-001)
T("CF9_grad_variantid_free","grad","/gradients",json.dumps(["soffit-001",{"uiTheme":"dark","clientSignals":FP,"params":{"colors":{},"values":{}}}]))
T("CF10_grad_variantid_prem","grad","/gradients",json.dumps(["tress-001",{"uiTheme":"dark","clientSignals":FP,"params":{"colors":{},"values":{}}}]))
# compose with case-variant of premium id (RELAY upper)
T("CF11_upper_prem","compose","/layer/RELAY",json.dumps([{"layerId":"RELAY","uiTemplateKey":None,"clientSignals":FP}]))
# compose with trailing space
T("CF12_space_prem","compose","/layer/relay ",json.dumps([{"layerId":"relay ","uiTemplateKey":None,"clientSignals":FP}]))
