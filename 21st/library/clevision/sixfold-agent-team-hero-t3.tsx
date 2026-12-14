'use client'

/**
 * Sixfold Agent Team Hero: a light "paper" hero with a splash that opens like an iris, a frosted sticky navbar, a
 * word-by-word headline, a count-up stat row and a looping workflow demo where six AI models take turns building one
 * landing page through a shared hub. A canvas of crosshair marks reacts to the cursor behind it all.
 *
 * Dependencies: react, motion, lucide-react, cn
 *   npm i motion lucide-react cn
 *
 * Fonts: Unbounded (headline, wordmark), Inter Tight (interface) and Geist Mono (labels) are expected from the host
 * page; without them the stacks fall back to the theme's --font-sans. See the demo for the Google Fonts link.
 *
 * Usage:
 *   <SixfoldHero headlineLines={['Six minds.', 'One workflow.']} agents={agents} workflow={workflow} />
 */

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react'
import type { ComponentPropsWithoutRef, ComponentType, CSSProperties, ReactNode, SVGProps } from 'react'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowRightIcon, CheckIcon, GlobeIcon, LockIcon, MenuIcon, PlayIcon, XIcon } from 'lucide-react'
import { cn } from 'cn'

/* -------------------------------------------------------------------------------------------------
 * Public types
 * ---------------------------------------------------------------------------------------------- */

/** A text link. */
export interface SixfoldLink {
  /** Visible text. */
  label: string
  /** Link target. */
  href: string
}

/** The six models whose marks the hero can draw. */
export type SixfoldAgentId = 'chatgpt' | 'claude' | 'gemini' | 'copilot' | 'perplexity' | 'mistral'

/** One model on the team. */
export interface SixfoldAgent {
  /** Which mark to draw. */
  id: SixfoldAgentId
  /** Display name. */
  name: string
  /** What the model does on the team, short enough for one line. */
  role: string
  /** The model's brand colour (any CSS colour): its glow, its line and its share of the workspace. */
  tint: string
}

/** One turn of the workflow: which model goes, and what it makes (for the screen's status line). */
export interface SixfoldStep {
  /** Id of a model in `agents`. */
  agent: SixfoldAgentId
  /** What it becomes on the page, e.g. "headline and hero image". */
  makes: string
}

/**
 * The page being built on the demo's screen. `steps[i]` drives one part of it: 0 the headline and hero image, 1 the
 * copy, 2 the video, 3 the feature list, 4 the sign-up form, 5 the language picker.
 */
export interface SixfoldWorkflow {
  /** Address shown in the screen's browser bar. */
  url: string
  /** Name of the product on the screen, shown in its own navbar. */
  brand: string
  /** The run, in order: one model per step. */
  steps: SixfoldStep[]
  /** The page's headline, one string per line; the last line takes the accent colour. */
  headline: string[]
  /** The page's paragraph. */
  copy: string
  /** The page's feature cards. */
  features: { title: string; text: string }[]
  /** The page's video card. */
  video: { label: string; length: string }
  /** Placeholder email in the sign-up form. */
  email: string
  /** Sign-up button label. */
  button: string
  /** Language codes shown in the page's language picker. */
  languages: string[]
  /** How many more languages the "+N" chip stands for. */
  moreLanguages?: number
  /** Status line once the page is published. */
  published: string
}

/** The pace of each model's turn, in seconds. */
export interface SixfoldFlowTuning {
  /** The model lights up. Default 0.25. */
  activate: number
  /** Its data travels to the hub. Default 1.2. */
  toHub: number
  /** The hub acknowledges it. Default 0.2. */
  hub: number
  /** The hub passes it to the screen. Default 1. */
  toWorkspace: number
  /** Its part of the page comes to life. Default 1.2. */
  reveal: number
  /** The step settles. Default 0.3. */
  settle: number
  /** The finished page rests. Default 1.4. */
  rest: number
  /** The page clears while the first model is already lighting up. Default 0.6. */
  clear: number
}

/** The splash, in seconds. */
export interface SixfoldSplashTuning {
  /** When the iris starts to open and the hero's entrance begins underneath it. Default 1.1. */
  reveal: number
  /** When the splash is gone. Default 1.6. */
  duration: number
}

/** The crosshair marks of the backdrop. */
export interface SixfoldMarksTuning {
  /** Px between marks, where a grid's lines would cross. Default 64. */
  gap: number
  /** Px each arm is long. Default 3. */
  size: number
  /** Px from the cursor within which marks turn the brand colour and grow. Default 170. */
  reach: number
  /** Ink strength at rest, 0 to 1. Default 0.24. */
  strength: number
}

export interface SixfoldHeroProps extends Omit< ComponentPropsWithoutRef< 'div' >, 'children' > {
  /** The wordmark: the text either side of the fold-mark "x" and its accessible name. */
  wordmark?: { before: string; after: string; label: string }
  /** Where the wordmark links to. */
  brandHref?: string
  /** Navbar links; they fold into a menu below 1024px. */
  navLinks?: SixfoldLink[]
  /** The navbar's action. */
  navCta?: SixfoldLink
  /** Headline, one string per line. */
  headlineLines?: string[]
  /** The word in the headline drawn in the brand gradient. */
  accentWord?: string
  /** Paragraph under the headline. */
  description?: string
  /** The primary call to action beside the stats. */
  primaryCta?: SixfoldLink
  /** Numbers that count in beside the call to action. */
  stats?: { value: number; label: string }[]
  /** Accessible name of the hero section. */
  sectionLabel?: string
  /** The team. Needed, with `workflow`, for the demo to show. Order sets the splash's colour wheel. */
  agents?: SixfoldAgent[]
  /** The page the team builds on the demo's screen. */
  workflow?: SixfoldWorkflow
  /** Wire labels shown on each part of the page before its model has made it: one per step, then the hero image. */
  slotLabels?: string[]
  /** Play the splash on load. Default true. */
  showSplash?: boolean
  /** Reduced motion: follow the OS ("user"), or force it on ("always") or off ("never"). Default "user". */
  reducedMotion?: 'user' | 'always' | 'never'
  /** Turn pacing overrides. */
  flow?: Partial< SixfoldFlowTuning >
  /** Splash timing overrides. */
  splash?: Partial< SixfoldSplashTuning >
  /** Backdrop mark overrides. */
  marks?: Partial< SixfoldMarksTuning >
  /** Seconds into the hero's entrance before the demo rises in. Default 0.9. */
  flowDelay?: number
  /** Seconds the stat numbers take to count. Default 1.4. */
  countDuration?: number
}

/* -------------------------------------------------------------------------------------------------
 * Defaults and shared context
 * ---------------------------------------------------------------------------------------------- */

const DEFAULT_WORDMARK = { before: 'si', after: 'fold', label: 'Sixfold' }
const DEFAULT_SLOT_LABELS = ['Headline', 'Copy', 'Video', 'Features with sources', 'Sign-up form', 'Languages', 'Hero image']
const DEFAULT_FLOW: SixfoldFlowTuning = { activate: 0.25, toHub: 1.2, hub: 0.2, toWorkspace: 1, reveal: 1.2, settle: 0.3, rest: 1.4, clear: 0.6 }
const DEFAULT_SPLASH: SixfoldSplashTuning = { reveal: 1.1, duration: 1.6 }
const DEFAULT_MARKS: SixfoldMarksTuning = { gap: 64, size: 3, reach: 170, strength: 0.24 }

interface SixfoldContextValue {
  wordmark: { before: string; after: string; label: string }
  brandHref: string
  navLinks: SixfoldLink[]
  navCta?: SixfoldLink
  headlineLines: string[]
  accentWord?: string
  description?: string
  primaryCta?: SixfoldLink
  stats: { value: number; label: string }[]
  sectionLabel: string
  agents: SixfoldAgent[]
  workflow?: SixfoldWorkflow
  slotLabels: string[]
  showSplash: boolean
  reduce: boolean
  reducedMotion: 'user' | 'always' | 'never'
  flow: SixfoldFlowTuning
  splash: SixfoldSplashTuning
  marks: SixfoldMarksTuning
  flowDelay: number
  countDuration: number
}

const SixfoldContext = createContext< SixfoldContextValue | null >(null)

const useSixfold = () => {
  const value = useContext(SixfoldContext)

  if (!value) throw new Error('SixfoldHero parts must render inside <SixfoldHero>')

  return value
}

/* -------------------------------------------------------------------------------------------------
 * Scoped styles
 * ---------------------------------------------------------------------------------------------- */

