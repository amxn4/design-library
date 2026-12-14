'use client'

/**
 * Fleure: a perfume hero with a layered botanical scene, a bottle that opens a product card, cursor-grown blossoms
 * and a collection switcher.
 *
 * Dependencies: react, motion, lucide-react
 *
 * Usage:
 *   <Fleure brandName='FLEURÉ' plateSrc={plate} blossomsSrc={bokeh} fragrances={fragrances} copy={copy} nav={nav} />
 *
 * Fonts are not bundled. Provide Cormorant Garamond (display), Jost (label) and DM Sans (ui) on the host page; the
 * component falls back to generic serif / sans-serif stacks.
 */

import { useCallback, useContext, useEffect, useMemo, useRef, useState, createContext } from 'react'
import type { CSSProperties, PointerEvent as ReactPointerEvent, KeyboardEvent as ReactKeyboardEvent, ReactNode, RefObject } from 'react'
import { AnimatePresence, LazyMotion, domAnimation, m, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'
import { ArrowUpRightIcon, CheckIcon, ChevronDownIcon, MenuIcon, SearchIcon, ShoppingBagIcon, UserRoundIcon, XIcon } from 'lucide-react'

/* ---------------------------------------------------------------------------------------------------------------
 * Public types
 * ------------------------------------------------------------------------------------------------------------- */

export interface FleureNote {
  /** Name of the note shown under its thumbnail, e.g. "Peony". */
  name: string
  /** Image URL (or data URI) of the note thumbnail. Shown at 56px, so about 112px square is plenty. */
  image: string
}

export interface FleureFragrance {
  /** Unique id, used as the key for crossfades. */
  id: string
  /** Product name, shown in the product card. */
  name: string
  /** Format line under the name, e.g. "Eau de Parfum · 50ml". */
  format: string
  /** Short description shown in the product card. */
  description: string
  /** Key notes, shown as three thumbnails in the product card. */
  notes: FleureNote[]
  /** Price label, including the currency symbol. */
  price: string
  /** Bottle cut-out image, sized to `scene.bottle.width` × `scene.bottle.height` in aspect ratio. */
  bottle: string
  /** Branch layer: one full campaign frame (`scene.width` × `scene.height` in aspect ratio) with transparency. */
  branch: string
  /** Foliage drawn in front of the bottle, cut for `scene.front`. */
  front: string
  /** Round thumbnail used by the collection control (square, shown at up to 64px). */
  thumb: string
  /** Alt text for the bottle image. */
  alt: string
  /** One flower image per `blossoms.sprites` entry, in the same order. They open where the cursor crosses the branch. */
  buds: string[]
  /** Backdrop tint as space separated `r g b` channels, e.g. "176 92 168". */
  light: string
}

export interface FleureNavLink {
  /** Link label. */
  label: string
  /** Link target. */
  href: string
  /** Shows a small chevron when the link has a menu. */
  menu?: boolean
}

export interface FleureNavConfig {
  /** Links in the centre of the bar (desktop) and in the mobile panel. */
  links?: FleureNavLink[]
  /** Items in the bag; above 0 the bag icon shows a dot. Default 0. */
  bagCount?: number
  /** Search icon target. Default "#". */
  searchHref?: string
  /** Account icon target. Default "#". */
  accountHref?: string
  /** Bag icon target. Default "#". */
  bagHref?: string
}

export interface FleureCopyConfig {
  /** Small uppercase line above the headline. */
  eyebrow?: string
  /** Headline lines; each rises into its own clipping band. */
  lines?: string[]
  /** Italic accent line that ends the headline. */
  accent?: string
  /** Paragraph under the headline. */
  description?: string
  /** Call to action button. Omit to hide it. */
  cta?: { label: string; href: string }
}

export interface FleureSceneGeometry {
  /** Campaign frame width in px. Every layer shares this coordinate space. Default 1672. */
  width: number
  /** Campaign frame height in px. Default 941. */
  height: number
  /** Bottle cut-out size, its seat on the branch (frame px) and its tilt in degrees. */
  bottle: { width: number; height: number; frame: { x: number; y: number; width: number }; rotate: number }
  /** Foliage that grows in front of the bottle: size and seat in frame px. */
  front: { width: number; height: number; frame: { x: number; y: number; width: number } }
}

export interface FleureEntrance {
  /** Backdrop fade-in, seconds. */
  background?: { delay: number; duration: number }
  /** Branch drift in from the lower left; `distance` is in px. */
  branch?: { delay: number; duration: number; distance: number }
  /** Bottle fade and grow; `fromScale` is the starting scale. */
  bottle?: { delay: number; duration: number; fromScale: number }
  /** Headline lines, seconds. */
  heading?: { delay: number; stagger: number; duration: number }
  /** Description and button, seconds. */
  details?: { delay: number; stagger: number; duration: number }
  /** Navigation bar, seconds. */
  nav?: { delay: number; duration: number }
}

export interface FleureParallax {
  /** How far the plate drifts with the cursor, px. Default 4. */
  plate?: number
  /** How far the branch (and bottle) drift, px. Default 7. */
  branch?: number
  /** How far the foreground blossoms drift, px. Default 18. */
  blossoms?: number
  /** Spring stiffness of the drift. Default 40. */
  stiffness?: number
  /** Spring damping of the drift. Default 18. */
  damping?: number
}

export interface FleureIdle {
  /** Branch sway in degrees either way. Default 0.22. */
  sway?: number
  /** Seconds per sway. Default 11. */
  swayDuration?: number
  /** Seconds for one drift of the purple light. Default 38. */
  lightDuration?: number
}

export interface FleureBlossoms {
  /** Native size of each flower image in frame px, one `[width, height]` per bud. */
  sprites?: [number, number][]
  /** Screen px the cursor travels between blossoms. Default 42. */
  spacing?: number
  /** Seconds before the next blossom may open. Default 0.12. */
  interval?: number
  /** How far each lands from the cursor, screen px. Default 6. */
  scatter?: number
  /** Smallest scale relative to the flower's artwork size. Default 0.75. */
  minScale?: number
  /** Largest scale relative to the flower's artwork size. Default 1.05. */
  maxScale?: number
  /** Seconds each blossom stays before fading. Default 1.4. */
  life?: number
  /** Most blossoms on screen at once; the oldest gives way first. Default 4. */
  max?: number
}

export interface FleurePanels {
  /** Open animation, seconds. Default 0.4. */
  duration?: number
  /** How far each panel rises into place, px. Default 12. */
  rise?: number
  /** Grace period before closing after the pointer leaves, ms. Default 220. */
  closeDelay?: number
}

export interface FleureProps {
  /** Wordmark shown in the navigation bar and used in the collection label. */
  brandName?: string
  /** Blurred backdrop image, drawn behind everything. */
  plateSrc?: string
  /** Out-of-focus blossoms in front of everything (one campaign frame with transparency). */
  blossomsSrc?: string
  /** The collection. The first entry is shown on load. With no entries the component renders nothing. */
  fragrances?: FleureFragrance[]
  /** Navigation bar content. */
  nav?: FleureNavConfig
  /** Headline, description and button. */
  copy?: FleureCopyConfig
  /** Geometry of the campaign frame the artwork was cut from. Defaults to the 1672 × 941 frame. */
  scene?: FleureSceneGeometry
  /** On-load sequence timings. Each key you pass replaces that whole entry. */
  entrance?: FleureEntrance
  /** Pointer parallax amounts and spring. */
  parallax?: FleureParallax
  /** Idle sway and light drift. */
  idle?: FleureIdle
  /** Cursor blossoms. */
  blossoms?: FleureBlossoms
  /** Product card and collection panel timings. */
  panels?: FleurePanels
  /** Force reduced motion on or off. Defaults to the user's `prefers-reduced-motion` setting. */
  reducedMotion?: boolean
  /** Extra classes for the hero root element. */
  className?: string
}

/* ---------------------------------------------------------------------------------------------------------------
 * Defaults
 * ------------------------------------------------------------------------------------------------------------- */

const DEFAULT_SCENE: FleureSceneGeometry = {
  width: 1672,
  height: 941,
  bottle: { width: 900, height: 837, frame: { x: 1010, y: 338, width: 351 }, rotate: 5.3 },
  front: { width: 357, height: 274, frame: { x: 1007, y: 397, width: 357 } }
}

const DEFAULT_ENTRANCE = {
  background: { delay: 0, duration: 1.4 },
  branch: { delay: 0.35, duration: 2.4, distance: 56 },
  bottle: { delay: 1.25, duration: 1.6, fromScale: 0.94 },
  heading: { delay: 0.7, stagger: 0.14, duration: 1.2 },
  details: { delay: 0.6, stagger: 0.16, duration: 1 },
  nav: { delay: 0.5, duration: 1.2 }
}

const DEFAULT_PARALLAX = { plate: 4, branch: 7, blossoms: 18, stiffness: 40, damping: 18 }
const DEFAULT_IDLE = { sway: 0.22, swayDuration: 11, lightDuration: 38 }

const DEFAULT_BLOSSOMS = {
  sprites: [
    [70, 70],
    [72, 74],
    [70, 67],
    [54, 50],
    [53, 53],
    [48, 50],
    [44, 46]
  ] as [number, number][],
  spacing: 42,
  interval: 0.12,
  scatter: 6,
  minScale: 0.75,
  maxScale: 1.05,
  life: 1.4,
  max: 4
}

const DEFAULT_PANELS = { duration: 0.4, rise: 12, closeDelay: 220 }

// Switching fragrance, in seconds
const SWITCH = { bottleOut: 0.22, bottleIn: 0.34, bottleDrop: 8, flowers: 0.7, light: 0.8 }

// Cinematic ease-out used by every entrance
const EASE = [0.22, 1, 0.36, 1] as const

// Smooth ease-in-out with no overshoot
const EASE_IN_OUT = [0.45, 0, 0.2, 1] as const

// The bottle's outline in its cut-out, so only the glass itself (not its transparent corners) opens the card
const BOTTLE_HIT = 'polygon(57% 0%, 87% 17%, 100% 69%, 91% 81%, 37% 100%, 17% 87%, 0% 29%, 17% 17%)'

// Low-resolution copy of the branch, so a blossom only opens where the branch is under the cursor
const ALPHA_W = 418
const ALPHA_H = 235

const cn = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ')

/* ---------------------------------------------------------------------------------------------------------------
 * Scoped styles
 * ------------------------------------------------------------------------------------------------------------- */

const FLEURE_CSS = `
.fl-hero {
  --fl-max: 1560px;
  container-type: size;
}

/* The brand's colour and font utilities, defined here so the class names the markup uses resolve on any host */
.fl-hero.bg-fl-night { background-color: #0b0609; }
.fl-hero .bg-fl-dot { background-color: #e48fd3; }
.fl-hero .ring-fl-night { --tw-ring-color: #0b0609; }
.fl-hero .text-fl-eyebrow { color: #d59bc9; }
.fl-hero .font-display { font-family: 'Cormorant Garamond', ui-serif, Georgia, serif; }
.fl-hero .font-label { font-family: 'Jost', ui-sans-serif, system-ui, sans-serif; }
.fl-hero .font-ui { font-family: 'DM Sans', ui-sans-serif, system-ui, sans-serif; }

.fl-frame {
  padding-left: 20px;
  padding-right: 20px;
}

@media (min-width: 640px) {
  .fl-frame {
    padding-left: 40px;
    padding-right: 40px;
  }
}

@media (min-width: 1024px) {
  .fl-frame {
    padding-left: max(8.55vw, (100% - var(--fl-max)) / 2);
    padding-right: max(6.7vw, (100% - var(--fl-max)) / 2);
  }
}

.fl-stage {
  width: max(100cqw, 100cqh * 1672 / 941);
  aspect-ratio: 1672 / 941;
  right: 0;
  top: 50%;
  translate: 0 -50%;
  scale: 1.035;
}

@media (max-width: 767px), (max-width: 1023px) and (orientation: portrait) {
  .fl-stage {
    --fl-stage-w: calc(60cqh * 1672 / 941);
    right: auto;
    width: max(var(--fl-stage-w), 150cqw);
    left: calc(56cqw - 0.71 * max(var(--fl-stage-w), 150cqw));
    top: auto;
    bottom: 0;
    translate: none;
    -webkit-mask-image: linear-gradient(to bottom, transparent, #000 22%);
    mask-image: linear-gradient(to bottom, transparent, #000 22%);
  }
}

.fl-nav {
  background: linear-gradient(180deg, rgb(255 236 248 / 0.08), rgb(255 236 248 / 0.035));
  border: 1px solid rgb(255 255 255 / 0.1);
  box-shadow: 0 10px 30px -18px rgb(0 0 0 / 0.6);
  -webkit-backdrop-filter: blur(20px) saturate(1.4);
  backdrop-filter: blur(20px) saturate(1.4);
}

.fl-tint {
  background: radial-gradient(40% 48% at 66% 36%, color-mix(in srgb, var(--fl-tint) 26%, transparent), transparent 72%);
  mix-blend-mode: screen;
}

.fl-glass {
  background: rgb(26 12 26 / 0.72);
  border: 1px solid rgb(205 150 200 / 0.22);
  box-shadow: 0 24px 60px -30px rgb(0 0 0 / 0.8);
  -webkit-backdrop-filter: blur(18px) saturate(1.2);
  backdrop-filter: blur(18px) saturate(1.2);
}

.fl-card {
  left: 16px;
  right: 16px;
  bottom: 102px;
}

@media (min-width: 640px) {
  .fl-card {
    left: auto;
    bottom: auto;
    right: max(6.7vw, (100% - var(--fl-max)) / 2);
    top: clamp(96px, 12svh, 130px);
    width: 350px;
  }
}

.fl-collection {
  right: 16px;
  bottom: 16px;
}

@media (min-width: 1024px) {
  .fl-collection {
    right: max(6.7vw, (100% - var(--fl-max)) / 2);
    bottom: clamp(20px, 4svh, 40px);
  }
}

.fl-light {
  background:
    radial-gradient(38% 46% at 58% 34%, rgb(176 92 168 / 0.22), transparent 70%),
    radial-gradient(30% 36% at 30% 12%, rgb(150 70 150 / 0.16), transparent 70%);
  mix-blend-mode: screen;
  animation: fl-light var(--fl-light-duration, 38s) ease-in-out infinite alternate;
}

@keyframes fl-light {
  from {
    translate: -1.5% 0.5%;
    opacity: 0.75;
  }

  to {
    translate: 1.5% -1%;
    opacity: 1;
  }
}

.fl-sway {
  transform-origin: 18% 96%;
  animation: fl-sway var(--fl-sway-duration, 11s) ease-in-out infinite alternate;
}

@keyframes fl-sway {
  from {
    rotate: calc(var(--fl-sway) * -1);
  }

  to {
    rotate: var(--fl-sway);
  }
}

.fl-drift {
  animation: fl-drift 14s ease-in-out infinite alternate;
}

@keyframes fl-drift {
  from {
    translate: 0 0;
  }

  to {
    translate: 0.4% -0.5%;
  }
}

.fl-contact {
  left: 12%;
  right: 4%;
  bottom: 2%;
  height: 16%;
  rotate: -13deg;
  background: radial-gradient(50% 50% at 50% 50%, rgb(14 4 10 / 0.6), transparent 72%);
  filter: blur(6px);
}

.fl-shade {
  background:
    linear-gradient(180deg, rgb(11 6 9 / 0.5) 0%, transparent 16%),
    radial-gradient(42% 40% at 20% 32%, rgb(11 6 9 / 0.55), transparent 72%);
}

@media (max-width: 767px), (max-width: 1023px) and (orientation: portrait) {
  .fl-shade {
    background: linear-gradient(180deg, rgb(11 6 9 / 0.35) 0%, transparent 55%);
  }
}

.fl-accent {
  background-image: linear-gradient(90deg, #c47cba 0%, #d99bd0 55%, #e6b3dd 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  padding-right: 0.08em;
}

.fl-cta {
  background-image: linear-gradient(100deg, #b862aa 0%, #8a3d82 34%, #4d1c4a 68%, #3a1240 84%, #5a1e72 100%);
  background-size: 165% 100%;
  background-position: 0% 50%;
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.12);
  transition:
    background-position 0.6s cubic-bezier(0.22, 1, 0.36, 1),
    translate 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}

.fl-cta:hover,
.fl-cta:focus-visible {
  background-position: 55% 50%;
  translate: 0 -2px;
}

.fl-cta:focus-visible {
  outline: 1px solid rgb(243 198 234 / 0.8);
  outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .fl-light,
  .fl-sway,
  .fl-drift {
    animation: none;
  }

  .fl-cta {
    transition: none;
  }
}
`

/* ---------------------------------------------------------------------------------------------------------------
 * State shared by the hero's parts
 * ------------------------------------------------------------------------------------------------------------- */

// Only one overlay is open at a time, so the product card and the collection panel never overlap
type Overlay = 'card' | 'collection' | null

type Resolved = {
  scene: FleureSceneGeometry
  entrance: typeof DEFAULT_ENTRANCE
  parallax: typeof DEFAULT_PARALLAX
  idle: typeof DEFAULT_IDLE
  blossoms: typeof DEFAULT_BLOSSOMS
  panels: typeof DEFAULT_PANELS
}

type FleureContextType = {
  fragrances: FleureFragrance[]
  fragrance: FleureFragrance
  select: (id: string) => void
  overlay: Overlay
  setOverlay: (overlay: Overlay) => void
  hold: (overlay: Exclude< Overlay, null >) => void
  release: (overlay: Exclude< Overlay, null >) => void
  bagCount: number
  addToBag: () => void
  brandName: string
  nav: FleureNavConfig
  copy: FleureCopyConfig
  cfg: Resolved
  reduceMotion: boolean | null
}

const FleureContext = createContext< FleureContextType | null >(null)

const useFleure = () => {
  const context = useContext(FleureContext)

  if (!context) throw new Error('useFleure must be used inside Fleure')

  return context
}

type ProviderProps = {
  children: ReactNode
  fragrances: FleureFragrance[]
  brandName: string
  nav: FleureNavConfig
  copy: FleureCopyConfig
  cfg: Resolved
  reduceMotion: boolean | null
}

const FleureProvider = ({ children, fragrances, brandName, nav, copy, cfg, reduceMotion }: ProviderProps) => {
  const [activeId, setActiveId] = useState(fragrances[0].id)
  const [overlay, setOverlay] = useState< Overlay >(null)
  const [bagCount, setBagCount] = useState(nav.bagCount ?? 0)
  const closeTimer = useRef(0)

  const fragrance = fragrances.find(item => item.id === activeId) ?? fragrances[0]
  const closeDelay = cfg.panels.closeDelay

  const select = useCallback((id: string) => setActiveId(id), [])
  const addToBag = useCallback(() => setBagCount(count => count + 1), [])

  const hold = useCallback((name: Exclude< Overlay, null >) => {
    window.clearTimeout(closeTimer.current)
    setOverlay(name)
  }, [])

  const release = useCallback(
    (name: Exclude< Overlay, null >) => {
      window.clearTimeout(closeTimer.current)
      closeTimer.current = window.setTimeout(() => {
        setOverlay(current => (current === name ? null : current))
      }, closeDelay)
    },
    [closeDelay]
  )

  const setOverlayNow = useCallback((next: Overlay) => {
    window.clearTimeout(closeTimer.current)
    setOverlay(next)
  }, [])

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  const value = useMemo(
    () => ({
      fragrances,
      fragrance,
      select,
      overlay,
      setOverlay: setOverlayNow,
      hold,
      release,
      bagCount,
      addToBag,
      brandName,
      nav,
      copy,
      cfg,
      reduceMotion
    }),
    [fragrances, fragrance, select, overlay, setOverlayNow, hold, release, bagCount, addToBag, brandName, nav, copy, cfg, reduceMotion]
  )

  return <FleureContext.Provider value={value}>{children}</FleureContext.Provider>
}

/* ---------------------------------------------------------------------------------------------------------------
 * Cursor blossoms
 * ------------------------------------------------------------------------------------------------------------- */

type BlossomType = { id: number; x: number; y: number; src: string; width: number; height: number; rotate: number }

const random = (min: number, max: number) => min + Math.random() * (max - min)

const BranchBlossoms = ({
  hostRef,
  layerRef
}: {
  hostRef: RefObject< HTMLElement | null >
  layerRef: RefObject< HTMLElement | null >
}) => {
  const [blossoms, setBlossoms] = useState< BlossomType[] >([])
  const budsRef = useRef< string[] >([])
  const { fragrance, cfg } = useFleure()
  const SCENE = cfg.scene
  const BLOSSOMS = cfg.blossoms

  useEffect(() => {
    budsRef.current = fragrance.buds
  }, [fragrance.buds])

  useEffect(() => {
    const host = hostRef.current
    const layer = layerRef.current

    if (!host || !layer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let pixels: Uint8ClampedArray | null = null
    let last: { x: number; y: number } | null = null
    let nextId = 0
    let lastAt = 0
    let pending = 0
    const timers = new Set< number >()
    const art = new Image()

    art.crossOrigin = 'anonymous'
    art.src = fragrance.branch

    fragrance.buds.forEach(src => {
      const img = new Image()

      img.src = src
    })
    art
      .decode()
      .then(() => {
        const c = document.createElement('canvas')

        c.width = ALPHA_W
        c.height = ALPHA_H
        const ctx = c.getContext('2d', { willReadFrequently: true })

        if (!ctx) return
        ctx.drawImage(art, 0, 0, ALPHA_W, ALPHA_H)
        pixels = ctx.getImageData(0, 0, ALPHA_W, ALPHA_H).data
      })
      .catch(() => {})

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' && event.buttons === 0) return
      window.clearTimeout(pending)

      const target = event.target as Element

      if (target.closest?.('a, button, input, header, h1, p, [role=dialog], [data-bottle-hit]')) {
        last = null

        return
      }

      const rect = layer.getBoundingClientRect()
      const u = (event.clientX - rect.left) / rect.width
      const v = (event.clientY - rect.top) / rect.height

      if (!pixels || u < 0 || v < 0 || u >= 1 || v >= 1) return

      const p = (Math.floor(v * ALPHA_H) * ALPHA_W + Math.floor(u * ALPHA_W)) * 4

      if (pixels[p + 3] < 100) {
        last = null

        return
      }

      if (last && Math.hypot(event.clientX - last.x, event.clientY - last.y) < BLOSSOMS.spacing) return

      const wait = BLOSSOMS.interval * 1000 - (performance.now() - lastAt)

      if (wait > 0) {
        window.clearTimeout(pending)
        pending = window.setTimeout(() => handleMove(event), wait)

        return
      }

      lastAt = performance.now()
      last = { x: event.clientX, y: event.clientY }

      const pick = Math.floor(Math.random() * BLOSSOMS.sprites.length)
      const src = budsRef.current[pick]

      if (!src) return

      const [width, height] = BLOSSOMS.sprites[pick]
      const scale = random(BLOSSOMS.minScale, BLOSSOMS.maxScale)
      const jitter = BLOSSOMS.scatter / (rect.width / SCENE.width)
      const id = nextId++

      const blossom = {
        id,
        x: u * SCENE.width + random(-jitter, jitter),
        y: v * SCENE.height + random(-jitter, jitter),
        src,
        width: width * scale,
        height: height * scale,
        rotate: random(-35, 35)
      }

      setBlossoms(current => [...current, blossom].slice(-BLOSSOMS.max))

      const timer = window.setTimeout(() => {
        timers.delete(timer)
        setBlossoms(current => current.filter(item => item.id !== id))
      }, BLOSSOMS.life * 1000)

      timers.add(timer)
    }

    host.addEventListener('pointermove', handleMove, { passive: true })
    host.addEventListener('pointerdown', handleMove, { passive: true })

    return () => {
      host.removeEventListener('pointermove', handleMove)
      host.removeEventListener('pointerdown', handleMove)
      window.clearTimeout(pending)
      timers.forEach(timer => window.clearTimeout(timer))
    }
  }, [hostRef, layerRef, fragrance.branch, fragrance.buds, BLOSSOMS, SCENE])

  return (
    <div aria-hidden className='pointer-events-none absolute inset-0'>
      <AnimatePresence>
        {blossoms.map(item => (
          <m.img
            key={item.id}
            src={item.src}
            alt=''
            decoding='async'
            initial={{ opacity: 0, scale: 0.35, rotate: item.rotate - 30 }}
            animate={{ opacity: 1, scale: 1, rotate: item.rotate }}
            exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] } }}
            transition={{
              scale: { type: 'spring', stiffness: 420, damping: 26, mass: 0.6 },
              rotate: { type: 'spring', stiffness: 300, damping: 24, mass: 0.6 },
              opacity: { duration: 0.14, ease: 'easeOut' }
            }}
            style={{
              left: `${((item.x - item.width / 2) / SCENE.width) * 100}%`,
              top: `${((item.y - item.height / 2) / SCENE.height) * 100}%`,
              width: `${(item.width / SCENE.width) * 100}%`
            }}
            className='absolute h-auto max-w-none drop-shadow-[0_2px_3px_rgb(20_6_18_/_0.35)] will-change-transform'
          />
        ))}
      </AnimatePresence>
    </div>
  )
}

