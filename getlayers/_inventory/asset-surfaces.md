# Asset surfaces on https://www.getlayers.ai (intent 53, anonymous)

All probes: curl, no cookies, `-H 'Referer;'` (suppresses Referer). Date 2026-12-15.

## 1. Where the assets come from (all pages, all six categories)

Every asset URL is emitted **inside the RSC flight payload** (`self.__next_f.push([1,"..."])`) of the
listing page and of the detail page — no HTML `src` beyond `/_next/image?url=<storage-url>` wrappers.
The URL stem is `https://storage.getlayers.ai/<kind>/<id>[-<8 hex hash>]`; asset class = suffix:

| asset class        | URL pattern                                                              |
|--------------------|--------------------------------------------------------------------------|
| image / poster     | `<stem>.webp`  (preview video poster and image are the same file)        |
| poster video       | `<stem>.mp4`                                                             |
| preview video      | `<stem>-preview.mp4`                                                     |
| desktop mockup     | `<stem>-desktop.mp4`                                                     |
| mobile mockup      | `<stem>-mobile.mp4`                                                      |
| Figma preview      | `<stem>-figma.webp`                                                      |
| section instruction video | `<stem>-instruction.mp4`                                          |
| variant (3d/gradient) | `<dir>/<stem>/<8 hex>.webp` + `…/<8hex>.mp4` + `…/<8hex>-preview.mp4` |

`<kind>` per category: `templates/`, `3d_scenes/`, `sections/`, `backgrounds/`, `gradients/`.
**gradients carry the hash but no `-preview` suffix inversion**: gradient object fields are
`poster` (= `.webp`), `heroVideo` (= `.mp4`), `previewVideo` (= `-preview.mp4`). Tools are different:
assets are **site-relative** `/tool-previews/<slug>-film-v<N>-poster.webp` + `-sm.mp4` + `.mp4`, plus
`/tools/<slug>/opengraph-image`.

Storage host is Cloudflare (`server: cloudflare`, `cf-cache-status: HIT`), sends
`access-control-allow-origin: *`, `cache-control: max-age=14400`, `accept-ranges: bytes`.
No login, no cookie, no Referer needed.

## 2. Verified anonymous download probes (one per asset class, 2026-12-15)

```
tpl_image                  HTTP=200 size=49164   ct=image/webp
tpl_posterVideo            HTTP=200 size=8704499 ct=video/mp4
tpl_posterVideoPreview     HTTP=200 size=1528883 ct=video/mp4
tpl_mockupDesktop          HTTP=200 size=11773262 ct=video/mp4
tpl_mockupMobile           HTTP=200 size=10254345 ct=video/mp4
tpl_figmaPreview           HTTP=200 size=129250  ct=image/webp
sec_image                  HTTP=200 size=136196  ct=image/webp
sec_posterVideo            HTTP=200 size=3108657 ct=video/mp4
sec_posterVideoPreview     HTTP=200 size=472064  ct=video/mp4
sec_instruction            HTTP=200 size=3977145 ct=video/mp4
sec_figmaPreview(curve-reel) HTTP=200 size=87716 ct=image/webp
bg_image                   HTTP=200 size=134336  ct=image/webp
bg_posterVideo             HTTP=200 size=4577819 ct=video/mp4
bg_posterVideoPreview      HTTP=200 size=160759  ct=video/mp4
3d_image                   HTTP=200 size=90414   ct=image/webp
3d_posterVideo             HTTP=200 size=4157902 ct=video/mp4
3d_posterVideoPreview      HTTP=200 size=582544  ct=video/mp4
3d_variant_poster(/48b62843) HTTP=200 size=80362 ct=image/webp
3d_variant_hero              HTTP=200 size=4013406 ct=video/mp4
3d_variant_preview           HTTP=200 size=582648 ct=video/mp4
grad_poster                HTTP=200 size=142460  ct=image/webp
grad_heroVideo             HTTP=200 size=5504295 ct=video/mp4
grad_previewVideo          HTTP=200 size=910404  ct=video/mp4
grad_variant_sub_poster    HTTP=200 size=12134   ct=image/webp
tool_previewPoster         HTTP=200 size=38226   ct=image/webp
tool_previewSm             HTTP=200 size=1115158 ct=video/mp4
tool_previewFull           HTTP=200 size=2904074 ct=video/mp4
tool_opengraph             HTTP=200 size=508270  ct=image/png
home_grad_webp (/home/gradients/tress.webp) HTTP=200 size=142460 ct=image/webp
home_grad_mp4  (/home/gradients/tress.mp4)  HTTP=200 size=910404 ct=video/mp4
```

Negative (do not waste time): `sections/mirror-hall-figma.webp` → **404** (that section has hasFigma=true
but the file name is hash-suffixed only for hasFigma sections; always read `figmaPreview` from JSON).
`3d_scenes/<dir>/<otherhash>.webp` of a *non-existent* variant hash → 404; use only hashes from `variants[]`.

