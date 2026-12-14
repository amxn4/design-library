"use client"

/**
 * KilnFmDeck: a glass "now playing" deck with a drag/keyboard seek bar and volume, play/pause, skip, like and an Up next rail.
 * On every track change the glass tint is re-sampled from the new sleeve and crossfades with GSAP while the text slides in and Up next reorders (Flip).
 * No audio is played: it is a UI component. Instant swap under prefers-reduced-motion.
 *
 * Dependencies: react (19), gsap (incl. gsap/Flip), @gsap/react, @ui-sdk/react (Slider, Toggle), clsx + tailwind-merge (through `cn` in @/lib/utils). Tailwind CSS.
 * Theming: every colour is a CSS variable (--kiln-ink, --kiln-soft, --kiln-lit, --kiln-night ...) as HSL channels, defaults at zero specificity.
 *
 * @example
 * <KilnFmDeck
 *   tracks={[{ id: "a", title: "Track A", artist: "Artist", side: "Side A · 1 of 2", duration: 240, sleeve: "/a.jpg" }]}
 *   backdrop="/night.jpg"
 *   defaultElapsed={30}
 * />
 */

import { useCallback, useEffect, useMemo, useRef, useState, type ComponentProps } from "react"
import gsap from "gsap"
import { Flip } from "gsap/Flip"
import { useGSAP } from "@gsap/react"
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from "@ui-sdk/react/slider"
import { Toggle, ToggleIcon } from "@ui-sdk/react/toggle"
import { cn } from "@/lib/utils"

gsap.registerPlugin(useGSAP, Flip)


export type KilnTrack = {
  id: string
  title: string
  artist: string
  /** Shown under the artist, e.g. "Side B · 3 of 9" */
  side: string
  /** Length in seconds */
  duration: number
  /** Sleeve image URL. Hosted images need CORS headers so the tint can be sampled. */
  sleeve: string
  sleeveAlt?: string
  /** Used until the sleeve has been sampled, or if sampling is blocked */
  tint?: string
}

export interface KilnFmDeckProps extends Omit<ComponentProps<"section">, "children" | "ref"> {
  /** The playlist. The deck shows tracks[defaultTrack] now and the next three as Up next; with one track Up next is empty. */
  tracks: KilnTrack[]
  /** Station name in the header, also the section's accessible name ("<station> player"). @default "Kiln FM" */
  station?: string
  /** Header meta line. @default "98.4 MHz · LIVE" */
  frequency?: string
  /** Header meta line, right side. @default "Late set · 01:00–04:00" */
  slot?: string
  /** Full-bleed background photo URL (decorative). Without it the deck sits on the night colour. */
  backdrop?: string
  /** Index of the first track. @default 0 */
  defaultTrack?: number
  /** Seconds already played on the first track. @default 0 */
  defaultElapsed?: number
  /** Start playing (the clock runs; no audio). @default true */
  defaultPlaying?: boolean
  /** Initial volume, 0 to 1. @default 0.64 */
  defaultVolume?: number
  /** Footer text, left. The footer is hidden when both footer props are empty. */
  footerStart?: string
  /** Footer text, right. */
  footerEnd?: string
  /** Load Geist and Geist Mono from Google Fonts once. Set false if your app already provides them. @default true */
  loadFonts?: boolean
}

// Theme tokens as space-separated HSL channels, the same shape as shadcn's variables, so hsl(var(--kiln-ink) / 0.4) works.
// The defaults sit on :where(:root) (zero specificity), so a --kiln-* set on :root, under .dark, on a parent or on the deck itself re-skins it.
// The deck is a fixed night scene over its own photo, so these defaults do not flip with the host's light/dark mode.
const THEME_CSS = ":where(:root){--kiln-ink:35.62 64% 90.2%;--kiln-soft:34.44 51.92% 79.61%;--kiln-lit:35.87 100% 63.92%;--kiln-lit-hover:36.08 100% 70%;--kiln-night:24 60% 4.9%;--kiln-night-deep:23.08 56.52% 4.51%;--kiln-scrim:24.44 57.45% 18.43%;--kiln-glyph:25.71 67.74% 6.08%;--kiln-glow:31.47 100% 60%}"

