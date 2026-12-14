# 21st.dev — Bestand, Manifest und Nachziehen

Dieser Ordner ist das Ziel der 21st-Komponenten. Er hat zwei Zulieferer:

1. **API-Ernte (neu, seit 2026-12-14)** — `api-full/` + `api-full-meta/` aus
   `/workspace/21st`, synchronisiert mit `sync_to_library.py`. Ergebnis steht in
   `library/` und ist vollständig in `index.json` beschrieben.
2. **Frühere Ernte über Autoren-Registries, GitHub und Aggregator** — die Dateien liegen
   schon in `library/`, teils mit Suffix im Namen (`__from-…`, `__fuzzy-…`). Sie haben
   keinen Manifest-Eintrag. Details im Anhang unten.

## Woher die Dateien kommen

Das Harvest-Skript `/workspace/21st/harvest_api_full.py` ruft die offizielle
21st-API ab (`/api/v1/components/install/<autor>/<slug>`, ~95 Requests/Minute) und
schreibt pro Komponente zwei Dateien:

| Quelle | Inhalt |
|---|---|
| `/workspace/21st/api-full/<autor>/<slug>.tsx` | Hauptdatei (die grösste `.tsx`/`.jsx` aus dem Antwortfeld `files[]`) |
| `/workspace/21st/api-full-meta/<autor>/<slug>.json` | komplette API-Antwort: `name`, `slug`, `description`, `tags`, `dependencies`, `registry_dependencies`, `files[]`, `author`, `install_ref`, `runtime`, `preview` |

Enthält ein Autorname einen `/`, wird er in beiden Ordnern durch `_` ersetzt
(so macht es das Harvest-Skript, so übernimmt es der Sync).

## Sync: `sync_to_library.py`

```bash
python3 /workspace/21st/sync_to_library.py --dry-run     # nur zählen, nichts schreiben
python3 /workspace/21st/sync_to_library.py               # echter Lauf
python3 /workspace/21st/sync_to_library.py --limit 50    # nur die ersten 50
python3 /workspace/21st/sync_to_library.py --quiet       # kein Fortschritt auf stderr
```

Der Sync ist **idempotent**: ein zweiter Lauf legt nichts doppelt an, überschreibt
nichts und schreibt `index.json` nur, wenn sich inhaltlich etwas geändert hat.
Das Harvest läuft parallel weiter — nachziehen heisst einfach: Skript erneut starten.

Was passiert mit welcher Datei:

| Fall | Ablage | Zähler |
|---|---|---|
| Datei enthält `export` und Ziel ist frei | `library/<autor>/<slug>.tsx` | `neu` |
| Datei enthält kein `export` (Fragment/Doku) | `library-suspect/<autor>/<slug>.tsx` | `suspect` |
| Ziel existiert und ist byte-identisch | nichts wird angefasst | `uebersprungen` |
| Ziel existiert mit anderem Inhalt | `library-dup/<autor>/<slug>.tsx` | `duplikate` |
| Komponente liegt schon als Registry-Ernte (`<slug>__from-*` / `<slug>__fuzzy-*`) | `library-dup/<autor>/<slug>.tsx` | `duplikate` |
| `api-full-meta/<autor>/<slug>.json` fehlt oder ist kaputt | Datei wird normal kopiert, Eintrag mit `license: "unknown"` | `fehlende_meta` |

**Nicht überschreiben ist Absicht.** In `library/` liegt der Bestand aus der früheren
Ernte; er wird nie durch eine API-Version ersetzt. Wer den API-Stand vorziehen will,
nimmt die Datei aus `library-dup/` und vergleicht selbst.

Die Zusammenfassung geht als eine JSON-Zeile auf **stdout**, Fortschritt auf stderr:

```json
{"total": 506, "neu": 506, "uebersprungen": 0, "suspect": 0,
 "duplikate": 0, "fehlende_meta": 0, "dry_run": false,
 "index_eintraege": 506, "index_geschrieben": true}
```