const BLOCK_CSS = `
.ag-root {
  /* Light paper: a warm off-white page, near-black ink, and one flat coral */
  --color-ag-page: #f3efe7;
  --color-ag-surface: #fffcf6;
  --color-ag-ink: #16130f;
  --color-ag-body: #6b655b;
  /* The brand: change these to recolour the whole hero (the six models keep their own colours) */
  --color-ag-accent: #e8492b;
  --color-ag-accent-soft: #ff8a6c;
  --color-ag-accent-hi: #f05a3a;
  --color-ag-accent-lo: #c7341a;
  --color-ag-accent-pale: #fbd5c9;
  --color-ag-on-accent: #ffffff;
  --color-ag-line: rgb(22 19 15 / 0.12);

  --font-ag-sans: 'Inter Tight', var(--font-sans, ui-sans-serif), system-ui, sans-serif;
  --font-ag-display: 'Unbounded', var(--font-sans, ui-sans-serif), system-ui, sans-serif;
  --font-ag-mono: 'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
}

/* The block's palette as plain utilities (the original defined them in a Tailwind @theme) */
.bg-ag-surface { background-color: var(--color-ag-surface); }
.bg-ag-ink\\/8 { background-color: color-mix(in oklab, var(--color-ag-ink) 8%, transparent); }
.border-ag-line { border-color: var(--color-ag-line); }
.text-ag-body { color: var(--color-ag-body); }
.text-ag-ink\\/70 { color: color-mix(in oklab, var(--color-ag-ink) 70%, transparent); }
.hover\\:text-ag-ink:hover { color: var(--color-ag-ink); }
.hover\\:bg-ag-ink\\/\\[0\\.05\\]:hover { background-color: color-mix(in oklab, var(--color-ag-ink) 5%, transparent); }
.group:hover .group-hover\\:bg-ag-accent { background-color: var(--color-ag-accent); }



/**
 * One design pixel of the 1440×900 layout: shrinks with a narrower or shorter screen, never grows past 1px.
 * The stage dials (--ag-fig-w, --ag-stage-h, …) arrive as plain numbers from config.ts and are multiplied by it
 */
.ag-root {
  --ag-u: min(1px, 100vw / 1440, 100svh / 900);
  --ag-ease: cubic-bezier(0.22, 1, 0.36, 1);
  position: relative;
  min-height: 100dvh;
  background: var(--color-ag-page);
  color: var(--color-ag-ink);
  font-family: var(--font-ag-sans);
  color-scheme: light;
  -webkit-font-smoothing: antialiased;
}

.ag-container {
  width: 100%;
  max-width: 1280px;
  margin-inline: auto;
  padding-inline: 16px;
}

@media (min-width: 640px) {
  .ag-container {
    padding-inline: 24px;
  }
}

@media (min-width: 1024px) {
  .ag-container {
    padding-inline: 32px;
  }
}

/* Navbar: transparent at rest, frosted once the page moves, set down from the top edge so it doesn't hug it */
.ag-nav {
  padding-top: 8px;
  transition:
    background-color 0.3s ease,
    border-color 0.3s ease,
    box-shadow 0.3s ease;
  border-bottom: 1px solid transparent;
}

.ag-nav[data-scrolled='true'] {
  background: rgb(243 239 231 / 0.82);
  border-color: var(--color-ag-line);
  box-shadow: 0 12px 32px -24px rgb(22 19 15 / 0.35);
  -webkit-backdrop-filter: blur(16px) saturate(1.4);
  backdrop-filter: blur(16px) saturate(1.4);
}

/* The hero fills what the sticky nav leaves */
.ag-hero {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: calc(100dvh - var(--ag-nav-space, 72px));
  overflow: clip;
}

/**
 * Background, back to front: warm paper with one soft coral light at the top, a fine grain that gives the paper its
 * tooth, and on top of it the crosshair marks (hero-backdrop.tsx)
 */
.ag-backdrop {
  /* The whole scene dissolves in from the page's paper */
  animation: ag-fade-in 1.4s ease both;
}

.ag-sky {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(70% 55% at 50% -8%, color-mix(in srgb, var(--color-ag-accent) 9%, transparent), transparent 70%),
    var(--color-ag-page);
}

/* Fine grain breaks up banding and gives the paper its tooth; an SVG noise tile used as a CSS background */
.ag-grain {
  position: absolute;
  inset: 0;
  opacity: 0.06;
  mix-blend-mode: multiply;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}

/* The marks reach across the whole hero and only soften right at the edges */
.ag-marks {
  animation: ag-fade-in 2.2s ease both;
  animation-delay: 0.5s;
  -webkit-mask-image: radial-gradient(ellipse 95% 95% at 50% 50%, #000 60%, transparent 100%);
  mask-image: radial-gradient(ellipse 95% 95% at 50% 50%, #000 60%, transparent 100%);
}

/* Copy sizes: fluid on phones, measured in design pixels from laptop up */
.ag-headline {
  font-family: var(--font-ag-display);
  font-size: clamp(1.95rem, 8.3vw, 3rem);
  line-height: 1.04;
  letter-spacing: -0.04em;
}

.ag-accent-word {
  color: var(--color-ag-accent);
}

.ag-description {
  font-size: 17px;
  line-height: 1.55;
}

@media (min-width: 1024px) {
  .ag-headline {
    font-size: max(30px, calc(60 * var(--ag-u)));
    line-height: 1.02;
  }

  /* The line breaks are written in config.ts, so each line stays whole */
  .ag-line {
    white-space: nowrap;
  }

  .ag-description {
    font-size: max(16px, calc(18 * var(--ag-u)));
  }

  .ag-nav {
    padding-top: max(10px, calc(18 * var(--ag-u)));
  }
}

/* Headline lines rise out of their own clip, then the description and buttons follow */
/**
 * The entrance, as one sequence: the scene dissolves in, the navbar drops in, the eyebrow comes into focus, the
 * headline rises word by word out of a soft blur, then the description and buttons; the demo rises in after them and
 * its first model starts once it has settled. Every keyframe only sets a starting state, so with motion reduced
 * everything is simply there
 */
.ag-line {
  display: block;
}

/* The headline is the first thing read: its words start right as the hero is revealed and all land within 0.8s */
.ag-word {
  display: inline-block;
  animation: ag-word-in 0.6s var(--ag-ease) both;
  animation-delay: calc(0.05s + var(--ag-w, 0) * 0.03s);
}

@keyframes ag-word-in {
  from {
    opacity: 0;
    transform: translateY(0.42em);
    filter: blur(10px);
  }
}

.ag-fade-up {
  animation: ag-fade-up 0.8s var(--ag-ease) both;
  animation-delay: var(--ag-delay, 0s);
}

@keyframes ag-fade-up {
  from {
    opacity: 0;
    transform: translateY(14px);
    filter: blur(6px);
  }
}

/* Buttons rise without a blur: their glow is a drop-shadow filter, which a blur keyframe would replace */
.ag-rise-in {
  animation: ag-rise-in 0.8s var(--ag-ease) both;
  animation-delay: var(--ag-delay, 0s);
}

@keyframes ag-rise-in {
  from {
    opacity: 0;
    transform: translateY(16px) scale(0.96);
  }
}

.ag-drop-in {
  animation: ag-drop-in 0.7s var(--ag-ease) both;
  animation-delay: var(--ag-delay, 0.05s);
}

@keyframes ag-drop-in {
  from {
    opacity: 0;
    transform: translateY(-12px);
  }
}

/* Diagonal cut corners (top left, bottom right): the shape of every button, tag and control */
.ag-cut {
  --ag-cut: 12px;
  clip-path: polygon(
    var(--ag-cut) 0,
    100% 0,
    100% calc(100% - var(--ag-cut)),
    calc(100% - var(--ag-cut)) 100%,
    0 100%,
    0 var(--ag-cut)
  );
}

/* Outlined cut shape: a border can't follow a clip-path, so the element paints the edge and ::before the face */
.ag-cut-outline {
  position: relative;
  isolation: isolate;
  background-color: var(--ag-edge, rgb(22 19 15 / 0.16));
  transition: background-color 0.25s ease;
}

.ag-cut-outline::before {
  content: '';
  position: absolute;
  inset: 1px;
  z-index: -1;
  clip-path: inherit;
  background-color: var(--ag-face, var(--color-ag-surface));
  transition: background-color 0.25s ease;
}

.ag-cut-outline:focus-visible {
  --ag-edge: var(--color-ag-accent);
  outline: none;
}

.ag-live-dot {
  box-shadow: 0 0 0 3px rgb(143 201 174 / 0.18);
  animation: ag-live 2.4s ease-in-out infinite;
}

@keyframes ag-live {
  50% {
    box-shadow: 0 0 0 6px rgb(143 201 174 / 0);
  }
}

/**
 * Primary button: the soft shadow sits on the link because a clip-path would cut a shadow off; the cut face inside
 * carries the flat brand fill, deepening on hover as a sheen crosses it
 */
.ag-primary-glow {
  filter: drop-shadow(0 8px 16px color-mix(in srgb, var(--color-ag-accent) 22%, transparent));
  transition: filter 0.3s ease;
}

.ag-primary-glow:hover {
  filter: drop-shadow(0 10px 20px color-mix(in srgb, var(--color-ag-accent) 32%, transparent));
}

.ag-primary {
  position: relative;
  overflow: hidden;
  background: var(--color-ag-accent);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.2);
  color: var(--color-ag-on-accent);
  transition: background-color 0.25s ease;
}

.ag-primary::after {
  content: '';
  position: absolute;
  inset: 0;
  translate: -120% 0;
  background: linear-gradient(100deg, transparent 30%, rgb(255 255 255 / 0.28) 50%, transparent 70%);
  transition: translate 0.8s var(--ag-ease);
}

.ag-primary:hover {
  background: var(--color-ag-accent-lo);
}

.ag-primary:hover::after {
  translate: 120% 0;
}

@keyframes ag-draw {
  from {
    stroke-dashoffset: 1;
  }
}

@keyframes ag-fade-in {
  from {
    opacity: 0;
  }
}

/* The primary button shows its sheen once, right after it lands */
.ag-sheen-once::after {
  animation: ag-sheen 1.1s var(--ag-ease) 1;
  animation-delay: 1.5s;
}

@keyframes ag-sheen {
  from {
    translate: -120% 0;
  }
  to {
    translate: 120% 0;
  }
}

/**
 * The hero, one screen with no scroll, everything on one centre line: the headline, the description, then the action
 * with the product in three numbers beside it, and under it all the demo, zoomed as one piece to the room that's left
 * (workflow-demo.tsx fits it). The gaps widen down the heading: headline to description, then the action
 */
.ag-stage {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding-block: 32px 56px;
}

.ag-head {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 22px;
  text-align: center;
}

.ag-aside {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32px;
}

.ag-aside .ag-description {
  max-width: 620px;
}

/* The action, with the product in three numbers beside it */
.ag-aside-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 24px 32px;
}

.ag-stats {
  display: flex;
  gap: 26px;
  text-align: left;
}

.ag-stats > div {
  display: flex;
  flex-direction: column-reverse;
  gap: 6px;
}

.ag-stats dd {
  font-family: var(--font-ag-display);
  font-size: 28px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.03em;
}

.ag-stats dt {
  color: var(--color-ag-body);
  font-family: var(--font-ag-mono);
  font-size: 10px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
}

.ag-demo-zone {
  position: relative;
  margin-top: 56px;
}

@media (min-width: 1024px) {
  /**
   * The stage fills the screen under the navbar up to the 900px-tall design, never past it: on a taller screen the
   * heading and the demo stay together as one block, centred, instead of drifting apart
   */
  .ag-hero {
    justify-content: center;
  }

  .ag-stage {
    flex: none;
    height: min(calc(100svh - var(--ag-nav-space, 72px)), calc(900px - var(--ag-nav-space, 72px)));
    padding-block: calc(44 * var(--ag-u)) calc(28 * var(--ag-u));
  }

  .ag-head {
    gap: calc(22 * var(--ag-u));
  }

  .ag-aside {
    gap: calc(30 * var(--ag-u));
  }

  .ag-aside .ag-description {
    max-width: calc(640 * var(--ag-u));
  }

  .ag-aside-row {
    column-gap: calc(36 * var(--ag-u));
  }

  /* The divider is the list's own edge, so the list fades in with its first number rather than showing on its own */
  .ag-stats {
    gap: calc(28 * var(--ag-u));
    padding-left: calc(32 * var(--ag-u));
    border-left: 1px solid var(--color-ag-line);
    animation: ag-fade-in 0.5s ease both;
    animation-delay: 0.86s;
  }

  .ag-stats dd {
    font-size: max(22px, calc(28 * var(--ag-u)));
  }

  .ag-stats dt {
    font-size: max(9px, calc(10 * var(--ag-u)));
  }

  /* The room under the heading, set apart by a wider gap than any inside the heading; the demo sits centred in it */
  .ag-demo-zone {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    min-height: 0;
    margin-top: calc(40 * var(--ag-u));
  }
}

/**
 * The demo: the six models (left), the Sixfold hub (centre) and the FlowPilot screen (right), one contribution
 * travelling through the hub at a time. It's drawn at its 1440 size and, from laptop up, zoomed as one piece to the room
 * under the heading (workflow-demo.tsx), so text and boxes always shrink together
 */
.ag-flow {
  --s: 1px;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 18px;
  width: 100%;
  max-width: 640px;
  margin-inline: auto;
  animation: ag-flow-in 0.9s var(--ag-ease) both;
  animation-delay: var(--ag-flow-delay);
}

@media (min-width: 1024px) {
  .ag-flow {
    display: grid;
    grid-template-columns: calc(292 * var(--s)) minmax(calc(128 * var(--s)), 1fr) calc(660 * var(--s));
    align-items: center;
    flex: none;
    gap: 0;

    /**
     * Its least size: the models, the hub and a screen of 660 by 392, so the screen never outweighs the team. It spans
     * the container (workflow-demo.tsx), and the hub's column takes the extra width
     */
    width: calc(1080 * var(--s));
    max-width: none;
    height: calc(392 * var(--s));
  }
}

@keyframes ag-flow-in {
  from {
    opacity: 0;
    translate: 0 24px;
    filter: blur(6px);
  }
}

/* The routes between the parts: quiet until a contribution travels them */
.ag-flow-lines {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}

.ag-flow-line {
  fill: none;
  stroke: rgb(22 19 15 / 0.2);
  stroke-width: 1.2;
  transition:
    stroke 0.35s ease,
    stroke-width 0.35s ease;
}

.ag-flow-line.is-trunk {
  stroke: color-mix(in srgb, var(--color-ag-accent) 28%, transparent);
  stroke-dasharray: 2 5;
}

.ag-flow-line.is-done {
  stroke: color-mix(in srgb, var(--ag-tint) 48%, transparent);
}

.ag-flow-line.is-out {
  stroke: color-mix(in srgb, var(--ag-tint) 30%, transparent);
}

/* Where each trace leaves the team: a small pin, lit in the model's colour once it has worked */
.ag-flow-pin {
  fill: var(--color-ag-page);
  stroke: rgb(22 19 15 / 0.35);
  stroke-width: 1.2;
  transition:
    fill 0.35s ease,
    stroke 0.35s ease;
}

.ag-flow-pin:not([data-state='idle']) {
  fill: var(--ag-tint);
  stroke: var(--ag-tint);
}

/* The route a beam is travelling: a soft tint of its model, so the beam itself carries the light */
.ag-flow-line.is-live {
  stroke: color-mix(in srgb, var(--ag-tint) 40%, transparent);
  stroke-width: 1.5;
}

/**
 * The one contribution in flight, as a crisp beam along its route: a bright head in its model's colour with a solid,
 * lighter tail behind it, no blur and no fade. It slides in from the route's start and out past its end, the route's
 * own ends cutting it cleanly. Each path is one unit long (pathLength), so a dash of a fraction of it is the same share
 * of any route. Head (0.06) and tail (0.2) share one front, which travels from 0 to 1.2 (the route plus the tail), so
 * each dash runs from its own length to its length minus 1.2
 */
.ag-flow-beam path {
  fill: none;
  stroke: var(--ag-tint);
  animation-duration: var(--ag-to-hub);
  /* Close to an even pace, easing only gently at the ends, so the beam never rushes through the middle */
  animation-timing-function: cubic-bezier(0.3, 0.1, 0.7, 0.9);
  animation-fill-mode: both;
}

.ag-flow-beam.is-out path {
  animation-duration: var(--ag-to-ws);
}

.ag-flow-beam-tail {
  stroke-width: 2.5;
  stroke-opacity: 0.45;
  stroke-dasharray: 0.2 3;
  animation-name: ag-flow-beam-tail;
}

.ag-flow-beam-head {
  stroke-width: 3;
  stroke-linecap: round;
  stroke-dasharray: 0.06 3;
  animation-name: ag-flow-beam-head;
}

@keyframes ag-flow-beam-tail {
  from {
    stroke-dashoffset: 0.2;
  }
  to {
    stroke-dashoffset: -1;
  }
}

@keyframes ag-flow-beam-head {
  from {
    stroke-dashoffset: 0.06;
  }
  to {
    stroke-dashoffset: -1.14;
  }
}

/* The six models: compact, always visible; the one at work lifts and glows, the finished ones carry a check */
.ag-flow-agents {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

@media (min-width: 1024px) {
  .ag-flow-agents {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: calc(10 * var(--s));
  }
}

.ag-flow-agent {
  display: grid;
  grid-template-columns: auto auto;
  grid-template-rows: auto auto;
  align-content: center;
  justify-content: space-between;
  row-gap: calc(9 * var(--s));
  height: calc(100 * var(--s));
  padding: 0 calc(13 * var(--s));
  cursor: default;
  --ag-cut: 10px;
  --ag-edge: rgb(22 19 15 / 0.12);
  --ag-face: var(--color-ag-surface);
  transition:
    scale 0.3s var(--ag-ease),
    background-color 0.3s ease;
}

.ag-flow-agent[data-state='active'] {
  scale: 1.04;
  --ag-edge: color-mix(in srgb, var(--ag-tint) 65%, transparent);
  --ag-face: color-mix(in srgb, var(--ag-tint) 10%, var(--color-ag-surface));
}

.ag-flow-badge {
  display: grid;
  place-items: center;
  width: calc(38 * var(--s));
  height: calc(38 * var(--s));
  border: 1px solid color-mix(in srgb, var(--ag-tint) 40%, transparent);
  border-radius: 50%;
  background: var(--color-ag-surface);
}

.ag-flow-agent-text {
  display: flex;
  grid-column: 1 / -1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.ag-flow-agent-name {
  font-size: max(12.5px, calc(14.5 * var(--s)));
  font-weight: 600;
  letter-spacing: -0.01em;
}

.ag-flow-agent-role {
  overflow: hidden;
  color: var(--color-ag-body);
  font-size: max(10.5px, calc(11.5 * var(--s)));
  line-height: 1.3;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ag-flow-agent-state {
  display: grid;
  grid-row: 1;
  grid-column: 2;
  place-items: center;
  align-self: center;
  width: calc(16 * var(--s));
  height: calc(16 * var(--s));
  border-radius: 50%;
  color: #0a0b0f;
  transition: background-color 0.3s ease;
}

.ag-flow-agent[data-state='idle'] .ag-flow-agent-state {
  width: auto;
  color: rgb(22 19 15 / 0.4);
  font-family: var(--font-ag-mono);
  font-size: max(9.5px, calc(10.5 * var(--s)));
  letter-spacing: 0.06em;
}

.ag-flow-agent[data-state='done'] .ag-flow-agent-state {
  background: var(--ag-tint);
}

.ag-flow-agent[data-state='active'] .ag-flow-agent-state {
  background: var(--ag-tint);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--ag-tint) 22%, transparent);
  animation: ag-ws-blink 1.1s ease-in-out infinite;
}

@keyframes ag-ws-blink {
  50% {
    opacity: 0.35;
  }
}

/* The hub */
.ag-flow-hub-zone {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  --ag-hub: 48px;
  filter: drop-shadow(0 8px 18px rgb(22 19 15 / 0.08));
}

.ag-flow-hub {
  position: relative;
  display: grid;
  place-items: center;
  width: var(--ag-hub);
  aspect-ratio: 1;
  --ag-cut: 14px;
  --ag-edge: var(--color-ag-accent);
  --ag-face: var(--color-ag-surface);
}

/* The hub acknowledges each contribution as it lands, and pulses once when the plan is complete */
.ag-flow-hub-ack,
.ag-flow-hub-sync {
  position: absolute;
  left: 50%;
  top: 50%;
  width: calc(var(--ag-hub) * 1.8);
  aspect-ratio: 1;
  translate: -50% -50%;
  border-radius: 50%;
  background: radial-gradient(
    closest-side,
    color-mix(in srgb, var(--ag-tint, var(--color-ag-accent-pale)) 75%, transparent),
    transparent
  );
  pointer-events: none;
  animation: ag-flow-ack 0.6s ease-out both;
}

.ag-flow-hub-sync {
  width: calc(var(--ag-hub) * 1.4);
  border: 1.5px solid var(--color-ag-accent-soft);
  background: none;
  animation: ag-flow-sync 1.4s ease-out both;
}

@media (min-width: 1024px) {
  .ag-flow-hub-zone {
    --ag-hub: calc(76 * var(--s));
  }
}

@keyframes ag-flow-ack {
  0% {
    opacity: 0;
    scale: 0.7;
  }
  35% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    scale: 1.15;
  }
}

@keyframes ag-flow-sync {
  from {
    opacity: 0.9;
    scale: 0.9;
  }
  to {
    opacity: 0;
    scale: 2.2;
  }
}

/**
 * The screen, as a design tool: a dark toolbar over a dotted canvas, and on it a white artboard where the FlowPilot
 * page is designed live, the part being built selected in coral
 */
.ag-flow-frame {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  --ag-cut: 18px;
  --ag-edge: rgb(22 19 15 / 0.16);
  color: var(--color-ag-ink);
}

.ag-flow-frame::before {
  background:
    radial-gradient(rgb(22 19 15 / 0.13) 1px, transparent 1.2px) 0 0 / 14px 14px,
    #ece7de;
}

@media (min-width: 1024px) {
  .ag-flow-frame {
    height: 100%;
  }
}

.ag-flow-bar {
  display: flex;
  align-items: center;
  gap: calc(12 * var(--s));
  height: calc(38 * var(--s));
  min-height: 34px;
  padding: 0 calc(14 * var(--s));
  --color-ag-line: rgb(255 255 255 / 0.08);
  --color-ag-body: #a39b8f;
  background: #16130f;
  color: #f4efe4;
  white-space: nowrap;
}

.ag-flow-lights {
  display: flex;
  gap: 5px;
}

.ag-flow-lights span {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #3a342d;
}

.ag-flow-url {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 24px;
  padding: 0 12px;
  border-radius: 999px;
  background: #26221d;
  color: var(--color-ag-body);
  font-size: 12px;
}

.ag-flow-meter {
  display: flex;
  gap: 3px;
  margin-left: auto;
}

.ag-flow-meter span {
  width: calc(14 * var(--s));
  height: 4px;
  border-radius: 2px;
  background: #3a342d;
  transition: background-color 0.5s ease;
}

.ag-flow-meter span[data-on] {
  background: var(--ag-tint);
}

.ag-flow-status {
  --ag-tint: var(--color-ag-accent);
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 3px 10px;
  border: 1px solid color-mix(in srgb, var(--ag-tint) 32%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--ag-tint) 11%, transparent);
  color: color-mix(in srgb, var(--ag-tint) 70%, #fff);
  font-family: var(--font-ag-mono);
  font-size: max(9.5px, calc(10.5 * var(--s)));
  letter-spacing: 0.05em;
  text-transform: uppercase;
  transition:
    color 0.35s ease,
    background-color 0.35s ease,
    border-color 0.35s ease;
}

.ag-flow-status.is-ready {
  --ag-tint: #6fd3a0;
}

.ag-flow-status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--ag-tint);
}

/* The artboard: a white page on the canvas, in neutral greys until FlowPilot's brand arrives */
.ag-sc {
  --sc-accent: #c4c4cc;
  --sc-on-accent: #ffffff;
  --sc-ink: #16151a;
  --sc-body: #6c6c76;
  --sc-line: #e6e6eb;
  --wire: #f2f2f5;
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 14px;
  min-height: 0;
  margin: 12px 14px 14px;
  padding: 16px 18px;
  overflow: hidden;
  border-radius: 6px;
  background: #ffffff;
  box-shadow:
    0 1px 2px rgb(22 19 15 / 0.1),
    0 10px 28px -14px rgb(22 19 15 / 0.22);
  color: var(--sc-ink);
}

/* Once ChatGPT's content and image are in, the page wears FlowPilot's own indigo */
.ag-sc.is-branded {
  --sc-accent: #4b5bd6;
}

/* As Claude's animation arrives, a wash of light sweeps across the page and it starts to move */
.ag-sc:has(.ag-sc-words[data-state='filling'])::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    100deg,
    transparent 30%,
    color-mix(in srgb, var(--sc-accent) 14%, transparent) 50%,
    transparent 70%
  );
  background-size: 250% 100%;
  pointer-events: none;
  animation: ag-sc-sweep var(--ag-reveal) ease-in-out both;
}

@keyframes ag-sc-sweep {
  from {
    background-position: 100% 0;
  }
  to {
    background-position: -50% 0;
  }
}

/* A part of the page: a labelled placeholder until its data arrives, selected while its model builds it */
.ag-sc-slot {
  position: relative;
  border-radius: 6px;
  transition:
    box-shadow 0.4s ease,
    opacity var(--ag-clear) ease;
}

/* Before a replay the finished page fades away, then its wireframe fades back in */
.ag-sc-slot[data-state='clearing'] {
  opacity: 0;
}

.ag-sc-slot[data-fresh] {
  animation: ag-flow-done 0.9s ease-out;
}

/* A part that has just landed keeps a brief ring in its model's colour */
@keyframes ag-flow-done {
  from {
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--ag-tint) 45%, transparent);
  }
}

/* The placeholder: a light block named for its model and the part it will hold */
.ag-sc-wire {
  position: absolute;
  inset: 0;
  display: block;
  overflow: hidden;
  border-radius: inherit;
  background: var(--wire);
}

.ag-sc-tag {
  position: absolute;
  left: 8px;
  top: 7px;
  color: #a7a7b1;
  font-family: var(--font-ag-mono);
  font-size: 8.5px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
}

/* While its data is on the way, the placeholder takes a wash of its model's colour and breathes */
.ag-sc-slot[data-state='incoming'] .ag-sc-wire {
  background: color-mix(in srgb, var(--ag-tint) 12%, var(--wire));
  animation: ag-ws-blink 0.8s ease-in-out infinite;
}

.ag-sc-slot[data-state='next'] .ag-sc-tag,
.ag-sc-slot[data-state='incoming'] .ag-sc-tag {
  color: color-mix(in srgb, var(--ag-tint) 70%, #16151a);
}

/* The selection: a coral box with two handles and its model's name, drawn inside the part so nothing clips it */
.ag-sc-select {
  position: absolute;
  inset: 0;
  z-index: 3;
  border: 1.5px solid var(--color-ag-accent);
  border-radius: inherit;
  pointer-events: none;
  animation: ag-fade-in 0.25s ease both;
}

.ag-sc-select::before,
.ag-sc-select::after {
  content: '';
  position: absolute;
  width: 6px;
  height: 6px;
  border: 1.5px solid var(--color-ag-accent);
  background: #ffffff;
}

.ag-sc-select::before {
  left: -3.5px;
  top: -3.5px;
}

.ag-sc-select::after {
  right: -3.5px;
  bottom: -3.5px;
}

.ag-sc-select-tag {
  position: absolute;
  right: 6px;
  top: 6px;
  padding: 2px 6px;
  border-radius: 3px;
  background: var(--color-ag-accent);
  color: #ffffff;
  font-family: var(--font-ag-mono);
  font-size: 8.5px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

/* The content belongs to the slot's own layout; while its step reveals, each piece pops in turn */
.ag-sc-live {
  display: contents;
}

[data-live] .ag-sc-pop {
  animation: ag-sc-pop 0.55s var(--ag-ease) both;
  animation-delay: calc(var(--ag-n, 0) * 0.16s);
}

@keyframes ag-sc-pop {
  from {
    opacity: 0;
    translate: 0 8px;
    filter: blur(4px);
  }
}

/* The page's own nav */
.ag-sc-nav {
  display: flex;
  align-items: center;
  gap: 9px;
  height: 26px;
}

.ag-sc-logo {
  width: 16px;
  height: 16px;
  border-radius: 5px;
  background: var(--sc-accent);
  transition: background-color 0.8s ease;
}

.ag-sc-brand {
  font-size: 13px;
  font-weight: 600;
}

.ag-sc-links {
  display: flex;
  gap: 10px;
  margin-left: 14px;
}

.ag-sc-links span {
  width: 34px;
  height: 6px;
  border-radius: 3px;
  background: var(--sc-line);
}

/* Mistral: the language switcher */
.ag-sc-lang {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 170px;
  margin-left: auto;
  height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  color: var(--sc-body);
  font-family: var(--font-ag-mono);
  font-size: 10.5px;
  letter-spacing: 0.06em;
}

.ag-sc-lang:has(.ag-sc-live) {
  border: 1px solid var(--sc-line);
}

.ag-sc-lang .ag-sc-tag {
  top: 50%;
  translate: 0 -50%;
}

.ag-sc-lang .ag-sc-live > span:first-of-type {
  color: var(--sc-ink);
}

.ag-sc-more {
  color: #a7a7b1;
}

/* The hero: copy and form beside the image */
.ag-sc-hero {
  display: grid;
  flex: 1;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  gap: 18px;
  min-height: 0;
}

.ag-sc-copy {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 16px;
}

/* ChatGPT: the headline */
.ag-sc-title {
  min-height: 62px;
}

/* Claude: the copy */
.ag-sc-words {
  min-height: 56px;
}

.ag-sc-headline {
  display: flex;
  flex-direction: column;
  font-size: 24px;
  font-weight: 600;
  line-height: 1.12;
  letter-spacing: -0.025em;
}

.ag-sc-accent {
  color: var(--sc-accent);
  transition: color 0.8s ease;
}

.ag-sc-text {
  color: var(--sc-body);
  font-size: 12.5px;
  line-height: 1.5;
}

/* Copilot: the sign-up form */
.ag-sc-form {
  display: flex;
  gap: 8px;
  height: 34px;
}

.ag-sc-input {
  display: flex;
  flex: 1;
  align-items: center;
  padding: 0 12px;
  border: 1px solid var(--sc-line);
  border-radius: 8px;
  background: #f8f8fa;
  color: #9a9aa5;
  font-size: 12.5px;
}

.ag-sc-button {
  display: flex;
  align-items: center;
  padding: 0 16px;
  border-radius: 8px;
  background: var(--sc-accent);
  color: var(--sc-on-accent);
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  transition:
    background-color 0.8s ease,
    color 0.8s ease;
}

/* ChatGPT: the hero image, resolving out of noise as it's generated */
.ag-sc-media {
  position: relative;
  min-height: 0;
}

.ag-sc-art {
  overflow: hidden;
  height: 100%;
  border-radius: 10px;
}

.ag-sc-art [data-live] svg,
.ag-sc-art[data-state='filling'] svg {
  animation: ag-sc-generate var(--ag-reveal) ease-out both;
}

@keyframes ag-sc-generate {
  0% {
    filter: blur(18px) saturate(0) brightness(1.5);
    scale: 1.08;
  }
  60% {
    filter: blur(4px) saturate(0.7) brightness(1.1);
  }
}

.ag-sc-art[data-state='filling']::after {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 30%;
  background: linear-gradient(transparent, color-mix(in srgb, var(--ag-tint) 40%, transparent), transparent);
  animation: ag-sc-scan var(--ag-reveal) ease-in-out both;
}

@keyframes ag-sc-scan {
  from {
    translate: 0 -100%;
  }
  to {
    translate: 0 340%;
    opacity: 0;
  }
}

/* Gemini: the product video, set over the image's corner and playing */
.ag-sc-video {
  position: absolute;
  left: 12px;
  bottom: 12px;
  z-index: 2;
  width: 158px;
  height: 90px;
  overflow: hidden;
  border-radius: 8px;
}

/* Over the image the video's placeholder is white, so it reads as a part of its own */
.ag-sc-video .ag-sc-wire {
  background: #ffffff;
  box-shadow: 0 6px 18px -8px rgb(22 19 15 / 0.35);
}

.ag-sc-video:has(.ag-sc-live) {
  box-shadow: 0 12px 26px -10px rgb(22 19 15 / 0.5);
}

/* The footage: slowly shifting light, so the thumbnail reads as a playing video */
.ag-sc-video-frame {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(60% 80% at 30% 40%, color-mix(in srgb, var(--ag-tint) 55%, transparent), transparent 70%),
    radial-gradient(50% 70% at 75% 65%, rgb(240 169 59 / 0.45), transparent 70%), #12131c;
  background-size: 160% 160%;
  animation: ag-sc-footage 6s ease-in-out infinite alternate;
}

@keyframes ag-sc-footage {
  to {
    background-position: 100% 100%;
  }
}

.ag-sc-video-play {
  position: absolute;
  left: 50%;
  top: 42%;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgb(255 255 255 / 0.92);
  color: #0a0b0f;
  translate: -50% -50%;
}

.ag-sc-video-meta {
  position: absolute;
  left: 9px;
  right: 9px;
  bottom: 9px;
  display: flex;
  justify-content: space-between;
  color: #ffffff;
  font-size: 10.5px;
  font-weight: 600;
}

.ag-sc-video-meta span {
  color: rgb(243 244 247 / 0.7);
  font-family: var(--font-ag-mono);
  font-weight: 500;
}

.ag-sc-video-bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: rgb(255 255 255 / 0.15);
}

.ag-sc-video-bar span {
  display: block;
  height: 100%;
  background: var(--ag-tint);
  transform-origin: left center;
  animation: ag-sc-progress 9s linear infinite;
}

@keyframes ag-sc-progress {
  from {
    scale: 0 1;
  }
}

/* Claude's animation: once it lands, the page moves: the product shot floats, the accent shimmers, the button shines */
.ag-sc.is-animated .ag-sc-float {
  animation: ag-sc-float 4.5s ease-in-out infinite;
}

@keyframes ag-sc-float {
  50% {
    translate: 0 -6px;
  }
}

.ag-sc.is-animated .ag-sc-accent {
  background: linear-gradient(100deg, var(--sc-accent) 30%, #9aa6ff 50%, var(--sc-accent) 70%);
  background-size: 250% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: ag-sc-shimmer 3.2s ease-in-out infinite;
}

@keyframes ag-sc-shimmer {
  from {
    background-position: 100% 0;
  }
  to {
    background-position: -50% 0;
  }
}

.ag-sc-button {
  position: relative;
  overflow: hidden;
}

.ag-sc.is-animated .ag-sc-button::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(100deg, transparent 30%, rgb(255 255 255 / 0.4) 50%, transparent 70%);
  animation: ag-sc-shine 3s ease-in-out infinite;
}

@keyframes ag-sc-shine {
  0% {
    translate: -120% 0;
  }
  45%,
  100% {
    translate: 120% 0;
  }
}

/* Perplexity: the features, each with its source */
.ag-sc-features {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  height: 62px;
}

.ag-sc-feature {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-content: center;
  column-gap: 8px;
  row-gap: 3px;
  padding: 0 12px;
  border: 1px solid var(--sc-line);
  border-radius: 8px;
  background: #fafafb;
}

.ag-sc-feature-dot {
  width: 8px;
  height: 8px;
  border-radius: 3px;
  background: var(--sc-accent);
  transition: background-color 0.8s ease;
}

.ag-sc-feature-title {
  font-size: 12.5px;
  font-weight: 600;
}

.ag-sc-feature-text {
  grid-column: 2 / -1;
  overflow: hidden;
  color: var(--sc-body);
  font-size: 11.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ag-sc-source {
  grid-row: 1;
  grid-column: 3;
  color: var(--ag-tint);
  font-family: var(--font-ag-mono);
  font-size: 9px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

/* Below laptop: the models in a compact grid, the hub on a short line, the workspace's sections stacked */
@media (max-width: 1023.98px) {
  .ag-flow-agent {
    grid-template-columns: auto minmax(0, 1fr);
    grid-template-rows: none;
    align-items: center;
    justify-content: stretch;
    column-gap: 10px;
    height: 52px;
    padding: 0 10px;
  }

  .ag-flow-agent-text {
    grid-column: auto;
  }

  .ag-flow-agent-role,
  .ag-flow-agent-state {
    display: none;
  }

  .ag-flow-badge {
    width: 30px;
    height: 30px;
  }

  .ag-flow-hub-zone {
    height: 64px;
  }

  .ag-sc-links {
    display: none;
  }
}

@media (max-width: 559.98px) {
  .ag-flow-agents {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  /* On a phone the page stacks: image, then copy and form, then the features */
  .ag-sc-hero {
    grid-template-columns: minmax(0, 1fr);
  }

  .ag-sc-media {
    order: -1;
    height: 160px;
  }

  .ag-sc-video {
    width: 130px;
    height: 74px;
  }

  .ag-sc-features {
    grid-template-columns: minmax(0, 1fr);
    height: auto;
  }

  .ag-sc-features:not(:has(.ag-sc-live)) {
    min-height: 120px;
  }

  .ag-sc-feature {
    height: 46px;
  }

  .ag-sc-lang {
    min-width: 0;
  }

  /* Too narrow on a phone to name its model, so the languages placeholder stays a plain pill */
  .ag-sc-lang .ag-sc-tag {
    display: none;
  }

  .ag-sc-lang .ag-sc-live > span:nth-of-type(n + 3) {
    display: none;
  }

  .ag-flow-meter,
  .ag-flow-url {
    display: none;
  }

  .ag-flow-status {
    font-size: 9.5px;
  }
}

/**
 * The Sixfold wordmark: bold display type, its x a fold of two triangles sized to the letters. Its size is its font
 * size, set where it's used
 */
.ag-wordmark {
  display: inline-flex;
  align-items: center;
  font-family: var(--font-ag-display);
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.05em;
  white-space: nowrap;
}

.ag-wordmark-letter {
  display: inline-block;
}

.ag-wordmark-x {
  position: relative;
  display: inline-grid;
  place-items: center;
  width: 0.78em;
  height: 0.78em;
  margin: 0 0.03em 0 0.01em;
  translate: 0 0.04em;
}

/**
 * While the splash plays, every animation in the hero holds where it is (its delays included), so the hero's own
 * entrance plays from the start as the iris reveals it
 */
.ag-root[data-splash] > :not(.ag-splash),
.ag-root[data-splash] > :not(.ag-splash)::before,
.ag-root[data-splash] > :not(.ag-splash)::after,
.ag-root[data-splash] > :not(.ag-splash) *,
.ag-root[data-splash] > :not(.ag-splash) *::before,
.ag-root[data-splash] > :not(.ag-splash) *::after {
  animation-play-state: paused !important;
}

/* The iris's radius, registered so it can animate */
@property --ag-iris {
  syntax: '<length>';
  inherits: true;
  initial-value: 0px;
}

.ag-splash {
  --ag-splash-hub: 112px;
  --ag-iris: 0px;
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: var(--color-ag-page);
  pointer-events: none;
  mask-image: radial-gradient(circle at 50% 50%, transparent var(--ag-iris), #000 calc(var(--ag-iris) + 1px));
}

/* The iris opens from the centre onto the hero */
.ag-splash.is-leaving {
  animation: ag-splash-iris 0.5s cubic-bezier(0.65, 0, 0.35, 1) forwards;
}

@keyframes ag-splash-iris {
  to {
    --ag-iris: 150vmax;
  }
}

.ag-splash-glow {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(34% 30% at 50% 46%, color-mix(in srgb, var(--color-ag-accent) 7%, transparent), transparent 70%),
    radial-gradient(70% 60% at 50% 120%, color-mix(in srgb, var(--color-ag-accent) 4%, transparent), transparent 70%);
}

.ag-splash-content {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  transition:
    opacity 0.28s ease,
    scale 0.35s var(--ag-ease),
    filter 0.28s ease;
}

/* As the iris opens, the lockup steps forward and away */
.ag-splash.is-leaving .ag-splash-content {
  opacity: 0;
  scale: 1.12;
  filter: blur(6px);
}

.ag-splash-mark {
  position: relative;
}

@keyframes ag-splash-tile {
  from {
    opacity: 0;
    scale: 0.7;
  }
}

.ag-splash-halo {
  position: absolute;
  inset: -90% -25%;
  border-radius: 50%;
  background: radial-gradient(closest-side, color-mix(in srgb, var(--color-ag-accent) 12%, transparent), transparent);
  animation: ag-splash-tile 0.55s ease-out both;
  animation-delay: 0.05s;
}

/* One pulse in the team's colours from the fold, as it closes */
.ag-splash-pulse {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: var(--ag-team-colors);
  mask-image: radial-gradient(closest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px), transparent);
  opacity: 0;
  animation: ag-splash-pulse 0.6s cubic-bezier(0.2, 0.7, 0.3, 1) both;
  animation-delay: 0.45s;
}

@keyframes ag-splash-pulse {
  0% {
    opacity: 0;
    scale: 0.8;
  }
  12% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    scale: 3.4;
  }
}

/* The wordmark rises letter by letter, and its x folds in from the crease, one triangle and then the other */
.ag-splash-word {
  position: relative;
  font-size: clamp(44px, 12vw, 68px);
}

.ag-splash-word .ag-wordmark-letter {
  animation: ag-word-in 0.4s var(--ag-ease) both;
  animation-delay: calc(0.12s + var(--ag-i) * 0.03s);
}

.ag-splash-word .ag-fold-left,
.ag-splash-word .ag-fold-right {
  transform-box: view-box;
  transform-origin: 20px 20px;
  animation: ag-fold-in 0.32s var(--ag-ease) both;
  animation-delay: 0.25s;
}

.ag-splash-word .ag-fold-right {
  animation-delay: 0.34s;
}

@keyframes ag-fold-in {
  from {
    opacity: 0;
    scale: 0 1;
  }
}

/* A thin bar under the wordmark fills in the team's colours */
.ag-splash-bar {
  width: 160px;
  height: 2px;
  margin-top: 18px;
  overflow: hidden;
  border-radius: 2px;
  background: rgb(22 19 15 / 0.08);
}

.ag-splash-bar span {
  display: block;
  height: 100%;
  background: linear-gradient(to right, #19c37d, #d97757, #7a9cf5, #b38cfa, #20b8cd, #ffb020);
  transform-origin: left center;
  animation: ag-splash-fill 0.9s cubic-bezier(0.45, 0, 0.25, 1) both;
  animation-delay: 0.1s;
}

@keyframes ag-splash-fill {
  from {
    scale: 0 1;
  }
}

/* The iris's edge: a thin ring in the team's colours just outside the opening */
.ag-splash-iris {
  position: absolute;
  left: 50%;
  top: 50%;
  width: calc(var(--ag-iris) * 2 + 6px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: var(--ag-team-colors);
  mask-image: radial-gradient(closest-side, transparent calc(100% - 3px), #000 calc(100% - 2.5px), transparent);
  translate: -50% -50%;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.ag-splash.is-leaving .ag-splash-iris {
  opacity: 0.9;
}

/* Reduced motion: the OS preference, unless the reducedMotion prop says otherwise */
@media (prefers-reduced-motion: reduce) {
  .ag-root:not([data-reduced-motion='never']) .ag-splash {
    display: none;
  }

  .ag-root:not([data-reduced-motion='never']) *,
  .ag-root:not([data-reduced-motion='never']) *::before,
  .ag-root:not([data-reduced-motion='never']) *::after {
    animation: none !important;
    transition-duration: 0.01ms !important;
  }
}

.ag-root[data-reduced-motion='always'] .ag-splash {
  display: none;
}

.ag-root[data-reduced-motion='always'] *,
.ag-root[data-reduced-motion='always'] *::before,
.ag-root[data-reduced-motion='always'] *::after {
  animation: none !important;
  transition-duration: 0.01ms !important;
}
`

