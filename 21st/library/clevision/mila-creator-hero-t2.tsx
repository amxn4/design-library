'use client'

/**
 * Mila Creator Hero: a full-screen creator landing hero with a cut-corner navbar, a hand-broken headline ending
 * on a rotating orange badge, a story-reel portrait (video clips or photos) inside a four-quarter progress ring,
 * a sculpted profile panel (follower count-up, partner wordmarks, platform tiles, live follower count) and a
 * pointer-reactive grid backdrop.
 *
 * Dependencies: react, motion, lucide-react, cn
 *   npm i motion lucide-react cn
 *
 * Fonts: Space Grotesk (headline), Fraunces (wordmarks) and Inter Tight (body) are expected from the host page;
 * without them the stacks fall back to the theme's --font-sans. See the demo for the Google Fonts links.
 *
 * Usage:
 *   <MilaHero brand={{ name: 'mila' }} headline={{ top: 'Hi, I’m Mila', bottom: 'Stories as' }} stories={stories} />
 */

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import type {
  ComponentPropsWithoutRef,
  ComponentType,
  CSSProperties,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
  RefObject,
  SVGProps
} from 'react'

import { AnimatePresence, LazyMotion, MotionConfig, animate, domMax, m, useAnimate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import type { AnimationPlaybackControls, MotionValue } from 'motion/react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { cn } from 'cn'

/* -------------------------------------------------------------------------------------------------
 * Public types
 * ---------------------------------------------------------------------------------------------- */

/** A text link. `href` may be left out for a label that is not a link target yet. */
export interface MilaLink {
  /** Visible text. */
  label: string
  /** Link target. */
  href?: string
}

/** The media one story shows inside the portrait: a photo or a muted, inline-playing clip. */
export type MilaStoryMedia =
  | {
      kind: 'image'
      /** Absolute URL of the photo. */
      src: string
      /** Accessible description of the photo. */
      alt: string
      /** Intrinsic width and height of the (square) photo in px, used for layout. */
      size: number
    }
  | {
      kind: 'video'
      /** Absolute URL of the clip (webm or mp4). */
      src: string
      /** Absolute URL of the clip's first frame, shown while it loads and under reduced motion. */
      poster: string
      /** Accessible description of the clip. */
      alt: string
    }

/** One story of the reel: one badge word, one ring quarter and one photo or clip, changing together. */
export interface MilaStory {
  /** The badge word. It must complete the headline's second line (e.g. "Stories as …"). */
  word: string
  /** The photo or clip. The portrait is a circle cropped to a centred square, so keep the subject in the middle. */
  media: MilaStoryMedia
  /** Seconds this story's ring quarter takes to fill (a clip's length). Falls back to `story.duration`. */
  duration?: number
}

/** The headline: two hand-broken lines, the second ending on the rotating badge. */
export interface MilaHeadline {
  /** An emoji that waves on a loop before the first line. */
  wave?: string
  /** First line. */
  top: string
  /** Second line, the text before the badge. */
  bottom: string
}

/** A platform tile under the portrait. Its follower count shows in a chip on hover or keyboard focus. */
export interface MilaSocial {
  /** Which platform mark to draw. */
  id: 'tiktok' | 'instagram' | 'youtube'
  /** Accessible name of the link, without the follower count. */
  label: string
  /** Link target. */
  href: string
  /** Follower count as written, e.g. "540K". */
  followers: string
}

/** A partner wordmark, set as type only. `look` picks the treatment. */
export interface MilaPartner {
  /** The wordmark text. */
  name: string
  /** Typographic treatment of the wordmark. */
  look: 'serif' | 'caps' | 'bold' | 'italic'
}

/** The follower stat that counts up on load. */
export interface MilaStats {
  /** The final value as screen readers and page source get it, e.g. "1.2M+". */
  value: string
  /** The count-up: the number it lands on, its decimals, the suffix written after it and its length in seconds. */
  count: { to: number; decimals: number; suffix: string; duration: number }
  /** Caption lines beside the number. */
  caption?: string[]
}

/** The running "live followers" count. */
export interface MilaLiveCount {
  /** Where the count starts. Keep it in line with `stats.value`. */
  start: number
  /** Followers added per tick, picked at random between the two. */
  step: [number, number]
  /** Seconds between ticks, picked at random between the two. */
  every: [number, number]
  /** Small heading above the count. */
  heading: string
  /** Label after the number. */
  label: string
  /** Steady sentence for screen readers instead of the changing number. */
  summary: string
}

/** Timing of the story reel. */
export interface MilaStoryTuning {
  /** Seconds a photo story's quarter takes to fill, and so how long it stays. Default 4. */
  duration: number
  /** Seconds one photo or clip takes to cross-fade into the next. Default 0.7. */
  fade: number
  /** Seconds after a story changes before the badge word follows. Default 0.25. */
  badgeDelay: number
}

/** Motion of the rotating badge word. */
export interface MilaBadgeTuning {
  /** Seconds the outgoing and incoming words take to pass. Default 0.3. */
  swap: number
  /** Px the words travel as they pass. Default 14. */
  lift: number
}

/** The waving emoji. */
export interface MilaWaveTuning {
  /** Degrees through one wave (peaks at or below 14 read best). */
  angles: number[]
  /** When each angle is reached, as a share of the wave (same length as `angles`). */
  times: number[]
  /** Seconds one wave takes. Default 1.6. */
  duration: number
  /** Seconds still between waves. Default 2.2. */
  pause: number
}

/** The ring of four quarter arcs around the portrait. */
export interface MilaRingTuning {
  /** Degrees between neighbouring segments. Default 11. */
  gap: number
  /** Stroke thickness in units of the 400-unit ring drawing. Default 8. */
  width: number
}

/** Pointer depth (desktop mouse only). */
export interface MilaParallaxTuning {
  /** Px the grid shifts at the edge of the hero. Default 8. */
  grid: number
  /** Px the portrait shifts at the edge of the hero. Keep at or below 4. Default 4. */
  portrait: number
  /** Px the backdrop's warm light leans toward the pointer. Default 160. */
  light: number
  /** Spring smoothing of the pointer. */
  smoothing: { stiffness: number; damping: number }
}

/** The grid cells that warm to orange under a desktop mouse. */
export interface MilaGridGlowTuning {
  /** Distance bands (px from the cell centre to the pointer), nearest first, each with the orange's opacity. */
  bands: { within: number; opacity: number }[]
  /** Share of uneven brightness per cell, 0 to 1. Default 0.45. */
  variance: number
  /** At most this many cells light at once. Default 4. */
  cells: number
  /** Seconds for a cell to reach its orange. Default 0.3. */
  fadeIn: number
  /** Seconds for a cell to clear once the pointer has moved on. Default 0.55. */
  fadeOut: number
}

/** The entrance, in seconds from load. */
export interface MilaIntroTuning {
  nav: { delay: number; duration: number }
  lineOne: { delay: number; duration: number }
  lineTwo: { delay: number; duration: number }
  description: { delay: number; duration: number }
  actions: { delay: number; duration: number; gap: number }
  portrait: { delay: number; duration: number }
  panel: { delay: number; duration: number }
  ring: { delay: number; duration: number; gap: number }
  stats: { delay: number; duration: number }
  socials: { delay: number; duration: number; gap: number }
  /** When the first quarter starts filling, once the ring has drawn in. */
  storyStart: number
}

export interface MilaHeroProps extends Omit< ComponentPropsWithoutRef< 'main' >, 'children' > {
  /** Wordmark in the navbar; the full stop after it is added for you. */
  brand?: { name: string; href?: string }
  /** Navbar links; they fold into a menu below 1024px. */
  navLinks?: MilaLink[]
  /** The navbar's action button. */
  navCta?: { label: string; href: string }
  /** The two-line headline ending on the rotating badge. */
  headline?: MilaHeadline
  /** Two lines of copy under the headline; on a desktop each holds to one row. */
  description?: { lineOne: string; lineTwo?: string }
  /** The primary (dark) and secondary (light) buttons under the copy. */
  actions?: { primary?: { label: string; href: string }; secondary?: { label: string; href: string } }
  /** The story reel: badge word, ring quarter and photo or clip per story. Needs at least one to show the portrait. */
  stories?: MilaStory[]
  /** The follower stat that counts up on load. Left out, the stat is not drawn. */
  stats?: MilaStats
  /** Platform tiles under the portrait. */
  socials?: MilaSocial[]
  /** The arrow button after the platform tiles. Left out, it is not drawn. */
  more?: { label: string; href: string }
  /** The "worked with" row of partner wordmarks. Left out, it is not drawn. */
  partners?: { label: string; brands: MilaPartner[] }
  /** The running live follower count. Left out, it is not drawn. */
  liveCount?: MilaLiveCount
  /** Id of the hero section, the target of the brand link. Default "top". */
  sectionId?: string
  /** Reduced motion: follow the OS ("user"), or force it on ("always") or off ("never"). Default "user". */
  reducedMotion?: 'user' | 'always' | 'never'
  /** Story reel timing overrides. */
  story?: Partial< MilaStoryTuning >
  /** Rotating badge overrides. */
  badge?: Partial< MilaBadgeTuning >
  /** Waving emoji overrides. */
  wave?: Partial< MilaWaveTuning >
  /** Progress ring overrides. */
  ring?: Partial< MilaRingTuning >
  /** Pointer depth overrides. */
  parallax?: Partial< MilaParallaxTuning >
  /** Grid cell glow overrides. */
  gridGlow?: Partial< MilaGridGlowTuning >
  /** Entrance timing overrides. */
  intro?: Partial< MilaIntroTuning >
}

/* -------------------------------------------------------------------------------------------------
 * Defaults and shared context
 * ---------------------------------------------------------------------------------------------- */

const EASE = [0.22, 1, 0.36, 1] as const

const DEFAULT_STORY: MilaStoryTuning = { duration: 4, fade: 0.7, badgeDelay: 0.25 }
const DEFAULT_BADGE: MilaBadgeTuning = { swap: 0.3, lift: 14 }
const DEFAULT_WAVE: MilaWaveTuning = { angles: [0, 12, -8, 12, -4, 0], times: [0, 0.17, 0.42, 0.67, 0.86, 1], duration: 1.6, pause: 2.2 }
const DEFAULT_RING: MilaRingTuning = { gap: 11, width: 8 }
const DEFAULT_PARALLAX: MilaParallaxTuning = { grid: 8, portrait: 4, light: 160, smoothing: { stiffness: 60, damping: 20 } }
const DEFAULT_GRID_GLOW: MilaGridGlowTuning = {
  bands: [
    { within: 45, opacity: 0.15 },
    { within: 78, opacity: 0.08 }
  ],
  variance: 0.45,
  cells: 4,
  fadeIn: 0.3,
  fadeOut: 0.55
}
const DEFAULT_INTRO: MilaIntroTuning = {
  nav: { delay: 0, duration: 0.55 },
  lineOne: { delay: 0.12, duration: 0.65 },
  lineTwo: { delay: 0.25, duration: 0.65 },
  description: { delay: 0.45, duration: 0.5 },
  actions: { delay: 0.55, duration: 0.5, gap: 0.07 },
  portrait: { delay: 0.65, duration: 0.8 },
  panel: { delay: 0.8, duration: 0.85 },
  ring: { delay: 1.35, duration: 0.38, gap: 0.12 },
  stats: { delay: 1.6, duration: 0.6 },
  socials: { delay: 1.65, duration: 0.5, gap: 0.06 },
  storyStart: 2.2
}

interface MilaContextValue {
  brand?: MilaHeroProps['brand']
  navLinks: MilaLink[]
  navCta?: MilaHeroProps['navCta']
  headline?: MilaHeadline
  description?: MilaHeroProps['description']
  actions?: MilaHeroProps['actions']
  stories: MilaStory[]
  stats?: MilaStats
  socials: MilaSocial[]
  more?: MilaHeroProps['more']
  partners?: MilaHeroProps['partners']
  liveCount?: MilaLiveCount
  reducedMotion: 'user' | 'always' | 'never'
  story: MilaStoryTuning
  badge: MilaBadgeTuning
  wave: MilaWaveTuning
  ring: MilaRingTuning
  parallax: MilaParallaxTuning
  gridGlow: MilaGridGlowTuning
  intro: MilaIntroTuning
}

const MilaContext = createContext< MilaContextValue | null >(null)

const useMila = () => {
  const value = useContext(MilaContext)

  if (!value) throw new Error('MilaHero parts must render inside <MilaHero>')

  return value
}

/** The user's reduced-motion preference, unless the `reducedMotion` prop forces it on or off. */
const useReduce = () => {
  const { reducedMotion } = useMila()
  const user = useReducedMotion()

  if (reducedMotion === 'always') return true
  if (reducedMotion === 'never') return false

  return user
}

/* -------------------------------------------------------------------------------------------------
 * Scoped styles
 * ---------------------------------------------------------------------------------------------- */

const BLOCK_CSS = `
.mila-root {
  --color-mila-page: #faf9f6;
  --color-mila-ink: #0e0e0e;
  --color-mila-grey: #5f5c58;
  --color-mila-line: #e4e1dc;
  --color-mila-orange: #ff7a1a;
  --color-mila-orange-deep: #c4480b;

  --font-mila-serif: 'Fraunces', ui-serif, Georgia, serif;
  --font-mila-sans: 'Inter Tight', var(--font-sans, ui-sans-serif), system-ui, sans-serif;
  --font-mila-display: 'Space Grotesk', 'Inter Tight', var(--font-sans, ui-sans-serif), system-ui, sans-serif;
}

/* The block's palette and type as plain utilities (the original defined them in a Tailwind @theme) */
.bg-mila-page { background-color: var(--color-mila-page); }
.bg-mila-ink { background-color: var(--color-mila-ink); }
.bg-mila-orange { background-color: var(--color-mila-orange); }
.bg-mila-line { background-color: var(--color-mila-line); }
.text-mila-ink { color: var(--color-mila-ink); }
.text-mila-grey { color: var(--color-mila-grey); }
.text-mila-orange { color: var(--color-mila-orange); }
.text-mila-orange-deep { color: var(--color-mila-orange-deep); }
.text-mila-ink\\/80 { color: color-mix(in oklab, var(--color-mila-ink) 80%, transparent); }
.bg-mila-orange\\/\\[0\\.08\\] { background-color: color-mix(in oklab, var(--color-mila-orange) 8%, transparent); }
.hover\\:text-mila-orange-deep:hover,
.focus-visible\\:text-mila-orange-deep:focus-visible { color: var(--color-mila-orange-deep); }
.hover\\:bg-mila-orange\\/\\[0\\.07\\]:hover,
.focus-visible\\:bg-mila-orange\\/\\[0\\.07\\]:focus-visible { background-color: color-mix(in oklab, var(--color-mila-orange) 7%, transparent); }
.font-mila-serif { font-family: var(--font-mila-serif); }
.font-mila-sans { font-family: var(--font-mila-sans); }

/* The hero is designed at 1440×900 and never grows past it: every size that follows the screen's width
   or height stops at its 1440×900 value. Its one container holds everything (navbar, copy, panel)
   within 1280px, centred, with at least --mila-gutter (16, 24 then 32px) to each side; --mila-edge is
   the space left of it, used as the side padding of each part, so a wider screen only adds room
   either side.

   The lower half is built from one size, the ring's diameter, so it stays in proportion. It is capped
   by what the screen's height leaves once the nav, headline, copy and buttons (about 460px) have their
   room, so a short laptop shrinks the portrait. 680px is the hero's own minimum height. */
.mila-hero {
  --mila-ring: 236px;
  --mila-gutter: 16px;
  --mila-edge: max(var(--mila-gutter), (100vw - 1280px) / 2);
}

@media (min-width: 640px) {
  .mila-hero {
    --mila-ring: 264px;
    --mila-gutter: 24px;
  }
}

@media (min-width: 1024px) {
  .mila-hero {
    --mila-ring: clamp(200px, min(35svh, 100svh - 480px), 264px);
    --mila-gutter: 32px;
    min-height: 680px;
  }
}

/* The hero always fills the screen's height. Up to 900px tall the spare height splits 1:3 above the
   headline and under the buttons (the Tailwind classes on the spacers); on a taller screen, where
   nothing grows past its 1440×900 size, the extra splits evenly, so the design stays centred instead of
   opening one large gap. The 25px basis keeps the 1:3 split's result unchanged at 900px tall. */
@media (min-width: 1200px) and (min-height: 900px) {
  .mila-spacer:first-child {
    flex: 1 1 0;
  }

  .mila-spacer:last-child {
    flex: 1 1 25px;
  }
}

@media (min-width: 1200px) {
  .mila-hero {
    --mila-ring: clamp(200px, min(37svh, 100svh - 480px), 333px);
  }
}

/* Right at the desktop crossover the content keeps set gaps instead of sharing out the screen's height:
   about 90px from the nav to the headline and 68px from the buttons to the portrait, closing up on a
   screen shorter than about 795px so the panel still lands in view. The panel then runs on in white past
   the foot of the hero, as on every other size. Nothing outside 1024–1080px changes. */
@media (min-width: 1024px) and (max-width: 1080px) {
  .mila-content {
    flex: none;
    padding-top: clamp(120px, 100svh - 630px, 164px);
    padding-bottom: clamp(20px, 100svh - 743px, 28px);
  }

  .mila-content > .mila-spacer {
    display: none;
  }

  .mila-actions {
    margin-top: 26px;
  }

  /* The panel is drawn a screen taller, so it reaches the foot of the hero; the dip keeps its drawn height, and a white
     fill under it closes the middle. */
  .mila-hero .mila-panel {
    height: calc(var(--mila-ring) * 0.78 + 100svh);
    background: linear-gradient(#fff, #fff) center bottom / calc(var(--mila-ring) * 1.72 + 4px)
      calc(100% - var(--mila-ring) * 0.78 + 1px) no-repeat;
  }

  .mila-hero .mila-panel-dip {
    height: calc(var(--mila-ring) * 0.78);
  }
}

/* The cut-corner outline every control shares: short 45° corner cuts (--mila-cut long), each join
   softened by a small fillet. The polygon traces each fillet in three steps as shares of --mila-c, so it
   holds its shape at any size; a hairline frame's inner fill uses a slightly shorter cut (below). */
.mila-cut,
.mila-cut-frame::before {
  clip-path: polygon(
    calc(var(--mila-c) * 0.88) calc(var(--mila-c) * 0.12),
    calc(var(--mila-c) * 0.965) calc(var(--mila-c) * 0.055),
    calc(var(--mila-c) * 1.064) calc(var(--mila-c) * 0.014),
    calc(var(--mila-c) * 1.17) 0,
    calc(100% - var(--mila-c) * 1.17) 0,
    calc(100% - var(--mila-c) * 1.064) calc(var(--mila-c) * 0.014),
    calc(100% - var(--mila-c) * 0.965) calc(var(--mila-c) * 0.055),
    calc(100% - var(--mila-c) * 0.88) calc(var(--mila-c) * 0.12),
    calc(100% - var(--mila-c) * 0.12) calc(var(--mila-c) * 0.88),
    calc(100% - var(--mila-c) * 0.055) calc(var(--mila-c) * 0.965),
    calc(100% - var(--mila-c) * 0.014) calc(var(--mila-c) * 1.064),
    100% calc(var(--mila-c) * 1.17),
    100% calc(100% - var(--mila-c) * 1.17),
    calc(100% - var(--mila-c) * 0.014) calc(100% - var(--mila-c) * 1.064),
    calc(100% - var(--mila-c) * 0.055) calc(100% - var(--mila-c) * 0.965),
    calc(100% - var(--mila-c) * 0.12) calc(100% - var(--mila-c) * 0.88),
    calc(100% - var(--mila-c) * 0.88) calc(100% - var(--mila-c) * 0.12),
    calc(100% - var(--mila-c) * 0.965) calc(100% - var(--mila-c) * 0.055),
    calc(100% - var(--mila-c) * 1.064) calc(100% - var(--mila-c) * 0.014),
    calc(100% - var(--mila-c) * 1.17) 100%,
    calc(var(--mila-c) * 1.17) 100%,
    calc(var(--mila-c) * 1.064) calc(100% - var(--mila-c) * 0.014),
    calc(var(--mila-c) * 0.965) calc(100% - var(--mila-c) * 0.055),
    calc(var(--mila-c) * 0.88) calc(100% - var(--mila-c) * 0.12),
    calc(var(--mila-c) * 0.12) calc(100% - var(--mila-c) * 0.88),
    calc(var(--mila-c) * 0.055) calc(100% - var(--mila-c) * 0.965),
    calc(var(--mila-c) * 0.014) calc(100% - var(--mila-c) * 1.064),
    0 calc(100% - var(--mila-c) * 1.17),
    0 calc(var(--mila-c) * 1.17),
    calc(var(--mila-c) * 0.014) calc(var(--mila-c) * 1.064),
    calc(var(--mila-c) * 0.055) calc(var(--mila-c) * 0.965),
    calc(var(--mila-c) * 0.12) calc(var(--mila-c) * 0.88)
  );
}

.mila-cut {
  --mila-c: var(--mila-cut);
}

/* A hairline border for a cut shape: the element itself is the border colour, and a fill 1px inside
   it (with a cut 0.4px shorter, so the diagonal stays the same thickness as the sides) sits behind
   the content. */
.mila-cut-frame {
  --mila-fill: #fdfcfa;

  position: relative;
  isolation: isolate;
  background: var(--color-mila-line);
  transition: background-color 0.3s ease;
}

.mila-cut-frame::before {
  --mila-c: calc(var(--mila-cut) - 0.4px);

  content: '';
  position: absolute;
  inset: 1px;
  z-index: -1;
  background: var(--mila-fill);
  transition: background-color 0.3s ease;
}

/* Buttons. clip-path would cut off a box-shadow, so the shadow is a drop-shadow on the unclipped
   link, which follows the cut outline. */
.mila-button {
  filter: drop-shadow(0 1px 1px rgb(14 14 14 / 0.05));
  transition:
    transform 0.3s cubic-bezier(0.22, 1, 0.36, 1),
    filter 0.3s ease;
}

.mila-button:focus-visible {
  outline: 2px solid rgb(14 14 14 / 0.35);
  outline-offset: 3px;
}

/* The dark buttons: on hover the brand orange sweeps up from the bottom behind the label, and the
   lift's shadow warms to the badge's orange glow. */
.mila-button:not([data-variant='secondary']):hover {
  transform: translateY(-2px);
  filter: drop-shadow(0 12px 18px rgb(255 122 26 / 0.34));
}

/* The nav's button sits inside the bar, so it takes the orange fill only: no glow, no lift. */
.mila-button[data-variant='compact'],
.mila-button[data-variant='compact']:hover {
  transform: none;
  filter: none;
}

.mila-button-wash {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, #ff8a36 0%, var(--color-mila-orange) 55%);
  translate: 0 101%;
  transition: translate 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}

.mila-button:hover .mila-button-wash,
.mila-button:focus-visible .mila-button-wash {
  translate: 0 0;
}

.mila-button:hover .mila-button-arrow {
  transform: translate(3px, -3px);
}

/* The light button stays light: its hairline, label and arrow turn orange over a warm tint. The label
   takes a deeper orange so it still reads clearly on the pale fill. */
.mila-button[data-variant='secondary'] .mila-cut-frame {
  transition:
    background-color 0.3s ease,
    color 0.3s ease;
}

.mila-button[data-variant='secondary']:hover .mila-cut-frame,
.mila-button[data-variant='secondary']:focus-visible .mila-cut-frame {
  --mila-fill: #fff3e8;

  background: var(--color-mila-orange);
  color: var(--color-mila-orange-deep);
}

.mila-button[data-variant='secondary'] .mila-cut-frame::before {
  background: var(--mila-fill);
}

/* Nav links: on hover each letter rolls up out of view while its orange twin rolls in beneath, a few
   frames after the letter before. The twin is the letter's own text-shadow, one line below and
   hidden by the clip until it rolls up, so the link still holds its label only once. */
.mila-nav-link {
  color: rgb(14 14 14 / 0.86);
}

/* A very soft shadow under the bar (and its menu), so it sits just above the page. On the unclipped
   header, since the bar's cut outline would clip a shadow of its own. */
.mila-header {
  filter: drop-shadow(0 10px 24px rgb(60 40 20 / 0.06));
}

/* The menu button (below 1024px): the light buttons' hairline cut-corner frame at the "Work With Me"
   button's height, so the two read as a pair; on hover its hairline and lines turn orange over a
   warm tint, as the light button's do. */
.mila-menu-toggle .mila-cut-frame {
  transition:
    background-color 0.3s ease,
    color 0.3s ease;
}

.mila-menu-toggle:hover .mila-cut-frame,
.mila-menu-toggle[aria-expanded='true'] .mila-cut-frame {
  --mila-fill: #fff3e8;

  background: var(--color-mila-orange);
  color: var(--color-mila-orange-deep);
}

/* The wordmark's full stop hops once when the wordmark is hovered. */
.mila-brand-dot {
  display: inline-block;
}

.mila-brand:hover .mila-brand-dot {
  animation: mila-hop 0.55s cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes mila-hop {
  40% {
    transform: translateY(-0.18em);
  }

  70% {
    transform: translateY(0.02em);
  }
}

/* The phone menu button: two lines that swing into a cross when the menu is open. */
.mila-burger {
  position: relative;
  display: block;
  width: 20px;
  height: 12px;
}

.mila-burger > span {
  position: absolute;
  left: 0;
  width: 100%;
  height: 1.75px;
  border-radius: 9999px;
  background: currentColor;
  transition:
    top 0.3s cubic-bezier(0.22, 1, 0.36, 1),
    rotate 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

.mila-burger > span:first-child {
  top: 2px;
}

.mila-burger > span:last-child {
  top: calc(100% - 3.75px);
}

.mila-burger[data-open='true'] > span {
  top: calc(50% - 0.875px);
}

.mila-burger[data-open='true'] > span:first-child {
  rotate: 45deg;
}

.mila-burger[data-open='true'] > span:last-child {
  rotate: -45deg;
}

.mila-roll {
  --mila-roll-line: 1.3em;

  display: inline-flex;
  overflow: hidden;
  line-height: var(--mila-roll-line);
}

.mila-roll-char {
  display: inline-block;
  white-space: pre;
  text-shadow: 0 var(--mila-roll-line) 0 var(--color-mila-orange);
  transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
  transition-delay: calc(var(--i) * 16ms);
}

.mila-nav-link:hover .mila-roll-char,
.mila-nav-link:focus-visible .mila-roll-char {
  transform: translateY(calc(var(--mila-roll-line) * -1));
}

/* The headline, in Space Grotesk: sized by the width (about 4% up, as its caps are shorter than Inter
   Tight's) and capped by the height and by the width, so on a desktop it stays two lines and shrinks a
   little on a narrow one rather than overflowing. Its floor is 2rem, or less on the narrowest phones,
   so "Stories as" and the badge, held together, never outgrow the screen less its 20px side padding.
   The width terms are kept as they were set for the earlier, longer wording, so the type stays the
   same size at every width; the current lines (13.85em, and 9.58em with the badge at its widest word)
   fit well within them. */
.mila-headline {
  font-family: var(--font-mila-display);
  font-size: clamp(min(2rem, (100vw - 2.5rem) / 10.3), min(4.55vw + 0.57rem, 7.8svh, (100vw - 4.5rem) / 18), 70.2px);
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.045em;
}

.mila-wave {
  font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif;
  margin-right: 0.08em;
  font-size: 0.98em;
  letter-spacing: 0;
}

.mila-badge-shell {
  margin-left: 0.04em;
  vertical-align: middle;
  font-size: 0.6em;
  font-weight: 500;
  letter-spacing: -0.035em;
  line-height: 1.2;

  /* The glow, like the corner cuts (rotating-badge.tsx), is set in em, so the badge keeps the same
     proportions from a phone (about 24px tall) to a wide desktop (about 56px). */
  filter: drop-shadow(0 0.2em 0.45em rgb(255 122 26 / 0.32));
}

/* The padding around each word, the same for every word. The words are all capitals, so the box is
   trimmed to the cap height and the baseline, and the padding above and below is what you see. A
   browser without text-box keeps the line box, with a little more room under the letters than above. */
.mila-badge-word {
  padding: 0.12em 0.32em;
  white-space: nowrap;
}

/* Trimmed to its capitals, the badge's own baseline is the foot of its letters. Raised 0.12em of its own
   size off the line's baseline, it sits halfway between centred on the headline's capitals (0.23em) and
   its word on the baseline (0), so the badge reads as part of the line either way. */
@supports (text-box: trim-both cap alphabetic) {
  .mila-badge-shell {
    vertical-align: 0.12em;
  }

  .mila-badge-word {
    padding: 0.27em 0.32em;
    text-box: trim-both cap alphabetic;
  }
}

/* The same orange throughout, with only the faint top sheen of the design. Never animated. */
.mila-badge-fill {
  background: linear-gradient(180deg, #ff8a36 0%, var(--color-mila-orange) 55%);
}

/* Lower half. */
.mila-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.mila-portrait-slot {
  width: var(--mila-ring);
  height: var(--mila-ring);
  flex: none;
}

.mila-portrait-disc {
  box-shadow: 0 22px 60px -24px rgb(90 55 20 / 0.28);
}

/* The ring: an orange circle behind the portrait carries four faint white tracks, each filled in solid
   white as its story plays. */
.mila-segment {
  stroke: rgb(255 255 255 / 0.4);
}

.mila-segment-fill {
  stroke: #fff;
}

/* The story clips. The live one sits on top and fades in; the one it replaces stays fully visible
   beneath until that fade is done, then drops out at once, so the change never dips to the backing.
   Each sits on its own compositor layer and never changes size, so the playing clip isn't re-sampled. */
.mila-story-photo {
  z-index: 0;
  opacity: 0;
  transform: translateZ(0);
  backface-visibility: hidden;
  transition: opacity 0s linear var(--mila-fade);
}

.mila-story-photo[data-active='true'] {
  z-index: 1;
  opacity: 1;
  transition: opacity var(--mila-fade) ease;
}

/* The warm halo the portrait sits in, spilling softly onto the panel around the dip. */
.mila-glow {
  left: 50%;
  top: calc(var(--mila-ring) * 0.5);
  width: calc(var(--mila-ring) * 1.55);
  height: calc(var(--mila-ring) * 1.55);
  translate: -50% -50%;
  border-radius: 9999px;
  background: radial-gradient(circle, rgb(255 138 66 / 0.3), rgb(255 160 100 / 0.11) 45%, transparent 67%);
}

/* Phones and tablets: a rounded card under the portrait, with the stat and the platforms stacked. */
.mila-panel-info {
  width: 100%;
  margin-top: calc(var(--mila-ring) * -0.5);
  padding: calc(var(--mila-ring) * 0.5 + 32px) 20px 36px;
  border-radius: 32px;
  background: #fff;
  box-shadow: 0 -4px 30px rgb(60 40 20 / 0.05);
}

@media (min-width: 1024px) {
  /* The whole ring, plus a little clear space under it, so the bottom of the portrait and its ring
     always show above the foot of the hero, with room for the pointer depth and the idle float. On a
     short screen it is taller if the card's padding and two rows (about 176px with room under them)
     need more, so the card's bottom row never runs off the screen. */
  .mila-stage {
    display: block;
    height: max(var(--mila-ring) + clamp(16px, 2.5svh, 22.5px), var(--mila-ring) * 0.35 + var(--mila-pad) + 176px);
  }

  /* The sculpted panel: its top edge sits 35% of the ring below the ring's top, so the portrait's
     centre is 15% of the ring below the edge — as in the design. It runs past the bottom of the hero. */
  /* One padding for the navbar's sides and the card's top and sides (32px at 1440), so the logo sits
     over the stat, the navbar's action over the arrow button, and the card's content is as far from its
     top edge as from its sides */
  .mila-hero {
    --mila-pad: clamp(24px, 2.25vw, 32px);
  }

  /* The panel spans the hero's container (--mila-edge, above) */
  .mila-panel {
    left: var(--mila-edge);
    right: var(--mila-edge);
    top: calc(var(--mila-ring) * 0.35);
    height: calc(var(--mila-ring) * 0.78);
    filter: drop-shadow(0 -6px 28px rgb(60 40 20 / 0.06));
  }

  .mila-panel-side {
    flex: 1 1 0;
    height: 100%;
    background: #fff;
  }

  .mila-panel-dip {
    width: calc(var(--mila-ring) * 1.72);
    height: 100%;
  }

  /* One grid: the stat and the tiles on the first row, the partner names and the live count on the
     second, starting --mila-pad below the panel's top edge, as far as they sit from its sides. */
  .mila-panel-info {
    --mila-panel-inset: calc(var(--mila-edge) + var(--mila-pad));

    display: grid;
    grid-template-columns: auto 1fr auto;
    grid-template-rows: auto auto;
    align-content: start;
    row-gap: clamp(18px, 2.6svh, 23.4px);
    left: var(--mila-panel-inset);
    right: var(--mila-panel-inset);
    top: calc(var(--mila-ring) * 0.35);
    bottom: 0;
    height: auto;
    width: auto;
    margin: 0;
    padding: var(--mila-pad) 0 0;
    border-radius: 0;
    background: none;
    box-shadow: none;
  }
}

@media (min-width: 1024px) {
  .mila-stats {
    grid-area: 1 / 1;
    align-self: center;
  }

  .mila-platforms {
    grid-area: 1 / 3;
    align-self: center;
    justify-self: end;
  }

  /* The second row's two blocks start level, so "Worked with" and "Live followers" share a line */
  .mila-partner-block {
    grid-area: 2 / 1;
    align-self: start;
  }

  .mila-live {
    grid-area: 2 / 3;
    align-self: start;
    justify-self: end;
  }
}

/* The partner names sit on one line at their own widths, 17px at 1440 and smaller on a narrower
   desktop (about 12px at 1024), so the row always clears the portrait. */
@media (min-width: 1024px) {
  .mila-partners {
    flex-wrap: nowrap;
    justify-content: flex-start;
    column-gap: 1em;
    font-size: clamp(12px, 1.18vw, 17px);
  }
}

/* The stat and the platform row scale with the screen's width, so on a narrower desktop they still
   clear the portrait between them; at 1440px they reach their full size and stop. */
.mila-stats {
  gap: clamp(14px, 1.7vw, 24.5px);
}

.mila-socials {
  gap: clamp(10px, 1.25vw, 18px);
}

.mila-tile,
.mila-more {
  width: clamp(50px, 3.9vw, 56px);
  height: clamp(50px, 3.9vw, 56px);
}

/* The least gap between the buttons and the portrait; any spare height on desktop is added above it. */
.mila-stage-wrap {
  margin-top: 2.5rem;
}

.mila-tile,
.mila-more {
  transition: filter 0.3s ease;
}

.mila-tile {
  filter: drop-shadow(0 1px 1px rgb(14 14 14 / 0.05)) drop-shadow(0 10px 12px rgb(60 40 20 / 0.14));
}

/* A platform's follower chip rises 4px into place as it fades in, and leaves a little quicker. */
.mila-tip {
  transition:
    opacity 0.15s ease,
    translate 0.15s ease;
}

.group:hover > .mila-tip,
.group:focus-within > .mila-tip {
  transition:
    opacity 0.22s cubic-bezier(0.22, 1, 0.36, 1),
    translate 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.mila-tile:hover {
  filter: drop-shadow(0 1px 1px rgb(14 14 14 / 0.06)) drop-shadow(0 14px 16px rgb(60 40 20 / 0.2));
}

.mila-tile:focus-visible,
.mila-more:focus-visible {
  outline: 2px solid rgb(14 14 14 / 0.35);
  outline-offset: 3px;
}

/* The "more" button: a hairline frame like the light button, turning orange on hover with it. */
.mila-more .mila-cut-frame {
  --mila-fill: #fdfcfa;

  transition:
    background-color 0.3s ease,
    color 0.3s ease;
}

.mila-more:hover .mila-cut-frame,
.mila-more:focus-visible .mila-cut-frame {
  --mila-fill: #fff3e8;

  background: var(--color-mila-orange);
  color: var(--color-mila-orange-deep);
}

/* Partner wordmarks: muted, so the follower stat stays the lead. */
.mila-partner {
  color: rgb(14 14 14 / 0.42);
}

/* The live count's dot: a soft orange ring pulses out from it, every two seconds. */
.mila-live-dot::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 9999px;
  background: var(--color-mila-orange);
  animation: mila-live 2s ease-out infinite;
}

@keyframes mila-live {
  from {
    transform: scale(1);
    opacity: 0.55;
  }

  to {
    transform: scale(2.8);
    opacity: 0;
  }
}

/* Backdrop: a near-invisible grid, and one faint warm-white light drifting slowly behind it. */
.mila-grid {
  background-image:
    linear-gradient(to right, rgb(40 30 20 / 0.032) 1px, transparent 1px),
    linear-gradient(to bottom, rgb(40 30 20 / 0.032) 1px, transparent 1px);
  background-size: 60px 60px;
  background-position: center top;
}

.mila-light {
  left: -10vw;
  top: -25vw;
  width: 75vw;
  height: 75vw;
  border-radius: 9999px;
  background: radial-gradient(circle, rgb(255 251 244 / 0.9), transparent 62%);
  opacity: 0.6;
  animation: mila-drift 12s ease-in-out infinite alternate;
}

/* The drift moves the light's 'translate', leaving its transform free for the lean toward the
   pointer (hero-backdrop.tsx). */
@keyframes mila-drift {
  to {
    translate: 28vw 6vw;
  }
}

/* The headline and portrait entrances run in CSS, not JavaScript, so they start as the page paints
   instead of after the page's scripts load. Each line rises 28px and comes into focus; the badge settles
   from 94% a beat after its line; the headline waits for data-font (animated-headline.tsx), set once its
   font has loaded. The portrait rises 50px from 94%, its timing as INTRO.portrait in config.ts. */
.mila-line {
  opacity: 0;
}

.mila-headline[data-font] .mila-line {
  opacity: 1;
  animation: mila-rise 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.mila-headline[data-font] .mila-line-one {
  animation-delay: 0.12s;
}

.mila-headline[data-font] .mila-line-two {
  animation-delay: 0.25s;
}

.mila-headline[data-font] .mila-badge-pop {
  animation: mila-pop 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.33s both;
}

.mila-portrait-in {
  animation: mila-portrait-in 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.65s both;
}

@keyframes mila-rise {
  from {
    opacity: 0;
    filter: blur(8px);
    transform: translateY(28px);
  }
}

@keyframes mila-pop {
  from {
    transform: scale(0.94);
  }
}

@keyframes mila-portrait-in {
  from {
    opacity: 0;
    transform: translateY(50px) scale(0.94);
  }
}

@keyframes mila-fade-in {
  from {
    opacity: 0;
  }
}

/* Idle: the portrait floats by 2px, once the entrance has settled. */
.mila-float {
  animation: mila-float 5s ease-in-out 1.8s infinite;
}

@keyframes mila-float {
  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-2px);
  }
}

/* Reduced motion: the OS preference, unless the reducedMotion prop says otherwise */
@media (prefers-reduced-motion: reduce) {
  .mila-root:not([data-reduced-motion='never']) {
/* The entrances keep their fades and drop the movement */
  .mila-headline[data-font] .mila-line,
  .mila-portrait-in {
    animation-name: mila-fade-in;
  }

  .mila-headline[data-font] .mila-badge-pop {
    animation: none;
  }

  .mila-float,
  .mila-light,
  .mila-live-dot::before,
  .mila-brand:hover .mila-brand-dot {
    animation: none;
  }

  .mila-burger > span {
    transition: none;
  }

  .mila-button,
  .mila-button-arrow {
    transition: none;
  }

  /* No sweep or roll: the orange simply fades in. */
  .mila-button-wash {
    translate: 0 0;
    opacity: 0;
    transition: opacity 0.25s ease;
  }

  .mila-button:hover .mila-button-wash,
  .mila-button:focus-visible .mila-button-wash {
    opacity: 1;
  }

  .mila-roll-char {
    text-shadow: none;
    transition: color 0.25s ease;
  }

  .mila-nav-link:hover .mila-roll-char,
  .mila-nav-link:focus-visible .mila-roll-char {
    transform: none;
    color: var(--color-mila-orange);
  }

  .mila-button:not([data-variant='secondary']):hover,
  .mila-button:hover .mila-button-arrow {
    transform: none;
  }
  }
}

.mila-root[data-reduced-motion='always'] {
/* The entrances keep their fades and drop the movement */
  .mila-headline[data-font] .mila-line,
  .mila-portrait-in {
    animation-name: mila-fade-in;
  }

  .mila-headline[data-font] .mila-badge-pop {
    animation: none;
  }

  .mila-float,
  .mila-light,
  .mila-live-dot::before,
  .mila-brand:hover .mila-brand-dot {
    animation: none;
  }

  .mila-burger > span {
    transition: none;
  }

  .mila-button,
  .mila-button-arrow {
    transition: none;
  }

  /* No sweep or roll: the orange simply fades in. */
  .mila-button-wash {
    translate: 0 0;
    opacity: 0;
    transition: opacity 0.25s ease;
  }

  .mila-button:hover .mila-button-wash,
  .mila-button:focus-visible .mila-button-wash {
    opacity: 1;
  }

  .mila-roll-char {
    text-shadow: none;
    transition: color 0.25s ease;
  }

  .mila-nav-link:hover .mila-roll-char,
  .mila-nav-link:focus-visible .mila-roll-char {
    transform: none;
    color: var(--color-mila-orange);
  }

  .mila-button:not([data-variant='secondary']):hover,
  .mila-button:hover .mila-button-arrow {
    transform: none;
  }
}
`

/* -------------------------------------------------------------------------------------------------
 * Icons
 * ---------------------------------------------------------------------------------------------- */

/** The Instagram app mark: the warm-to-violet gradient tile with the white camera outline. */
const InstagramMark = (props: SVGProps< SVGSVGElement >) => {
  const id = useId()

  return (
    <svg viewBox='0 0 48 48' aria-hidden {...props}>
      <defs>
        <radialGradient id={`${id}-glow`} cx='0.28' cy='1.05' r='1.25'>
          <stop offset='0' stopColor='#ffdd55' />
          <stop offset='0.12' stopColor='#ffcf45' />
          <stop offset='0.42' stopColor='#ff543e' />
          <stop offset='0.7' stopColor='#e1306c' />
          <stop offset='1' stopColor='#8a3ab9' />
        </radialGradient>
      </defs>
      <rect width='48' height='48' rx='12' fill={`url(#${id}-glow)`} />
      <rect x='10.5' y='10.5' width='27' height='27' rx='8' fill='none' stroke='#fff' strokeWidth='3' />
      <circle cx='24' cy='24' r='6.4' fill='none' stroke='#fff' strokeWidth='3' />
      <circle cx='31.6' cy='16.4' r='1.9' fill='#fff' />
    </svg>
  )
}

/** The TikTok mark on its black disc: the white note with its cyan and red offset edges. */
const TiktokMark = (props: SVGProps< SVGSVGElement >) => (
  <svg viewBox='0 0 48 48' aria-hidden {...props}>
    <circle cx='24' cy='24' r='24' fill='#0b0b0b' />
    <path
      fill='#25f4ee'
      d='M30.4 13.4a6.6 6.6 0 0 0 4.4 2.1v4a10.4 10.4 0 0 1-4.4-1.2v8.3a7.6 7.6 0 1 1-7.6-7.6c.4 0 .8 0 1.1.1v4.2a3.5 3.5 0 1 0 2.4 3.3V11.3h4.1z'
      transform='translate(-1.2 -0.8)'
    />
    <path
      fill='#fe2c55'
      d='M30.4 13.4a6.6 6.6 0 0 0 4.4 2.1v4a10.4 10.4 0 0 1-4.4-1.2v8.3a7.6 7.6 0 1 1-7.6-7.6c.4 0 .8 0 1.1.1v4.2a3.5 3.5 0 1 0 2.4 3.3V11.3h4.1z'
      transform='translate(1.2 0.8)'
    />
    <path
      fill='#fff'
      d='M30.4 13.4a6.6 6.6 0 0 0 4.4 2.1v4a10.4 10.4 0 0 1-4.4-1.2v8.3a7.6 7.6 0 1 1-7.6-7.6c.4 0 .8 0 1.1.1v4.2a3.5 3.5 0 1 0 2.4 3.3V11.3h4.1z'
    />
  </svg>
)

/** The YouTube play button: the red rounded tile with the white triangle. */
const YoutubeMark = (props: SVGProps< SVGSVGElement >) => (
  <svg viewBox='0 0 48 48' aria-hidden {...props}>
    <rect y='6' width='48' height='36' rx='10' fill='#ff0000' />
    <path d='M19.5 16.5v15l13-7.5z' fill='#fff' />
  </svg>
)

/**
 * The profile panel's top edge where it dips behind the portrait: flat at both ends, then curving down past the
 * ring to the portrait's centre. Drawn for a 384px ring and scaled with it.
 */
const PanelDip = (props: SVGProps< SVGSVGElement >) => (
  <svg viewBox='0 0 660 300' preserveAspectRatio='none' fill='currentColor' aria-hidden {...props}>
    <path d='M0 0H17C62 0 100 30 138 58C176 86 250 175 330 175C410 175 484 86 522 58C560 30 598 0 643 0H660V300H0Z' />
  </svg>
)

const SOCIAL_ICONS: Record< MilaSocial['id'], ComponentType< SVGProps< SVGSVGElement > > > = {
  tiktok: TiktokMark,
  instagram: InstagramMark,
  youtube: YoutubeMark
}

/* -------------------------------------------------------------------------------------------------
 * Story ring
 * ---------------------------------------------------------------------------------------------- */

const RING_SIZE = 400
const RING_CENTRE = RING_SIZE / 2

/** The photo's frame (the photo plus its orange border) as a share of the ring's square. */
const ringFrame = (width: number) => ((RING_CENTRE - width / 2 - 1 - width / 2 - 3) * 2) / RING_SIZE

const ringPoint = (radius: number, degrees: number) => {
  const radians = (degrees * Math.PI) / 180

  return `${(RING_CENTRE + radius * Math.sin(radians)).toFixed(2)} ${(RING_CENTRE - radius * Math.cos(radians)).toFixed(2)}`
}

/** The white fill over one segment's faint track: this quarter's share of the reel is progress minus quarter. */
const SegmentFill = ({ path, quarter, progress, width }: { path: string; quarter: number; progress: MotionValue< number >; width: number }) => {
  const pathLength = useTransform(progress, value => Math.min(Math.max(value - quarter, 0), 1))
  const opacity = useTransform(pathLength, value => (value > 0.002 ? 1 : 0))

  return (
    <m.path
      d={path}
      fill='none'
      strokeWidth={width}
      strokeLinecap='round'
      style={{ pathLength, opacity }}
      className='mila-segment-fill'
    />
  )
}

/** Four equal arcs of one circle, each a quarter turn less the gap, so the gaps sit on 12, 3, 6 and 9 o'clock. */
const StoryRing = ({ progress, className }: { progress: MotionValue< number >; className?: string }) => {
  const { ring, intro } = useMila()
  const radius = RING_CENTRE - ring.width / 2 - 1

  const segments = [0, 1, 2, 3].map(quarter => {
    const from = quarter * 90 + ring.gap / 2
    const to = (quarter + 1) * 90 - ring.gap / 2

    return `M ${ringPoint(radius, from)} A ${radius} ${radius} 0 0 1 ${ringPoint(radius, to)}`
  })

  return (
    <svg viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`} aria-hidden className={className}>
      {segments.map((path, quarter) => (
        <m.path
          key={path}
          d={path}
          fill='none'
          strokeWidth={ring.width}
          strokeLinecap='round'
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{
            pathLength: {
              duration: intro.ring.duration,
              delay: intro.ring.delay + quarter * intro.ring.gap,
              ease: EASE
            },
            opacity: { duration: 0.12, delay: intro.ring.delay + quarter * intro.ring.gap }
          }}
          className='mila-segment'
        />
      ))}

      {segments.map((path, quarter) => (
        <SegmentFill key={`${path}-fill`} path={path} quarter={quarter} progress={progress} width={ring.width} />
      ))}
    </svg>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Pointer parallax
 * ---------------------------------------------------------------------------------------------- */

/**
 * The pointer's place over the hero as two smoothed values from -1 to 1, moved by a desktop mouse only and easing
 * back to 0 when it leaves. Motion values, so a pointer move never re-renders React.
 */
const usePointerParallax = (target: RefObject< HTMLElement | null >) => {
  const { parallax } = useMila()
  const reduce = useReduce()
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const x = useSpring(rawX, parallax.smoothing)
  const y = useSpring(rawY, parallax.smoothing)

  useEffect(() => {
    const element = target.current

    if (!element || reduce) return

    const desktopMouse = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)')
    let box = element.getBoundingClientRect()
    let stale = false

    // Scroll and resize only mark the box stale; it is read again on the next pointer move, before any write
    const measure = () => {
      stale = true
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !desktopMouse.matches) return

      if (stale) {
        box = element.getBoundingClientRect()
        stale = false
      }

      rawX.set(((event.clientX - box.left) / box.width - 0.5) * 2)
      rawY.set(((event.clientY - box.top) / box.height - 0.5) * 2)
    }

    const handlePointerLeave = () => {
      rawX.set(0)
      rawY.set(0)
    }

    element.addEventListener('pointermove', handlePointerMove)
    element.addEventListener('pointerleave', handlePointerLeave)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, { passive: true })

    return () => {
      element.removeEventListener('pointermove', handlePointerMove)
      element.removeEventListener('pointerleave', handlePointerLeave)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure)
    }
  }, [target, reduce, rawX, rawY])

  return { x, y }
}

type Pointer = { x: MotionValue< number >; y: MotionValue< number > }

/* -------------------------------------------------------------------------------------------------
 * Backdrop
 * ---------------------------------------------------------------------------------------------- */

// The badge orange, as RGB for the canvas fill
const GLOW_ORANGE = '255 122 26'

// Anything the pointer can press: the cells never light under these
const CONTROLS = 'a, button, [role="button"]'

// How far past a control's edge its cells stay clear, and the seconds a cell beside one takes to clear
const KEEP_CLEAR = 4
const QUICK_CLEAR = 0.12

// Milliseconds between re-measures of the controls' zones while the pointer moves
const ZONES_EVERY = 100

// A fixed 0-1 value per cell, so each cell keeps its own share of the variance from frame to frame
const cellNoise = (column: number, row: number) => {
  const value = Math.sin(column * 127.1 + row * 311.7) * 43758.5453

  return value - Math.floor(value)
}

/**
 * The grid cells nearest a desktop mouse warm to the badge orange, softly, and clear again after it moves on. It is
 * a canvas inside the grid layer, so the cells move with the grid's own pointer shift. One animation frame loop runs
 * while any cell is changing and stops when all are clear; nothing re-renders React.
 */
const GridCellGlow = () => {
  const canvas = useRef< HTMLCanvasElement >(null)
  const { gridGlow } = useMila()
  const reduce = useReduce()

  useEffect(() => {
    const element = canvas.current
    const grid = element?.parentElement
    const hero = element?.closest('section')
    const context = element?.getContext('2d')

    if (!element || !grid || !hero || !context || reduce) return

    const targetFor = (distance: number, column: number, row: number) => {
      const band = gridGlow.bands.find(item => distance < item.within)

      if (!band) return 0

      return band.opacity * (1 - gridGlow.variance / 2 + cellNoise(column, row) * gridGlow.variance)
    }

    const desktopMouse = window.matchMedia('(hover: hover) and (pointer: fine)')
    const cells = new Map< string, { column: number; row: number; opacity: number } >()
    let pointer: { x: number; y: number } | null = null
    let frame = 0
    let last = 0
    let size = 60
    let offsetX = 0
    let gridWidth = 0
    let gridHeight = 0
    let zones: { left: number; right: number; top: number; bottom: number }[] = []
    let zonesAt = 0

    // The zones around every button and link, in the grid's own coordinates: no cell touching one is lit
    const measureZones = () => {
      const box = grid.getBoundingClientRect()

      zonesAt = performance.now()

      zones = Array.from(hero.querySelectorAll(CONTROLS), control => {
        const rect = control.getBoundingClientRect()

        return {
          left: rect.left - box.left - KEEP_CLEAR,
          right: rect.right - box.left + KEEP_CLEAR,
          top: rect.top - box.top - KEEP_CLEAR,
          bottom: rect.bottom - box.top + KEEP_CLEAR
        }
      })
    }

    const resize = () => {
      const ratio = window.devicePixelRatio || 1

      gridWidth = grid.clientWidth
      gridHeight = grid.clientHeight
      element.width = Math.round(gridWidth * ratio)
      element.height = Math.round(gridHeight * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      size = parseFloat(getComputedStyle(grid).backgroundSize) || 60

      // background-position: center top centres one tile, so the first vertical line sits here
      offsetX = ((((gridWidth - size) / 2) % size) + size) % size
      measureZones()
    }

    const draw = (time: number) => {
      const step = last ? Math.min((time - last) / 1000, 0.05) : 1 / 60

      last = time

      const blocked = (column: number, row: number) => {
        const left = offsetX + column * size
        const top = row * size

        return zones.some(zone => left < zone.right && left + size > zone.left && top < zone.bottom && top + size > zone.top)
      }

      // Every cell near the pointer gets a target; cells already lit keep easing toward theirs
      const targets = new Map< string, number >()

      if (pointer) {
        const nearby: { key: string; column: number; row: number; distance: number; target: number }[] = []

        const reach = gridGlow.bands[gridGlow.bands.length - 1].within
        const first = Math.floor((pointer.x - offsetX - reach) / size)
        const lastColumn = Math.floor((pointer.x - offsetX + reach) / size)
        const top = Math.floor((pointer.y - reach) / size)
        const bottom = Math.floor((pointer.y + reach) / size)

        for (let column = first; column <= lastColumn; column++) {
          for (let row = top; row <= bottom; row++) {
            const centreX = offsetX + column * size + size / 2
            const centreY = row * size + size / 2
            const distance = Math.hypot(centreX - pointer.x, centreY - pointer.y)
            const target = targetFor(distance, column, row)

            if (target > 0 && !blocked(column, row)) nearby.push({ key: `${column}:${row}`, column, row, distance, target })
          }
        }

        // Only the nearest few, so the cluster stays small
        nearby
          .sort((a, b) => a.distance - b.distance)
          .slice(0, gridGlow.cells)
          .forEach(({ key, column, row, target }) => {
            targets.set(key, target)
            if (!cells.has(key)) cells.set(key, { column, row, opacity: 0 })
          })
      }

      context.clearRect(0, 0, gridWidth, gridHeight)

      let moving = false

      cells.forEach((cell, key) => {
        const target = targets.get(key) ?? 0
        const rising = target > cell.opacity

        // A cell beside a control clears quickly, so the control's own hover is never framed by orange
        const fade = rising ? gridGlow.fadeIn : blocked(cell.column, cell.row) ? QUICK_CLEAR : gridGlow.fadeOut
        const ease = 1 - Math.exp(-step / (fade / 3))

        cell.opacity += (target - cell.opacity) * ease

        if (target === 0 && cell.opacity < 0.002) {
          cells.delete(key)

          return
        }

        if (Math.abs(target - cell.opacity) > 0.001) moving = true

        context.fillStyle = `rgb(${GLOW_ORANGE} / ${cell.opacity})`
        context.fillRect(offsetX + cell.column * size + 1, cell.row * size + 1, size - 1, size - 1)
      })

      frame = moving ? requestAnimationFrame(draw) : 0
      if (!frame) last = 0
    }

    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw)
    }

    const handlePointerLeave = () => {
      pointer = null
      wake()
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !desktopMouse.matches) return

      // Over a button or link the cells stay still and clear, so a hover there only ever warms the control
      if (event.target instanceof Element && event.target.closest(CONTROLS)) {
        handlePointerLeave()

        return
      }

      const rect = grid.getBoundingClientRect()

      // Controls can move (hover, entrances), so re-measure them from the event, not the frame loop
      if (event.timeStamp - zonesAt > ZONES_EVERY) measureZones()

      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top }
      wake()
    }

    const observer = new ResizeObserver(resize)

    observer.observe(grid)
    resize()
    hero.addEventListener('pointermove', handlePointerMove)
    hero.addEventListener('pointerleave', handlePointerLeave)

    return () => {
      observer.disconnect()
      hero.removeEventListener('pointermove', handlePointerMove)
      hero.removeEventListener('pointerleave', handlePointerLeave)
      cancelAnimationFrame(frame)
    }
  }, [reduce, gridGlow])

  return <canvas ref={canvas} aria-hidden className='absolute inset-0 size-full' />
}

/**
 * The page behind everything: a warm off-white with a faint grid shifting against the pointer, its cells nearest
 * the pointer warming softly to orange, and one faint light drifting across it that leans toward the pointer.
 */
const HeroBackdrop = ({ pointer }: { pointer: Pointer }) => {
  const { parallax } = useMila()
  const x = useTransform(pointer.x, value => value * -parallax.grid)
  const y = useTransform(pointer.y, value => value * -parallax.grid)
  const lightX = useTransform(pointer.x, value => value * parallax.light)
  const lightY = useTransform(pointer.y, value => value * parallax.light * 0.6)

  return (
    <div aria-hidden className='pointer-events-none absolute inset-0 overflow-hidden'>
      <m.div style={{ x, y }} className='mila-grid absolute -inset-4'>
        <GridCellGlow />
      </m.div>
      <m.div style={{ x: lightX, y: lightY }} className='mila-light absolute' />
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Buttons
 * ---------------------------------------------------------------------------------------------- */

type CutButtonProps = {
  href?: string
  label: string
  variant: 'primary' | 'secondary' | 'compact'
  arrow?: boolean
  className?: string
  onClick?: () => void
}

const SIZES = {
  primary: 'h-[52px] gap-2.5 px-7 text-[16px] lg:h-[52px] lg:px-[30px] lg:text-[17px] [--mila-cut:10px]',
  secondary: 'h-[52px] gap-2.5 px-7 text-[16px] lg:h-[52px] lg:px-[30px] lg:text-[17px] [--mila-cut:10px]',

  // The arrow side is a touch tighter than the label side, as the arrow's own box carries white space
  compact:
    'h-10 gap-2 pr-4 pl-5 text-[14px] lg:h-[42px] lg:gap-[9px] lg:pr-[16px] lg:pl-[20px] lg:text-[15px] [--mila-cut:9px]'
}

/**
 * The block's one button shape, with short diagonal cuts at the corners; the shadow is a drop-shadow on the outer
 * element, as clip-path would cut off a box-shadow. On hover the dark buttons fill orange from the bottom, and the
 * light one (a hairline frame) takes an orange hairline and label.
 */
const CutButton = ({ href, label, variant, arrow = false, className = '', onClick }: CutButtonProps) => {
  const dark = variant !== 'secondary'

  return (
    <a
      href={href}
      onClick={onClick}
      data-variant={variant}
      className={cn('mila-button group relative shrink-0 outline-none', className || 'inline-flex')}
    >
      <span
        className={cn(
          'mila-cut relative inline-flex items-center font-medium tracking-[-0.01em] whitespace-nowrap',
          dark ? 'bg-mila-ink text-white' : 'mila-cut-frame text-mila-ink',
          SIZES[variant]
        )}
      >
        {dark && <span aria-hidden className='mila-button-wash' />}
        <span className='relative'>{label}</span>
        {arrow && (
          <ArrowUpRight
            aria-hidden
            strokeWidth={1.6}
            className='mila-button-arrow relative size-[1.3em] transition-transform duration-300 ease-out'
          />
        )}
      </span>
    </a>
  )
}

/** The two actions, rising in a few frames apart. The entrance lives on these wrappers, never on the buttons' own transform. */
const HeroActions = () => {
  const { actions, intro } = useMila()

  const buttons: ReactNode[] = []

  if (actions?.primary)
    buttons.push(<CutButton key='primary' href={actions.primary.href} label={actions.primary.label} variant='primary' arrow />)

  if (actions?.secondary)
    buttons.push(<CutButton key='secondary' href={actions.secondary.href} label={actions.secondary.label} variant='secondary' />)

  if (!buttons.length) return null

  return (
    <div className='flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4'>
      {buttons.map((button, index) => (
        <m.div
          key={index}
          initial={{ opacity: 0, transform: 'translateY(14px)' }}
          animate={{ opacity: 1, transform: 'translateY(0px)' }}
          transition={{
            duration: intro.actions.duration,
            delay: intro.actions.delay + index * intro.actions.gap,
            ease: EASE
          }}
          className='flex justify-center [&>a]:w-full sm:[&>a]:w-auto [&>a>span]:w-full [&>a>span]:justify-center'
        >
          {button}
        </m.div>
      ))}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Navbar
 * ---------------------------------------------------------------------------------------------- */

const ITEM_IN = { opacity: 0, transform: 'translateY(-8px)' }
const ITEM_SHOWN = { opacity: 1, transform: 'translateY(0px)' }

/**
 * A cut-corner bar whose links fold into a menu below 1024px. Each desktop link rolls its letters orange on hover,
 * and one shared layoutId tint glides to the link the pointer or keyboard is on; screen readers get each label once.
 */
const HeroNavbar = () => {
  const { brand, navLinks, navCta, intro } = useMila()
  const [open, setOpen] = useState(false)
  const [hovered, setHovered] = useState< string | null >(null)
  const menuId = useId()
  const hoverId = useId()

  // When each item of the bar arrives: in order, a few frames apart, starting just after the bar
  const itemDelay = (order: number) => intro.nav.delay + 0.12 + order * 0.05

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: globalThis.KeyboardEvent) => event.key === 'Escape' && setOpen(false)
    const handleResize = () => window.innerWidth >= 1024 && setOpen(false)

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('resize', handleResize)
    }
  }, [open])

  return (
    <m.header
      initial={{ opacity: 0, transform: 'translateY(-16px)' }}
      animate={{ opacity: 1, transform: 'translateY(0px)' }}
      transition={{ duration: intro.nav.duration, delay: intro.nav.delay, ease: EASE }}
      className='mila-header absolute inset-x-0 top-4 z-50 px-(--mila-edge) lg:top-[16px]'
    >
      <nav
        aria-label='Primary'
        className='mila-cut mila-cut-frame mx-auto flex h-16 max-w-[1168px] items-center justify-between gap-6 pr-2.5 pl-6 [--mila-cut:14px] lg:grid lg:h-[64px] lg:max-w-none lg:grid-cols-[1fr_auto_1fr] lg:pr-(--mila-pad) lg:pl-(--mila-pad)'
      >
        <m.a
          href={brand?.href}
          initial={ITEM_IN}
          animate={ITEM_SHOWN}
          transition={{ duration: intro.nav.duration, delay: itemDelay(0), ease: EASE }}
          className='mila-brand font-mila-serif text-mila-ink justify-self-start rounded-sm text-[34px] leading-none font-semibold tracking-[-0.035em] outline-none focus-visible:ring-2 focus-visible:ring-black/30 lg:text-[40px]'
        >
          {brand?.name}
          <span aria-hidden className='mila-brand-dot text-mila-orange'>
            .
          </span>
        </m.a>

        <ul onPointerLeave={() => setHovered(null)} className='hidden items-center gap-3 lg:flex'>
          {navLinks.map((link, order) => (
            <m.li
              key={link.label}
              initial={ITEM_IN}
              animate={ITEM_SHOWN}
              transition={{ duration: intro.nav.duration, delay: itemDelay(order + 1), ease: EASE }}
              className='relative'
            >
              {hovered === link.label && (
                <m.span
                  layoutId={hoverId}
                  aria-hidden
                  transition={{ type: 'spring', stiffness: 520, damping: 42 }}
                  className='mila-cut bg-mila-orange/[0.08] absolute inset-0 [--mila-cut:7px]'
                />
              )}
              <a
                href={link.href}
                onPointerEnter={() => setHovered(link.label)}
                onFocus={() => setHovered(link.label)}
                onBlur={() => setHovered(null)}
                className='mila-nav-link relative inline-flex rounded-sm px-3.5 py-2 text-[16px] font-medium tracking-[-0.01em] outline-none focus-visible:ring-2 focus-visible:ring-black/30'
              >
                <span className='sr-only'>{link.label}</span>
                <span aria-hidden className='mila-roll'>
                  {Array.from(link.label, (char, index) => (
                    <span key={index} style={{ '--i': index } as CSSProperties} className='mila-roll-char'>
                      {char}
                    </span>
                  ))}
                </span>
              </a>
            </m.li>
          ))}
        </ul>

        <m.div
          initial={ITEM_IN}
          animate={ITEM_SHOWN}
          transition={{ duration: intro.nav.duration, delay: itemDelay(navLinks.length + 1), ease: EASE }}
          className='flex items-center gap-2.5 justify-self-end'
        >
          {navCta && <CutButton href={navCta.href} label={navCta.label} variant='compact' arrow className='hidden sm:inline-flex' />}
          <button
            type='button'
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen(value => !value)}
            className='mila-menu-toggle text-mila-ink size-11 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black/35 lg:hidden'
          >
            <span className='mila-cut mila-cut-frame grid size-full place-items-center [--mila-cut:10px]'>
              <span aria-hidden data-open={open} className='mila-burger'>
                <span />
                <span />
              </span>
            </span>
          </button>
        </m.div>
      </nav>

      <AnimatePresence>
        {open && (
          <m.div
            id={menuId}
            initial={{ opacity: 0, transform: 'translateY(-6px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            exit={{ opacity: 0, transform: 'translateY(-6px)' }}
            transition={{ duration: 0.22, ease: EASE }}
            className='mila-cut mila-cut-frame mx-auto mt-2 max-w-[1168px] p-2 [--mila-cut:14px] lg:hidden'
          >
            <ul className='flex flex-col'>
              {navLinks.map((link, order) => (
                <m.li
                  key={link.label}
                  initial={{ opacity: 0, transform: 'translateX(-10px)' }}
                  animate={{ opacity: 1, transform: 'translateX(0px)' }}
                  transition={{ duration: 0.3, delay: 0.04 + order * 0.04, ease: EASE }}
                >
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className='text-mila-ink hover:text-mila-orange-deep focus-visible:text-mila-orange-deep hover:bg-mila-orange/[0.07] focus-visible:bg-mila-orange/[0.07] mila-cut flex min-h-12 items-center px-4 text-[16px] font-medium transition-colors outline-none [--mila-cut:9px]'
                  >
                    {link.label}
                  </a>
                </m.li>
              ))}
              {navCta && (
                <m.li
                  initial={{ opacity: 0, transform: 'translateX(-10px)' }}
                  animate={{ opacity: 1, transform: 'translateX(0px)' }}
                  transition={{ duration: 0.3, delay: 0.04 + navLinks.length * 0.04, ease: EASE }}
                  className='mt-2 sm:hidden'
                >
                  <CutButton
                    href={navCta.href}
                    label={navCta.label}
                    variant='compact'
                    arrow
                    className='flex w-full [&>span]:w-full [&>span]:justify-center'
                    onClick={() => setOpen(false)}
                  />
                </m.li>
              )}
            </ul>
          </m.div>
        )}
      </AnimatePresence>
    </m.header>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Headline
 * ---------------------------------------------------------------------------------------------- */

// The longest the entrance waits for the headline's font before showing it in whatever face is ready
const FONT_WAIT = 1500

// A sine ease-in-out on every swing, like a wrist rather than a metronome
const SINE = [0.37, 0, 0.63, 1] as const

/**
 * The orange word ending the headline. The badge eases to the live word's width (measured from hidden copies of
 * every word), so the centred line re-centres smoothly. It is not a control: it takes no clicks and no hover.
 */
const RotatingBadge = ({ index }: { index: number }) => {
  const { stories, badge } = useMila()
  const [widths, setWidths] = useState< number[] >([])
  const sizer = useRef< HTMLSpanElement >(null)
  const shell = useRef< HTMLSpanElement >(null)
  const shown = useRef(index)
  const reduce = useReduce()

  const word = stories[index]?.word ?? ''
  const travel = reduce ? 0 : badge.lift
  const blur = reduce ? 'blur(0px)' : 'blur(4px)'
  const width = widths[index]

  // Only a new word eases the width. The first measure and a re-measure (the web font arriving) settle at once
  useEffect(() => {
    const element = shell.current

    if (!element || !width) return

    const swapped = shown.current !== index

    shown.current = index
    animate(element, { width }, { duration: swapped ? badge.swap * 0.6 : 0, ease: EASE })
  }, [index, width, badge.swap])

  useEffect(() => {
    const element = sizer.current

    if (!element) return

    // Layout widths, not getBoundingClientRect: the headline is still scaling in when this first runs
    const measure = () => setWidths(Array.from(element.children, child => (child as HTMLElement).offsetWidth))

    const observer = new ResizeObserver(measure)

    observer.observe(element)
    document.fonts?.ready.then(measure)

    return () => observer.disconnect()
  }, [])

  return (
    <m.span ref={shell} className='mila-badge-shell relative inline-block'>
      <span aria-hidden className='mila-badge-word invisible block'>
        {word}
      </span>

      <span ref={sizer} aria-hidden className='invisible absolute top-0 left-0 grid justify-items-start'>
        {stories.map(item => (
          <span key={item.word} className='mila-badge-word col-start-1 row-start-1'>
            {item.word}
          </span>
        ))}
      </span>

      <span className='mila-cut mila-badge-fill absolute inset-0 grid grid-cols-1 place-items-center overflow-hidden text-white [--mila-cut:0.2em]'>
        <AnimatePresence initial={false}>
          <m.span
            key={word}
            initial={{ transform: `translateY(${travel}px)`, opacity: 0, filter: blur }}
            animate={{ transform: 'translateY(0px)', opacity: 1, filter: 'blur(0px)' }}
            exit={{
              transform: `translateY(${-travel}px)`,
              opacity: 0,
              filter: blur,
              transition: { duration: badge.swap * 0.4, ease: EASE }
            }}
            transition={{ duration: badge.swap, delay: 0.06, ease: EASE }}
            className='mila-badge-word col-start-1 row-start-1'
          >
            {word}
          </m.span>
        </AnimatePresence>
      </span>
    </m.span>
  )
}

/**
 * Two lines, each rising in softly and coming into focus, the second a beat after the first. The entrance is CSS,
 * held until the headline's font has loaded so the text and the badge never re-set into it while they show. From
 * 1024px up each line holds to one row; below, each wraps balanced and the badge never leaves the word before it.
 */
const AnimatedHeadline = ({ index, id }: { index: number; id: string }) => {
  const { headline, stories, wave: waveTuning, intro } = useMila()
  const [fontReady, setFontReady] = useState(false)
  const element = useRef< HTMLHeadingElement >(null)
  const reduce = useReduce()
  const [wave, animateWave] = useAnimate< HTMLSpanElement >()

  // The wave waits until the second line has finished rising, so the headline lands before it moves
  const waveStart = intro.lineTwo.delay + intro.lineTwo.duration

  useEffect(() => {
    const done = () => {
      element.current?.setAttribute('data-font', '')
      setFontReady(true)
    }

    const give = window.setTimeout(done, FONT_WAIT)

    if (document.fonts?.load) {
      Promise.all([document.fonts.load('500 1em "Space Grotesk"'), document.fonts.load('600 1em "Space Grotesk"')]).then(done, done)
    } else {
      done()
    }

    return () => window.clearTimeout(give)
  }, [])

  // The wave loops once the font is ready, paused while it is off screen or the tab is hidden
  useEffect(() => {
    const target = wave.current

    if (reduce || !fontReady || !target) return

    // Started from `time` seconds into the loop, so a held wave carries on from where it stopped
    const start = (time: number) => {
      const next = animateWave(
        target,
        { rotate: waveTuning.angles },
        {
          duration: waveTuning.duration,
          times: waveTuning.times,
          delay: waveStart,
          ease: SINE,
          repeat: Infinity,
          repeatDelay: waveTuning.pause
        }
      )

      next.time = time

      return next
    }

    let controls = start(0)
    let heldAt = 0
    let onScreen = true
    let playing = true

    // Stopped rather than paused while held: a paused animation still wakes Motion on every frame
    const sync = () => {
      const run = onScreen && !document.hidden

      if (run === playing) return

      playing = run

      if (run) {
        controls = start(heldAt)
      } else {
        heldAt = controls.time
        controls.stop()
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      sync()
    })

    observer.observe(target)
    document.addEventListener('visibilitychange', sync)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      controls.stop()
    }
  }, [reduce, fontReady, wave, animateWave, waveTuning, waveStart])

  if (!headline) return null

  return (
    <h1 ref={element} id={id} className='mila-headline text-mila-ink text-center'>
      <span className='sr-only'>
        {headline.top} {headline.bottom} {stories.map(item => item.word.toLowerCase()).join(', ')}
      </span>

      <span aria-hidden className='mila-line mila-line-one block text-balance lg:whitespace-nowrap'>
        {headline.wave && (
          <>
            <span ref={wave} className='mila-wave inline-block origin-[70%_70%] will-change-transform'>
              {headline.wave}
            </span>{' '}
          </>
        )}
        {headline.top}
      </span>

      <span aria-hidden className='mila-line mila-line-two block text-balance lg:whitespace-nowrap'>
        <span className='whitespace-nowrap'>
          {headline.bottom}{' '}
          <span className='mila-badge-pop inline-block origin-left'>
            <RotatingBadge index={index} />
          </span>
        </span>
      </span>
    </h1>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Portrait, story reel and ring
 * ---------------------------------------------------------------------------------------------- */

// Whether the page has finished loading: until then the clips don't download, so they never compete with the page
const subscribeToLoad = (onChange: () => void) => {
  window.addEventListener('load', onChange)

  return () => window.removeEventListener('load', onChange)
}

const usePageLoaded = () =>
  useSyncExternalStore(
    subscribeToLoad,
    () => document.readyState === 'complete',
    () => false
  )

type StoryVideoProps = {
  src: string
  poster: string
  alt: string
  active: boolean
  upcoming: boolean
  round: number
  playing: boolean
  onScreen: boolean
}

/**
 * One story's clip in the portrait. It plays muted and inline from its first frame each time its story starts, and
 * stops once the next story has faded in over it. Nothing downloads before the page has loaded. The poster is also
 * all that shows under reduced motion.
 */
const StoryVideo = ({ src, poster, alt, active, upcoming, round, playing, onScreen }: StoryVideoProps) => {
  const video = useRef< HTMLVideoElement >(null)
  const { story } = useMila()
  const reduce = useReduce()
  const loaded = usePageLoaded()

  const needed = loaded && (active || (upcoming && playing))

  // Fetch the live clip once the page has loaded, and the next one once the reel is running
  useEffect(() => {
    const element = video.current

    if (!element || !needed) return

    if (element.readyState === HTMLMediaElement.HAVE_NOTHING) element.load()
  }, [needed])

  // From the first frame each time this story starts; paused once the next story has covered it
  useEffect(() => {
    const element = video.current

    if (!element) return

    if (!active) {
      const stop = window.setTimeout(() => element.pause(), story.fade * 1000)

      return () => window.clearTimeout(stop)
    }

    element.currentTime = 0
  }, [active, round, story.fade])

  // Plays while live once the reel runs, and while on screen in a visible tab
  useEffect(() => {
    const element = video.current

    if (!element || !active) return

    if (playing && onScreen && !reduce) {
      element.muted = true
      element.play().catch(() => {})
    } else {
      element.pause()
    }
  }, [active, playing, onScreen, reduce, round])

  return (
    <video
      ref={video}
      src={src}
      poster={active || loaded ? poster : undefined}
      muted
      playsInline
      preload={needed ? 'auto' : 'none'}
      disablePictureInPicture
      disableRemotePlayback
      aria-label={alt}
      aria-hidden={!active}
      data-active={active}
      className='mila-story-photo absolute inset-0 size-full object-cover'
    />
  )
}

type PortraitProps = {
  index: number
  round: number
  playing: boolean
  onScreen: boolean
  progress: MotionValue< number >
  pointer: Pointer
}

/**
 * Nested layers, one transform each: the pointer depth, the entrance, then the idle float. The live photo or clip
 * fades in over the one before, which stays fully visible until the fade is done, so the change never dips to the backing.
 */
const PortraitWithRing = ({ index, round, playing, onScreen, progress, pointer }: PortraitProps) => {
  const { stories, story, parallax, ring } = useMila()
  const x = useTransform(pointer.x, value => value * parallax.portrait)
  const y = useTransform(pointer.y, value => value * parallax.portrait)

  return (
    <m.div style={{ x, y }} className='mila-portrait size-full'>
      <div className='mila-portrait-in size-full'>
        <div className='mila-float relative size-full'>
          <div aria-hidden className='mila-portrait-disc bg-mila-orange absolute inset-[-1%] rounded-full' />

          <div
            style={{ inset: `${((1 - ringFrame(ring.width)) / 2) * 100}%` }}
            className='mila-photo bg-mila-orange absolute overflow-hidden rounded-full p-[2%]'
          >
            <div
              style={{ '--mila-fade': `${story.fade}s` } as CSSProperties}
              className='bg-mila-line relative size-full overflow-hidden rounded-full'
            >
              {stories.map(({ media }, position) =>
                media.kind === 'video' ? (
                  <StoryVideo
                    key={media.src}
                    src={media.src}
                    poster={media.poster}
                    alt={media.alt}
                    active={position === index}
                    upcoming={position === (index + 1) % stories.length}
                    round={round}
                    playing={playing}
                    onScreen={onScreen}
                  />
                ) : (
                  <img
                    key={media.src}
                    src={media.src}
                    alt={media.alt}
                    aria-hidden={position !== index}
                    width={media.size}
                    height={media.size}
                    fetchPriority={position === 0 ? 'high' : 'low'}
                    decoding='async'
                    draggable={false}
                    data-active={position === index}
                    className='mila-story-photo absolute inset-0 size-full object-cover'
                  />
                )
              )}
            </div>
          </div>

          <StoryRing progress={progress} className='absolute inset-0 size-full overflow-visible' />
        </div>
      </div>
    </m.div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Profile panel parts
 * ---------------------------------------------------------------------------------------------- */

/**
 * The follower stat counts up once on load as a motion value written into the text, so it never re-renders React.
 * An invisible copy of the final value holds the width, so the caption never shifts; screen readers get the plain
 * value, and reduced motion shows the final number.
 */
const AudienceStatsInner = ({ stats }: { stats: MilaStats }) => {
  const { intro } = useMila()
  const { count } = stats
  const reduce = useReduce()
  const value = useMotionValue(0)
  const text = useTransform(value, current => `${current.toFixed(count.decimals)}${count.suffix}`)

  useEffect(() => {
    // A frame later, so Motion has bound the text to the value before it changes
    if (reduce) {
      const settle = requestAnimationFrame(() => value.set(count.to))

      return () => cancelAnimationFrame(settle)
    }

    // Once only: if this runs again it carries on from wherever the count has got to rather than starting over
    const counting = animate(value, count.to, {
      duration: count.duration,
      delay: value.get() > 0 ? 0 : intro.stats.delay + 0.1,
      ease: EASE
    })

    return () => counting.stop()
  }, [reduce, value, count.to, count.duration, intro.stats.delay])

  return (
    <m.div
      initial={{ opacity: 0, transform: 'translateX(-18px)' }}
      animate={{ opacity: 1, transform: 'translateX(0px)' }}
      transition={{ duration: intro.stats.duration, delay: intro.stats.delay, ease: EASE }}
      className='mila-stats flex items-center'
    >
      <div className='flex flex-col items-start'>
        <p className='text-mila-ink relative text-[clamp(2.6rem,4.6vw,66.2px)] leading-[0.9] font-semibold tracking-[-0.065em]'>
          <span className='sr-only'>{stats.value}</span>
          <span aria-hidden className='invisible'>
            {stats.value}
          </span>
          <m.span aria-hidden className='absolute top-0 left-0 whitespace-nowrap'>
            {text}
          </m.span>
        </p>
        <m.span
          aria-hidden
          initial={{ transform: 'scaleX(0)' }}
          animate={{ transform: 'scaleX(1)' }}
          transition={{ duration: 0.6, delay: intro.stats.delay + 0.1 + count.duration * 0.7, ease: EASE }}
          className='bg-mila-orange mt-3 h-[7px] w-[86.4px] origin-left rounded-full'
        />
      </div>
      <span aria-hidden className='bg-mila-line h-[80px] w-px' />
      <p className='text-mila-ink/80 text-[clamp(15px,1.14vw,16.4px)] leading-[1.38] font-medium tracking-[-0.01em]'>
        {stats.caption?.map(line => (
          <span key={line} className='block'>
            {line}
          </span>
        ))}
      </p>
    </m.div>
  )
}

const AudienceStats = () => {
  const { stats } = useMila()

  return stats ? <AudienceStatsInner stats={stats} /> : null
}

/**
 * Each wordmark gets its own treatment, in one muted grey, sized so its capitals stand 0.8em tall whatever the face.
 * The tracked caps take back their trailing letter-spacing with a negative margin, so the gaps between names stay even.
 */
const PARTNER_LOOKS: Record< MilaPartner['look'], string > = {
  serif: 'font-mila-serif text-[1.143em] font-semibold tracking-[-0.02em]',
  caps: 'text-[1.05em] font-semibold tracking-[0.16em] -mr-[0.16em]',
  bold: 'text-[1.06em] font-bold tracking-[-0.05em]',
  italic: 'font-mila-serif text-[1.124em] italic tracking-[-0.01em]'
}

/** "Worked with" and a row of partner wordmarks under the follower stat. The names are plain text, not links. */
const PartnerLogos = () => {
  const { partners, intro } = useMila()

  if (!partners) return null

  return (
    <m.div
      initial={{ opacity: 0, transform: 'translateY(10px)' }}
      animate={{ opacity: 1, transform: 'translateY(0px)' }}
      transition={{ duration: intro.stats.duration, delay: intro.stats.delay + 0.15, ease: EASE }}
      className='mila-partner-block flex flex-col items-center gap-3 lg:items-start'
    >
      <p className='text-mila-grey text-[11px] font-semibold tracking-[0.16em] uppercase lg:text-[12px]'>{partners.label}</p>
      <ul className='mila-partners flex flex-wrap items-baseline justify-center gap-x-[1.2em] gap-y-2'>
        {partners.brands.map(brand => (
          <li key={brand.name}>
            <span className={cn('mila-partner block leading-none whitespace-nowrap select-none', PARTNER_LOOKS[brand.look])}>
              {brand.name}
            </span>
          </li>
        ))}
      </ul>
    </m.div>
  )
}

const between = ([low, high]: readonly [number, number]) => low + Math.random() * (high - low)

/**
 * The count climbs by a few followers every couple of seconds, at an uneven pace so it feels like real sign-ups
 * rather than a timer. The randomness only runs in the browser. It holds while the count is off screen or the tab
 * is hidden, and picks up with the time it had left.
 */
const useLiveCount = (ref: RefObject< HTMLElement | null >, config: MilaLiveCount, statsDelay: number) => {
  const [count, setCount] = useState< number >(config.start)

  useEffect(() => {
    const element = ref.current

    if (!element) return

    let timer = 0
    let dueAt = 0
    let remaining = (statsDelay + 1 + between(config.every)) * 1000
    let onScreen = true
    let running = false

    const start = () => {
      running = true
      dueAt = performance.now() + remaining
      timer = window.setTimeout(() => {
        setCount(current => current + Math.round(between(config.step)))
        remaining = between(config.every) * 1000
        start()
      }, remaining)
    }

    const stop = () => {
      running = false
      window.clearTimeout(timer)
      remaining = Math.max(0, dueAt - performance.now())
    }

    const sync = () => {
      const active = onScreen && !document.hidden

      if (active && !running) start()
      else if (!active && running) stop()
    }

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      sync()
    })

    sync()
    observer.observe(element)
    document.addEventListener('visibilitychange', sync)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      window.clearTimeout(timer)
    }
  }, [ref, config, statsDelay])

  return count
}

/**
 * One digit's slot: when its digit changes, the old one rolls up and out while the new one rolls up into place.
 * Slots are keyed by their place from the right, so only the digits that change move.
 */
const Digit = ({ digit }: { digit: string }) => (
  <span className='relative inline-grid overflow-hidden'>
    <AnimatePresence initial={false}>
      <m.span
        key={digit}
        initial={{ transform: 'translateY(100%)', opacity: 0 }}
        animate={{ transform: 'translateY(0%)', opacity: 1 }}
        exit={{ transform: 'translateY(-100%)', opacity: 0 }}
        transition={{ duration: 0.45, ease: EASE }}
        className='col-start-1 row-start-1'
      >
        {digit}
      </m.span>
    </AnimatePresence>
  </span>
)

/** The running follower count, headed like "Worked with" on the left, with a pulsing "live" dot. */
const LiveFollowerCountInner = ({ config }: { config: MilaLiveCount }) => {
  const { intro } = useMila()
  const root = useRef< HTMLDivElement >(null)
  const count = useLiveCount(root, config, intro.stats.delay)

  const characters = count.toLocaleString('en-US').split('')

  return (
    <m.div
      ref={root}
      initial={{ opacity: 0, transform: 'translateY(10px)' }}
      animate={{ opacity: 1, transform: 'translateY(0px)' }}
      transition={{ duration: intro.socials.duration, delay: intro.socials.delay + 0.3, ease: EASE }}
      className='mila-live flex flex-col items-center gap-3 lg:items-end'
    >
      <p className='text-mila-grey text-[11px] font-semibold tracking-[0.16em] uppercase lg:text-[12px]'>{config.heading}</p>
      <div className='flex items-center gap-3'>
        <span aria-hidden className='mila-live-dot relative grid size-2.5 place-items-center'>
          <span className='bg-mila-orange size-2.5 rounded-full' />
        </span>
        <p className='flex items-baseline gap-2'>
          <span className='sr-only'>{config.summary}</span>
          <span
            aria-hidden
            className='text-mila-ink flex text-[clamp(20px,1.55vw,22.3px)] leading-none font-semibold tracking-[-0.03em] tabular-nums'
          >
            {characters.map((character, index) =>
              /\d/.test(character) ? (
                <Digit key={characters.length - index} digit={character} />
              ) : (
                <span key={`sep-${characters.length - index}`}>{character}</span>
              )
            )}
          </span>
          <span aria-hidden className='text-mila-grey text-[clamp(13px,0.95vw,13.7px)] font-medium'>
            {config.label}
          </span>
        </p>
      </div>
    </m.div>
  )
}

const LiveFollowerCount = () => {
  const { liveCount } = useMila()

  return liveCount ? <LiveFollowerCountInner config={liveCount} /> : null
}

// Hovering lifts a platform tile a little, without scaling it
const HOVER = { y: -3 }

/**
 * Platform tiles, a hairline, then the "more" button in the same cut-corner outline, each sliding in from the right
 * a few frames after the last. Hovering or focusing a tile shows that platform's followers in a small orange chip
 * above it; screen readers get the number in the link's name.
 */
const SocialLinks = () => {
  const { socials, more, intro } = useMila()

  const items: (MilaSocial | 'more')[] = more ? [...socials, 'more'] : [...socials]

  if (!items.length) return null

  return (
    <ul className='mila-platforms mila-socials flex items-center'>
      {items.map((item, index) => {
        const reveal = {
          initial: { opacity: 0, transform: 'translateX(18px)' },
          animate: { opacity: 1, transform: 'translateX(0px)' },
          transition: {
            duration: intro.socials.duration,
            delay: intro.socials.delay + index * intro.socials.gap,
            ease: EASE
          }
        }

        if (item === 'more' && more) {
          return (
            <m.li key='more' {...reveal} className='mila-socials flex items-center'>
              <span aria-hidden className='bg-mila-line h-12 w-px' />
              <a href={more.href} aria-label={more.label} className='mila-more text-mila-ink block outline-none'>
                <span className='mila-cut mila-cut-frame grid size-full place-items-center [--mila-cut:13px]'>
                  <ArrowRight aria-hidden strokeWidth={1.7} className='relative size-6' />
                </span>
              </a>
            </m.li>
          )
        }

        if (item === 'more') return null

        const Icon = SOCIAL_ICONS[item.id]

        return (
          <m.li key={item.id} {...reveal} className='group relative'>
            <m.a
              href={item.href}
              aria-label={`${item.label}, ${item.followers} followers`}
              whileHover={HOVER}
              transition={{ duration: 0.25, ease: EASE }}
              className='mila-tile block outline-none'
            >
              <span className='mila-cut grid size-full place-items-center bg-white [--mila-cut:13px]'>
                <Icon className='size-[58%]' />
              </span>
            </m.a>

            <span
              aria-hidden
              className='mila-tip pointer-events-none absolute bottom-full left-1/2 mb-4 -translate-x-1/2 translate-y-1 opacity-0 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100'
            >
              <span className='mila-cut bg-mila-orange flex items-baseline gap-1.5 px-3 py-2 whitespace-nowrap text-white [--mila-cut:7px]'>
                <span className='text-[15px] leading-none font-semibold tracking-[-0.02em] tabular-nums'>{item.followers}</span>
                <span className='text-[12px] leading-none font-medium text-white/85'>followers</span>
              </span>
              <span className='bg-mila-orange absolute top-full left-1/2 h-1.5 w-3 -translate-x-1/2 [clip-path:polygon(0_0,100%_0,50%_100%)]' />
            </span>
          </m.li>
        )
      })}
    </ul>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Profile panel
 * ---------------------------------------------------------------------------------------------- */

type ProfilePanelProps = {
  index: number
  round: number
  playing: boolean
  onScreen: boolean
  progress: MotionValue< number >
  pointer: Pointer
  onSelect: (index: number) => void
}

/**
 * Which story a click on the portrait asks for. On the ring (the outer band of the circle) it is the quarter
 * clicked, counted clockwise from 12 o'clock; anywhere inside, the next story.
 */
const storyAt = (event: MouseEvent< HTMLDivElement >, index: number) => {
  const box = event.currentTarget.getBoundingClientRect()
  const dx = event.clientX - (box.left + box.width / 2)
  const dy = event.clientY - (box.top + box.height / 2)

  if (Math.hypot(dx, dy) < box.width * 0.42) return index + 1

  const degrees = (Math.atan2(dx, -dy) * 180) / Math.PI + 360

  return Math.floor((degrees % 360) / 90)
}

/**
 * The white panel along the foot of the hero, its top edge dipping behind the portrait from 1024px up: two rounded
 * blocks with the dip SVG between, all sized from the ring (--mila-ring). Below 1024px it is a plain rounded card.
 */
const ProfilePanel = ({ index, round, playing, onScreen, progress, pointer, onSelect }: ProfilePanelProps) => {
  const { stories, intro } = useMila()

  const next = stories.length ? (stories[(index + 1) % stories.length]?.word.toLowerCase() ?? '') : ''

  // Enter, Space or right arrow for the next story, left arrow for the one before
  const handleKeyDown = (event: KeyboardEvent< HTMLDivElement >) => {
    const step = { Enter: 1, ' ': 1, ArrowRight: 1, ArrowLeft: -1 }[event.key]

    if (!step) return

    event.preventDefault()
    onSelect(index + step)
  }

  return (
    <div className='mila-stage relative'>
      <m.div
        aria-hidden
        initial={{ opacity: 0, clipPath: 'inset(100% -60px -60px -60px)' }}
        animate={{ opacity: 1, clipPath: 'inset(-60px -60px -60px -60px)' }}
        transition={{ duration: intro.panel.duration, delay: intro.panel.delay, ease: EASE }}
        className='mila-panel pointer-events-none absolute hidden lg:flex'
      >
        <span className='mila-panel-side rounded-tl-[56px]' />
        <PanelDip className='mila-panel-dip -mx-px shrink-0 text-white' />
        <span className='mila-panel-side rounded-tr-[56px]' />
      </m.div>

      <m.span
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, delay: intro.portrait.delay + 0.2, ease: EASE }}
        className='mila-glow pointer-events-none absolute'
      />

      <div
        role='button'
        tabIndex={0}
        aria-label={next ? `Show the next story: ${next}` : 'Show the next story'}
        onClick={event => onSelect(storyAt(event, index))}
        onKeyDown={handleKeyDown}
        className='mila-portrait-slot relative z-10 mx-auto cursor-pointer rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black/35 lg:absolute lg:top-0 lg:left-1/2 lg:-translate-x-1/2'
      >
        <PortraitWithRing
          index={index}
          round={round}
          playing={playing}
          onScreen={onScreen}
          progress={progress}
          pointer={pointer}
        />
      </div>

      <div className='mila-panel-info relative flex flex-col items-center gap-8 lg:absolute'>
        <div className='flex flex-col items-center gap-7 lg:contents'>
          <AudienceStats />
          <PartnerLogos />
        </div>
        <div className='flex flex-col items-center gap-6 lg:contents'>
          <SocialLinks />
          <LiveFollowerCount />
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Hero
 * ---------------------------------------------------------------------------------------------- */

/**
 * The story reel: one index picks the badge word, the clip and the ring quarter, and one motion value runs from that
 * index to the next over the story's duration, so the fill and the change never drift apart. The first story waits
 * for the entrance, and goTo jumps to a story. It holds while onScreen is false and carries on from the same point
 * when it turns true.
 */
const useStoryReel = (onScreen: boolean) => {
  const { stories, story: timing, intro } = useMila()
  const [story, setStory] = useState({ index: 0, round: 0 })
  const [started, setStarted] = useState(false)
  const controlsRef = useRef< AnimationPlaybackControls | null >(null)
  const startRef = useRef< ((time: number) => void) | null >(null)
  const heldAtRef = useRef(0)
  const onScreenRef = useRef(onScreen)
  const progress = useMotionValue(0)
  const count = stories.length

  useEffect(() => {
    if (!count) return

    const opening = story.index === 0 && story.round === 0

    progress.set(story.index)

    // Started from `time` seconds into the story, so a held story carries on from where it stopped
    const start = (time: number) => {
      const controls = animate(progress, [story.index, story.index + 1], {
        duration: stories[story.index]?.duration ?? timing.duration,
        delay: opening ? intro.storyStart : 0,
        ease: 'linear',
        onComplete: () =>
          setStory(({ index, round }) => (index === count - 1 ? { index: 0, round: round + 1 } : { index: index + 1, round }))
      })

      controls.time = time
      controlsRef.current = controls
    }

    startRef.current = start
    heldAtRef.current = 0

    if (onScreenRef.current) start(0)

    return () => {
      controlsRef.current?.stop()
      controlsRef.current = null
      startRef.current = null
    }
  }, [story, progress, count, stories, timing.duration, intro.storyStart])

  // Stopped rather than paused while held: a paused animation still wakes Motion on every frame
  useEffect(() => {
    onScreenRef.current = onScreen

    if (onScreen) {
      if (!controlsRef.current) startRef.current?.(heldAtRef.current)
    } else if (controlsRef.current) {
      heldAtRef.current = controlsRef.current.time
      controlsRef.current.stop()
      controlsRef.current = null
    }
  }, [onScreen])

  // The first clip holds on its first frame until its quarter starts filling, so the two end together
  useEffect(() => {
    const start = window.setTimeout(() => setStarted(true), intro.storyStart * 1000)

    return () => window.clearTimeout(start)
  }, [intro.storyStart])

  // Jump straight to a story (wrapping either way), starting its quarter from empty
  const goTo = useCallback(
    (target: number) => {
      if (!count) return

      setStarted(true)
      setStory(({ round }) => ({ index: (target + count) % count, round: round + 1 }))
    },
    [count]
  )

  return { index: story.index, round: story.round, playing: started, progress, goTo }
}

/** Whether the element is on screen in a visible tab: false while scrolled away or the tab is hidden, true before the first check. */
const useOnScreen = (ref: RefObject< HTMLElement | null >) => {
  const [onScreen, setOnScreen] = useState(true)

  useEffect(() => {
    const element = ref.current

    if (!element) return

    let intersecting = true

    const sync = () => setOnScreen(intersecting && !document.hidden)

    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting
      sync()
    })

    observer.observe(element)
    document.addEventListener('visibilitychange', sync)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [ref])

  return onScreen
}

const HeroSection = ({ sectionId }: { sectionId: string }) => {
  const section = useRef< HTMLElement >(null)
  const headlineId = useId()
  const { description, story, intro, reducedMotion } = useMila()
  const pointer = usePointerParallax(section)
  const onScreen = useOnScreen(section)
  const { index, round, playing, progress, goTo } = useStoryReel(onScreen)

  // The badge word follows the clip a beat later, once the new clip has been noticed
  const [badgeIndex, setBadgeIndex] = useState(0)

  useEffect(() => {
    const follow = window.setTimeout(() => setBadgeIndex(index), story.badgeDelay * 1000)

    return () => window.clearTimeout(follow)
  }, [index, story.badgeDelay])

  // reducedMotion lets Motion drop the movement (slides, scale) while the fades still play; the CSS loops follow it too
  return (
    <MotionConfig reducedMotion={reducedMotion}>
      <LazyMotion features={domMax}>
        <section
          ref={section}
          id={sectionId}
          aria-labelledby={headlineId}
          className='mila-hero relative isolate flex min-h-svh flex-col overflow-hidden lg:h-svh'
        >
          <HeroBackdrop pointer={pointer} />
          <HeroNavbar />

          <div className='mila-content relative z-10 flex flex-1 flex-col items-center px-(--mila-edge) pt-[118px] lg:pt-[clamp(96px,15svh,135px)]'>
            {/* Spare height on a tall screen: one part above the headline, three between the buttons and the portrait */}
            <div aria-hidden className='mila-spacer hidden min-h-0 flex-[1_1_0] lg:block' />

            <AnimatedHeadline index={badgeIndex} id={headlineId} />

            {description && (
              <m.p
                initial={{ opacity: 0, transform: 'translateY(16px)' }}
                animate={{ opacity: 1, transform: 'translateY(0px)' }}
                transition={{ duration: intro.description.duration, delay: intro.description.delay, ease: EASE }}
                className='text-mila-grey mt-6 max-w-[660px] text-center text-[17px] leading-[1.55] font-normal tracking-[-0.005em] text-balance sm:text-[19px] lg:mt-[24px] lg:max-w-none lg:text-[21px] lg:text-wrap'
              >
                <span className='lg:block'>{description.lineOne} </span>
                {description.lineTwo && <span className='lg:block'>{description.lineTwo}</span>}
              </m.p>
            )}

            <div className='mila-actions mt-7 flex w-full justify-center lg:mt-[32px]'>
              <HeroActions />
            </div>

            <div aria-hidden className='mila-spacer hidden min-h-0 flex-[3_1_0] max-[1200px]:flex-[1.4_1_0] lg:block' />
          </div>

          <div className='mila-stage-wrap relative z-10 px-(--mila-edge) lg:px-0'>
            <ProfilePanel
              index={index}
              progress={progress}
              pointer={pointer}
              round={round}
              playing={playing}
              onScreen={onScreen}
              onSelect={goTo}
            />
          </div>
        </section>
      </LazyMotion>
    </MotionConfig>
  )
}

/**
 * The creator hero. All copy, links, media and numbers come in through props; the tunables default to the values
 * the design was drawn with.
 */
export const MilaHero = ({
  brand,
  navLinks = [],
  navCta,
  headline,
  description,
  actions,
  stories = [],
  stats,
  socials = [],
  more,
  partners,
  liveCount,
  sectionId = 'top',
  reducedMotion = 'user',
  story,
  badge,
  wave,
  ring,
  parallax,
  gridGlow,
  intro,
  className,
  ...props
}: MilaHeroProps) => {
  const value: MilaContextValue = {
    brand,
    navLinks,
    navCta,
    headline,
    description,
    actions,
    stories,
    stats,
    socials,
    more,
    partners,
    liveCount,
    reducedMotion,
    story: { ...DEFAULT_STORY, ...story },
    badge: { ...DEFAULT_BADGE, ...badge },
    wave: { ...DEFAULT_WAVE, ...wave },
    ring: { ...DEFAULT_RING, ...ring },
    parallax: { ...DEFAULT_PARALLAX, ...parallax },
    gridGlow: { ...DEFAULT_GRID_GLOW, ...gridGlow },
    intro: { ...DEFAULT_INTRO, ...intro }
  }

  return (
    <MilaContext.Provider value={value}>
      <style>{BLOCK_CSS}</style>
      <main
        data-slot='mila-hero'
        data-reduced-motion={reducedMotion}
        className={cn('mila-root bg-mila-page text-mila-ink font-mila-sans', className)}
        {...props}
      >
        <HeroSection sectionId={sectionId} />
      </main>
    </MilaContext.Provider>
  )
}

export default MilaHero