/* ---------------------------------------------------------------------------------------------------------------
 * Scene
 * ------------------------------------------------------------------------------------------------------------- */

const frameBox = (scene: FleureSceneGeometry, { x, y, width }: { x: number; y: number; width: number }) =>
  ({
    left: `${(x / scene.width) * 100}%`,
    top: `${(y / scene.height) * 100}%`,
    width: `${(width / scene.width) * 100}%`
  }) as CSSProperties

const useLayerShift = (pointer: { x: MotionValue< number >; y: MotionValue< number > }, amount: number) => {
  return {
    x: useTransform(pointer.x, v => v * amount),
    y: useTransform(pointer.y, v => v * amount * 0.6)
  }
}

const BotanicalScene = ({
  hostRef,
  plateSrc,
  blossomsSrc
}: {
  hostRef: RefObject< HTMLElement | null >
  plateSrc?: string
  blossomsSrc?: string
}) => {
  const { fragrances, fragrance, overlay, setOverlay, hold, release, cfg, reduceMotion } = useFleure()
  const SCENE = cfg.scene
  const ENTRANCE = cfg.entrance
  const PARALLAX = cfg.parallax
  const IDLE = cfg.idle

  const [shownId, setShownId] = useState(fragrances[0].id)
  const [incoming, setIncoming] = useState< string | null >(null)

  const pointerType = useRef('mouse')
  const branchRef = useRef< HTMLImageElement >(null)

  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const spring = { stiffness: PARALLAX.stiffness, damping: PARALLAX.damping }
  const pointer = { x: useSpring(rawX, spring), y: useSpring(rawY, spring) }
  const plateShift = useLayerShift(pointer, -PARALLAX.plate)
  const branchShift = useLayerShift(pointer, PARALLAX.branch)
  const blossomShift = useLayerShift(pointer, -PARALLAX.blossoms)

  const still = reduceMotion === true
  const shown = fragrances.find(item => item.id === shownId) ?? fragrances[0]

  const incomingItem = incoming === fragrance.id && incoming !== shownId ? fragrance : undefined
  const tint = { '--fl-tint': `rgb(${fragrance.light})` } as CSSProperties

  const bottleBox = { ...frameBox(SCENE, SCENE.bottle.frame), rotate: `${SCENE.bottle.rotate}deg` } as CSSProperties
  const frontBox = frameBox(SCENE, SCENE.front.frame)

  const idleVars = {
    '--fl-sway': `${IDLE.sway}deg`,
    '--fl-sway-duration': `${IDLE.swayDuration}s`,
    '--fl-light-duration': `${IDLE.lightDuration}s`
  } as CSSProperties

  const enter = (delay: number, duration: number) => ({
    delay: still ? 0 : delay,
    duration: still ? 0.4 : duration,
    ease: EASE
  })

  useEffect(() => {
    const host = hostRef.current

    if (!host || reduceMotion !== false) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const handleMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect()

      rawX.set(((event.clientX - rect.left) / rect.width - 0.5) * 2)
      rawY.set(((event.clientY - rect.top) / rect.height - 0.5) * 2)
    }

    const handleLeave = () => {
      rawX.set(0)
      rawY.set(0)
    }

    host.addEventListener('pointermove', handleMove, { passive: true })
    host.addEventListener('pointerleave', handleLeave)

    return () => {
      host.removeEventListener('pointermove', handleMove)
      host.removeEventListener('pointerleave', handleLeave)
    }
  }, [hostRef, reduceMotion, rawX, rawY])

  // A new pick waits for its branch to decode, then crossfades it in over the current one
  useEffect(() => {
    if (fragrance.id === shownId) return

    let cancelled = false
    const img = new Image()

    img.src = fragrance.branch
    img
      .decode()
      .catch(() => {})
      .then(() => {
        if (!cancelled) setIncoming(fragrance.id)
      })

    return () => {
      cancelled = true
    }
  }, [fragrance, shownId])

  const handleBranchIn = () => {
    if (!incomingItem) return
    if (branchRef.current) branchRef.current.src = incomingItem.branch
    setShownId(incomingItem.id)
    setIncoming(null)
  }

  const handleBottleDown = (event: ReactPointerEvent) => {
    pointerType.current = event.pointerType
  }

  const handleBottleEnter = (event: ReactPointerEvent) => {
    if (event.pointerType === 'mouse') hold('card')
  }

  const handleBottleLeave = (event: ReactPointerEvent) => {
    if (event.pointerType === 'mouse') release('card')
  }

  const handleBottleClick = () => {
    if (pointerType.current === 'mouse' && overlay === 'card') return
    setOverlay(overlay === 'card' ? null : 'card')
  }

  return (
    <div style={idleVars} className='fl-stage pointer-events-none absolute'>
      {/* Backdrop: blurred purple plate */}
      <m.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={enter(ENTRANCE.background.delay, ENTRANCE.background.duration)}
        className='absolute inset-0'
      >
        {plateSrc && (
          <m.img
            src={plateSrc}
            alt=''
            width={1254}
            height={706}
            fetchPriority='high'
            decoding='async'
            style={plateShift}
            className='absolute -top-[2%] -left-[2%] size-[104%] max-w-none object-cover'
          />
        )}
        <div className='fl-light absolute inset-0' />

        <AnimatePresence initial={false}>
          <m.div
            key={fragrance.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: SWITCH.light, ease: EASE_IN_OUT }}
            style={tint}
            className='fl-tint absolute inset-0'
          />
        </AnimatePresence>
      </m.div>

      {/* Branch and bottle move as one, so the bottle never slides off its perch */}
      <m.div
        initial={
          still ? { opacity: 0 } : { opacity: 0, x: -ENTRANCE.branch.distance * 0.7, y: ENTRANCE.branch.distance }
        }
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={enter(ENTRANCE.branch.delay, ENTRANCE.branch.duration)}
        className='absolute inset-0'
      >
        <m.div style={branchShift} className='absolute inset-0'>
          <div className='fl-sway absolute inset-0'>
            <img
              ref={branchRef}
              src={shown.branch}
              alt=''
              width={SCENE.width}
              height={SCENE.height}
              fetchPriority='high'
              decoding='async'
              className='absolute inset-0 size-full max-w-none'
            />
            {incomingItem && (
              <m.img
                key={incomingItem.id}
                src={incomingItem.branch}
                alt=''
                width={SCENE.width}
                height={SCENE.height}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: still ? 0.3 : SWITCH.flowers, ease: EASE_IN_OUT }}
                onAnimationComplete={handleBranchIn}
                className='absolute inset-0 size-full max-w-none'
              />
            )}
            {!still && <BranchBlossoms hostRef={hostRef} layerRef={branchRef} />}
            <m.div
              initial={{ opacity: 0, scale: still ? 1 : ENTRANCE.bottle.fromScale }}
              animate={{ opacity: 1, scale: 1 }}
              transition={enter(ENTRANCE.bottle.delay, ENTRANCE.bottle.duration)}
              style={bottleBox}
              className='absolute origin-center'
            >
              {/* Contact shadow where the glass presses into the moss */}
              <div className='fl-contact absolute' />
              <AnimatePresence mode='wait' initial={false}>
                <m.img
                  key={fragrance.id}
                  src={fragrance.bottle}
                  alt={fragrance.alt}
                  width={SCENE.bottle.width}
                  height={SCENE.bottle.height}
                  fetchPriority='high'
                  decoding='async'
                  initial={{ opacity: 0, y: still ? 0 : -SWITCH.bottleDrop * 0.5 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: SWITCH.bottleIn, ease: EASE_IN_OUT } }}
                  exit={{
                    opacity: 0,
                    y: still ? 0 : SWITCH.bottleDrop,
                    transition: { duration: SWITCH.bottleOut, ease: EASE_IN_OUT }
                  }}
                  className='relative block h-auto w-full'
                />
              </AnimatePresence>

              {/* The glass itself opens the product card; a button so keyboard and touch can reach it too */}
              <button
                type='button'
                data-bottle-hit
                aria-label={`${fragrance.name}, view details`}
                aria-expanded={overlay === 'card'}
                onPointerDown={handleBottleDown}
                onPointerEnter={handleBottleEnter}
                onPointerLeave={handleBottleLeave}
                onClick={handleBottleClick}
                onFocus={() => hold('card')}
                style={{ clipPath: BOTTLE_HIT }}
                className='pointer-events-auto absolute inset-0 cursor-pointer outline-none focus-visible:bg-white/10'
              />
            </m.div>

            {/* Moss and blossoms that grow in front of the bottle, so it sits in the branch rather than on it */}
            <AnimatePresence initial={false}>
              <m.img
                key={fragrance.id}
                src={fragrance.front}
                alt=''
                width={SCENE.front.width}
                height={SCENE.front.height}
                decoding='async'
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: still ? 0.3 : SWITCH.flowers, ease: EASE_IN_OUT }}
                style={frontBox}
                className='pointer-events-none absolute h-auto max-w-none'
              />
            </AnimatePresence>
          </div>
        </m.div>
      </m.div>

      {/* Out-of-focus blossoms closest to the camera, drifting furthest */}
      {blossomsSrc && (
        <m.div
          initial={still ? { opacity: 0 } : { opacity: 0, x: -24, y: 28 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={enter(ENTRANCE.branch.delay + 0.25, ENTRANCE.branch.duration)}
          className='absolute inset-0'
        >
          <m.img
            src={blossomsSrc}
            alt=''
            width={SCENE.width}
            height={SCENE.height}
            loading='lazy'
            decoding='async'
            style={blossomShift}
            className='fl-drift absolute inset-0 size-full max-w-none'
          />
        </m.div>
      )}
    </div>
  )
}