/* -------------------------------------------------------------------------------------------------
 * Marks
 * ---------------------------------------------------------------------------------------------- */

/** The ChatGPT mark (Simple Icons path), single colour so the tile can tint or fill it. */
const ChatgptLogo = (props: SVGProps< SVGSVGElement >) => (
  <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden {...props}>
    <path d='M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z' />
  </svg>
)

/** The Claude mark (Simple Icons path), single colour so the tile can tint or fill it. */
const ClaudeLogo = (props: SVGProps< SVGSVGElement >) => (
  <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden {...props}>
    <path d='m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z' />
  </svg>
)

/** The GitHub Copilot mark (Simple Icons path), single colour so the tile can tint or fill it. */
const CopilotLogo = (props: SVGProps< SVGSVGElement >) => (
  <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden {...props}>
    <path d='M23.922 16.997C23.061 18.492 18.063 22.02 12 22.02 5.937 22.02.939 18.492.078 16.997A.641.641 0 0 1 0 16.741v-2.869a.883.883 0 0 1 .053-.22c.372-.935 1.347-2.292 2.605-2.656.167-.429.414-1.055.644-1.517a10.098 10.098 0 0 1-.052-1.086c0-1.331.282-2.499 1.132-3.368.397-.406.89-.717 1.474-.952C7.255 2.937 9.248 1.98 11.978 1.98c2.731 0 4.767.957 6.166 2.093.584.235 1.077.546 1.474.952.85.869 1.132 2.037 1.132 3.368 0 .368-.014.733-.052 1.086.23.462.477 1.088.644 1.517 1.258.364 2.233 1.721 2.605 2.656a.841.841 0 0 1 .053.22v2.869a.641.641 0 0 1-.078.256Zm-11.75-5.992h-.344a4.359 4.359 0 0 1-.355.508c-.77.947-1.918 1.492-3.508 1.492-1.725 0-2.989-.359-3.782-1.259a2.137 2.137 0 0 1-.085-.104L4 11.746v6.585c1.435.779 4.514 2.179 8 2.179 3.486 0 6.565-1.4 8-2.179v-6.585l-.098-.104s-.033.045-.085.104c-.793.9-2.057 1.259-3.782 1.259-1.59 0-2.738-.545-3.508-1.492a4.359 4.359 0 0 1-.355-.508Zm2.328 3.25c.549 0 1 .451 1 1v2c0 .549-.451 1-1 1-.549 0-1-.451-1-1v-2c0-.549.451-1 1-1Zm-5 0c.549 0 1 .451 1 1v2c0 .549-.451 1-1 1-.549 0-1-.451-1-1v-2c0-.549.451-1 1-1Zm3.313-6.185c.136 1.057.403 1.913.878 2.497.442.544 1.134.938 2.344.938 1.573 0 2.292-.337 2.657-.751.384-.435.558-1.15.558-2.361 0-1.14-.243-1.847-.705-2.319-.477-.488-1.319-.862-2.824-1.025-1.487-.161-2.192.138-2.533.529-.269.307-.437.808-.438 1.578v.021c0 .265.021.562.063.893Zm-1.626 0c.042-.331.063-.628.063-.894v-.02c-.001-.77-.169-1.271-.438-1.578-.341-.391-1.046-.69-2.533-.529-1.505.163-2.347.537-2.824 1.025-.462.472-.705 1.179-.705 2.319 0 1.211.175 1.926.558 2.361.365.414 1.084.751 2.657.751 1.21 0 1.902-.394 2.344-.938.475-.584.742-1.44.878-2.497Z' />
  </svg>
)

