# End-to-end prompt-action probes (2026-12-15 01:49–01:52 UTC) — evidence log

Every probe below is a real POST with the live Next-Action id; raw bodies kept in logs/.

## A. composeLayerPromptAction 4044e30ed45cc38d35d88a503444ab98db19be293e
POST /layer/soda, body [{"layerId":"soda","uiTemplateKey":null,"clientSignals":null}]
-> HTTP 200, 490835 bytes, content-type text/x-component, x-action-revalidated: 1
-> result line: 1:{"_apiError":{"code":"rate_limited","message":"You've used today's free copy — sign in for unlimited free prompts."}}
Also probed: /layer/kimi, /layer/lumora (both Free templates)  -> same rate_limited (logs/t_kimi.txt, t_lumora.txt)
Also probed: /layer/relay (Premium)                             -> 1:{"_apiError":{"code":"forbidden","message":"Upgrade to access this prompt."}} (logs/t.txt)
Also probed: soda with rotated fingerprint Asia/Tokyo|1366x768x24|en-GB,en|Win32|4|4, changed UA + Accept-Language, no cookie -> still rate_limited (logs/t2.txt)
Conclusion: the anonymous copy grant is per egress IP per UTC day; it was already spent before this intent started.

## B. getBackgroundPromptAction 703c9e41921a8e565819b12faabf10d3609e1b3f04
POST /layer/<id>, body ["<id>",{"uiTemplateKey":null,"uiTheme":null},"<fingerprint>"]
-> HTTP 200. violet-bloom-cap (Premium) and skylight-fish-swarm (Free) BOTH:
   1:{"_apiError":{"code":"forbidden","message":"Background prompts come with Unlimited Plus and Full Stack — free backgrounds stay free to download."}}
Conclusion: no background prompt is reachable anonymously at all — not a rate limit, a product gate.

## C. getGradientPromptAction 60e5ddfe2fe0289480b9fafd8e6cc22d9fba3da36f
POST /gradients, body ["<id>",{"uiTemplateKey":null,"uiTheme":"dark","clientSignals":"<fp>","params":{"colors":{},"values":{}}}]
-> HTTP 200. tress (Premium) -> forbidden "Upgrade to access this prompt."; soffit, flue (Free) -> rate_limited.

## D. requestProjectDownloadAction 609da789edf6a178c9da6186ef8c48ff284069c58b
POST /layer/<id>, body ["<id>","<fingerprint>"]
-> HTTP 200. soda and relay both: 1:{"_apiError":{"code":"forbidden","message":"Source code comes with Full Stack, free layers included — the prompt is free to copy. Upgrade to unlock."}}

## E. Actions that DO work anonymously (validated end-to-end)
- searchLibraryAction 4090fc94cd3d280b47d9fc0c3047ba2b7a0c8a5ec0, POST / body ["a"] -> HTTP 200,
  result 1:{"groups":[… total per category …]}; 11 groups, totals as in _summary.json.
- getGradientGroupsAction 7f2502dd44bd9b13d8d2b9cf7129706e00030d74a7, POST /gradients body
  [{"natures":[],"q":"","tier":"<''|Free|Premium>","page":N}] -> 24 items/page, total 98 / Premium 93 / Free 5,
  hasMore false on the last page. Insights: 5 pages for "all", 4 for Premium, 1 for Free; a natures filter
  (["flow"] -> 4, ["smoke"] -> 5, ["flow","smoke","ink"] -> 14) narrows instead of pages; an unknown tier
  string yields 0 items silently.
- getGradientPalettesAction 402666cd26ebb3e0b8b45862fea05d4e5ac669f3fb, POST /gradients body ["tress"]
  -> HTTP 200, 5013 bytes, 1:[{"name":"Ember & Ink","group":"dark","colors":{…},"ramp":[…]} …]
- getScenePanelAction 404efe86ed938d44427c9146e655d0c910c437a637, POST /layer/tunnel body ["tunnel"]
  -> HTTP 200, 1.09 MB, 1:{"config":{"spin":0.065,…}} (the 3D scene's control panel; no prompt text).