/* ---------------------------------------------------------------------------------------------------------------
 * Navigation
 * ------------------------------------------------------------------------------------------------------------- */

const linkClass =
  'flex min-h-11 items-center gap-1.5 text-[15px] text-white/90 transition-colors duration-300 hover:text-white lg:text-[clamp(14px,1.1vw,18px)]'

const iconClass =
  'relative flex size-11 items-center justify-center text-white/90 transition-colors duration-300 hover:text-white'

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false)

  const headerRef = useRef< HTMLElement >(null)
  const toggleRef = useRef< HTMLButtonElement >(null)

  const { bagCount, brandName, nav, cfg, reduceMotion } = useFleure()
  const links = nav.links ?? []

  const reveal = {
    initial: { opacity: 0, y: reduceMotion ? 0 : -10 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: reduceMotion ? 0 : cfg.entrance.nav.delay, duration: cfg.entrance.nav.duration, ease: EASE }
  }

  useEffect(() => {
    if (!menuOpen) return

    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      toggleRef.current?.focus()
    }

    const handlePress = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }

    const wide = window.matchMedia('(min-width: 1024px)')
    const handleWide = () => wide.matches && setMenuOpen(false)

    document.addEventListener('keydown', handleKey)
    document.addEventListener('pointerdown', handlePress)
    wide.addEventListener('change', handleWide)

    return () => {
      document.removeEventListener('keydown', handleKey)
      document.removeEventListener('pointerdown', handlePress)
      wide.removeEventListener('change', handleWide)
    }
  }, [menuOpen])

  return (
    <m.header ref={headerRef} {...reveal} className='fl-frame relative z-20 pt-3 lg:pt-[1.1vw]'>
      {/* Floating glass bar, extended past the frame by its own padding so the wordmark lines up with the copy */}
      <div className='fl-nav relative -mx-3 flex items-center justify-between rounded-full py-1 pr-1.5 pl-3 sm:-mx-5 sm:pl-5 lg:-mx-7 lg:py-[0.35vw] lg:pr-4 lg:pl-7'>
        <a
          href='#'
          className='font-display text-[19px] leading-none font-medium tracking-[0.2em] text-white sm:text-[22px] lg:text-[clamp(20px,1.55vw,27px)]'
        >
          {brandName}
        </a>

        <nav
          aria-label='Primary'
          className='font-label absolute left-1/2 hidden -translate-x-1/2 items-center gap-[4.1vw] lg:flex'
        >
          {links.map(link => (
            <a key={link.label} href={link.href} className={linkClass}>
              {link.label}
              {link.menu && <ChevronDownIcon aria-hidden strokeWidth={1.5} className='size-3.5 opacity-70' />}
            </a>
          ))}
        </nav>

        <div className='-mr-1 flex items-center gap-0.5 lg:-mr-2.5 lg:gap-1.5'>
          <a href={nav.searchHref ?? '#'} aria-label='Search' className={iconClass}>
            <SearchIcon aria-hidden strokeWidth={1.5} className='size-[22px] lg:size-[clamp(22px,1.75vw,28px)]' />
          </a>
          <a href={nav.accountHref ?? '#'} aria-label='Account' className={cn(iconClass, 'hidden lg:flex')}>
            <UserRoundIcon aria-hidden strokeWidth={1.5} className='size-[22px] lg:size-[clamp(22px,1.75vw,28px)]' />
          </a>
          <a
            href={nav.bagHref ?? '#'}
            aria-label={bagCount > 0 ? `Bag, ${bagCount} item${bagCount === 1 ? '' : 's'}` : 'Bag'}
            className={iconClass}
          >
            <ShoppingBagIcon aria-hidden strokeWidth={1.5} className='size-[22px] lg:size-[clamp(22px,1.75vw,28px)]' />
            {bagCount > 0 && (
              <span
                aria-hidden
                className='bg-fl-dot ring-fl-night absolute top-2 right-1.5 size-2 rounded-full ring-2'
              />
            )}
          </a>
          <button
            ref={toggleRef}
            type='button'
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls='fl-mobile-menu'
            onClick={() => setMenuOpen(open => !open)}
            className={cn(iconClass, 'rounded-full outline-none focus-visible:bg-white/10 lg:hidden')}
          >
            {menuOpen ? (
              <XIcon aria-hidden strokeWidth={1.5} className='size-[22px]' />
            ) : (
              <MenuIcon aria-hidden strokeWidth={1.5} className='size-[22px]' />
            )}
          </button>
        </div>
      </div>

      {/* Small screens: the navigation folds into a glass panel under the bar */}
      <AnimatePresence>
        {menuOpen && (
          <m.nav
            id='fl-mobile-menu'
            aria-label='Primary'
            initial={{ opacity: 0, y: reduceMotion ? 0 : -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
            transition={{ duration: 0.3, ease: EASE }}
            className='fl-glass font-label absolute inset-x-[8px] top-full mt-2 rounded-[20px] p-2 sm:inset-x-[20px] lg:hidden'
          >
            {links.map(link => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className='flex min-h-12 items-center justify-between rounded-xl px-4 text-[16px] text-white/90 transition-colors duration-300 hover:bg-white/8 hover:text-white'
              >
                {link.label}
                {link.menu && (
                  <ChevronDownIcon aria-hidden strokeWidth={1.5} className='size-4 -rotate-90 opacity-60' />
                )}
              </a>
            ))}
            <div className='mx-4 my-1 h-px bg-white/10' />
            <a
              href={nav.accountHref ?? '#'}
              onClick={() => setMenuOpen(false)}
              className='flex min-h-12 items-center gap-3 rounded-xl px-4 text-[16px] text-white/90 transition-colors duration-300 hover:bg-white/8 hover:text-white'
            >
              <UserRoundIcon aria-hidden strokeWidth={1.5} className='size-5' />
              Account
            </a>
          </m.nav>
        )}
      </AnimatePresence>
    </m.header>
  )
}

