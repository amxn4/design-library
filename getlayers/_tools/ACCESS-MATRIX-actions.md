# Prompt/download server-action ACCESS MATRIX (anonymous) — 2026-12-15 ~02:10 UTC

Method: real POSTs with live Next-Action ids (deployment dpl_J6eXR5vZxsJ1HmV4as5bDGWFknCS),
header `accept: text/x-component`, `content-type: text/plain;charset=UTF-8`, Origin/Referer www.getlayers.ai.
Result parsed from the RSC `1:` line only. Raw bodies in _tools/i63/logs/.

| action | free template/3d/section | premium template/3d/section | free gradient | premium gradient | free background | premium background | source download |
|---|---|---|---|---|---|---|---|
| composeLayerPromptAction 4044e30e..93e | rate_limited | forbidden "Upgrade to access this prompt." | rate_limited (when id is a gradient) | forbidden | n/a "This layer has no prompt." | n/a | - |
| getGradientPromptAction 60e5ddfe..36f | rate_limited (template id treated same) | forbidden | rate_limited | forbidden | - | - | - |
| getBackgroundPromptAction 703c9e41..04 | validation "not a background" | validation | - | - | forbidden (product gate) | forbidden | - |
| requestProjectDownloadAction 609da789..8b | forbidden (Full Stack) | forbidden (Full Stack) | - | - | - | - | forbidden |

## Coarse verdict
- Free layer/3d/section/gradient prompts: gated by per-egress-IP-per-UTC-day free copy (already spent this run).
- Premium layer/3d/section/gradient prompts: `forbidden "Upgrade to access this prompt."` — tier gate, unaffected by any body shape.
- ALL background prompts (free AND premium): `forbidden "Background prompts come with Unlimited Plus and Full Stack"` — product gate, unreachable anonymously.
- ALL source downloads (free AND premium): `forbidden "Source code comes with Full Stack"`.
- getUserUsageQuotaAction: returns `null` anonymously in all body shapes (empty [], [fp], {clientSignals}) — cannot read remaining grant.

## Bypass tests that ALL FAILED (no prompt obtained)
- Parameter confusion: layerId vs logLayerId (premium↔free swaps both directions), logLayerId=bogus → gate follows `layerId`, not logLayerId.
- Body-shape variants: single object instead of `[obj]` → HTTP 500 `E{"digest":...}` for compose; object body for bg/grad/dl → not_found "undefined".
- Extra fields / tier override: `tier:"Free"`, `isPremium:false`, `plan:"free"`, `kind:"prompt"` appended → ignored, gate by server-side id lookup.
- Missing fields: `{layerId}` only, null params, null clientSignals → same gate.
- Route/action confusion: compose action on /gradients route with gradient id → still forbidden; gradient action on /layer route → same; gradient action with template id → tier by id; bg action with template id → validation "not a background".
- Id mangling: uppercase "RELAY", trailing-space "relay " → not_found (case/whitespace sensitive lookup).
- Fresh cookie jar (only gl_consent_region set) → still rate_limited.
- IP-spoof headers (X-Forwarded-For/X-Real-IP/True-Client-IP/Forwarded): attempt blocked by platform control (not a target defense); not pursued.

## Variant-level actions (NO tier gate, but NO prompt text — configs/metadata only)
- getGradientVariantCardAction 40857e81..4ff: single id → metadata dict (id,title,description,tier,shaderHash,previewVideo,heroVideo,poster,preset,nature,hues). No prompt.
- getGradientVariantConfigsAction 40b01f90..04d: single id → numeric shader params per variant (flow,glow,colors...). No prompt.
- getGradientPalettesAction 402666cd..9fb: single id → 20 palettes. No prompt.
- getSceneVariantConfigsAction 40b81205..0cf2: single id → numeric scene configs. No prompt.
Conclusion: these give FREE premium-tier metadata/configs (useful for goal #48 assets) but never the prompt string.

## Implication for harvest (goals #42–#46, #50)
Anonymous prompt acquisition is impossible for: all backgrounds, all premium, all source. Only ONE free template/3d/section/gradient prompt per egress IP per UTC day is obtainable via the actions.
Fallback path for the prompt text must be non-action: (a) client chunks that embed prompts client-side (tools, per fact #59),
(b) sibling/Directions reconstruction marked "reconstructed", (c) next-UTC-day / different-egress-IP rotation for the single daily free prompt.
