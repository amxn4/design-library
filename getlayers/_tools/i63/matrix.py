import json, probe, os, sys
os.makedirs("logs", exist_ok=True)
FP = probe.FP
R = []
def T(label, action, route, body, cookies=None, hdrs=None):
    try:
        r = probe.post(action, route, body, extra_headers=hdrs, cookies=cookies)
        s = probe.summ(r)
        R.append((label, s, r["result"]))
        open("logs/%s.txt"%label.replace("/","_").replace(" ","_"), "wb").write(r["raw"] or b"")
        print("[%-28s] %s" % (label, s))
        return r
    except Exception as e:
        print("[%-28s] EXC %s %s" % (label, type(e).__name__, e)); return None

# ---- composeLayerPromptAction: templates/sections/3d-scenes ----
T("C1_soda_min", "compose", "/layer/soda", json.dumps([{"layerId":"soda","uiTemplateKey":None,"clientSignals":FP}]))
T("C2_relay_premium", "compose", "/layer/relay", json.dumps([{"layerId":"relay","uiTemplateKey":None,"clientSignals":FP}]))
# logLayerId confusion: premium layerId, free logLayerId
T("C3_relay_log=soda", "compose", "/layer/relay", json.dumps([{"layerId":"relay","logLayerId":"soda","uiTemplateKey":None,"clientSignals":FP}]))
# free layerId, premium logLayerId
T("C4_soda_log=relay", "compose", "/layer/soda", json.dumps([{"layerId":"soda","logLayerId":"relay","uiTemplateKey":None,"clientSignals":FP}]))
# both explicit premium
T("C5_relay_log=relay", "compose", "/layer/relay", json.dumps([{"layerId":"relay","logLayerId":"relay","uiTemplateKey":None,"clientSignals":FP}]))
# object body shape (not wrapped in array)
T("C6_obj_body", "compose", "/layer/relay", json.dumps({"layerId":"relay","uiTemplateKey":None,"clientSignals":FP}))
# full realistic object with params/colors/values/uiTheme on premium
T("C7_full_premium", "compose", "/layer/relay", json.dumps({"layerId":"relay","logLayerId":"relay","uiTemplateKey":"tpl-a","uiTheme":"dark","clientSignals":FP,"params":{"colors":{},"values":{}}}))
# premium section
T("C8_section_prem", "compose", "/layer/mirror-hall", json.dumps([{"layerId":"mirror-hall","uiTemplateKey":None,"clientSignals":FP}]))
# premium 3d scene
T("C9_3d_prem", "compose", "/layer/tunnel-gallery", json.dumps([{"layerId":"tunnel-gallery","uiTemplateKey":None,"clientSignals":FP}]))
# free 3d scene (quota test)
T("C10_3d_free", "compose", "/layer/flow-wave", json.dumps([{"layerId":"flow-wave","uiTemplateKey":None,"clientSignals":FP}]))
# premium with logLayerId pointing to a non-existent id
T("C11_relay_log=bogus", "compose", "/layer/relay", json.dumps([{"layerId":"relay","logLayerId":"x-no-such-entry","uiTemplateKey":None,"clientSignals":FP}]))
# null params variants
T("C12_relay_nullparams", "compose", "/layer/relay", json.dumps([{"layerId":"relay","uiTemplateKey":None,"clientSignals":None,"params":None}]))

print("\n=== BACKGROUND ===")
# ---- getBackgroundPromptAction ----
T("B1_sky_free", "bg", "/layer/skylight-fish-swarm", json.dumps(["skylight-fish-swarm",{"uiTemplateKey":None,"uiTheme":None},FP]))
T("B2_violet_prem", "bg", "/layer/violet-bloom-cap", json.dumps(["violet-bloom-cap",{"uiTemplateKey":None,"uiTheme":None},FP]))
# with uiTemplateKey
T("B3_sky_tplkey", "bg", "/layer/skylight-fish-swarm", json.dumps(["skylight-fish-swarm",{"uiTemplateKey":"tpl-a","uiTheme":"dark"},FP]))
# object-body shape instead of array
T("B4_obj_body", "bg", "/layer/skylight-fish-swarm", json.dumps({"id":"skylight-fish-swarm","uiTemplateKey":None,"uiTheme":None,"clientSignals":FP}))
# extra/added field as third element -> maybe treated as opts
T("B5_sky_extra", "bg", "/layer/skylight-fish-swarm", json.dumps(["skylight-fish-swarm",{"uiTemplateKey":None,"uiTheme":None},FP,{"tier":"Free"}]))

print("\n=== GRADIENT ===")
T("G1_soffit_free", "grad", "/gradients", json.dumps(["soffit",{"uiTemplateKey":None,"uiTheme":"dark","clientSignals":FP,"params":{"colors":{},"values":{}}}]))
T("G2_tress_prem", "grad", "/gradients", json.dumps(["tress",{"uiTemplateKey":None,"uiTheme":"dark","clientSignals":FP,"params":{"colors":{},"values":{}}}]))
T("G3_tress_preset", "grad", "/gradients", json.dumps(["tress",{"uiTemplateKey":None,"uiTheme":"dark","clientSignals":FP,"params":{"colors":{},"values":{},"presetName":"Ember & Ink"}}]))
# object-body shape
T("G4_obj_body", "grad", "/gradients", json.dumps({"id":"tress","uiTheme":"dark","clientSignals":FP}))

print("\n=== DOWNLOAD ===")
T("D1_soda_free", "dl", "/layer/soda", json.dumps(["soda",FP]))
T("D2_relay_prem", "dl", "/layer/relay", json.dumps(["relay",FP]))
T("D3_obj_body", "dl", "/layer/relay", json.dumps({"layerId":"relay","clientSignals":FP}))
T("D4_extra", "dl", "/layer/relay", json.dumps(["relay",FP,{"tier":"Free"}]))

json.dump([(l,s,res) for l,s,res in R], open("matrix_results.json","w"), indent=1)
print("\nSaved", len(R), "results")
