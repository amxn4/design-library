# _inventory — what each file is (for the per-category harvest intents)

Regenerate everything with: `python3 _tools/harvest.py` (anonymous, re-extracts action IDs itself).

| file | content | live count |
|---|---|---|
| templates.json | 70 entries (Free 11 / Premium 59), full card metadata incl. image, posterVideo, posterVideoPreview, mockupDesktop, mockupMobile, figmaPreview, hasFigma, createdAt, tone, mood, stack, tags, typeTags, keywords, optimizationReport | 70 |
| 3d-scenes.json | 222 entries (Free 7 / Premium 215), + controller, sceneLive | 222 |
| sections.json | 71 entries (ALL Premium), + controller | 71 |
| backgrounds.json | 530 entries (Free 29 / Premium 501), + mediaType | 530 |
| gradients.json | 98 gradient GROUPS (Free 5: soffit, flue, gnomon, astragal, airlight; Premium 93) with their variants[] (colors/ramp/hue/tone, previewVideo, poster) | 98 groups / 1088 variants |
| tools.json | 32 tool slugs + titles + previewPoster from the /tools tile grid | 32 |
| _summary.json | authoritative totals from searchLibraryAction, all action IDs, gradient paging meta (all/Premium/Free totals) | — |

Notes:
- None of these files contain `prompt` — prompts come only from the Next-Action calls (see ../_tools/NOTES-actions.md).
- tools has no tier on the listing page and no tier on the detail page HTML → tier for tools must be
  established another way (record it as unknown rather than inventing it).
- gradient "1088" from the site is totalGradients = sum of variantCount, i.e. shader variants; the library
  entries are the 98 groups. Decide explicitly in SUMMARY.md which denominator goal #49 wants.

## Cross-validation (2026-12-15)
`/sitemap.xml` (200, 177508 B, saved raw/_sitemap.xml) lists 991 `/layer/<id>` URLs.
Inventory ids 893 (templates 70 + 3d-scenes 222 + sections 71 + backgrounds 530) all appear in the sitemap
(0 missing), and the 98 remaining sitemap ids are exactly the 98 gradient groups → 893 + 98 = 991. That
closes the inventory against an independent source.
`/robots.txt` 200 (134 B).

## tools.json — known metadata gaps (for goal #50 / the tools harvest)
Present per tool: id/slug, title, previewPoster (32/32).
Absent: tier (0/32), createdAt (0/32), description (0/32), tags, stack, tone, mood.
Reason: the /tools listing renders only the tile grid, and the tool detail page's RSC payload carries
no library-record object at all — the only prose is the SEO meta description
(e.g. "Drop a picture and an in-browser depth model turns it into a 3D particle cloud… Export a PNG
and copy the prompt."), which is *not* the same field as `description` on layer entries.
So for tools, goals #42-style "all metadata" cannot be satisfied from public HTML; the tile grid plus
sitemap plus the client-side TOOL_META map (31 kinds) is the ceiling, and tier must be recorded as
unknown unless a later intent finds a per-tool gate.
Note the count mismatch worth resolving: 32 tiles vs 31 TOOL_META kinds (`image-compressor` is a tile
without a TOOL_META entry, i.e. a non-prompt tool).