Der `total`-Zähler bezieht sich nur auf den aktuellen Lauf (bei `--limit` also auf das
Limit). `index_eintraege` ist immer der Gesamtstand des Manifests.

## Aufbau von `index.json`

Ein Objekt mit Kopf und einer Liste — ein Eintrag pro Komponente, sortiert nach
`autor`, dann `slug`:

```json
{
  "schema": 1,
  "source": "21st-api",
  "quelle": "api-full/ + api-full-meta/ (Harvest harvest_api_full.py)",
  "count": 506,
  "components": [
    {
      "autor": "Astryxdesign",
      "slug": "astryx-avatar-group-overflow-aloksivastava1025",
      "path": "21st/library/Astryxdesign/astryx-avatar-group-overflow-aloksivastava1025.tsx",
      "bytes": 222,
      "name": "Astryx Avatar Group Overflow",
      "description": "An overflow-count indicator …",
      "tags": [],
      "dependencies": ["@astryxdesign/core"],
      "registry_dependencies": [],
      "runtime": "21st-vite",
      "source": "21st-api",
      "license": "unknown",
      "status": "ok",
      "install_ref": "@Astryxdesign/astryx-avatar-group-overflow-aloksivastava1025"
    }
  ]
}
```

Feldbedeutung:

| Feld | Herkunft |
|---|---|
| `autor`, `slug` | Verzeichnis-/Dateiname in `api-full` |
| `path` | Pfad **relativ zu `design-library/`**, also immer mit `21st/`-Präfix |
| `bytes` | Dateigrösse in Byte |
| `name`, `description`, `tags`, `dependencies`, `registry_dependencies`, `runtime`, `install_ref` | aus dem Meta-JSON; fehlt das Feld in der API-Antwort, steht `null` bzw. `[]` |
| `author_api` | nur gesetzt, wenn der Autorname in der API anders aussieht als der Ordnername (z. B. mit `/` statt `_`) |
| `license` | aus dem Meta-JSON (`license`/`spdx`/…); **die 21st-API liefert derzeit kein Lizenzfeld**, deshalb steht dort derzeit überall `unknown` — massgeblich ist die Lizenz im Autoren-Repo (überwiegend MIT, Ausnahmen siehe `README.md` im Anhang) |
| `status` | `ok` = liegt in `library/`, `suspect` = liegt in `library-suspect/`, `dup` = liegt in `library-dup/` |

Das Manifest wird **gemerged**, nicht ersetzt: ein Lauf mit `--limit` löscht keine
Einträge früherer Läufe. Es enthält bewusst keinen Zeitstempel, damit ein Lauf ohne
Änderungen die Datei nicht anfasst.

## Nachziehen (Ablauf)

```bash
# 1. Harvest läuft weiter (eigener Prozess, nicht doppelt starten)
tail -f /workspace/21st/api-full.log

# 2. Trocken prüfen, wie viel dazukommt
python3 /workspace/21st/sync_to_library.py --dry-run

# 3. Echt syncen
python3 /workspace/21st/sync_to_library.py

# 4. Gegenprobe: zweiter Lauf muss neu=0 liefern
python3 /workspace/21st/sync_to_library.py
```

Erwartung beim zweiten Lauf: `neu: 0`, `uebersprungen: <total>`, `index_geschrieben: false`.
Kommt `neu > 0`, hat der Harvest zwischen den Läufen neue Komponenten geliefert — das ist
normal, solange er läuft.

## Suche über den Bestand

Die gemeinsame Suche funktioniert weiter, `index.json` ist zusätzlich direkt lesbar:

```bash
python3 /root/skills/design-library/scripts/find.py "avatar group"
python3 -c "import json;d=json.load(open('/workspace/design-library/21st/index.json'));
print([c['slug'] for c in d['components'] if 'shader' in c['slug']])"
```

---

## Anhang: Ernte-Wege vor 2026-12-14 (Stand 2026-12-12)

### Kurzfassung

