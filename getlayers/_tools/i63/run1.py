import json, probe
tests = [
 ("quota", "/", '["a"]'),
 ("compose", "/layer/soda", json.dumps([{"layerId":"soda","uiTemplateKey":None,"clientSignals":probe.FP}])),
 ("bg", "/layer/skylight-fish-swarm", json.dumps(["skylight-fish-swarm",{"uiTemplateKey":None,"uiTheme":None},probe.FP])),
 ("grad", "/gradients", json.dumps(["soffit",{"uiTemplateKey":None,"uiTheme":"dark","clientSignals":probe.FP,"params":{"colors":{},"values":{}}}])),
 ("dl", "/layer/soda", json.dumps(["soda",probe.FP])),
]
for a,route,body in tests:
    try:
        r=probe.post(a,route,body); print(probe.summ(r)); print("   raw1:", json.dumps(r["result"])[:300])
    except Exception as e:
        print(a, "EXC", type(e).__name__, e)