## 3. Deterministic harvest recipe

1. GET the category listing once, decode `self.__next_f.push([1,"…"])`, concatenate, `unicode_escape`
   decode, then `json.JSONDecoder().raw_decode` at each `{"id":"…","title":` → full item objects.
2. Take `image`, `poster`/`posterVideo`, `posterVideoPreview`, `previewVideo`/`heroVideo`,
   `mockupDesktop`, `mockupMobile`, `figmaPreview`, `controller.videoUrl`, plus every `variants[].poster|previewVideo|heroVideo`.
3. Download with curl, no auth; store under `assets/<category>/<id>/<class>.<ext>`; keep relative path in manifest.
4. Fallback if storage is unreachable: `/_next/image?url=<urlencoded storage url>&w=640&q=75` on
   www.getlayers.ai returns the image (image/jpeg) — videos have no such proxy.

## 4. Metadata exposure

- **Listing RSC objects** carry for every entry: `id,title,category,tags,stack,tier,description,tone,mood,createdAt,
  keywords,likes,typeTags,hasFigma` (+ `figmaPreview` when hasFigma; + all asset fields; gradients also
  `nature,family,hues,shaderHash,variantCount,variants[].colors/ramp`).
  Gradients and tools listing objects are **not categorised** (`category` absent) — gradients are found by
  `shaderHash`, tools appear as `/tools/<slug>` links plus a `{slug,name,poster,menuVideo}` nav menu array.
- **Detail pages** `/layer/<id>` (HTTP 200 for all five layer categories) contain the same full object
  (`id,title,category,tags,stack,tier,description,tone,mood,createdAt,keywords,typeTags,hasFigma,figmaPreview`,
  all asset fields, `variants[]`) plus `<title>`/`og:*`/JSON-LD `SoftwareApplication` with `datePublished`.
- `/tools/<slug>` detail pages expose `og:*`, JSON-LD (`isAccessibleForFree:true`, `datePublished`) and the
  `poster`/`menuVideo` pair; **no** `image`/`posterVideo` object fields on the tool itself.
- Counts seen in decoded pages: templates 70 own-category (+104 mixed), 3d_scenes 222, sections 71,
  backgrounds 530, gradients 29 premium+5 free in initial payload (page meta: `totalGradients:1088`,
  `total:98`, `hasMore:true`, `pageSize:24`), tools 33 distinct `/tools/<slug>` links.

## 5. Pagination (only gradients actually page)

- `?page=2` on the URL is ignored everywhere (payload identical, page stays 1).
- templates / 3d-scenes / sections / backgrounds ship their whole set in the first payload
  (`"page"`/`"total"`/`"hasMore"` absent; 70 / 222 / 71 / 530 own-category objects already decoded).
- gradients page in chunks of 24: page meta `page:1,pageSize:24,total:98,totalGradients:1088,hasMore:true`.
  Loader is the server action `7f2502dd44bd9b13d8d2b9cf7129706e00030d74a7` (defined in
  `/_next/static/chunks/1318r32w_064f.js`, fn `l(e)` used as `eo({natures,q,tier,page:X.page+1},true)`).
  Verified: `POST /gradients` + that header + body `[{"natures":[],"q":"","tier":null,"page":2}]`
  → HTTP 200 `text/x-component`, `"page":2`, first item `roscid`. Anonymous, no cookie.
- The same action answers on every route with the gradient payload (server actions are app-global), so
  the correct call is `POST https://www.getlayers.ai/gradients`.
- Other action ids tried for templates (`4010131d…`, `008505e2…`, `40c730fb…`) → 404 `Server action not found.`

## 6. Other routes seen
`/templates,/3d-scenes,/sections,/backgrounds,/gradients,/tools,/tools/<slug>,/layer/<id>,/figma,/docs,/mcp,
/pricing,/about,/contact,/sign-up,/sign-in,/programs/*`; `/home/gradients/<id>.webp|.mp4` serves gradient
home media. `robots.txt` and sitemap-*.xml fetched; 991 `/layer/` URLs in the sitemap.

## 7. JSON/API probe (61 paths, all anonymous GET)

`raw/_paths60.txt` tested, result log `_inventory/_pathscan.txt`: **61/61 → 404** — no JSON/API library dump
(`/api/layers`, `/api/v1/*`, `layers.json`, `catalog.json`, `prompts.json`, `feed.json`, …).
Hits outside the wordlist: `/manifest.json` 200 (PWA manifest only, `/android-icon-*.png`), `/robots.txt` 200
(134 B), `/sitemap.xml` 200 (991 `/layer/` URLs). `/api/client-errors`, `/api/meta/event`,
`/api/analytics/tools` answer **405 on GET** (POST-only, telemetry). ⇒ content must come from RSC payloads
and the server actions, not from a REST endpoint.