21st.dev selbst ist dicht: `/r/<autor>/<slug>` → 403, `/api/v1/*` → 401, MCP → 401,
die Seite zeigt nur die Demo-Hülle (`Usage.tsx`). Free-Tier ist $0 mit **2 Kopien pro Tag**.
Damals kamen 4.141 von 11.403 Autor/Slug-Paaren (36,3 %) über die Autoren selbst zusammen.

| Weg | Paare | Anteil |
|---|---|---|
| Registry des Autors (`<domain>/r/<slug>.json`) | ~1.243 | 30 % |
| Aggregator `registry.directory` (156 Quellen, 31k Items) | ~1.843 | 44 % |
| GitHub-Repo des Autors, Dateiname == Slug | ~589 | 14 % |
| Fremde Registry als Spiegel | ~640 | 15 % |

Dateien mit `__from-<quelle>` oder `__fuzzy-<quelle>` im Namen sind unsichere Zuordnungen:
`from` = exakter Slug bei fremder Quelle, `fuzzy` = Bindestrich-/Zahlvariante
(z. B. `hero-2` → `hero`). Wer sicher gehen will, nimmt Dateien ohne Suffix.

### Ordner

- `library/<autor>/<slug>.tsx` — sauberer Bestand (Export vorhanden), jetzt zusätzlich
  aus der API-Ernte und in `index.json` beschrieben
- `library-suspect/` — ohne `export`, meist Fragmente oder Doku
- `library-dup/` — Kollisionen: Inhalt weicht von `library/` ab, oder die Komponente
  liegt schon als Registry-Variante
- `sources-reg/` — direkte Registry-Ernte
- `sources-agg/` — Aggregator, mit Quell-Präfix
- `sources-gh/` — GitHub-Klone, Pfad als Dateiname kodiert
- `sources-fuzzy/`, `sources-reg2/` — unscharfe bzw. Nachzügler-Ernte
- `pairs.txt` — Ziel-Liste (autor<TAB>slug), aus den MotionSites-Prompts extrahiert

### Alte Werkzeuge

```bash
python3 work/match.py     # Dateien den Slugs zuordnen, schreibt work/matches.json
python3 work/profiles.py <autoren.txt> <out.json>   # website_url/github_url der Autoren
python3 work/mirror_reg.py <profiles.json>          # Registries abziehen
python3 work/harvest_agg.py                        # Aggregator-Runde
python3 work/harvest_fuzzy.py                      # unscharfe Runde
```

### Was nachweislich nicht geht

- `21st.dev/r/<autor>/<slug>` ohne Login — nur Metadaten (Name, Beschreibung, Tags)
- `21st.dev/api/v1/components/*` ohne Bearer-Key — 401
- `21st.dev/api/mcp` — Auth nötig
- Anonymer Account — `anonymous_provider_disabled`
- Signup per curl — Clerk-Captcha (`captcha_missing_token`), braucht echten Browser
- GitHub-Code-Suche — 401 ohne Token
- `grep.app` — Vercel-Challenge / 429
- `shadcnspace.com` — 403 "License required" für Teile des Katalogs

### Autoren ohne jeden Weg

21st (geschlossenes Backend), dhileepkumargm, Astryxdesign, paper-design,
daiwiikharihar, jahed, ham7a311, isaiahbjork, motiondotdev, theorcdev, su2491251,
louisstudios, hyperiux, emiralbayrak038 — kein Profil, keine Domain, keine Registry.
Mit dem API-Key (`harvest_api_full.py`) sind diese inzwischen erreichbar.

### Rechte

Überwiegend MIT. Ausnahmen, die vor Weitergabe zu prüfen sind: GPL bei
`felipemenezes098/ui-flx`; `none-declared` bei kedhareswer, ibelick/motion-primitives,
ruixenui/portfolio, 21st-dev/agent-elements, uniquesonu, serafimcloud/prompt-kit.
Der Code wurde nicht verändert, nur kopiert. Die API-Antwort enthält kein
Lizenzfeld — `license` in `index.json` steht deshalb derzeit überall auf `unknown`.
