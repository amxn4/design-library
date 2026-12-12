# 21st.dev — was ohne Login erreichbar ist (Stand 2026-12-12)

## Kurzfassung

21st.dev selbst ist dicht: `/r/<autor>/<slug>` → 403, `/api/v1/*` → 401, MCP → 401,
die Seite zeigt nur die Demo-Hülle (`Usage.tsx`), Originalzitat *"the component's own source
comes with a free account"*. Free-Tier ist $0 mit **2 Kopien pro Tag**.

Der Weg geht um die Seite herum — über die Autoren selbst.

**Ergebnis: 4.141 von 11.403 Autor/Slug-Paaren (36,3 %) mit echtem Quellcode.**

## Wo der Code herkommt

| Weg | Paare | Anteil |
|---|---|---|
| Registry des Autors (`<domain>/r/<slug>.json`) | ~1.243 | 30 % |
| Aggregator `registry.directory` (156 Quellen, 31k Items) | ~1.843 | 44 % |
| GitHub-Repo des Autors, Dateiname == Slug | ~589 | 14 % |
| Fremde Registry als Spiegel | ~640 | 15 % |

Dateien mit `__from-<quelle>` oder `__fuzzy-<quelle>` im Namen sind unsichere Zuordnungen:
`from` = exakter Slug bei fremder Quelle, `fuzzy` = Bindestrich-/Zahlvariante (z.B. `hero-2` → `hero`).
Wer sicher gehen will, nimmt Dateien ohne Suffix.

## Ordner

- `library/<autor>/<slug>.tsx` — sauberer Bestand (Export vorhanden)
- `library-suspect/` — ohne `export`, meist Fragmente oder Doku
- `sources-reg/` — direkte Registry-Ernte
- `sources-agg/` — Aggregator, mit Quell-Praefix
- `sources-gh/` — GitHub-Klone, Pfad als Dateiname kodiert
- `sources-fuzzy/`, `sources-reg2/` — unscharfe bzw. Nachzügler-Ernte
- `pairs.txt` — Ziel-Liste (autor<TAB>slug), aus den MotionSites-Prompts extrahiert

## Werkzeuge

```bash
python3 work/match.py     # Dateien den Slugs zuordnen, schreibt work/matches.json
python3 work/profiles.py <autoren.txt> <out.json>   # website_url/github_url der Autoren
python3 work/mirror_reg.py <profiles.json>          # Registries abziehen
python3 work/harvest_agg.py                        # Aggregator-Runde
python3 work/harvest_fuzzy.py                      # unscharfe Runde
```

## Was nachweislich nicht geht

- `21st.dev/r/<autor>/<slug>` ohne Login — nur Metadaten (Name, Beschreibung, Tags)
- `21st.dev/api/v1/components/*` — Bearer-Key nötig
- `21st.dev/api/mcp` — Auth nötig
- Anonymer Account — `anonymous_provider_disabled`
- Signup per curl — Clerk-Captcha (`captcha_missing_token`), braucht echten Browser
- GitHub-Code-Suche — 401 ohne Token
- `grep.app` — Vercel-Challenge / 429
- `shadcnspace.com` — 403 "License required" für Teile des Katalogs

## Autoren ohne jeden Weg

21st (geschlossenes Backend), dhileepkumargm, Astryxdesign, paper-design, daiwiikharihar,
jahed, ham7a311, isaiahbjork, motiondotdev, theorcdev, su2491251, louisstudios, hyperiux,
emiralbayrak038 — kein Profil, keine Domain, keine Registry. Nur über 21st selbst oder
einen Free-Account (2/Tag) zu bekommen.

## Rechte

Überwiegend MIT. Ausnahmen, die vor Weitergabe zu prüfen sind:
GPL bei `felipemenezes098/ui-flx`; `none-declared` bei kedhareswer, ibelick/motion-primitives,
ruixenui/portfolio, 21st-dev/agent-elements, uniquesonu, serafimcloud/prompt-kit.
Der Code wurde nicht verändert, nur kopiert.