/* ---------------------------------------------------------------------------------------------------------------
 * Hero copy
 * ------------------------------------------------------------------------------------------------------------- */

const Line = ({ index, children }: { index: number; children: ReactNode }) => {
  const { cfg, reduceMotion } = useFleure()
  const { delay, stagger, duration } = cfg.entrance.heading

  return (
    <span className='-my-[0.14em] block overflow-hidden py-[0.14em] pr-[0.12em]'>
      <m.span
        initial={reduceMotion ? { opacity: 0 } : { y: '110%' }}
        animate={reduceMotion ? { opacity: 1 } : { y: '0%' }}
        transition={{ delay: reduceMotion ? 0 : delay + index * stagger, duration, ease: EASE }}
        className='block'
      >
        {children}
      </m.span>
    </span>
  )
}

const HeroCopy = () => {
  const { copy, cfg, reduceMotion } = useFleure()
  const { delay, stagger, duration } = cfg.entrance.details
  const lines = copy.lines ?? []

  const fadeUp = (at: number, fade = true) => ({
    initial: { opacity: fade ? 0 : 1, y: reduceMotion ? 0 : 18 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: reduceMotion ? 0 : at, duration, ease: EASE }
  })

  return (
    <div className='fl-frame pointer-events-none relative z-10 flex flex-1 flex-col justify-start pt-[9svh] lg:pt-[9svh]'>
      <div className='pointer-events-auto max-w-[min(100%,620px)] lg:max-w-[40vw]'>
        {copy.eyebrow && (
          <m.p
            {...fadeUp(cfg.entrance.heading.delay - 0.15, false)}
            className='font-label text-fl-eyebrow text-[12px] tracking-[0.28em] uppercase lg:text-[clamp(12px,0.92vw,16px)]'
          >
            {copy.eyebrow}
          </m.p>
        )}

        <h1 className='font-display mt-4 flex flex-col text-[clamp(2.6rem,11vw,4rem)] leading-[0.92] font-medium tracking-[-0.015em] text-white sm:text-[clamp(3.2rem,7.6vw,4.8rem)] lg:mt-[1vw] lg:text-[clamp(3.5rem,5.2vw,7rem)] lg:leading-[0.9]'>
          {lines.map((line, index) => (
            <Line key={line} index={index}>
              {line}
            </Line>
          ))}
          {copy.accent && (
            <Line index={lines.length}>
              <em className='fl-accent font-normal'>{copy.accent}</em>
            </Line>
          )}
        </h1>

        {copy.description && (
          <m.p
            {...fadeUp(delay, false)}
            className='font-label mt-4 max-w-[26rem] text-[16px] leading-[1.55] text-white/90 lg:mt-[1.2vw] lg:max-w-[min(29vw,520px)] lg:text-[clamp(15px,1.1vw,19px)]'
          >
            {copy.description}
          </m.p>
        )}

        {copy.cta && (
          <m.div {...fadeUp(delay + stagger)} className='mt-6 lg:mt-[1.7vw]'>
            <a
              href={copy.cta.href}
              className='fl-cta group font-label inline-flex min-h-12 items-center gap-[1.1em] rounded-full px-[1.5em] text-[15px] text-white lg:min-h-[clamp(48px,3.3vw,56px)] lg:text-[clamp(15px,1.05vw,18px)]'
            >
              {copy.cta.label}
              <ArrowUpRightIcon
                aria-hidden
                strokeWidth={1.5}
                className='size-[1.1em] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5 group-focus-visible:translate-x-1.5 motion-reduce:transition-none'
              />
            </a>
          </m.div>
        )}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------------------------------------------------------
 * Product card
 * ------------------------------------------------------------------------------------------------------------- */

const ProductDetailCard = () => {
  const [added, setAdded] = useState(false)
  const cardRef = useRef< HTMLDivElement >(null)

  const { fragrance, overlay, setOverlay, hold, release, addToBag, cfg, reduceMotion } = useFleure()

  const open = overlay === 'card'
  const rise = reduceMotion ? 0 : cfg.panels.rise

  useEffect(() => {
    if (!open) return

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOverlay(null)
    }

    const handlePress = (event: PointerEvent) => {
      const target = event.target as Node

      if (cardRef.current?.contains(target) || (target as Element).closest?.('[data-bottle-hit]')) return
      setOverlay(null)
    }

    document.addEventListener('keydown', handleKey)
    document.addEventListener('pointerdown', handlePress)

    return () => {
      document.removeEventListener('keydown', handleKey)
      document.removeEventListener('pointerdown', handlePress)
    }
  }, [open, setOverlay])

  useEffect(() => {
    if (!added) return
    const timer = window.setTimeout(() => setAdded(false), 1600)

    return () => window.clearTimeout(timer)
  }, [added])

  const handleEnter = (event: ReactPointerEvent) => {
    if (event.pointerType === 'mouse') hold('card')
  }

  const handleLeave = (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse' || cardRef.current?.contains(document.activeElement)) return
    release('card')
  }

  const handleAdd = () => {
    addToBag()
    setAdded(true)
  }

  return (
    <AnimatePresence>
      {open && (
        <m.div
          ref={cardRef}
          key='card'
          role='dialog'
          aria-label={`${fragrance.name} details`}
          initial={{ opacity: 0, y: rise, scale: reduceMotion ? 1 : 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: rise * 0.6, scale: reduceMotion ? 1 : 0.98 }}
          transition={{ duration: cfg.panels.duration, ease: EASE_IN_OUT }}
          onPointerEnter={handleEnter}
          onPointerLeave={handleLeave}
          className='fl-card fl-glass font-ui absolute z-30 origin-top-right rounded-[18px] p-6 text-white'
        >
          <AnimatePresence mode='wait' initial={false}>
            <m.div
              key={fragrance.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: EASE_IN_OUT }}
            >
              <h2 className='font-display text-[30px] leading-none font-medium tracking-[0.06em] uppercase'>
                {fragrance.name}
              </h2>
              <p className='mt-2 text-[12px] tracking-[0.14em] text-white/60 uppercase'>{fragrance.format}</p>
              <p className='mt-4 text-[14px] leading-[1.6] text-white/80'>{fragrance.description}</p>

              <p className='mt-5 text-[11px] tracking-[0.18em] text-white/50 uppercase'>Key notes</p>
              <ul className='mt-3 grid grid-cols-3 gap-2'>
                {fragrance.notes.map(item => (
                  <li key={item.name} className='flex flex-col items-center gap-2 text-center'>
                    <img
                      src={item.image}
                      alt=''
                      width={112}
                      height={112}
                      loading='lazy'
                      decoding='async'
                      className='size-14 rounded-full object-cover ring-1 ring-white/15'
                    />
                    <span className='text-[12px] leading-tight text-white/75'>{item.name}</span>
                  </li>
                ))}
              </ul>

              <div className='mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-5'>
                <p className='text-[22px] font-medium tracking-[0.01em]'>
                  <span className='sr-only'>Price </span>
                  {fragrance.price}
                </p>
                <button
                  type='button'
                  onClick={handleAdd}
                  className='fl-cta inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[14px] font-medium text-white'
                >
                  {added ? (
                    <CheckIcon aria-hidden strokeWidth={1.75} className='size-4' />
                  ) : (
                    <ShoppingBagIcon aria-hidden strokeWidth={1.75} className='size-4' />
                  )}
                  {added ? 'Added' : 'Add to Bag'}
                </button>
              </div>
            </m.div>
          </AnimatePresence>
        </m.div>
      )}
    </AnimatePresence>
  )
}

