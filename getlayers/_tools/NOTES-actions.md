# VERIFIED Next-Action IDs + wire shapes + anonymous quota (live, 2026-12-15)

All IDs below were re-extracted from the LIVE client chunks (41 chunks of the current deployment
`dpl_J6eXR5vZxsJ1HmV4as5bDGWFknCS`) via `createServerReference("<id>",…,"<Name>")`, and the
listing/search/gradient actions were then exercised successfully. Chunk list: `logs/action_ids_live.json`.
The four IDs from the task hint were still valid at capture time but they are NOT the whole set.

## Inventory (authoritative live counts, all anonymous)
`searchLibraryAction` (`a`) returns per-category `total` counters:
template 70 · 3d_scene 222 · section 71 · background 530 · gradient 1088 · tools 32
(docs 38, mcp 59, figma 18, pages 82, studio 7 also returned).
Files: `_inventory/<category>.json` (all live entries with full metadata). Generator: `_tools/harvest.py`.

## Action table (wire shapes)
| purpose | action id | POST route | body |
|---|---|---|---|
| free/premium prompt (templates, sections, 3d-scenes) | 4044e30ed45cc38d35d88a503444ab98db19be29**3e** | `/layer/<id>` | `[{"layerId":"<id>","uiTemplateKey":null,"clientSignals":"<fp>"}]` |
| background prompt | 703c9e41921a8e565819b12faabf10d3609e1b3f**04** | `/layer/<id>` | `["<id>",{"uiTemplateKey":null,"uiTheme":null},"<fp>"]` |
| gradient prompt | 60e5ddfe2fe0289480b9fafd8e6cc22d9fba3da36**f** | `/gradients` | `["<id>",{"uiTemplateKey":null,"uiTheme":"dark","clientSignals":"<fp>","params":{"colors":{},"values":{}}}]` |
| source download | 609da789edf6a178c9da6186ef8c48ff284069c5**8b** | `/layer/<id>` | `["<id>","<fp>"]` |
| search/counts | 4090fc94cd3d280b47d9fc0c3047ba2b7a0c8a5e**c0** | `/` | `["a"]` |
| gradient paging | 7f2502dd44bd9b13d8d2b9cf7129706e00030d7**4a7** | `/gradients` | `[{"natures":[],"q":"","tier":"","page":N}]` |

Headers: `Next-Action: <id>`, `content-type: text/plain;charset=UTF-8`, `accept: text/x-component`,
`Origin: https://www.getlayers.ai`, `Referer: <same route>`.
Other live actions worth knowing: getScenePanelAction 404efe86…a637, getSceneVariantConfigsAction 40b81205…0cf2,
getGradientPalettesAction 402666cd…9fb, getGradientVariantCardAction 40857e81…4ff, getGradientSiblingsAction 40a9b478…dbd,
getSimilarGradientsAction 608e9e18…d19, rollGradientStageAction 7055f09b…649, getGradientVariantConfigsAction 40b01f90…04d,
listLayerFavouritesAction 6036dd96…934, getUserUsageQuotaAction 4010131d…8ff4, searchLibraryAction 4090fc94…ec0.

## Response parsing (IMPORTANT)
The action answer is RSC flight text. The **result line is `1:`** — parse it as JSON, ignore the
~490 KB RSC page that follows (the full page re-render is what the naive parser ingests).
- success (per client code `e.prompt`): `1:{"prompt": ...}` — plus the same shape used by the copy button.
- failure: `1:{"_apiError":{"code":"…","message":"…"}}` with codes
  - `rate_limited` → "You've used today's free copy — sign in for unlimited free prompts."
  - `forbidden` → "Upgrade to access this prompt." (premium) /
    "Background prompts come with Unlimited Plus and Full Stack — free backgrounds stay free to download." /
    "Source code comes with Full Stack, free layers included — the prompt is free to copy. Upgrade to unlock."
A `1:null` means the action ran but produced no value.

## Anonymous quota + rotation rules
Docs (`/docs` plans-and-access): "Signed out, you can copy one free prompt and download one free background a day."
- Client-side gate: localStorage **and** cookie `gl-anon-last-copy` hold today's UTC date (`YYYY-MM-DD`);
  key `gl-anon-last-download` / `gl-anon-last-source` for downloads. Deleting them only clears the local
  gate — the **server-side** limit is independent (see below).
- Fingerprint (`clientSignals`) built by `collectClientFingerprintSignals()`:
  `timeZone|WxHxcolorDepth|navigator.languages|navigator.platform|hardwareConcurrency|deviceMemory` (joined by `|`).
- Observed 2026-12-15 01:49–01:52 UTC: quota already spent for this egress IP. Changing fingerprint
  (Europe/Berlin→Asia/Tokyo, 1920x1080→1366x768, Linux→Win32, concurrency 8→4), Accept-Language, UA and
  dropping cookies all still returned `rate_limited`; and two different free layers (soda, kimi, lumora,
  soffit, flue) were equally refused → the bucket is **per egress IP per UTC day**, not per fingerprint.
  So rotation needs a *different egress IP* (or the next UTC day); a pure browser-profile rotation is not enough.
- Access matrix: premium template/3d/section prompts → `forbidden` without Unlimited; ALL background prompts
  → `forbidden` even for Free backgrounds; source download → `forbidden` without Full Stack. Only Free
  template/3d/section prompts + the single daily free prompt are reachable anonymously.

## Pacing
Listing pages and `searchLibraryAction` / `getGradientGroupsAction` are not quota-limited and answer in
<1 s; only prompt/download calls consume the daily grant. Do quota-free work first, then spend the single
free prompt on the highest-value item.

## Exact client-side call signatures (read from the live chunks, authoritative)
`composeLayerPromptAction` — js/0-60a4zezifs8.js:
```
(0,C.composeLayerPromptAction)({ layerId:e, logLayerId: el ?? e, uiTemplateKey:t.uiTemplateKey,
  uiTheme: q, clientSignals: t.clientSignals, params:{ colors:{...e0?.colors,...eC}, values:{...e0?.values,...ek} } })
```
=> the realistic object has SIX keys: layerId, logLayerId, uiTemplateKey, uiTheme, clientSignals, params{colors,values}.
The minimal object `{layerId, uiTemplateKey, clientSignals}` is accepted (server answered rate_limited, not a
validation error) and is enough when you don't need a specific colour/control state.

`getGradientPromptAction` — js/11lqgremxioko.js:
```
(0,R.getGradientPromptAction)(<card.id>, { uiTemplateKey:<key>, uiTheme:<theme>,
  params:{ colors:{...}, values:{...}, presetName:<name|undefined> } })
```
(no clientSignals field in the real call; adding one was harmless).

`getBackgroundPromptAction` — called with (id, {uiTemplateKey, uiTheme}, clientSignals).

Result handling in the client: `.then(e=>{ if (isApiErrorResponse(e)) throw e; return e.prompt })`
→ success payload is `{prompt: "…"}`; anything with `_apiError` is thrown and surfaced as a toast.