const FONT_HREF = "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400&display=swap"
// Sample data, not a theme colour: the glass tint used until a sleeve has been sampled (or if sampling is blocked).
const FALLBACK_TINT = "#8A4A1F"

// Track-change motion. One strong ease-out family, no overshoot, about 0.6 s end to end (see NOTE.md for the timeline).
const EASE = "power4.out"
const T = { exit: 0.18, sleeve: 0.5, title: 0.48, artist: 0.44, side: 0.42, fade: 0.3, tint: 0.6, reset: 0.45, flip: 0.5, leave: 0.28, enter: 0.4 }

const pad = (n: number) => String(Math.floor(n)).padStart(2, "0")
const clock = (s: number) => pad(s / 60) + ":" + pad(s % 60)
const spoken = (s: number) => {
  const m = Math.floor(s / 60)
  const r = Math.floor(s % 60)
  return (m ? m + (m === 1 ? " minute " : " minutes ") : "") + r + (r === 1 ? " second" : " seconds")
}
const toHex = (v: number[]) => "#" + v.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("").toUpperCase()
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
// Glass = the sleeve tint pulled down toward the night: every channel at 42%.
const glass = (hex: string, a: number) => "rgb(" + rgb(hex).map((c) => Math.round(c * 0.42)).join(" ") + " / " + a + ")"

const tintCache = new Map<string, Promise<string | null>>()
/** Plain average of every sleeve pixel. Resolves null when the canvas is tainted (no CORS) or the image fails. */
function sampleTint(src: string) {
  let p = tintCache.get(src)
  if (!p) {
    p = new Promise<string | null>((resolve) => {
      const img = new Image()
      img.crossOrigin = "anonymous"
      img.onload = () => {
        try {
          const scale = Math.min(1, 512 / Math.max(img.naturalWidth, img.naturalHeight))
          const w = Math.max(1, Math.round(img.naturalWidth * scale))
          const h = Math.max(1, Math.round(img.naturalHeight * scale))
          const canvas = document.createElement("canvas")
          canvas.width = w
          canvas.height = h
          const ctx = canvas.getContext("2d", { willReadFrequently: true })
          if (!ctx) return resolve(null)
          ctx.drawImage(img, 0, 0, w, h)
          const d = ctx.getImageData(0, 0, w, h).data
          const sum = [0, 0, 0]
          for (let i = 0; i < d.length; i += 4) {
            sum[0] += d[i]
            sum[1] += d[i + 1]
            sum[2] += d[i + 2]
          }
          resolve(toHex(sum.map((c) => c / (d.length / 4))))
        } catch {
          resolve(null)
        }
      }
      img.onerror = () => resolve(null)
      img.src = src
    })
    tintCache.set(src, p)
  }
  return p
}