/* ---------------------------------------------------------------------------------------------------------------
 * Collection control
 * ------------------------------------------------------------------------------------------------------------- */

const ExploreCollection = () => {
  const rootRef = useRef< HTMLDivElement >(null)
  const triggerRef = useRef< HTMLButtonElement >(null)
  const optionRefs = useRef< (HTMLButtonElement | null)[] >([])
  const preloaded = useRef(false)
  const pointerType = useRef('mouse')

  const { fragrances, fragrance, select, overlay, setOverlay, hold, release, brandName, cfg, reduceMotion } = useFleure()

  const open = overlay === 'collection'
  const activeIndex = fragrances.findIndex(item => item.id === fragrance.id)

  // Warm the browser cache with every fragrance's large layers, so a pick never waits on the network
  const warm = () => {
    if (preloaded.current) return
    preloaded.current = true

    for (const item of fragrances) {
      for (const src of [item.bottle, item.branch, item.front]) {
        const img = new Image()

        img.src = src
      }
    }
  }

  useEffect(() => {
    if (!open) return

    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOverlay(null)
      triggerRef.current?.focus()
    }

    const handlePress = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOverlay(null)
    }

    document.addEventListener('keydown', handleKey)
    document.addEventListener('pointerdown', handlePress)

    return () => {
      document.removeEventListener('keydown', handleKey)
      document.removeEventListener('pointerdown', handlePress)
    }
  }, [open, setOverlay])

  const handleEnter = (event: ReactPointerEvent) => {
    warm()
    if (event.pointerType === 'mouse') hold('collection')
  }

  const handleLeave = (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse' || rootRef.current?.contains(document.activeElement)) return
    release('collection')
  }

  const handleToggle = () => {
    warm()

    if (open && pointerType.current === 'mouse') return

    if (open) {
      setOverlay(null)

      return
    }

    setOverlay('collection')

    requestAnimationFrame(() => optionRefs.current[activeIndex]?.focus({ preventScroll: true }))
  }

  const handleOptionKey = (event: ReactKeyboardEvent, index: number) => {
    const step =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? -1
          : 0

    if (!step) return
    event.preventDefault()
    const next = (index + step + fragrances.length) % fragrances.length

    optionRefs.current[next]?.focus()
    select(fragrances[next].id)
  }

  return (
    <div
      ref={rootRef}
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
      onFocus={warm}
      className='fl-collection font-ui absolute z-30'
    >
      <AnimatePresence>
        {open && (
          <m.div
            key='panel'
            initial={{ opacity: 0, y: reduceMotion ? 0 : cfg.panels.rise, scale: reduceMotion ? 1 : 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : cfg.panels.rise * 0.6, scale: reduceMotion ? 1 : 0.98 }}
            transition={{ duration: cfg.panels.duration, ease: EASE_IN_OUT }}
            className='absolute right-0 bottom-full origin-bottom-right pb-3'
          >
            <div
              id='fl-collection-panel'
              role='dialog'
              aria-label={`The ${brandName} collection`}
              className='fl-glass w-max rounded-[20px] p-4 pt-3 text-white'
            >
              <div className='flex items-center justify-between gap-6 pl-1'>
                <p className='text-[11px] tracking-[0.2em] text-white/60 uppercase'>The Collection</p>
                <button
                  type='button'
                  aria-label='Close collection'
                  onClick={() => {
                    setOverlay(null)
                    triggerRef.current?.focus()
                  }}
                  className='-mr-1.5 flex size-9 items-center justify-center rounded-full text-white/70 transition-colors duration-300 outline-none hover:bg-white/10 hover:text-white focus-visible:bg-white/10 focus-visible:text-white'
                >
                  <XIcon aria-hidden strokeWidth={1.5} className='size-4' />
                </button>
              </div>

              <div
                role='radiogroup'
                aria-label='Choose a fragrance'
                className='mt-2 flex w-[min(240px,calc(100vw-48px))] flex-col gap-1 sm:w-auto sm:flex-row sm:gap-2'
              >
                {fragrances.map((item, index) => {
                  const active = item.id === fragrance.id

                  return (
                    <button
                      key={item.id}
                      ref={el => {
                        optionRefs.current[index] = el
                      }}
                      type='button'
                      role='radio'
                      aria-checked={active}
                      tabIndex={active ? 0 : -1}
                      onClick={() => select(item.id)}
                      onKeyDown={event => handleOptionKey(event, index)}
                      className='group flex w-full items-center gap-3 rounded-xl px-1.5 py-1 outline-none focus-visible:bg-white/8 sm:w-[84px] sm:flex-col sm:gap-2 sm:px-1 sm:pt-1 sm:pb-1.5'
                    >
                      <span
                        className={cn(
                          'flex size-12 shrink-0 items-center justify-center rounded-full bg-white/5 ring-1 transition-[box-shadow,background-color] duration-300 sm:size-16',
                          active ? 'ring-[#e4a3d8]' : 'ring-white/12 group-hover:ring-white/30'
                        )}
                      >
                        <img
                          src={item.thumb}
                          alt=''
                          width={192}
                          height={192}
                          decoding='async'
                          className='size-[88%] object-contain'
                        />
                      </span>
                      <span
                        className={cn(
                          'relative text-left text-[13px] leading-tight transition-colors duration-300 sm:text-center sm:text-[12px]',
                          active ? 'text-white' : 'text-white/65 group-hover:text-white/90'
                        )}
                      >
                        {item.name}
                        <span
                          aria-hidden
                          className={cn(
                            'absolute inset-x-0 -bottom-1.5 h-px bg-[#e4a3d8] transition-opacity duration-300 sm:inset-x-2',
                            active ? 'opacity-80' : 'opacity-0'
                          )}
                        />
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      <button
        ref={triggerRef}
        type='button'
        aria-expanded={open}
        aria-controls='fl-collection-panel'
        onPointerDown={event => {
          pointerType.current = event.pointerType
        }}
        onKeyDown={() => {
          pointerType.current = 'keyboard'
        }}
        onClick={handleToggle}
        className='group fl-glass flex items-center gap-3 rounded-full py-1.5 pr-5 pl-1.5 text-white outline-none focus-visible:ring-1 focus-visible:ring-[#e4a3d8]'
      >
        <span
          className={cn(
            'relative flex size-[60px] items-center justify-center overflow-hidden rounded-full bg-white/5 ring-1 transition-[box-shadow,transform] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100',
            open ? 'ring-[#e4a3d8]' : 'ring-[#d59bc9]/55 group-hover:ring-[#e4a3d8]'
          )}
        >
          <AnimatePresence initial={false}>
            <m.img
              key={fragrance.id}
              src={fragrance.thumb}
              alt=''
              width={192}
              height={192}
              decoding='async'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE_IN_OUT }}
              className='absolute size-[88%] object-contain'
            />
          </AnimatePresence>
        </span>
        <span className='text-[14px] tracking-[0.02em] whitespace-nowrap'>Explore Collection</span>
      </button>
    </div>
  )
}

/* ---------------------------------------------------------------------------------------------------------------
 * Hero
 * ------------------------------------------------------------------------------------------------------------- */

export function Fleure({
  brandName = '',
  plateSrc,
  blossomsSrc,
  fragrances = [],
  nav = {},
  copy = {},
  scene,
  entrance,
  parallax,
  idle,
  blossoms,
  panels,
  reducedMotion,
  className
}: FleureProps) {
  const sectionRef = useRef< HTMLElement >(null)
  const systemReduce = useReducedMotion()
  const reduceMotion = reducedMotion ?? systemReduce

  const cfg = useMemo< Resolved >(
    () => ({
      scene: scene ?? DEFAULT_SCENE,
      entrance: { ...DEFAULT_ENTRANCE, ...entrance },
      parallax: { ...DEFAULT_PARALLAX, ...parallax },
      idle: { ...DEFAULT_IDLE, ...idle },
      blossoms: { ...DEFAULT_BLOSSOMS, ...blossoms },
      panels: { ...DEFAULT_PANELS, ...panels }
    }),
    [scene, entrance, parallax, idle, blossoms, panels]
  )

  if (fragrances.length === 0) return null

  return (
    <LazyMotion features={domAnimation}>
      <style>{FLEURE_CSS}</style>
      <FleureProvider
        fragrances={fragrances}
        brandName={brandName}
        nav={nav}
        copy={copy}
        cfg={cfg}
        reduceMotion={reduceMotion}
      >
        <section
          ref={sectionRef}
          data-slot='fleure'
          style={{ width: '100%' }}
          className={cn(
            'fl-hero bg-fl-night relative isolate flex h-svh min-h-[640px] flex-col overflow-hidden',
            className
          )}
        >
          <BotanicalScene hostRef={sectionRef} plateSrc={plateSrc} blossomsSrc={blossomsSrc} />

          {/* Keeps the copy readable where the plate lifts toward purple */}
          <div aria-hidden className='fl-shade pointer-events-none absolute inset-0' />

          <Navbar />
          <HeroCopy />
          <ProductDetailCard />
          <ExploreCollection />
        </section>
      </FleureProvider>
    </LazyMotion>
  )
}

export default Fleure

/* ---------------------------------------------------------------------------------------------------------------
 * Sample art
 * ------------------------------------------------------------------------------------------------------------- */

/**
 * The four sample branch layers (one per fragrance, 600px wide WebP). They are the heaviest part of the artwork and
 * 21st caps each submitted file at 200 KB, so they travel in this file and the demo passes them in as `branch`.
 */
export const FLEURE_SAMPLE_BRANCHES: Record< string, string > = {
  'jardin-bloom': 'data:image/webp;base64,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',
  'citrus-eclat': 'data:image/webp;base64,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',
  'midnight-iris': 'data:image/webp;base64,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',
  'velvet-oud': 'data:image/webp;base64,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'
}
