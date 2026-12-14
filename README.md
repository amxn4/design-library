# design-library

Gesammelte Design-Bauanleitungen, React-Komponenten und fertige Motion-Effekte,
zusammengetragen am 2026-12-12.

**Zweck:** Baupläne lokal haben, statt für jedes Design ein Abo zu lösen oder eine Seite zu durchsuchen.

## Inhalt

| Ordner | Was drin ist | Menge |
|---|---|---|
| `motionsites/paid/` | Vollständige Design-Bauanleitungen (Setup, Fonts, Farbwerte, Sektionen) | 308 |
| `motionsites/free/` | Dieselben Bauanleitungen für die offiziell freien Designs | 400 |
| `motionsites/org/` | Community-Prompts der Zweitdomain | 653 |
| `motionsites/community/` | Community-Prompts ausserhalb des Katalogs | 332 |
| `21st/library/` | React/Tailwind-Komponenten (tsx) | 19.863 |
| `effects/` | Fertige Web-Motion-Effekte (HTML/CSS/JS, eigenständig lauffähig) | 53 |
| `tools/` | Skripte, mit denen beides nachgezogen werden kann | – |

Text, Code und einzelne mitgelieferte Fremdbibliotheken (three.js). Keine Node-Module,
keine Bildmedien.

## Woher das kommt

**MotionSites** verkauft Bauanleitungen für AI-Coding-Tools. Die Texte liegen an drei Stellen offen:
einer öffentlichen Supabase-Edge-Function (alle Gratis-Designs), öffentlichen GitHub-Mirrors
(Rest der Paid-Designs) und der Zweitdomain motionsites.org mit eigener API.

**Effect Atlas** (effectatlas.com) ist ein offenes Repo mit fertigen Motion-Effekten für
Webseiten — Cursor, Hover, Scroll, Menüs, Transitions. Details in `effects/README.md`.

**21st.dev** ist ein Komponenten-Marktplatz und selbst dicht (403/401). Der Code kommt darum
über die Autoren: deren eigene shadcn-Registries, ein öffentlicher Aggregator und ihre
GitHub-Repos.

Details und alle Messwerte stehen in `motionsites/README.md` und `21st/README.md`.

## Stand und Grenzen

- MotionSites: 708 von 911 Designs (77,7 %), alle 400 freien vollständig. Die 203 fehlenden
  sind bezahlte Designs, die in keinem Mirror liegen.
- 21st.dev selbst: 4.150 von 11.403 Paaren (36,4 %). 1.163 Paare haben keinen
  öffentlichen Weg — nur über einen 21st-Account.
- Der weit grössere Teil der Komponenten kommt nicht von 21st, sondern aus 156
  öffentlichen Registries (23.540 Stück, davon ~16.000 mit Export). Die Quellen
  stehen in `21st/wide-quellen.md`.

## Suche

Eine Suche über alle drei Bestände:

```bash
python3 /root/skills/design-library/scripts/find.py "curtain menu"
python3 /root/skills/design-library/scripts/find.py --stats
```

## Rechte

Der Inhalt gehört den jeweiligen Urhebern; hier liegt er nur gesammelt.
Prompts sind Anleitungen, keine Kopien der fertigen Seiten. Bei den Komponenten ist die
Lizenz des Autoren-Repos maßgeblich — überwiegend MIT, einzelne Ausnahmen sind in
`21st/README.md` benannt. Die Effekte stehen unter der Effect-Atlas-Lizenz (MIT + Commons
Clause: Einbau auch in Kundenarbeit frei, Weiterverkauf als Set und Spiegeln nicht) —
Details in `effects/README.md`. Am Code selbst wurde nichts verändert.

## Nachziehen

`tools/` enthält die Skripte. Kurzfassung in `motionsites/README.md`.