const Heart = ({ filled }: { filled: boolean }) => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true" className={filled ? "text-[hsl(var(--kiln-lit))]" : undefined}>
    <path
      d="M20.5833 15.1667C22.1975 13.585 23.8333 11.6892 23.8333 9.20833C23.8333 7.62808 23.2056 6.11256 22.0882 4.99516C20.9708 3.87775 19.4552 3.25 17.875 3.25C15.9683 3.25 14.625 3.79167 13 5.41667C11.375 3.79167 10.0317 3.25 8.125 3.25C6.54475 3.25 5.02923 3.87775 3.91182 4.99516C2.79442 6.11256 2.16667 7.62808 2.16667 9.20833C2.16667 11.7 3.79167 13.5958 5.41667 15.1667L13 22.75L20.5833 15.1667Z"
      stroke="currentColor"
      fill={filled ? "currentColor" : "none"}
      strokeWidth="1.625"
      strokeLinejoin="round"
    />
  </svg>
)
const Prev = () => (
  <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden="true">
    <path d="M23.75 25L11.25 15L23.75 5V25Z" fill="currentColor" />
    <path d="M6.25 23.75V6.25" strokeWidth="2.5" stroke="currentColor" />
  </svg>
)
const Next = () => (
  <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden="true">
    <path d="M6.25 5L18.75 15L6.25 25V5Z" fill="currentColor" />
    <path d="M23.75 6.25V23.75" strokeWidth="2.5" stroke="currentColor" />
  </svg>
)
const PlayPause = ({ playing }: { playing: boolean }) => (
  <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className="size-8 md:size-10">
    {playing ? (
      <>
        <path d="M16.6667 6.66667H10V33.3333H16.6667V6.66667Z" className="fill-[hsl(var(--kiln-glyph))]" />
        <path d="M30 6.66667H23.3333V33.3333H30V6.66667Z" className="fill-[hsl(var(--kiln-glyph))]" />
      </>
    ) : (
      <path d="M12 6.5L33 20L12 33.5V6.5Z" className="fill-[hsl(var(--kiln-glyph))]" />
    )}
  </svg>
)
const Volume = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
    <path d="M11 5L6 9H2V15H6L11 19V5Z" strokeWidth="1.5" strokeLinejoin="round" stroke="currentColor" />
    <path d="M15.54 8.46C16.4774 9.39764 17.0039 10.6692 17.0039 11.995C17.0039 13.3208 16.4774 14.5924 15.54 15.53" strokeWidth="1.5" strokeLinecap="round" stroke="currentColor" />
    <path d="M19.07 4.93C20.9447 6.80528 21.9979 9.34836 21.9979 12C21.9979 14.6516 20.9447 17.1947 19.07 19.07" strokeWidth="1.5" strokeLinecap="round" stroke="currentColor" />
  </svg>
)