/** The Gemini mark (Simple Icons path), single colour so the tile can tint or fill it. */
const GeminiLogo = (props: SVGProps< SVGSVGElement >) => (
  <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden {...props}>
    <path d='M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81' />
  </svg>
)

/** The Mistral AI mark (Simple Icons path), single colour so the tile can tint or fill it. */
const MistralLogo = (props: SVGProps< SVGSVGElement >) => (
  <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden {...props}>
    <path d='M17.143 3.429v3.428h-3.429v3.429h-3.428V6.857H6.857V3.43H3.43v13.714H0v3.428h10.286v-3.428H6.857v-3.429h3.429v3.429h3.429v-3.429h3.428v3.429h-3.428v3.428H24v-3.428h-3.43V3.429z' />
  </svg>
)

/** The Perplexity mark (Simple Icons path), single colour so the tile can tint or fill it. */
const PerplexityLogo = (props: SVGProps< SVGSVGElement >) => (
  <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden {...props}>
    <path d='M22.3977 7.0896h-2.3106V.0676l-7.5094 6.3542V.1577h-1.1554v6.1966L4.4904 0v7.0896H1.6023v10.3976h2.8882V24l6.932-6.3591v6.2005h1.1554v-6.0469l6.9318 6.1807v-6.4879h2.8882V7.0896zm-3.4657-4.531v4.531h-5.355l5.355-4.531zm-13.2862.0676 4.8691 4.4634H5.6458V2.6262zM2.7576 16.332V8.245h7.8476l-6.1149 6.1147v1.9723H2.7576zm2.8882 5.0404v-3.8852h.0001v-2.6488l5.7763-5.7764v7.0111l-5.7764 5.2993zm12.7086.0248-5.7766-5.1509V9.0618l5.7766 5.7766v6.5588zm2.8882-5.0652h-1.733v-1.9723L13.3948 8.245h7.8478v8.087z' />
  </svg>
)

