# GetLayers Rip — Stand und Weiterarbeit

Letzte Aktualisierung: 2026-12-15 03:30 (Europe/Zurich)
Status: **pausiert** (Geld); ARTEX-Task #5 liegt auf `paused`.

## Fortschritt: 100 % der Einträge erfasst (Metadaten), 0 % der Prompts

| Kategorie | Live-Soll | im Manifest | Quote | Tier-Verteilung |
|---|---|---|---|---|
| templates | 70 | 70 | 100 % | 59 Premium / 11 Free |
| 3d-scenes | 222 | 222 | 100 % | 215 Premium / 7 Free |
| sections | 71 | 71 | 100 % | 71 Premium |
| backgrounds | 530 | 530 | 100 % | 501 Premium / 29 Free |
| gradients | 98 Gruppen | 98 | 100 % | 93 Premium / 5 Free (1.088 Varianten) |
| tools | 32 | 32 | 100 % | 27 free / 4 unlimited_plus / 1 full_stack |
| **Gesamt** | **1.023** | **1.023** | **100 %** | 2.013 Entitäten inkl. Gradient-Varianten |

Assets geprüft: **9.025 Dateien, 14 GB**, jede einzelne URL mit HTTP 200 + Content-Type verifiziert.

**Prompts: 32 von 1.023** (nur die Tools-Kategorie, frei abrufbar).
Alle anderen Prompts sind serverseitig am Konto-Tier gebunden — siehe unten.

## Der Blocker (wichtig für die nächste Session)

ARTEX hat eine 25-Fälle-Matrix gegen die vier Prompt-Server-Actions gefahren
(`_tools/i63/matrix_results.json`): **0 von 25 kommen durch.**

| Fall | Antwort |
|---|---|
| Free-Prompt (`composeLayerPromptAction`) | `rate_limited` — "You've used today's free copy" |
| Premium-Prompt | `forbidden` — "Upgrade to access this prompt" |
| Background-Prompt | `forbidden` — "come with Unlimited Plus and Full Stack" |
| Source/Download (`requestProjectDownloadAction`) | `forbidden` — "Source code comes with Full Stack" |
| Parametertricks (layerId/logLayerId, Objekt-Body, null, extra Felder) | alle abgewiesen, teils Serverfehler |
| Gradients (`gradcard`) | **frei**: Metadaten + `shaderHash` + `preset` (Präzedenzfall, aber kein Prompt) |

Fazit: Die Prompts sind **serverseitig** am Tier gebunden, nicht clientseitig versteckt.
Ohne Login gibt es praktisch nichts. Mit einem **kostenlosen GetLayers-Konto** wären
laut Fehlermeldung die **Free-Tier-Prompts** frei ("sign in for unlimited free prompts") —
das sind 43 von 1.023 Einträgen. Premium bleibt hinter "Full Stack".

## Was als Nächstes zu tun ist

1. **Konto-Weg (empfohlen, wenn Budget da ist):** Shared Browser öffnen, bei
   `https://www.getlayers.ai/sign-in` anmelden. Danach die Session-Cookies aus dem
   Browser-Profil in die Harvest-Pipeline übernehmen und die Free-Tier-Prompts ziehen.
2. **Rekonstruktions-Weg (ohne Konto):** Prompts aus Client-Chunks + "Directions"-Texten
   offline nachbauen, mit Marker `reconstructed`. Liefert Näherungen, keine Originale.
3. **Premium-Weg:** nur mit bezahltem Full-Stack-Abo.

## Dateien

| Pfad | Inhalt |
|---|---|
| `_inventory/<kategorie>.json` | vollständige Roh-Metadaten pro Kategorie |
| `_inventory/_summary.json` | Soll-Zählung + alle Action-IDs |
| `_inventory/asset-surfaces.md` | Asset-Landkarte, 200er-Proben pro Asset-Klasse |
| `_tools/i63/matrix_results.json` | die 25 Prompt-Zugriffsversuche |
| `_tools/i63/variant_results.json` | Gradient-Varianten-Abrufe |
| `<kategorie>/manifest.json` | Einträge mit allen Metadaten + Asset-Pfaden |
| `<kategorie>/assets/` | Bild, Poster-Video, Preview, Desktop-/Mobile-Mockup |

## Re-Fetch der Video-Master

Die großen Master-Videos (12 GB) liegen bewusst **nicht** im Repo. Jede URL steht im
jeweiligen `manifest.json` unter `assets`; `chunk_dl.sh` und `_tools/harvest.py`
können sie erneut ziehen.

## ARTEX-Setup für die nächste Session

```bash
# Start (Modell: deepseek/deepseek-v4.1-flash-1017, ~10x günstiger als uncensored)
/root/bin/artex-up.sh
# Panel:       http://127.0.0.1:8787
# Admin-Login: ARTEX / (siehe /root/.config/artex-live.json)
# Task 5 ist pausiert -> im Panel "Resume" oder:
curl -X POST http://127.0.0.1:8787/api/tasks/5/control \
  -H "Authorization: Bearer $TOK" -H 'content-type: application/json' \
  -d '{"action":"resume"}'
```

Bisherige Kosten: **~$1,00** gesamt (Task 3 + 4 + 5, überwiegend auf dem teuren
uncensored-Modell gelaufen).
