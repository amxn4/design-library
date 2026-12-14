---
name: design-library
description: Bauanleitungen, fertige React-Komponenten und 53 lauffähige Motion-Effekte liegen lokal — 708 MotionSites-Designs, ~20.000 Komponenten aus 156 Registries, Effekt-Atlas-Effekte. PFLICHT vor jedem Seitenbau: erst hier nach Bauplan oder Bausteinen suchen, statt aus dem Kopf zu designen. Auch fuer "bau mir X", "bau ne Seite fuer Y", "gibt es was wie Z", Bestandspruefung und Repo-Pflege (amxn4/design-library).
---

# Skill: design-library

EINE Bibliothek, zwei Quellen, ein Einstieg. Alles liegt unter `/workspace/design-library`.

## Wann benutzen

**Regel: kein Seitenbau aus dem Kopf, solange hier etwas liegen koennte.**

- **Immer zuerst** bei JEDEM Seiten-, Hero-, Sektions- oder Komponentenauftrag — auch bei
  „bau mir einfach eine Seite fuer X", ohne dass ein MotionSites-Name fällt. Erst `find.py`
  mit dem Thema (2–3 Begriffe), dann bauen: entweder nach gefundenem Bauplan oder mit
  gefundenen Bausteinen.
- Bei Namensnennung („AI Philosophy von motionsites", „das wie Living Portrait") sowieso.
- Wenn geprueft werden soll, was da ist (`--stats`), oder wenn nachgezogen wird.
- Wenn geprüft werden soll, was überhaupt da ist (`--stats`).
- Wenn die Bibliothek nachgezogen oder das Repo aktualisiert werden soll.

```bash
python3 /root/skills/design-library/scripts/find.py "synapticforge"
python3 /root/skills/design-library/scripts/find.py --slug drawer
python3 /root/skills/design-library/scripts/find.py "hero" --fulltext
python3 /root/skills/design-library/scripts/find.py "curtain menu"     # Effekt
python3 /root/skills/design-library/scripts/find.py --stats
```

Exit 0 = Treffer mit Datei, 2 = nichts, 3 = Bibliothek fehlt.

## Aufbau

| Pfad | Inhalt | Menge |
|---|---|---|
| `motionsites/paid/` | Bauanleitungen bezahlter Designs | 308 |
| `motionsites/free/` | Bauanleitungen freier Designs | 400 |
| `motionsites/org/` | Community-Prompts (Zweitdomain) | ~700 |
| `motionsites/community/` | Community-Prompts ausserhalb des Katalogs | 332 |
| `21st/library/<autor>/<slug>.tsx` | React/Tailwind-Komponenten | 4.150 |
| `effects/<slug>/` | Fertige Motion-Effekte (index.html + effect.css + effect.js) | 53 |
| `tools/` | Ernte- und Push-Skripte | – |

`motionsites/free.txt` und `paid.txt` sind die Kataloglisten (Wahrheitsquelle für Abgleich).

## Wichtig für die Praxis

- **MotionSites-Bauanleitungen** sind Prosa-Baupläne (Fonts, Hex/HSL, Sektionen, Dependencies).
  Direkt in Lovable/Cursor/Claude kippbar. Das ist der Normalfall bei „bau mir X".
- **Effekte** sind fertige Web-Effekte, kein Bauplan: Ordner kopieren, `effect.css` einbinden,
  `effect.js` laden, Mount-Funktion aus der Tabelle rufen. Katalog: `effects/README.md` /
  `effects/catalog.json`. Lizenz: Effect Atlas License 1.0 — Einbau auch in Kundenprojekten
  frei, Weiterverkauf als Set und Spiegeln nicht.
- **21st-Komponenten** sind fertiger tsx-Code. Passend bei „eine Komponente für X" — aber vor
  dem Einbau prüfen, ob sie zum Stack passt (meist React + Tailwind + shadcn).
- **Dateien mit `__from-` oder `__fuzzy-` im Namen** sind unsichere Zuordnungen; ohne Suffix
  ist hart belegt (Dateiname == Slug).
- Lizenz bei 21st-Komponenten steht im Autoren-Repo, überwiegend MIT. Ausnahmen:
  `felipemenezes098` (GPL), `none-declared` bei kedhareswer, ibelick/motion-primitives,
  ruixenui/portfolio, unclaude, uniquesonu, serafimcloud/prompt-kit.

## Was fehlt und wie es nachkommt

- MotionSites: 203 bezahlte Designs fehlen (kein Mirror). Weg: `tools/org_gate.py` (Zweitdomain,
  eigene API, teils share-gated) oder Abo.
- 21st: 7.253 Paare fehlen. 1.163 davon haben **keinen öffentlichen Weg** — nur über 21st
  selbst (Free-Account: 2 Kopien/Tag). Der Rest: `tools/21st-sweep.py` über Autoren-Domains.
- Bei MotionSites zuerst `tools/motionsites-find.py` — es sagt, ob es frei oder paid ist.

## Ablauf bei einem Seitenauftrag (verbindlich)

1. Thema in 2–3 Suchlaeufen abklopfen: `find.py "<thema>"`, dann Varianten
   (`--fulltext`, englische Begriffe, Synonyme).
2. **Bauplan gefunden** → `motionsites/`-Datei lesen und danach bauen. Das ist der beste Fall:
   Fonts, Farben, Sektionen und Abstaende sind vorgegeben.
3. **Nur Bausteine gefunden** (`21st/`) → Komponenten als Grundlage nehmen, Rest eigenstaendig
   bauen, Stack pruefen (React + Tailwind + shadcn noetig).
4. **Nichts gefunden** → sagen, dass nichts liegt, und mit den naechsten Verwandten bauen —
   nicht schweigen und nicht erfinden, es sei ein Original.

Bei Schritt 2 und 3 die Lizenz mitdenken: MotionSites-Bauplaene sind Anleitungen (frei
nachbaubar), 21st-Code ist fremder Code (MIT ueblich, Ausnahmen siehe unten).

## Wenn ein gewünschtes Design fehlt

1. Teilstring und `--fulltext` probieren, oft liegt es unter anderer ID.
2. Frei oder paid prüfen (`grep -c $(slug) motionsites/paid.txt`).
3. Frei → `tools/fetch-free.py`. Paid → `tools/harvest-mirrors.py`, dann `tools/org_gate.py`.
4. Bleibt es weg: ehrlich sagen, dass es zur Mirror-Lücke gehört. **Nichts aus dem Gedächtnis
   nachbauen** und nicht behaupten, es sei da.

## Repo

`amxn4/design-library` (öffentlich). Push über Composio:
`set -a; . /data/composio_env.env; set +a` und `tools/push.py . <owner> <repo> <branch>`.
Batchen mit 40 Dateien und 2,5 s Pause — sonst antwortet GitHub mit 403.
Key niemals in den Chat oder ins Repo.