const LOGOS: Record< SixfoldAgentId, ComponentType< SVGProps< SVGSVGElement > > > = {
  chatgpt: ChatgptLogo,
  claude: ClaudeLogo,
  gemini: GeminiLogo,
  copilot: CopilotLogo,
  perplexity: PerplexityLogo,
  mistral: MistralLogo
}

type FoldMarkProps = SVGProps< SVGSVGElement > & {
  /** brand: the two triangles in the brand's light and deep tones; light: white, for use on the brand's own colour. */
  tone?: 'brand' | 'light'
}

/**
 * The Sixfold fold: two triangles meeting at a crease, the x of the wordmark and the brand's symbol on its own. Each
 * triangle carries its own class, so it can fold in from the crease.
 */
const FoldMark = ({ tone = 'brand', ...props }: FoldMarkProps) => {
  const light = tone === 'light'

  return (
    <svg viewBox='0 0 40 40' aria-hidden {...props}>
      <path
        className='ag-fold-left'
        d='M4 6L20 20L4 34Z'
        style={{ fill: light ? '#FFFFFF' : 'var(--color-ag-accent-soft, #FF9D85)' }}
      />
      <path
        className='ag-fold-right'
        d='M36 6L20 20L36 34Z'
        style={{ fill: light ? 'rgb(255 255 255 / 0.72)' : 'var(--color-ag-accent-lo, #E0482A)' }}
      />
    </svg>
  )
}

type WordmarkProps = {
  className?: string

  // Wrap every letter on its own, so each can be animated in turn (--ag-i is its place in the word)
  letters?: boolean

  // Placed inside the fold, behind it: the splash sets its pulse there
  children?: ReactNode
}

