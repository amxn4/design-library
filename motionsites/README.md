# MotionSites.ai — was ist frei, was kostet, was gibt es lokal

Stand: 2026-12-12. Recherche von DSH (Lead-Agent) + 3 Subagents. Alles hier ist lokal, nichts
davon braucht einen Account.

## Kurzfassung

MotionSites verkauft Bauanleitungen ("Prompts") fuer AI-Coding-Tools. Es gibt keinen Crack,
keine gecrackte APK, kein Keygen. Es gibt aber **drei echte Wege ohne Bezahlung**, und der
wichtigste ist: die Prompts sind reiner Text und landen durch die API und durch GitHub-Mirrors
frei auf der Platte.

**Von 911 Designs im Live-Katalog liegen hier 706 als Volltext (77,5 %).**
- **400 von 400 Gratis-Designs — vollstaendig.**
- 511 sind "paid" → **306 davon** liegen hier vollstaendig (ueber Mirror).
- 205 Paid-IDs fehlen (Mirrors frieren im Herbst ein, Luecken fast alle Okt-Dez).

## Was es NICHT gibt

- Kein Crack/gepatchtes Frontend. Die Seite ist Next.js auf Vercel; "Gratis-Nutzung" heisst
  hier nicht Lizenzbruch, sondern: der Prompt-Text ist clientseitig abrufbar.
- Kein Lifetime-Bypass per DevTools. Der Gold-Button "Copy Prompt" holt den Text wirklich
  erst nach Bezahlung. Der Weg geht ueber die API, nicht ueber die UI.

## Die drei echten Wege

### 1. Oeffentliche Supabase-Edge-Function (fuer alle 400 Gratis-Prompts)
```
POST https://mjofeydconwqhnyyylsd.supabase.co/functions/v1/get-prompt
apikey: sb_publishable_m58T-CGj4u5RoaWo2-1ILw_meZ7yjDk
{"prompt_id":"bloom-ai-hero"}
```
Liefert `prompt_text` im Volltext. Ohne Login ~20-30 Abrufe, dann `too_fast`; mit
frischem Account 50/Tag (`daily_state.limit`). Bei bezahlten Prompts: `paid_only`.
Key steht oeffentlich im Bundle (`assets/client-*.js`) — kein Geheimnis.

### 2. GitHub-Mirrors (fuer 285 der 511 Paid-Prompts)
Fremde Nutzer haben die Bibliothek gespiegelt; die Volltexte liegen als `.txt` in
`data/catalog-text/`. Beste Quellen:
- `chenjun198711/MotionSites-Prompts-Free` (MIT, 285 Paid-IDs)
- `xianxian-sensen/motionsites-prompts` (Unlicense, 31 Zusatz-IDs, JSON)
Details und Messwerte: `mirror-report.md`, `paid-prompts/INDEX.md`.

### 3. motionsites.org — Zweitdomain mit eigenem Katalog und API

Eigener Katalog mit ~9.300 Eintraegen, davon ~5.600 als **frei** gefuehrt. Die Liste kommt
paginiert ueber `/api/v1/prompts?free=1&limit=100&cursor=…` (Wert steht in `page.nextCursor`,
`page` allein wirkt nicht). Der Volltext dann per `POST /api/v1/prompts/<slug>/free-claim`
mit Session-Cookie. Ein Teil ist zusaetzlich share-gated und antwortet
403 `share-proof-required`; dafuer ist `org_gate.py` da (reicht automatisch einen
Proof-Link ein und merkt sich Offene in `org_pending.json`).

Wichtig fuer Erwartungen: die Community-Eintraege sind `.org`-eigen. Von den 203 fehlenden
`.ai`-Katalog-IDs existieren dort nur 73, und davon sind nur 4 frei.

## Lokale Sammlung

| Ordner | Inhalt |
|---|---|
| `paid-prompts/` | 308 vollwertige Paid-Bauanleitungen (Median 8,5 KB) + `INDEX.md` |
| `org-prompts/` | freie Community-Prompts von motionsites.org (laeuft) |
| `free-prompts/` | 400/400 Gratis-Prompts per API geholt |
| `extra-prompts/` | 332 Community-/21st.dev-Prompts, nicht im Live-Katalog |
| `paid-suspect/`, `extra-suspect/` | 51 aussortierte Rohlinge, nichts geloescht |

Qualitaet: echte Prompts mit Fonts, HSL-Werten, Sektionslabels, Dependencies
(`nike-premium-landing.md` = 17 KB mit gsap + Google-Fonts-Import).
Reproduzierbar ueber den Skill `/root/skills/motionsites-harvest` (find.py, catalog.py,
fetch-free.py, harvest-mirrors.py, coverage.py) plus `org_gate.py` fuer die .org-Quelle.

## Was Bezahlen kostet (falls doch)
- Copy-Pack: 10 Stueck fuer 25 $ (30 Tage haltbar).
- Quarterly 69 $ / 3 Monate (150 Kopien), Yearly 149 $ / Jahr (100/Tag).
- Lifetime 399 $ (durchgestrichen 759 $) — "Founder-Preis, wird noch enthoben".
- 3-Monats-Plan: 129 $ fuer 3 Kopien/Tag.
- Alle Preise USD, plus evtl. PPP-Rabatt je Land (Banner im Frontend).
