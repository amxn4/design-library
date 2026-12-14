# Effekte (Effect Atlas)

53 eigenständige Web-Motion-Effekte als reines HTML/CSS/JS: Cursor, Hover, Text-Reveals,
Menüs, Scroll-Szenen, Hero-Intros, Page-Transitions, Galerien. Jeder Effekt ist ein eigener
Ordner mit `index.html` (Demo) + `effect.css` + `effect.js` (Mount-Funktion).

Quelle: [effect-atlas/effect-atlas](https://github.com/effect-atlas/effect-atlas) ·
Live-Vorschau: [effectatlas.com](https://effectatlas.com) · übernommen am 2026-12-12.

## Anderer Aufbau als der Rest der Bibliothek

Diese Effekte **braucht man nicht zu bauen** — sie sind fertig. Der Weg ist der umgekehrte
von den Bauplänen: Effekt-Ordner ins Projekt kopieren, `effect.css` einbinden, `effect.js`
laden und die Mount-Funktion auf das Zielelement rufen.

```js
import { mountAnnotatedMenu } from "./effect.js";
mountAnnotatedMenu(document.querySelector("#stage"));
```

Mount-Name und Abhängigkeiten stehen pro Effekt in der Tabelle und in
[`catalog.json`](catalog.json) (`entry.mount`, `dependencies`). Effekte mit `three.min.js`
im Ordner bringen three.js lokal mit, es wird nichts nachgeladen.

## Wiederfinden

Die Effekte hängen in der Skill-Suche:

```bash
python3 /root/skills/design-library/scripts/find.py "curtain menu"
python3 /root/skills/design-library/scripts/find.py --slug orbit-cursor
```

Treffer erscheinen als `[effect]` mit Pfad, Mount-Funktion und Live-Vorschau.

## Lizenz (wichtig, nicht MIT)

Die Effekte stehen unter der **Effect Atlas License 1.0** (MIT + Commons Clause, laut
Urheber keine Open-Source-Lizenz). Praktisch:

- Einbau in eigene und **Kundenprojekte** ist erlaubt, auch kommerziell; der Quellcode darf
  an den Kunden mitgehen.
- Copyright-Hinweis stehen lassen (steckt als Kommentar in `effect.js`).
- **Nicht** erlaubt: die Effekte einzeln oder als Set weiterverkaufen, effectatlas.com
  spiegeln.
- Mitgelieferte Fremdbibliotheken (three.js) und Schriften (`*.LICENSE.txt`) bleiben unter
  ihren eigenen Lizenzen.

Volltext: [effect-atlas/effect-atlas · LICENSE](https://github.com/effect-atlas/effect-atlas/blob/main/LICENSE)

## Katalog

Kategorien sind die des Urhebers, je Effekt mit Live-Vorschau, Mount-Funktion und
Abhängigkeiten. Weitere Kategorien stehen in `catalog.json`.

### Cursor (3)

| Effekt | Was er macht | Mount | Abhängigkeiten |
|---|---|---|---|
| [Magnetic Symbol Field](magnetic-symbol-field/) | A grid of symbols that scatters away from your cursor. | `mountMagneticSymbolField` | – |
| [Orbit Cursor](orbit-cursor/) | A dial whose dot follows your cursor around the ring. | `mountOrbitCursor` | – |
| [Torn Cursor Ink](torn-cursor-ink/) | A cursor that tears ragged holes through the page. | `mountTornCursorInk` | – |

### Hover (10)

| Effekt | Was er macht | Mount | Abhängigkeiten |
|---|---|---|---|
| [Film Jitter Button](film-jitter-hover/) | A button that shakes like old film on hover. | `mountFilmJitterButton` | – |
| [Fractured Word Hover](fractured-word-hover/) | Links that crack along a jagged line when you point at them. _(auch: Text)_ | `mountFracturedWordHover` | – |
| [Link Hover Set](link-hover-set/) | Two link hovers for real pages: a double underline that chases itself, and letters that roll with an arrow that swaps out. Hover any link. | `mountLinkHoverSet` | – |
| [Pixel Wipe Button](pixel-wipe-button/) | A button hover that fills in square by square, frame by frame. On the way out it never rewinds: the old colour sweeps back in from the left. Hover any button. _(auch: Menus)_ | `mountPixelWipeButton` | – |
| [Redrawn Arrow](redrawn-arrow-hover/) | Hover an arrow: the old one slides off and erases, a new one draws itself in. | `mountRedrawnArrow` | – |
| [Rotating Arrow](rotating-arrow/) | An arrow rotates out beside a link on hover or keyboard focus. _(auch: Menus)_ | `mountRotatingArrow` | – |
| [Scribble Ring](scribble-ring/) | A hand-drawn ring that circles whatever you hover. | `mountScribbleRing` | – |
| [Split Rising Fill](split-rising-fill/) | Colour rises through the label and arrow blocks of a button on hover or keyboard focus. | `mountSplitFill` | – |
| [Stacked Frame Index](stacked-frame-index/) | An index whose thumbnails flip through frames on hover. | `mountStackedFrameIndex` | – |
| [Tear-Off Pricing Ticket](tear-off-pricing-ticket/) | Scroll to bring the price tickets up and flip them over, then hover one to tear off its stub. | `mountTearOffPricingTicket` | – |

### Text (6)

| Effekt | Was er macht | Mount | Abhängigkeiten |
|---|---|---|---|
| [Mask Decode Reveal](mask-decode-reveal/) | Ink bars sweep across headlines while labels decode. _(auch: Scroll)_ | `mountMaskDecodeReveal` | – |
| [Masked Word Flip](masked-word-flip/) | Word pairs that flip up through narrow masks. | `mountMaskedWordFlip` | – |
| [Prismatic Fluid Headline](prismatic-fluid-headline/) | Sweep across an outlined headline and liquid colour swirls inside the letters, then fades. _(auch: Cursor, Hero)_ | `mountPrismaticFluidHeadline` | – |
| [Word-by-Word Reading Highlight](reading-word-highlight/) | Reveals text and sweeps highlights through an existing article as you scroll. _(auch: Scroll)_ | `mountReadingWordHighlight` | – |
| [Scroll Speed Scramble](scroll-speed-scramble/) | A headline that scrambles into letters the faster you scroll. _(auch: Scroll)_ | `mountScrollSpeedScramble` | – |
| [Bouncing Text Entrance](scroll-story/) | Letters animate in when scrolled into view, then stay for you to read. _(auch: Scroll, Hero)_ | `mountScrollStory` | – |

### Menus (9)

| Effekt | Was er macht | Mount | Abhängigkeiten |
|---|---|---|---|
| [Annotated Menu](annotated-menu/) | Hover a menu item and it gets struck through and rewritten by hand, like a marked-up proof. | `mountAnnotatedMenu` | – |
| [Corner Expanding Menu](corner-expanding-menu/) | A corner button expands into a menu. Hover to open it, click to keep it open, or press Escape to close. _(auch: Hover)_ | `mountCornerMenu` | – |
| [Curtain Menu](curtain-menu/) | A fullscreen menu with large type and live previews. _(auch: Hover)_ | `mountCurtainMenu` | – |
| [Dock Menu Dropdown](dock-menu-dropdown/) | A compact nav that grows into a scrollable index. | `mountDockMenuDropdown` | – |
| [Elastic Menu](expanding-dock/) | Open Menu or Design to reveal the actions. Try a palette or a type style. | `mountExpandingDock` | – |
| [Hairline Burger](hairline-burger/) | A two-line menu button that folds into a cross. _(auch: Hover)_ | `mountHairlineBurger` | – |
| [Local Clock Pill](local-clock-pill/) | A local-time pill that rolls over to a contact link. | `mountLocalClockPill` | – |
| [Rotating Tab Accordion](rotating-tab-accordion/) | A service directory with vertical tab labels that opens on hover, click or keyboard input. _(auch: Hover)_ | `mountRotatingTabAccordion` | – |
| [Scroll Minimap](scroll-minimap/) | A little map of the whole page, with a frame showing where you are. Scroll, or click a block to jump. _(auch: Scroll)_ | `mountScrollMinimap` | – |

### Scroll (7)

| Effekt | Was er macht | Mount | Abhängigkeiten |
|---|---|---|---|
| [Crosshair Image Reveal](crosshair-image-reveal/) | An image that unfolds from a draggable crosshair. | `mountCrosshairImageReveal` | – |
| [Fullscreen Chapter Reveal](fullscreen-chapter-reveal/) | Fullscreen scenes that crop open over one another. | `mountFullscreenChapterReveal` | – |
| [Noise Dissolve Reveal](noise-dissolve-reveal/) | A living, noisy edge that dissolves one layer into another. | `mountNoiseDissolveReveal` | – |
| [Scroll Card Deal](scroll-card-deal/) | A face-down pile that deals out into a row and flips card by card as you scroll. _(auch: Galleries)_ | `mountScrollCardDeal` | – |
| [Scroll Card Stack](scroll-card-stack/) | Cards that slide up and stack as you scroll. _(auch: Galleries)_ | `mountScrollCardStack` | – |
| [Scroll Warp Zoom](scroll-warp-zoom/) | Scroll and the small card swells from its centre into a big one, colour flooding back in. _(auch: Galleries, Transitions)_ | `mountScrollWarpZoom` | – |
| [Smear-In Grid](smear-in-grid/) | Images that stretch in from blurred bands, out of order. | `mountSmearInGrid` | – |

### Hero (3)

| Effekt | Was er macht | Mount | Abhängigkeiten |
|---|---|---|---|
| [Card Fan Intro](card-fan-intro/) | Cards fan out, fold away, and hand over to the hero. | `mountCardFanIntro` | – |
| [Fluid Mask Hero](fluid-mask-hero/) | A soft circular lens that reveals an inverted hero beneath. _(auch: Cursor)_ | `mountFluidMaskHero` | – |
| [Poster Masthead Collapse](poster-masthead-collapse/) | A hairline unfolds into a poster, then folds into a logo. _(auch: Text)_ | `mountPosterMastheadCollapse` | – |

### Transitions (6)

| Effekt | Was er macht | Mount | Abhängigkeiten |
|---|---|---|---|
| [Crop-Line Page Transition](crop-line-page-transition/) | Four lines close the page to a cross, then keep going and open the next one. | `mountCropLinePageTransition` | – |
| [Cut-Line Preloader](cut-line-preloader/) | A counter rolls to 100 while scissors cut the page open. | `mountCutLinePreloader` | – |
| [Line-by-Line Handoff](line-by-line-handoff/) | Pages that swap line by line while the logo stays. | `mountLineByLineHandoff` | – |
| [Shared Element Transition](shared-element-transition/) | A thumbnail that grows into a full detail view and back. | `mountSharedElementTransition` | – |
| [Smear-Trail Preloader](smear-trail-preloader/) | Lines of text whip in dragging a trail of their own letters, then the cover lifts. _(auch: Hero, Text)_ | `mountSmearTrailPreloader` | – |
| [Torn Sheet Transition](torn-sheet-transition/) | A torn ink sheet that covers and reveals each page. | `mountTornSheetTransition` | – |

### Galleries (8)

| Effekt | Was er macht | Mount | Abhängigkeiten |
|---|---|---|---|
| [Curved Gallery](curved-gallery/) | A drag-to-spin gallery curved like a wall. | `mountCurvedGallery` | three.min.js |
| [Disc Carousel](disc-carousel/) | A tilted row of discs that turns one at a time. | `mountDiscCarousel` | three.min.js |
| [Edge Refraction Dispersion](edge-refraction-dispersion/) | Bends and separates colors along the edges of an existing content viewport. _(auch: Scroll)_ | `mountEdgeRefractionDispersion` | – |
| [Wave Gallery](exploration-gallery/) | Drag or scroll to explore. Select an item to keep it marked. _(auch: Scroll)_ | `mountExplorationGallery` | – |
| [Stacked Card Carousel](focus-cascade/) | Move through the stack. Focus a card, then select it. | `mountFocusCascade` | – |
| [Hanging Card Carousel](hanging-card-carousel/) | A row of hanging cards that swing when flung. | `mountHangingCardCarousel` | – |
| [Horizontal Wheel Strip](horizontal-wheel-strip/) | A horizontal strip that glides with inertia. _(auch: Scroll)_ | `mountHorizontalWheelStrip` | – |
| [Inertia Drag](inertia-drag/) | Tiles you can toss that glide, tilt, and settle. | `mountInertiaDrag` | – |

### Other (1)

| Effekt | Was er macht | Mount | Abhängigkeiten |
|---|---|---|---|
| [Hold to Burst](hold-to-burst/) | Hold to charge a shape until it bursts apart. | `mountHoldToBurst` | three.min.js |