/** The wordmark: bold display type with its x drawn as a fold. Sized by its font size, so the fold always matches the letters. */
const Wordmark = ({ className, letters = false, children }: WordmarkProps) => {
  const { wordmark } = useSixfold()

  const part = (text: string, start: number) =>
    letters
      ? text.split('').map((letter, i) => (
          <span key={i} className='ag-wordmark-letter' style={{ '--ag-i': start + i } as CSSProperties}>
            {letter}
          </span>
        ))
      : text

  return (
    <span className={cn('ag-wordmark', className)} role='img' aria-label={wordmark.label}>
      <span aria-hidden>{part(wordmark.before, 0)}</span>
      <span className='ag-wordmark-x' aria-hidden>
        {children}
        <FoldMark className='relative size-full' />
      </span>
      <span aria-hidden>{part(wordmark.after, wordmark.before.length + 1)}</span>
    </span>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Splash
 * ---------------------------------------------------------------------------------------------- */

/**
 * The splash: the wordmark rises letter by letter while its x folds in from the crease, one triangle and then the other,
 * and one pulse in the team's colours ripples out from the fold. A thin bar fills in the team's colours, then the
 * screen opens like an iris from the centre onto the hero.
 */
const HeroSplash = ({ leaving }: { leaving: boolean }) => {
  const { agents } = useSixfold()

  // The team's colours round the circle, for the pulse and the iris's edge
  const colours = agents.length
    ? `conic-gradient(from -90deg, ${agents.map((agent, i) => `${agent.tint} ${(i * 360) / agents.length}deg`).join(', ')}, ${agents[0].tint} 360deg)`
    : 'conic-gradient(from -90deg, var(--color-ag-accent), var(--color-ag-accent))'

  return (
    <div className={cn('ag-splash', leaving && 'is-leaving')} style={{ '--ag-team-colors': colours } as CSSProperties} aria-hidden>
      <div className='ag-splash-glow' />

      <div className='ag-splash-content'>
        <div className='ag-splash-mark'>
          <span className='ag-splash-halo' />
          <Wordmark letters className='ag-splash-word'>
            <span className='ag-splash-pulse' />
          </Wordmark>
        </div>

        <span className='ag-splash-bar'>
          <span />
        </span>
      </div>

      {/* The iris's edge: a thin ring in the team's colours riding just outside the opening */}
      <span className='ag-splash-iris' />
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Backdrop
 * ---------------------------------------------------------------------------------------------- */

// A hex colour at an alpha, for the canvas
const withAlpha = (hex: string, alpha: number) => {
  const n = parseInt(hex.slice(1), 16)

  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${alpha.toFixed(3)})`
}

// How many steps of strength the resting marks are drawn in, so they still go out in a few strokes, not hundreds
const LEVELS = 6

const HeroBackdrop = () => {
  const { marks, reduce } = useSixfold()
  const rootRef = useRef< HTMLDivElement >(null)
  const canvasRef = useRef< HTMLCanvasElement >(null)

  /**
   * The marks: small + crosshairs every gap px where a grid's lines would cross, centred on the page, at full strength
   * around the headline and half toward its edges and foot, and never behind the copy or the demo. Near the cursor
   * they ease into the brand colour and grow a little.
   */
  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')

    if (!root || !canvas || !context) return

    const reduceMotion = reduce
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches

    // Where the cursor is in the canvas's px and whether it's over the hero; the marks follow an eased copy of both
    const pointer = { x: 0, y: 0, inside: false, ex: 0, ey: 0, presence: 0 }
    let width = 0
    let height = 0
    let frame = 0
    let last = 0
    let isVisible = true

    // The ink and the brand, read from the stylesheet's tokens so the marks follow any rebrand
    let ink = '#16130F'
    let brand = '#E8492B'

    // The navbar, the copy and the demo as boxes, a little padded: no mark is drawn inside one, so none sits behind text
    let clear: { left: number; top: number; right: number; bottom: number }[] = []

    const measureClear = () => {
      const base = canvas.getBoundingClientRect()
      const parts = ['.ag-nav nav', '.ag-headline', '.ag-aside', '.ag-flow-frame', '.ag-flow-agents', '.ag-flow-hub']

      clear = parts.flatMap(selector => {
        const box = root.parentElement?.querySelector(selector)?.getBoundingClientRect()

        if (!box) return []

        return [
          {
            left: box.left - base.left - 14,
            top: box.top - base.top - 14,
            right: box.right - base.left + 14,
            bottom: box.bottom - base.top + 14
          }
        ]
      })
    }

    const isClear = (x: number, y: number) =>
      clear.some(box => x > box.left && x < box.right && y > box.top && y < box.bottom)

    const resize = () => {
      const styles = getComputedStyle(root)

      ink = styles.getPropertyValue('--color-ag-ink').trim() || ink
      brand = styles.getPropertyValue('--color-ag-accent').trim() || brand

      const ratio = Math.min(window.devicePixelRatio || 1, 2)

      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      measureClear()
    }

    // How strong the marks are at a point, 0-1: full around the headline, easing out toward the edges and the foot
    const markFade = (x: number, y: number) => {
      const d = Math.hypot((x - width / 2) / (width * 0.75), (y - height * 0.3) / (height * 0.7))

      return Math.max(0, Math.min(1, 1 - (d - 0.35) / 0.65))
    }

    const draw = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0
      const ease = 1 - Math.exp(-dt * 6)
      const { gap, size, reach, strength } = marks
      const startX = (width / 2) % gap
      const levels: { x: number; y: number }[][] = Array.from({ length: LEVELS }, () => [])
      const warm: { x: number; y: number; near: number }[] = []

      last = now
      pointer.ex += (pointer.x - pointer.ex) * ease
      pointer.ey += (pointer.y - pointer.ey) * ease
      pointer.presence += ((pointer.inside ? 1 : 0) - pointer.presence) * ease
      context.clearRect(0, 0, width, height)

      for (let x = startX; x < width; x += gap) {
        for (let y = gap / 2; y < height; y += gap) {
          if (isClear(x, y)) continue

          const near = Math.max(0, 1 - Math.hypot(x - pointer.ex, y - pointer.ey) / reach) * pointer.presence

          if (near > 0.02) {
            warm.push({ x, y, near })
            continue
          }

          levels[Math.round(markFade(x, y) * (LEVELS - 1))].push({ x, y })
        }
      }

      // The resting marks, one stroke per step of strength, then the ones the cursor has warmed, each on its own
      context.lineWidth = 1

      levels.forEach((group, level) => {
        if (!group.length) return

        // From half strength at the edges and the foot to full around the headline
        context.strokeStyle = withAlpha(ink, strength * (0.5 + (0.5 * level) / (LEVELS - 1)))
        context.beginPath()

        group.forEach(({ x, y }) => {
          context.moveTo(x - size, y + 0.5)
          context.lineTo(x + size, y + 0.5)
          context.moveTo(x + 0.5, y - size)
          context.lineTo(x + 0.5, y + size)
        })

        context.stroke()
      })

      warm.forEach(({ x, y, near }) => {
        const arm = size + near * 2

        context.strokeStyle = withAlpha(brand, 0.25 + near * 0.65)
        context.lineWidth = 1 + near * 0.4
        context.beginPath()
        context.moveTo(x - arm, y + 0.5)
        context.lineTo(x + arm, y + 0.5)
        context.moveTo(x + 0.5, y - arm)
        context.lineTo(x + 0.5, y + arm)
        context.stroke()
      })
    }

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)

      if (!isVisible || document.hidden) {
        last = 0

        return
      }

      draw(now)
    }

    const handleMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect()

      pointer.x = event.clientX - box.left
      pointer.y = event.clientY - box.top
      pointer.inside = pointer.y >= 0 && pointer.y <= box.height
    }

    const handleLeave = () => {
      pointer.inside = false
    }

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
    })

    resize()
    window.addEventListener('resize', resize)

    // The demo settles its size once fonts and layout are in, so the clear boxes are measured again then
    const settle = window.setTimeout(() => {
      measureClear()

      if (reduceMotion) draw(0)
    }, 1200)

    // With motion reduced the marks are drawn once and stay still; otherwise they run to answer the cursor
    if (reduceMotion) {
      draw(0)
    } else {
      observer.observe(canvas)
      frame = requestAnimationFrame(loop)
    }

    if (finePointer && !reduceMotion) {
      window.addEventListener('pointermove', handleMove, { passive: true })
      document.documentElement.addEventListener('pointerleave', handleLeave)
    }

    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(settle)
      observer.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', handleMove)
      document.documentElement.removeEventListener('pointerleave', handleLeave)
    }
  }, [marks, reduce])

  return (
    <div ref={rootRef} className='ag-backdrop pointer-events-none absolute inset-0 overflow-hidden' aria-hidden>
      <div className='ag-sky' />
      <div className='ag-grain' />

      {/* The marks sit on top, so the grain textures the paper behind them without dulling them */}
      <canvas ref={canvasRef} className='ag-marks absolute inset-0 size-full' />
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Navbar
 * ---------------------------------------------------------------------------------------------- */

// How far the page moves before the bar frosts, in px
const SCROLL_THRESHOLD = 12

const HeroNavbar = ({ onMeasure }: { onMeasure: (height: number) => void }) => {
  const { brandHref, navLinks, navCta, reduce } = useSixfold()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const headerRef = useRef< HTMLElement >(null)
  const menuId = useId()

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > SCROLL_THRESHOLD)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // The hero fills what the bar leaves, so its real height is re-measured whenever it can change
  useEffect(() => {
    const header = headerRef.current

    if (!header) return

    const measure = () => onMeasure(header.offsetHeight)
    const observer = new ResizeObserver(measure)

    observer.observe(header)
    document.fonts?.ready.then(measure)

    return () => observer.disconnect()
  }, [onMeasure])

  useEffect(() => {
    if (!isMenuOpen) return

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false)
    }

    window.addEventListener('keydown', handleKey)

    return () => window.removeEventListener('keydown', handleKey)
  }, [isMenuOpen])

  const handleToggleMenu = () => {
    setIsMenuOpen(open => !open)
  }

  const handleCloseMenu = () => {
    setIsMenuOpen(false)
  }

  return (
    <header ref={headerRef} className='ag-nav sticky top-0 z-50' data-scrolled={isScrolled || isMenuOpen}>
      <nav aria-label='Main' className='ag-container relative flex h-[68px] items-center justify-between gap-6'>
        <a href={brandHref} className='ag-drop-in flex items-center rounded-lg'>
          <Wordmark className='text-[23px]' />
        </a>

        <ul className='absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex'>
          {navLinks.map((link, i) => (
            <li
              key={link.label}
              className='ag-drop-in'
              style={{ '--ag-delay': `${0.12 + i * 0.05}s` } as CSSProperties}
            >
              <a
                href={link.href}
                className='text-ag-ink/70 hover:text-ag-ink px-3.5 py-2 text-[15px] font-medium transition-colors duration-200'
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className='flex items-center gap-2'>
          {navCta && (
            <a
              href={navCta.href}
              className='group ag-drop-in ag-cut ag-cut-outline hidden h-10 items-center gap-2 pr-2 pl-4.5 text-[14px] font-medium [--ag-cut:9px] [--ag-delay:0.36s] hover:[--ag-edge:rgb(22_19_15/0.4)] hover:[--ag-face:#ffffff] sm:inline-flex'
            >
              {navCta.label}
              <span className='ag-cut group-hover:bg-ag-accent bg-ag-ink/8 grid size-6 place-items-center transition-colors duration-300 [--ag-cut:5px] group-hover:text-white'>
                <ArrowRightIcon className='size-3.5' aria-hidden />
              </span>
            </a>
          )}
          <button
            type='button'
            onClick={handleToggleMenu}
            aria-expanded={isMenuOpen}
            aria-controls={menuId}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            className='ag-cut ag-cut-outline grid size-11 place-items-center [--ag-cut:9px] lg:hidden'
          >
            {isMenuOpen ? <XIcon className='size-5' aria-hidden /> : <MenuIcon className='size-5' aria-hidden />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            id={menuId}
            initial={reduce ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className='ag-container absolute inset-x-0 top-full lg:hidden'
          >
            <div className='border-ag-line bg-ag-surface rounded-2xl border p-2 shadow-[0_24px_48px_-24px_rgb(22_19_15/0.3)]'>
              <ul>
                {navLinks.map(link => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={handleCloseMenu}
                      className='hover:bg-ag-ink/[0.05] flex h-12 items-center rounded-xl px-4 text-[16px] font-medium'
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
              {navCta && (
                <a
                  href={navCta.href}
                  onClick={handleCloseMenu}
                  className='ag-primary ag-cut mt-2 flex h-12 items-center justify-center gap-2 text-[15px] font-medium [--ag-cut:10px]'
                >
                  {navCta.label}
                  <ArrowRightIcon className='size-4' aria-hidden />
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Headline, aside and stats
 * ---------------------------------------------------------------------------------------------- */

/**
 * A headline line as separate words, so they can rise into focus one after another; the accent word keeps the brand
 * gradient and gets one light sweep once it has landed.
 */
const renderLine = (line: string, lineIndex: number, wordStart: number[], accentWord?: string) =>
  line.split(' ').map((word, i) => (
    <span key={i}>
      {i > 0 && ' '}
      <span
        className={word === accentWord ? 'ag-word ag-accent-word' : 'ag-word'}
        style={{ '--ag-w': wordStart[lineIndex] + i } as CSSProperties}
      >
        {word}
      </span>
    </span>
  ))

/** The top of the heading: the headline, set large and centred. */
const HeroIntro = () => {
  const { headlineLines, accentWord } = useSixfold()

  // The headline's word count before each line, so every word gets its own place in the reveal
  const wordStart = headlineLines.map((_, i) =>
    headlineLines.slice(0, i).reduce((count, line) => count + line.split(' ').length, 0)
  )

  return (
    <h1 className='ag-headline'>
      {headlineLines.map((line, i) => (
        <span key={line} className='ag-line'>
          {renderLine(line, i, wordStart, accentWord)}
        </span>
      ))}
    </h1>
  )
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

/**
 * A number that counts onto its value as it appears. A single digit rolls once through all ten digits and settles on
 * its own, so even a 1 or a 0 has somewhere to count from; a larger number counts up from 0. It waits for the splash to
 * open, writes straight to the text rather than re-rendering each frame, and with motion reduced simply shows its value.
 */
const StatCount = ({ value, delay }: { value: number; delay: number }) => {
  const { countDuration, reduce } = useSixfold()
  const ref = useRef< HTMLSpanElement >(null)

  useEffect(() => {
    const node = ref.current
    const root = node?.closest('.ag-root')

    if (!node || reduce) return

    const rolls = value < 10
    const steps = rolls ? value + 10 : value
    let frame = 0
    let timer = 0
    let start = 0

    const show = (step: number) => {
      node.textContent = String(rolls ? step % 10 : step)
    }

    const tick = (now: number) => {
      start ||= now

      const t = Math.min(1, (now - start) / (countDuration * 1000))

      show(Math.round(easeOut(t) * steps))

      if (t < 1) frame = requestAnimationFrame(tick)
    }

    const begin = () => {
      timer = window.setTimeout(() => {
        frame = requestAnimationFrame(tick)
      }, delay * 1000)
    }

    show(0)

    // The hero holds still under the splash, so the count starts once the splash has opened
    const observer = new MutationObserver(() => {
      if (root?.hasAttribute('data-splash')) return

      observer.disconnect()
      begin()
    })

    if (root?.hasAttribute('data-splash')) {
      observer.observe(root, { attributes: true, attributeFilter: ['data-splash'] })
    } else {
      begin()
    }

    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
      show(steps)
    }
  }, [value, delay, countDuration, reduce])

  return <span ref={ref}>{value}</span>
}

// The rest of the heading: what the product does, then the one action with the product in numbers that count in
const HeroAside = () => {
  const { description, primaryCta, stats } = useSixfold()

  return (
    <div className='ag-aside'>
      {description && <p className='ag-description ag-fade-up text-ag-body [--ag-delay:0.62s]'>{description}</p>}

      <div className='ag-aside-row'>
        {primaryCta && (
          <a href={primaryCta.href} className='group ag-primary-glow ag-rise-in inline-flex [--ag-delay:0.78s]'>
            <span className='ag-primary ag-sheen-once ag-cut inline-flex h-12 items-center gap-3 pr-2 pl-6 text-[15px] font-medium'>
              {primaryCta.label}
              <span className='ag-cut grid size-8 place-items-center bg-white/16 transition-transform duration-300 ease-out [--ag-cut:6px] group-hover:translate-x-0.5'>
                <ArrowRightIcon className='size-4' aria-hidden />
              </span>
            </span>
          </a>
        )}

        {stats.length > 0 && (
          <dl className='ag-stats'>
            {stats.map((stat, i) => (
              <div
                key={stat.label}
                className='ag-fade-up'
                style={{ '--ag-delay': `${0.9 + i * 0.08}s` } as CSSProperties}
              >
                <dt>{stat.label}</dt>
                <dd>
                  <StatCount value={stat.value} delay={0.9 + i * 0.08} />
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Workflow demo
 * ---------------------------------------------------------------------------------------------- */

/**
 * One model's turn, phase by phase: it lights up, its data travels to the hub, the hub acknowledges it and passes it
 * on, its part of the page comes to life, and the step settles. Once all six are done the page rests a moment, then
 * clears while the first model is already lighting up again, so the loop runs on without a gap.
 */
type PhaseType = 'idle' | 'activate' | 'toHub' | 'hub' | 'toWorkspace' | 'reveal' | 'settle' | 'rest' | 'clear'

type RunType = {
  step: number
  phase: PhaseType

  // Counts every change, so the packets and reveals that belong to one moment remount fresh
  seq: number
}

type SectionStateType = 'empty' | 'next' | 'incoming' | 'filling' | 'done' | 'clearing'

// The one place the sequence advances: every phase leads to exactly one next phase, so no two turns can overlap
const advance = (run: RunType, last: number): RunType => {
  const at = (step: number, phase: PhaseType): RunType => ({ ...run, step, phase, seq: run.seq + 1 })

  switch (run.phase) {
    case 'idle':
      return at(0, 'activate')
    case 'activate':
      return at(run.step, 'toHub')
    case 'toHub':
      return at(run.step, 'hub')
    case 'hub':
      return at(run.step, 'toWorkspace')
    case 'toWorkspace':
      return at(run.step, 'reveal')
    case 'reveal':
      return at(run.step, 'settle')
    case 'settle':
      return run.step < last ? at(run.step + 1, 'activate') : at(last, 'rest')
    case 'rest':
      return at(0, 'clear')
    case 'clear':
      return at(0, 'toHub')
    default:
      return at(0, 'activate')
  }
}

// Clearing the page doubles as the first model's activation, so the next run starts as the last one fades
const BEFORE_HUB: PhaseType[] = ['clear', 'activate', 'toHub']
const WORKING: PhaseType[] = ['clear', 'activate', 'toHub', 'hub', 'toWorkspace', 'reveal']

type PathsType = { toHub: string[]; toWorkspace: string[]; trunk: string; pins: number[][] }

/**
 * A circuit trace between two points: level out of the first, one turn into a vertical run along its own lane, one
 * turn back to level and on into the second, its corners gently rounded. Points already level run straight.
 */
const trace = ([x1, y1]: number[], lane: number, [x2, y2]: number[]) => {
  const dy = y2 - y1

  if (Math.abs(dy) < 1) return `M${x1.toFixed(1)} ${y1.toFixed(1)}H${x2.toFixed(1)}`

  const r = Math.min(8, Math.abs(dy) / 2)
  const s = Math.sign(dy)
  const f = (n: number) => n.toFixed(1)

  return `M${f(x1)} ${f(y1)}H${f(lane - r)}Q${f(lane)} ${f(y1)} ${f(lane)} ${f(y1 + s * r)}V${f(y2 - s * r)}Q${f(lane)} ${f(y2)} ${f(lane + r)} ${f(y2)}H${f(x2)}`
}

/**
 * The hero image ChatGPT makes for the page: a dusk landscape with a floating app window, drawn here so the demo needs
 * no image file. On the screen it resolves out of noise, like an image being generated; Claude's animation later sets
 * the app window floating.
 */
const ScreenArt = () => {
  const uid = useId().replace(/:/g, '')

  return (
    <svg viewBox='0 0 320 210' preserveAspectRatio='xMidYMid slice' className='size-full' aria-hidden>
      <defs>
        <linearGradient id={`${uid}-sky`} x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0' stopColor='#1b1838' />
          <stop offset='0.55' stopColor='#7a3f6b' />
          <stop offset='1' stopColor='#f0a93b' />
        </linearGradient>
        <linearGradient id={`${uid}-hill`} x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0' stopColor='#2a1d3d' />
          <stop offset='1' stopColor='#120f1f' />
        </linearGradient>
      </defs>
      <rect width='320' height='210' fill={`url(#${uid}-sky)`} />
      <circle cx='212' cy='132' r='34' fill='#ffd79a' opacity='0.9' />
      <circle cx='212' cy='132' r='60' fill='#ffd79a' opacity='0.12' />
      <path d='M0 150 C60 120 110 160 170 138 S270 112 320 140 V210 H0Z' fill='#4a2a52' opacity='0.85' />
      <path d='M0 172 C70 150 130 186 200 166 S290 150 320 168 V210 H0Z' fill={`url(#${uid}-hill)`} />
      <g className='ag-sc-float' transform='translate(54 44)'>
        <rect width='118' height='78' rx='10' fill='#0f1018' opacity='0.82' stroke='#ffffff' strokeOpacity='0.25' />
        <rect x='12' y='14' width='46' height='6' rx='3' fill='#ffffff' opacity='0.8' />
        <rect x='12' y='28' width='92' height='4' rx='2' fill='#ffffff' opacity='0.3' />
        <rect x='12' y='38' width='76' height='4' rx='2' fill='#ffffff' opacity='0.3' />
        <rect x='12' y='54' width='38' height='12' rx='6' fill='#f0a93b' />
      </g>
      <g fill='#ffffff'>
        <circle cx='36' cy='30' r='1.2' opacity='0.7' />
        <circle cx='270' cy='40' r='1.4' opacity='0.8' />
        <circle cx='190' cy='22' r='1' opacity='0.6' />
        <circle cx='300' cy='78' r='1' opacity='0.5' />
      </g>
    </svg>
  )
}

/**
 * Six models, one hub, one screen: the landing page built in place as each model takes its turn, its data passing
 * through the hub and only becoming real on the screen. One controller runs the whole sequence.
 */
const WorkflowDemoInner = ({ workflow }: { workflow: SixfoldWorkflow }) => {
  const { agents, flow, splash, flowDelay, slotLabels, reduce: reduceMotion } = useSixfold()
  const [run, setRun] = useState< RunType >({ step: 0, phase: 'idle', seq: 0 })
  const [paths, setPaths] = useState< PathsType | null >(null)

  const rootRef = useRef< HTMLDivElement >(null)
  const hubRef = useRef< HTMLDivElement >(null)
  const frameRef = useRef< HTMLDivElement >(null)
  const agentRefs = useRef< (HTMLLIElement | null)[] >([])
  const slotRefs = useRef< (HTMLDivElement | null)[] >([])
  const visibleRef = useRef(true)

  const STEPS = workflow.steps
  const LAST = STEPS.length - 1

  const agentOf = (id: SixfoldAgentId) => agents.find(agent => agent.id === id) ?? agents[0]

  // Seconds the current phase lasts
  const durationOf = (current: RunType) =>
    current.phase === 'idle' ? splash.reveal + flowDelay + 1.1 : flow[current.phase]

  const shown: RunType = reduceMotion ? { step: LAST, phase: 'rest', seq: 0 } : run

  // The controller: one timer for the current phase, then the next phase
  useEffect(() => {
    if (reduceMotion) return

    let timer = 0

    const wait = (seconds: number) => {
      timer = window.setTimeout(() => {
        // Off screen the sequence holds where it is and checks again shortly
        if (!visibleRef.current || document.hidden) {
          wait(0.4)

          return
        }

        setRun(current => (current.seq === run.seq ? advance(current, LAST) : current))
      }, seconds * 1000)
    }

    wait(durationOf(run))

    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, reduceMotion, LAST, flow, splash, flowDelay])

  // The sequence only runs while the demo is in view
  useEffect(() => {
    const node = rootRef.current

    if (!node) return

    // It plays while at least a quarter of it is on screen, so the peek below the fold already shows it working
    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.intersectionRatio >= 0.25
      },
      { threshold: [0, 0.25, 0.5] }
    )

    observer.observe(node)

    return () => observer.disconnect()
  }, [])

  /**
   * The routes the contributions travel, in the demo's own px, drawn as circuit traces: from each model to the hub, and
   * from the hub to the left edge of the workspace, level with that model's section. Every model's trace leaves the
   * team's right edge from its own pin and enters the hub at its own port down the hub's left edge, in the same
   * top-to-bottom order. The traces nest, so no two ever cross. Measured from laptop up, where the three parts sit in
   * a row.
   */
  const measure = useCallback(() => {
    const root = rootRef.current
    const hub = hubRef.current
    const frame = frameRef.current

    if (!root || !hub || !frame || window.innerWidth < 1024) {
      setPaths(null)

      return
    }

    // The demo may be zoomed to fit; the routes are drawn inside it, so screen measurements are scaled back to its own px
    const zoom = parseFloat(getComputedStyle(root).zoom) || 1
    const base = root.getBoundingClientRect()
    const local = (x: number, y: number) => [(x - base.left) / zoom, (y - base.top) / zoom]
    const hubBox = hub.getBoundingClientRect()
    const frameBox = frame.getBoundingClientRect()
    const hubOut = local(hubBox.right, hubBox.top + hubBox.height / 2)
    const boxes = agentRefs.current.map(node => node?.getBoundingClientRect())
    const edge = Math.max(...boxes.map(box => box?.right ?? 0))

    const starts = boxes.map(box => {
      if (!box) return null

      const inner = box.right >= edge - 1

      return local(edge, box.top + box.height / 2 + (inner ? -9 : 9) * zoom)
    })

    // Ports down the hub's left edge, handed out in the order the lines start, top to bottom
    const order = starts
      .map((start, i) => ({ i, y: start?.[1] ?? 0 }))
      .sort((a, b) => a.y - b.y)
      .map(({ i }) => i)

    const port = (i: number) => {
      const rank = order.indexOf(i) / Math.max(order.length - 1, 1)

      return local(hubBox.left, hubBox.top + hubBox.height * (0.24 + 0.52 * rank))
    }

    // The lanes: the nearest sits a little short of the hub, the rest step back toward the team
    const hubLeft = local(hubBox.left, 0)[0]
    const room = hubLeft - local(edge, 0)[0]
    const step = Math.max(3, Math.min(9, (room - 24) / 4))
    const nearest = hubLeft - Math.min(26, room * 0.3)
    const down = order.filter(i => (starts[i]?.[1] ?? 0) < port(i)[1] - 1)
    const up = order.filter(i => (starts[i]?.[1] ?? 0) > port(i)[1] + 1).reverse()

    const lane = (i: number) => {
      const rank = down.includes(i) ? down.indexOf(i) : up.indexOf(i)

      return nearest - Math.max(rank, 0) * step
    }

    // From the hub to the workspace, one turn halfway across the gap
    const frameLeft = local(frameBox.left, 0)[0] + 1
    const midway = (hubOut[0] + frameLeft) / 2

    setPaths({
      toHub: starts.map((start, i) => (start ? trace(start, lane(i), [port(i)[0] - 1, port(i)[1]]) : '')),
      toWorkspace: slotRefs.current.map(node => {
        const box = node?.getBoundingClientRect()
        const end = box ? local(frameBox.left, box.top + Math.min(box.height / 2, 34 * zoom)) : hubOut

        return trace(hubOut, midway, [frameLeft, end[1]])
      }),

      // The hub's standing link to the workspace, straight across at the hub's height
      trunk: trace(hubOut, midway, [frameLeft, hubOut[1]]),
      pins: starts.map(start => start ?? [0, 0])
    })
  }, [])

  /**
   * From laptop up the demo spans the container, so the models line up with the navbar's logo and the screen with its
   * button; the extra width goes to the space around the hub. It zooms as one piece when the room under the heading is
   * smaller than its own size, never past it, so the whole hero fits one screen with no scroll; the routes are measured
   * again once it has.
   */
  useEffect(() => {
    const root = rootRef.current
    const zone = root?.parentElement

    if (!root || !zone) return

    const fit = () => {
      root.style.removeProperty('width')

      if (window.innerWidth < 1024) {
        root.style.removeProperty('zoom')

        return
      }

      const zoom = parseFloat(getComputedStyle(root).zoom) || 1
      const box = root.getBoundingClientRect()
      const least = box.width / zoom
      const next = Math.min(1, zone.clientWidth / least, zone.clientHeight / (box.height / zoom))

      root.style.zoom = next.toFixed(3)
      root.style.width = `${Math.max(least, zone.clientWidth / next).toFixed(1)}px`
      measure()
    }

    const observer = new ResizeObserver(fit)

    observer.observe(zone)
    document.fonts?.ready.then(fit)

    return () => observer.disconnect()
  }, [measure])

  useEffect(() => {
    const root = rootRef.current

    if (!root) return

    // Measured again whenever a part changes size or the window does, so the routes never point at an old layout
    const observer = new ResizeObserver(measure)
    const parts = [root, hubRef.current, frameRef.current, ...agentRefs.current]

    parts.forEach(node => {
      if (node) observer.observe(node)
    })
    window.addEventListener('resize', measure)
    document.fonts?.ready.then(measure)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [measure])

  // What each model and each part of the page looks like at this moment
  const agentState = (index: number) => {
    if (shown.phase === 'idle') return 'idle'
    if (index === shown.step && WORKING.includes(shown.phase)) return 'active'

    if (index < shown.step || shown.phase === 'rest' || (index === shown.step && shown.phase === 'settle')) {
      return 'done'
    }

    return 'idle'
  }

  const sectionState = (index: number): SectionStateType => {
    if (shown.phase === 'idle') return 'empty'
    if (shown.phase === 'clear') return 'clearing'
    if (shown.phase === 'rest' || index < shown.step) return 'done'
    if (index > shown.step) return 'empty'
    if (shown.phase === 'reveal') return 'filling'
    if (shown.phase === 'settle') return 'done'

    return shown.phase === 'toWorkspace' ? 'incoming' : 'next'
  }

  const doneCount = STEPS.filter((_, i) => sectionState(i) === 'done').length
  const hasContent = (index: number) => ['filling', 'done', 'clearing'].includes(sectionState(index))

  // The page takes its colour once the first model's content and image are in, and starts moving once the second's animation is
  const isBranded = hasContent(0)
  const isAnimated = hasContent(1)

  /**
   * One part of the page, belonging to one model's step: a placeholder labelled with that model and the part (label)
   * until its data arrives, then the real thing, which comes to life while the step reveals and simply shows once it
   * has settled. A step that fills two parts of the page sends its data to one of them, its anchor.
   */
  const slot = (index: number, className: string, label: string, content: ReactNode, anchor = true) => {
    const step = STEPS[index]

    if (!step) return null

    const state = sectionState(index)
    const agent = agentOf(step.agent)

    // The part being built is selected, as in a design tool: a coral box with handles and its model's name
    const isSelected = state === 'next' || state === 'incoming' || state === 'filling'

    return (
      <div
        ref={
          anchor
            ? node => {
                slotRefs.current[index] = node
              }
            : undefined
        }
        className={cn('ag-sc-slot', className)}
        data-state={state}
        data-fresh={(index === shown.step && shown.phase === 'settle') || undefined}
        style={{ '--ag-tint': agent.tint } as CSSProperties}
      >
        {hasContent(index) ? (
          <span
            key={state === 'filling' ? `live-${shown.seq}` : 'still'}
            className='ag-sc-live'
            data-live={state === 'filling' || undefined}
          >
            {content}
          </span>
        ) : (
          <span className='ag-sc-wire' aria-hidden>
            <span className='ag-sc-tag'>{`${agent.name} · ${label}`}</span>
          </span>
        )}
        {isSelected && (
          <span className='ag-sc-select' aria-hidden>
            <span className='ag-sc-select-tag'>{agent.name}</span>
          </span>
        )}
      </div>
    )
  }

  const working = WORKING.includes(shown.phase) && STEPS[shown.step] ? agentOf(STEPS[shown.step].agent) : null
  const labelOf = (index: number) => slotLabels[index] ?? ''

  const cells = STEPS.map((item, i) => {
    const agent = agentOf(item.agent)
    const Logo = LOGOS[agent.id]
    const state = agentState(i)

    return (
      <li
        key={agent.id}
        ref={node => {
          agentRefs.current[i] = node
        }}
        className='ag-flow-agent ag-cut ag-cut-outline'
        data-state={state}
        style={{ '--ag-tint': agent.tint, '--ag-i': i } as CSSProperties}
      >
        <span className='ag-flow-badge'>
          <Logo className='size-[52%]' fill={agent.tint} />
        </span>
        <span className='ag-flow-agent-text'>
          <span className='ag-flow-agent-name'>{agent.name}</span>
          <span className='ag-flow-agent-role'>{agent.role}</span>
        </span>
        {/* Its place in the sequence until it's done; a pulse while it works */}
        <span className='ag-flow-agent-state' aria-hidden>
          {state === 'done' ? <CheckIcon className='size-2.5' strokeWidth={3} /> : state === 'idle' && `0${i + 1}`}
        </span>
      </li>
    )
  })

  // The hub: every contribution passes through it on the way to the workspace
  const hubZone = (
    <div className='ag-flow-hub-zone' aria-hidden>
      {shown.phase === 'hub' && STEPS[shown.step] && (
        <span
          key={`ack-${shown.seq}`}
          className='ag-flow-hub-ack'
          style={{ '--ag-tint': agentOf(STEPS[shown.step].agent).tint } as CSSProperties}
        />
      )}
      {shown.phase === 'rest' && <span key={`sync-${shown.seq}`} className='ag-flow-hub-sync' />}
      <div ref={hubRef} className='ag-flow-hub ag-cut ag-cut-outline' aria-hidden>
        <FoldMark className='relative size-[50%]' />
      </div>
    </div>
  )

  const screen = (
    <div
      ref={frameRef}
      className='ag-flow-frame ag-cut ag-cut-outline'
      role='img'
      aria-label={`The ${workflow.brand} landing page, designed in turn by ${STEPS.length} AI models`}
    >
      <div className='ag-flow-bar'>
        <span className='ag-flow-lights' aria-hidden>
          <span />
          <span />
          <span />
        </span>
        <span className='ag-flow-url'>
          <LockIcon className='size-3' aria-hidden />
          {workflow.url}
        </span>

        {/* One segment per model, lit in its colour once its part of the page is in */}
        <span className='ag-flow-meter' aria-hidden>
          {STEPS.map((item, i) => (
            <span
              key={item.agent}
              data-on={sectionState(i) === 'done' || undefined}
              style={{ '--ag-tint': agentOf(item.agent).tint } as CSSProperties}
            />
          ))}
        </span>
        <span
          className={cn('ag-flow-status', shown.phase === 'rest' && 'is-ready')}
          style={working ? ({ '--ag-tint': working.tint } as CSSProperties) : undefined}
        >
          <span className='ag-flow-status-dot' aria-hidden />
          {shown.phase === 'rest'
            ? workflow.published
            : working
              ? `${working.name} · ${STEPS[shown.step].makes}`
              : `Draft · ${doneCount} of ${STEPS.length}`}
        </span>
      </div>

      <div className={cn('ag-sc', isBranded && 'is-branded', isAnimated && 'is-animated')}>
        <div className='ag-sc-nav'>
          <span className='ag-sc-logo' aria-hidden />
          <span className='ag-sc-brand'>{workflow.brand}</span>
          <span className='ag-sc-links' aria-hidden>
            <span />
            <span />
            <span />
          </span>
          {slot(
            5,
            'ag-sc-lang',
            labelOf(5),
            <>
              <GlobeIcon className='size-3' aria-hidden />
              {workflow.languages.map((code, n) => (
                <span key={code} className='ag-sc-pop' style={{ '--ag-n': n } as CSSProperties}>
                  {code}
                </span>
              ))}
              {(workflow.moreLanguages ?? 0) > 0 && (
                <span className='ag-sc-pop ag-sc-more' style={{ '--ag-n': workflow.languages.length } as CSSProperties}>
                  +{workflow.moreLanguages}
                </span>
              )}
            </>
          )}
        </div>

        <div className='ag-sc-hero'>
          <div className='ag-sc-copy'>
            {/* The headline */}
            {slot(
              0,
              'ag-sc-title',
              labelOf(0),
              <p className='ag-sc-headline'>
                {workflow.headline.map((line, n) => (
                  <span
                    key={line}
                    className={cn('ag-sc-pop', n === workflow.headline.length - 1 && 'ag-sc-accent')}
                    style={{ '--ag-n': n } as CSSProperties}
                  >
                    {line}
                  </span>
                ))}
              </p>,
              false
            )}

            {/* The copy (and, from here on, the page's motion) */}
            {slot(1, 'ag-sc-words', labelOf(1), <p className='ag-sc-text ag-sc-pop'>{workflow.copy}</p>)}
            {slot(
              4,
              'ag-sc-form',
              labelOf(4),
              <>
                <span className='ag-sc-input ag-sc-pop'>{workflow.email}</span>
                <span className='ag-sc-button ag-sc-pop' style={{ '--ag-n': 1.5 } as CSSProperties}>
                  {workflow.button}
                </span>
              </>
            )}
          </div>
          {/* The image, with the product video set over its corner */}
          <div className='ag-sc-media'>
            {slot(0, 'ag-sc-art', labelOf(6), <ScreenArt />)}
            {slot(
              2,
              'ag-sc-video',
              labelOf(2),
              <>
                <span className='ag-sc-video-frame ag-sc-pop' aria-hidden />
                <span className='ag-sc-video-play ag-sc-pop' aria-hidden>
                  <PlayIcon className='size-3 translate-x-px fill-current' />
                </span>
                <span className='ag-sc-video-meta ag-sc-pop' style={{ '--ag-n': 1 } as CSSProperties}>
                  {workflow.video.label}
                  <span>{workflow.video.length}</span>
                </span>
                <span className='ag-sc-video-bar' aria-hidden>
                  <span />
                </span>
              </>
            )}
          </div>
        </div>

        {slot(
          3,
          'ag-sc-features',
          labelOf(3),
          <>
            {workflow.features.map((feature, n) => (
              <span key={feature.title} className='ag-sc-feature ag-sc-pop' style={{ '--ag-n': n } as CSSProperties}>
                <span className='ag-sc-feature-dot' aria-hidden />
                <span className='ag-sc-feature-title'>{feature.title}</span>
                <span className='ag-sc-feature-text'>{feature.text}</span>
                <span className='ag-sc-source'>source {n + 1}</span>
              </span>
            ))}
          </>
        )}
      </div>
    </div>
  )

  return (
    <div
      ref={rootRef}
      className='ag-flow'
      data-phase={shown.phase}
      style={
        {
          '--ag-flow-delay': `${flowDelay}s`,
          '--ag-to-hub': `${flow.toHub}s`,
          '--ag-to-ws': `${flow.toWorkspace}s`,
          '--ag-reveal': `${flow.reveal}s`,
          '--ag-clear': `${flow.clear}s`
        } as CSSProperties
      }
    >
      {/* The routes: every model's line to the hub, and the hub's line on to the workspace */}
      {paths && (
        <svg className='ag-flow-lines' aria-hidden>
          <path d={paths.trunk} className='ag-flow-line is-trunk' />
          {paths.pins.map(([x, y], i) => (
            <circle
              key={`pin-${STEPS[i].agent}`}
              cx={x}
              cy={y}
              r={2.5}
              className='ag-flow-pin'
              data-state={agentState(i)}
              style={{ '--ag-tint': agentOf(STEPS[i].agent).tint } as CSSProperties}
            />
          ))}
          {paths.toHub.map((d, i) => (
            <path
              key={STEPS[i].agent}
              d={d}
              className={cn(
                'ag-flow-line',
                agentState(i) === 'active' && BEFORE_HUB.includes(shown.phase) && 'is-live',
                agentState(i) === 'done' && 'is-done'
              )}
              style={{ '--ag-tint': agentOf(STEPS[i].agent).tint } as CSSProperties}
            />
          ))}
          {working && (
            <path
              d={paths.toWorkspace[shown.step]}
              className={cn('ag-flow-line is-out', shown.phase === 'toWorkspace' && 'is-live')}
              style={{ '--ag-tint': working.tint } as CSSProperties}
            />
          )}

          {/* The one contribution in flight, as a crisp beam: model to hub, then hub to the screen */}
          {(shown.phase === 'toHub' || shown.phase === 'toWorkspace') && STEPS[shown.step] && (
            <g
              key={`beam-${shown.seq}`}
              className={cn('ag-flow-beam', shown.phase === 'toWorkspace' && 'is-out')}
              style={{ '--ag-tint': agentOf(STEPS[shown.step].agent).tint } as CSSProperties}
            >
              <path
                d={(shown.phase === 'toHub' ? paths.toHub : paths.toWorkspace)[shown.step]}
                pathLength={1}
                className='ag-flow-beam-tail'
              />
              <path
                d={(shown.phase === 'toHub' ? paths.toHub : paths.toWorkspace)[shown.step]}
                pathLength={1}
                className='ag-flow-beam-head'
              />
            </g>
          )}
        </svg>
      )}

      {/* The models, in the order they work */}
      <ul className='ag-flow-agents' aria-label='Your AI team'>
        {cells}
      </ul>

      {hubZone}

      {/* The screen: one landing page, built in place as each model's data arrives */}
      {screen}
    </div>
  )
}

const WorkflowDemo = () => {
  const { agents, workflow } = useSixfold()

  if (!workflow || !workflow.steps.length || !agents.length) return null

  return <WorkflowDemoInner workflow={workflow} />
}

/* -------------------------------------------------------------------------------------------------
 * Hero
 * ---------------------------------------------------------------------------------------------- */

const HeroSection = () => {
  const { sectionLabel, showSplash, reduce, reducedMotion, splash: timing } = useSixfold()
  const [splash, setSplash] = useState< 'playing' | 'leaving' | 'done' >(showSplash ? 'playing' : 'done')
  const rootRef = useRef< HTMLDivElement >(null)

  /**
   * The splash plays over the hero on load, the page held still underneath it: at reveal the iris opens and the hero's
   * entrance starts, and at duration the splash is gone. With reduced motion it is never shown (the CSS hides it).
   */
  useEffect(() => {
    if (!showSplash) return

    const page = document.documentElement
    const overflow = page.style.overflow
    const reduceMotion = reduce

    if (!reduceMotion) page.style.overflow = 'hidden'

    // The splash started playing at first paint, before this ran, so its timers count from how far it has played
    const bar = rootRef.current?.querySelector('.ag-splash-bar span')
    const played = reduceMotion ? 0 : Number(bar?.getAnimations()[0]?.currentTime ?? 0) / 1000
    const at = (seconds: number) => (reduceMotion ? 0 : Math.max(0, seconds - played) * 1000)

    const reveal = window.setTimeout(() => setSplash('leaving'), at(timing.reveal))

    const done = window.setTimeout(() => {
      setSplash('done')
      page.style.overflow = overflow
    }, at(timing.duration))

    return () => {
      window.clearTimeout(reveal)
      window.clearTimeout(done)
      page.style.overflow = overflow
    }
  }, [showSplash, reduce, timing.reveal, timing.duration])

  const handleMeasure = useCallback((height: number) => {
    rootRef.current?.style.setProperty('--ag-nav-space', `${height}px`)
  }, [])

  return (
    <div ref={rootRef} className='ag-root' data-reduced-motion={reducedMotion} data-splash={splash === 'playing' || undefined}>
      {splash !== 'done' && <HeroSplash leaving={splash === 'leaving'} />}
      <HeroBackdrop />
      <HeroNavbar onMeasure={handleMeasure} />

      <section className='ag-hero' aria-label={sectionLabel}>
        {/* One screen, on one centre line: the heading, and under it the demo, fitted to the room that's left */}
        <div className='ag-container ag-stage relative z-10'>
          <div className='ag-head'>
            <HeroIntro />
            <HeroAside />
          </div>
          <div className='ag-demo-zone'>
            <WorkflowDemo />
          </div>
        </div>
      </section>
    </div>
  )
}

/**
 * The agent-team hero. All copy, links, models and the page being built come in through props; the pacing defaults
 * to the values the design was drawn with.
 */
export const SixfoldHero = ({
  wordmark,
  brandHref = '#',
  navLinks = [],
  navCta,
  headlineLines = [],
  accentWord,
  description,
  primaryCta,
  stats = [],
  sectionLabel = '',
  agents = [],
  workflow,
  slotLabels = DEFAULT_SLOT_LABELS,
  showSplash = true,
  reducedMotion = 'user',
  flow,
  splash,
  marks,
  flowDelay = 0.9,
  countDuration = 1.4,
  className,
  ...props
}: SixfoldHeroProps) => {
  const user = useReducedMotion()
  const reduce = reducedMotion === 'always' ? true : reducedMotion === 'never' ? false : Boolean(user)

  const value: SixfoldContextValue = {
    wordmark: { ...DEFAULT_WORDMARK, ...wordmark },
    brandHref,
    navLinks,
    navCta,
    headlineLines,
    accentWord,
    description,
    primaryCta,
    stats,
    sectionLabel,
    agents,
    workflow,
    slotLabels,
    showSplash,
    reduce,
    reducedMotion,
    flow: { ...DEFAULT_FLOW, ...flow },
    splash: { ...DEFAULT_SPLASH, ...splash },
    marks: { ...DEFAULT_MARKS, ...marks },
    flowDelay,
    countDuration
  }

  return (
    <SixfoldContext.Provider value={value}>
      <style>{BLOCK_CSS}</style>
      <div data-slot='sixfold-hero' className={className} {...props}>
        <HeroSection />
      </div>
    </SixfoldContext.Provider>
  )
}

export default SixfoldHero
