---
name: design-library
description: Zugriff auf die gesammelte Design-Bibliothek — MotionSites-Bauanleitungen (708 von 911 Designs) und 21st.dev-Komponenten (4.150 von 11.403) liegen lokal. Einstieg fuer "bau mir <DesignName>", "such mir eine Komponente fuer X", "haben wir X?", Bestand/Luecken und Nachziehen. Auch fuer das GitHub-Repo amxn4/design-library.
---

# Skill: design-library

EINE Bibliothek, zwei Quellen, ein Einstieg. Alles liegt unter `/workspace/design-library`.

## Wann benutzen

- **Immer zuerst**, wenn ein Design- oder Komponentenwunsch kommt („bau mir X", „gibt es eine
  Hero mit Y", „kennst du was wie Z"). Nicht suchen, nicht raten — `find.py` fragen.
- Wenn geprüft werden soll, was überhaupt da ist (`--stats`).
- Wenn die Bibliothek nachgezogen oder das Repo aktualisiert werden soll.

```bash
python3 /root/skills/design-library/scripts/find.py "synapticforge"
python3 /root/skills/design-library/scripts/find.py --slug drawer
python3 /root/skills/design-library/scripts/find.py "hero" --fulltext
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
| `tools/` | Ernte- und Push-Skripte | – |

`motionsites/free.txt` und `paid.txt` sind die Kataloglisten (Wahrheitsquelle für Abgleich).

## Wichtig für die Praxis

- **MotionSites-Bauanleitungen** sind Prosa-Baupläne (Fonts, Hex/HSL, Sektionen, Dependencies).
  Direkt in Lovable/Cursor/Claude kippbar. Das ist der Normalfall bei „bau mir X".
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