const iconButton =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-full outline-hidden transition-[transform,background-color] duration-150 ease-out hover:bg-[hsl(var(--kiln-ink)/0.1)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[hsl(var(--kiln-ink))] motion-reduce:transition-none"
const sliderControl = "group relative flex h-11 cursor-pointer touch-none items-center"
const sliderTrack = "relative h-0.5 w-full bg-[hsl(var(--kiln-ink)/0.4)]"
const sliderThumb =
  "top-1/2 size-3 -translate-y-1/2 rounded-full bg-[hsl(var(--kiln-ink))] opacity-0 transition-opacity duration-150 ease-out group-hover:opacity-100 data-[dragging]:opacity-100 has-[:focus-visible]:opacity-100 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[hsl(var(--kiln-ink))] motion-reduce:transition-none"

export function KilnFmDeck({
  tracks,
  station = "Kiln FM",
  frequency = "98.4 MHz · LIVE",
  slot = "Late set · 01:00–04:00",
  backdrop,
  defaultTrack = 0,
  defaultElapsed = 0,
  defaultPlaying = true,
  defaultVolume = 0.64,
  footerStart,
  footerEnd,
  loadFonts = true,
  className,
  style,
  ...rest
}: KilnFmDeckProps) {
  const root = useRef<HTMLElement>(null)
  const [index, setIndex] = useState(() => Math.min(Math.max(defaultTrack, 0), tracks.length - 1))
  const [elapsed, setElapsed] = useState(defaultElapsed)
  const [playing, setPlaying] = useState(defaultPlaying)
  const [volume, setVolume] = useState(defaultVolume)
  const [liked, setLiked] = useState<Record<string, boolean>>({})
  const [tints, setTints] = useState<Record<string, string>>({})
  // Two stacked layers per crossfade; "front" is the one showing the current track.
  const [layers, setLayers] = useState<[string, string]>(() => [tracks[index]?.id ?? "", tracks[index]?.id ?? ""])
  const [front, setFront] = useState(0)
  const [swaps, setSwaps] = useState(0)
  const [announce, setAnnounce] = useState("")
  const seekRef = useRef<HTMLDivElement>(null)
  const swapTl = useRef<gsap.core.Timeline | null>(null)
  const indexRef = useRef(index)
  const frontRef = useRef(0)
  const elapsedRef = useRef(defaultElapsed)
  const pending = useRef<{ dir: 1 | -1; flip: ReturnType<typeof Flip.getState>; clone: HTMLElement | null; fromFraction: number; refocus: boolean } | null>(null)
  const clone = useRef<HTMLElement | null>(null)
  // The track that is leaving, kept on screen for the exit only.
  const [ghost, setGhost] = useState<KilnTrack | null>(null)

  const track = tracks[index]
  const byId = useMemo(() => Object.fromEntries(tracks.map((t) => [t.id, t])), [tracks])
  const tintOf = useCallback((id: string) => tints[id] ?? byId[id]?.tint ?? FALLBACK_TINT, [tints, byId])
  const queue = useMemo(() => [1, 2, 3].filter((k) => k < tracks.length).map((k) => tracks[(index + k) % tracks.length]), [index, tracks])

  useEffect(() => {
    if (!loadFonts || document.querySelector('link[data-kiln-fonts]')) return
    const link = document.createElement("link")
    link.rel = "stylesheet"
    link.href = FONT_HREF
    link.dataset.kilnFonts = ""
    document.head.appendChild(link)
  }, [loadFonts])

  // Sample every sleeve once: the Up next bars preview the tint each track will give the glass.
  useEffect(() => {
    let live = true
    tracks.forEach((t) =>
      sampleTint(t.sleeve).then((hex) => {
        if (live && hex) setTints((prev) => (prev[t.id] === hex ? prev : { ...prev, [t.id]: hex }))
      }),
    )
    return () => {
      live = false
    }
  }, [tracks])

  // Lands the in-flight change on its end state and clears every inline offset it left behind.
  const settle = useCallback(() => {
    swapTl.current?.progress(1)
    swapTl.current = null
    clone.current?.remove()
    clone.current = null
    const el = root.current
    if (el) {
      gsap.set(el.querySelectorAll("[data-t], [data-queue] > li, img[data-layer]"), { clearProps: "transform,filter" })
      gsap.set(el.querySelectorAll("[data-t], [data-queue] > li"), { clearProps: "opacity" })
      gsap.set(el.querySelectorAll("[data-reset]"), { clearProps: "all" })
      const th = el.querySelector('input[aria-label="Seek"]')?.parentElement
      if (th) gsap.set(th, { clearProps: "opacity" })
    }
    setGhost(null)
  }, [])

  const goTo = useCallback(
    (next: number, dir: 1 | -1, viaKeyboard = false) => {
      const n = ((next % tracks.length) + tracks.length) % tracks.length
      if (n === indexRef.current) return
      const id = tracks[n].id
      if (pending.current) {
        // Two changes inside one frame: keep the first snapshot (the DOM hasn't moved yet), just retarget.
        pending.current.dir = dir
      } else {
        settle()
        const el = root.current
        const lis = el ? Array.from(el.querySelectorAll<HTMLElement>("[data-queue] > li")) : []
        const picked = lis.find((li) => li.dataset.flipId === id)
        let c: HTMLElement | null = null
        if (picked) {
          // The row that becomes "now playing" is not in the next render, so a copy of it carries the exit.
          c = picked.cloneNode(true) as HTMLElement
          c.removeAttribute("data-flip-id")
          c.setAttribute("aria-hidden", "true")
          c.setAttribute("inert", "")
          Object.assign(c.style, { position: "absolute", left: "0", top: picked.offsetTop + "px", width: picked.offsetWidth + "px", pointerEvents: "none" })
        }
        const t = tracks[indexRef.current]
        pending.current = { dir, flip: Flip.getState(lis), clone: c, fromFraction: Math.min(1, elapsedRef.current / t.duration), refocus: viaKeyboard }
        setGhost(t)
      }
      const back = frontRef.current === 0 ? 1 : 0
      frontRef.current = back
      indexRef.current = n
      elapsedRef.current = 0
      setLayers((prev) => {
        const copy: [string, string] = [prev[0], prev[1]]
        copy[back] = id
        return copy
      })
      setFront(back)
      setSwaps((c) => c + 1)
      setIndex(n)
      setElapsed(0)
      setAnnounce("Now playing " + tracks[n].title + " by " + tracks[n].artist)
      // Re-sample the new sleeve (cached after the first read).
      sampleTint(tracks[n].sleeve).then((hex) => hex && setTints((prev) => (prev[id] === hex ? prev : { ...prev, [id]: hex })))
    },
    [settle, tracks],
  )

  const goToRef = useRef(goTo)
  useEffect(() => {
    goToRef.current = goTo
  }, [goTo])

  useEffect(() => {
    if (!playing || !track) return
    let last = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      const dt = (now - last) / 1000
      last = now
      if (seekRef.current?.hasAttribute("data-dragging")) return
      setElapsed((e) => {
        const next = e + dt
        elapsedRef.current = next
        if (next >= track.duration) {
          queueMicrotask(() => goToRef.current(indexRef.current + 1, 1))
          return track.duration
        }
        return next
      })
    }, 250)
    return () => window.clearInterval(id)
  }, [playing, track, index])

  useGSAP(
    () => {
      const p = pending.current
      if (!p) return
      pending.current = null
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      const q = gsap.utils.selector(root)
      const f = frontRef.current
      const incoming = q('[data-layer="' + f + '"]')
      const outgoing = q('[data-layer="' + (f === 0 ? 1 : 0) + '"]')
      const sleeveIn = incoming.filter((el) => el.tagName === "IMG")
      const sleeveOut = outgoing.filter((el) => el.tagName === "IMG")
      const tintIn = incoming.filter((el) => el.tagName !== "IMG")
      const tintOut = outgoing.filter((el) => el.tagName !== "IMG")
      const ghostEl = q("[data-ghost]")
      const lis = q("[data-queue] > li")
      const reset = q("[data-reset]")
      // The seek thumb is positioned by the slider itself, so it would jump to 0:00. Hide it while the bar rewinds, then let its own hover/focus styles bring it back.
      const thumb = root.current?.querySelector('input[aria-label="Seek"]')?.parentElement

      const text = (k: string) => q('[data-t="' + k + '"]')
      if (p.refocus) q("[data-play]")[0]?.focus({ preventScroll: true })

      if (reduce) {
        // Instant swap: no travel, no blur, no delay.
        gsap.set(incoming, { opacity: 1 })
        gsap.set(outgoing, { opacity: 0 })
        setGhost(null)
        return
      }

      const d = p.dir
      const sideways = window.matchMedia("(min-width: 768px)").matches
      const list = root.current?.querySelector("[data-queue]") as HTMLElement | null
      if (p.clone && list) {
        list.appendChild(p.clone)
        clone.current = p.clone
      }
      // The old layers stay opaque underneath, so the new sleeve and tint fade in over them instead of over nothing.
      gsap.set(outgoing, { opacity: 1 })
      gsap.set(sleeveIn, { zIndex: 2 })
      gsap.set(sleeveOut, { zIndex: 1 })
      gsap.set(tintIn, { zIndex: -9 })
      gsap.set(tintOut, { zIndex: -10 })

      const tl = (swapTl.current = gsap.timeline({
        defaults: { ease: EASE },
        onComplete: () => {
          if (swapTl.current === tl) settle()
        },
      }))

      // Exit: everything that leaves goes together and quickly, a few px against the direction of travel.
      tl.to(ghostEl, { opacity: 0, x: -d * 12, filter: "blur(3px)", duration: T.exit }, 0)
        .to(sleeveOut, { x: -d * 10, filter: "blur(2px)", duration: T.fade }, 0)
        .set(sleeveOut, { opacity: 0 }, T.fade + 0.04)
        // Enter: sleeve leads, then title, artist, side line; the further the lead travels, the later the support starts.
        .fromTo(sleeveIn, { opacity: 0 }, { opacity: 1, duration: T.fade, ease: "power2.out" }, 0.04)
        .fromTo(sleeveIn, { x: d * 14, filter: "blur(3px)" }, { x: 0, filter: "blur(0px)", duration: T.sleeve }, 0.04)
        .fromTo(text("title"), { opacity: 0, x: d * 18, filter: "blur(3px)" }, { opacity: 1, x: 0, filter: "blur(0px)", duration: T.title }, 0.1)
        .fromTo(text("artist"), { opacity: 0, x: d * 12, filter: "blur(2px)" }, { opacity: 1, x: 0, filter: "blur(0px)", duration: T.artist }, 0.15)
        .fromTo(text("side"), { opacity: 0, x: d * 8 }, { opacity: 1, x: 0, duration: T.side }, 0.19)
        .fromTo(text("fade"), { opacity: 0 }, { opacity: 1, duration: T.fade }, 0.19)
        // Glass tint: the new colour fades in over the old one, finishing with the last text line.
        .fromTo(tintIn, { opacity: 0 }, { opacity: 1, duration: T.tint, ease: "power2.out" }, 0)
        .set(tintOut, { opacity: 0 }, T.tint)
        // Progress rewinds from where it was; the real bar is already at 0, this overlay is a scaled copy.
        .fromTo(reset, { opacity: 1, scaleX: Math.max(p.fromFraction, 0.001) }, { scaleX: 0, duration: T.reset }, 0)
        .set(reset, { opacity: 0 }, T.reset)
        .set(thumb ?? [], { opacity: 0 }, 0)
        .set(thumb ?? [], { clearProps: "opacity" }, T.reset)
        // Up next: the other rows glide into their new slots, the picked row drifts toward now-playing, the old track joins the end.
        .add(
          Flip.from(p.flip, {
            targets: lis,
            duration: T.flip,
            ease: EASE,
            onEnter: (els: Element[]) => gsap.fromTo(els, { opacity: 0, y: d * 8 }, { opacity: 1, y: 0, duration: T.enter, ease: EASE, delay: 0.2 }),
          }),
          0.06,
        )
      if (p.clone) tl.to(p.clone, { opacity: 0, x: sideways ? -22 : 0, y: sideways ? 0 : -18, filter: "blur(2px)", duration: T.leave }, 0)
    },
    { scope: root, dependencies: [swaps] },
  )

  if (!track) return null
  const tint = tintOf(track.id)
  const remaining = Math.max(0, track.duration - Math.floor(elapsed))

  return (
    <section
      aria-label={station + " player"}
      {...rest}
      ref={root}
      className={cn("kiln-fm-deck relative isolate [color-scheme:dark] min-h-dvh w-full overflow-hidden bg-[hsl(var(--kiln-night))] text-[hsl(var(--kiln-ink))]", className)}
      style={{ fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif", ...style }}
    >
      <style>{THEME_CSS}</style>
      {backdrop && <img src={backdrop} alt="" className="absolute inset-0 -z-10 size-full object-cover" />}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[hsl(var(--kiln-night-deep)/0.3)]" />
      {/* Multiply scrims keep the header and footer readable over the brightest lights without greying them. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-56 bg-linear-to-b from-[hsl(var(--kiln-scrim))] to-white mix-blend-multiply" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-t from-[hsl(var(--kiln-scrim))] to-white mix-blend-multiply" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.07] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <div className="mx-auto flex min-h-dvh w-full max-w-[min(100%,1080px)] flex-col px-5 pt-8 pb-6 md:px-16 md:pt-14 md:pb-10">
        <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2" style={{ fontFamily: "'Geist Mono', ui-monospace, monospace" }}>
          <p className="flex items-baseline gap-4">
            <span className="text-[26px] font-semibold tracking-[-0.02em] text-[hsl(var(--kiln-ink))]" style={{ fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif" }}>
              {station}
            </span>
            <span className="text-[13px] tracking-[0.06em] text-[hsl(var(--kiln-soft))]">{frequency}</span>
          </p>
          <p className="text-[13px] tracking-[0.06em] text-[hsl(var(--kiln-soft))]">{slot}</p>
        </header>

        <div className="min-h-[18dvh] flex-1" />

        <div className="relative flex flex-col overflow-hidden border border-[hsl(var(--kiln-ink)/0.25)] backdrop-blur-[28px] md:min-h-[560px] md:flex-row">
          {layers.map((id, i) => (
            <div
              key={"tint-" + i}
              data-layer={i}
              aria-hidden="true"
              className="absolute inset-0 -z-10"
              style={{ backgroundColor: glass(tintOf(id), 0.42), opacity: i === front ? 1 : 0 }}
            />
          ))}

          <div className="flex min-w-0 flex-1 flex-col justify-between gap-7 p-5 md:gap-6 md:px-10 md:pt-10 md:pb-9">
            <div className="flex items-end gap-4 md:gap-6">
              <div className="relative size-24 shrink-0 overflow-hidden border border-[hsl(var(--kiln-ink)/0.3)] md:size-[132px]">
                {layers.map((id, i) => (
                  <img
                    key={"sleeve-" + i}
                    data-layer={i}
                    src={byId[id]?.sleeve}
                    alt={i === front ? (byId[id]?.sleeveAlt ?? "Sleeve art for " + byId[id]?.title) : ""}
                    aria-hidden={i === front ? undefined : true}
                    className="absolute inset-0 size-full object-cover"
                    style={{ opacity: i === front ? 1 : 0 }}
                  />
                ))}
              </div>
              <div className="relative flex min-w-0 flex-col gap-2">
                {ghost && (
                  <div data-ghost aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 flex w-max flex-col gap-2">
                    <p className="text-[clamp(30px,4vw,54px)] leading-none font-semibold tracking-[-0.03em] text-[hsl(var(--kiln-ink))]">{ghost.title}</p>
                    <p className="text-[17px] text-[hsl(var(--kiln-soft))] md:text-[20px]">{ghost.artist}</p>
                    <p className="text-[13px] tracking-[0.06em] text-[hsl(var(--kiln-soft))]" style={{ fontFamily: "'Geist Mono', ui-monospace, monospace" }}>
                      {ghost.side}
                    </p>
                  </div>
                )}
                <h2 data-t="title" className="text-[clamp(30px,4vw,54px)] leading-none font-semibold tracking-[-0.03em] text-balance text-[hsl(var(--kiln-ink))]">
                  {track.title}
                </h2>
                <p data-t="artist" className="text-[17px] text-[hsl(var(--kiln-soft))] md:text-[20px]">
                  {track.artist}
                </p>
                <p data-t="side" className="text-[13px] tracking-[0.06em] text-[hsl(var(--kiln-soft))]" style={{ fontFamily: "'Geist Mono', ui-monospace, monospace" }}>
                  {track.side}
                </p>
              </div>
            </div>

            <div className="flex flex-col">
              <Slider
                value={Math.min(Math.floor(elapsed), track.duration)}
                min={0}
                max={track.duration}
                step={1}
                largeStep={10}
                format={(s: number) => spoken(s) + " of " + spoken(track.duration)}
                onValueChange={(v) => setElapsed(v as number)}
              >
                <SliderControl ref={seekRef} className={cn(sliderControl, "-my-[21px] w-full")}>
                  <SliderTrack className={sliderTrack}>
                    <SliderIndicator className="h-full bg-[hsl(var(--kiln-lit))]" />
                    <span data-reset aria-hidden="true" className="pointer-events-none absolute inset-0 origin-left bg-[hsl(var(--kiln-lit))] opacity-0" />
                    <SliderThumb aria-label="Seek" className={sliderThumb} />
                  </SliderTrack>
                </SliderControl>
              </Slider>
              <div data-t="fade" className="mt-3 flex justify-between text-[13px] tabular-nums" style={{ fontFamily: "'Geist Mono', ui-monospace, monospace" }} aria-hidden="true">
                <span className="text-[hsl(var(--kiln-ink))]">{clock(Math.floor(elapsed))}</span>
                <span className="text-[hsl(var(--kiln-soft))]">−{clock(remaining)}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-4 md:flex-nowrap md:gap-5">
              <Toggle
                aria-label={"Like " + track.title}
                pressed={!!liked[track.id]}
                onPressedChange={(p) => setLiked((prev) => ({ ...prev, [track.id]: p }))}
                className={iconButton}
              >
                <ToggleIcon>
                  <Heart filled={!!liked[track.id]} />
                </ToggleIcon>
              </Toggle>
              <button type="button" aria-label="Previous track" onClick={() => goTo(indexRef.current - 1, -1)} className={cn(iconButton, "ml-auto md:ml-0")}>
                <Prev />
              </button>
              <button
                type="button"
                aria-label={playing ? "Pause" : "Play"}
                data-play
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex size-[72px] shrink-0 items-center justify-center rounded-full bg-[hsl(var(--kiln-lit))] shadow-[0_14px_30px_-6px_hsl(var(--kiln-glow)/0.45)] outline-hidden transition-[transform,background-color] duration-150 ease-out hover:bg-[hsl(var(--kiln-lit-hover))] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-[hsl(var(--kiln-ink))] active:scale-[0.97] motion-reduce:transition-none md:mx-2 md:size-[108px]"
              >
                <PlayPause playing={playing} />
              </button>
              <button type="button" aria-label="Next track" onClick={() => goTo(indexRef.current + 1, 1)} className={cn(iconButton, "mr-auto md:mr-0")}>
                <Next />
              </button>
              <div className="flex basis-full items-center gap-3 md:ml-auto md:basis-auto">
                <Volume />
                <Slider
                  value={volume}
                  min={0}
                  max={1}
                  step={0.01}
                  largeStep={0.1}
                  format={{ style: "percent" }}
                  onValueChange={(v) => setVolume(v as number)}
                  className="flex-1 md:w-[112px] md:flex-none"
                >
                  <SliderControl className={cn(sliderControl, "w-full")}>
                    <SliderTrack className={sliderTrack}>
                      <SliderIndicator className="h-full bg-[hsl(var(--kiln-ink))]" />
                      <SliderThumb aria-label="Volume" className={sliderThumb} />
                    </SliderTrack>
                  </SliderControl>
                </Slider>
              </div>
            </div>

            <p className="flex items-center gap-3 text-[13px] text-[hsl(var(--kiln-soft))]" style={{ fontFamily: "'Geist Mono', ui-monospace, monospace" }}>
              <span
                aria-hidden="true"
                className="size-4 shrink-0 border border-[hsl(var(--kiln-ink)/0.4)] transition-[background-color] duration-500 ease-out motion-reduce:transition-none"
                style={{ backgroundColor: tint }}
              />
              <span data-t="fade">
                Glass tint sampled from sleeve · <span className="tabular-nums">{tint}</span>
              </span>
            </p>
          </div>

          <div aria-hidden="true" className="h-px w-full shrink-0 bg-[hsl(var(--kiln-ink)/0.22)] md:h-auto md:w-px" />

          <section aria-labelledby="kiln-up-next" className="flex w-full shrink-0 flex-col px-5 pt-6 pb-4 md:w-[272px] md:px-8 md:pt-10 md:pb-9">
            <h3 id="kiln-up-next" className="text-[17px] font-medium text-[hsl(var(--kiln-ink))]">
              Up next
            </h3>
            <ol data-queue className="relative mt-5 border-t border-[hsl(var(--kiln-ink)/0.2)]">
              {queue.map((t) => (
                <li key={t.id} data-flip-id={t.id} className="border-b border-[hsl(var(--kiln-ink)/0.2)] last:border-b-0">
                  <button
                    type="button"
                    onClick={(e) => goTo(tracks.indexOf(t), 1, e.detail === 0)}
                    aria-label={"Play " + t.title + ", " + spoken(t.duration)}
                    className="group flex w-full flex-col gap-2.5 py-5 text-left outline-hidden transition-colors duration-150 ease-out hover:bg-[hsl(var(--kiln-ink)/0.06)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-[hsl(var(--kiln-ink))] motion-reduce:transition-none"
                  >
                    <span aria-hidden="true" className="h-1.5 w-full transition-[background-color] duration-500 ease-out motion-reduce:transition-none" style={{ backgroundColor: tintOf(t.id) }} />
                    <span className="flex w-full items-baseline justify-between gap-3">
                      <span className="text-[16px] text-[hsl(var(--kiln-ink))]">{t.title}</span>
                      <span className="text-[13px] tabular-nums text-[hsl(var(--kiln-soft))]" style={{ fontFamily: "'Geist Mono', ui-monospace, monospace" }}>
                        {clock(t.duration)}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {(footerStart || footerEnd) && (
          <footer className="mt-8 flex justify-between gap-4 text-[13px] text-[hsl(var(--kiln-soft))] md:mt-11" style={{ fontFamily: "'Geist Mono', ui-monospace, monospace" }}>
            <span>{footerStart}</span>
            <span>{footerEnd}</span>
          </footer>
        )}
      </div>
      <p aria-live="polite" className="sr-only">
        {announce}
      </p>
    </section>
  )
}

export default KilnFmDeck
