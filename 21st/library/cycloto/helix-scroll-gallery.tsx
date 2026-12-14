"use client"

import * as React from "react"
import { useEffect, useMemo, useRef, useState } from "react"

/**
 * Helix Scroll Gallery by Cycloto (https://cycloto.com)
 *
 * A 3D spiral of curved image cards that turns as you scroll. Each card
 * leans with the spiral like a strip wrapped round a cylinder, and cards
 * that face away show the back of the image: a mirrored, slightly darker
 * version. By default the section stays pinned while you scroll through it.
 *
 * Pure CSS 3D transforms: no WebGL, no dependencies besides React.
 * Respects reduced motion (follows the scroll instantly, no easing).
 */

export interface HelixImage {
  src: string
  alt?: string
}

export interface HelixScrollGalleryProps {
  /** Pictures for the cards. They repeat round the spiral. */
  images: HelixImage[]
  /** Keep the gallery on screen while scrolling through it. */
  pin?: boolean
  /** How long it stays pinned, in vh (100 = one screen). Only with `pin`. */
  scrollLength?: number
  /** Height of the box when `pin` is off (any CSS size). */
  height?: number | string
  /** Full turns over the whole scroll. */
  spins?: number
  /** Turn direction while scrolling down. */
  direction?: "left" | "right"
  /** "spiral" = cards travel along the spiral, "spin" = it only turns in place. */
  travel?: "spiral" | "spin"
  /** Cards in one turn of the spiral (3 or more). */
  cardsPerTurn?: number
  /** Spiral width in % of the screen (capped on wide screens so cards stay in proportion). */
  radius?: number
  /** Space between cards (0 = touching, 0.8 = very spread out). */
  cardGap?: number
  /** Card height ÷ width (1 = square, 1.5 = tall). */
  cardRatio?: number
  /** How steeply the spiral climbs. */
  rise?: number
  /** Lean the whole spiral sideways, in degrees. */
  tilt?: number
  /** Rounded corners in px. */
  corners?: number
  /** How much darker the mirrored backs are (0–1). */
  mirrorDim?: number
  /** Camera distance in px: lower = stronger 3D. */
  perspective?: number
  /** How quickly it catches up with the scroll (0.02 = floaty, 1 = instant). */
  smoothing?: number
  /** Bend each card round the spiral. */
  curved?: boolean
  /** Cards lean with the spiral's slope. */
  cardLean?: boolean
  /** Soft fade into the background at the top and bottom. */
  edgeFade?: boolean
  /** Any CSS colour or theme variable, e.g. "#0A0A0A" or "var(--background)". */
  background?: string
  /** Accessible name of the gallery. */
  label?: string
  className?: string
  style?: React.CSSProperties
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

// Live "prefers-reduced-motion" value (updates if the user changes it).
function useReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReduced(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])
  return reduced
}

export function HelixScrollGallery({
  images,
  pin = true,
  scrollLength = 400,
  height = 600,
  spins = 1.5,
  direction = "left",
  travel = "spiral",
  cardsPerTurn = 7,
  radius = 42,
  cardGap = 0.25,
  cardRatio = 1.15,
  rise = 0.45,
  tilt = 0,
  corners = 10,
  mirrorDim = 0.35,
  perspective = 1600,
  smoothing = 0.12,
  curved = true,
  cardLean = true,
  edgeFade = true,
  background = "#0A0A0A",
  label = "Image gallery",
  className = "",
  style,
}: HelixScrollGalleryProps) {
  const reduceMotion = useReducedMotion()
  const hostRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const helixRef = useRef<HTMLDivElement>(null)
  const items = (images || []).filter((p) => p && p.src)
  const itemsKey = items.map((p) => p.src).join("|")

  // Stage size, so the spiral fits any screen.
  const [size, setSize] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const read = () => {
      const r = el.getBoundingClientRect()
      const w = Math.round(r.width)
      const h = Math.round(r.height)
      if (w > 0 && h > 0) setSize((s) => (Math.abs(s.w - w) > 1 || Math.abs(s.h - h) > 1 ? { w, h } : s))
    }
    read()
    if (typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // ---- Geometry and card slices (rebuilt only when size or settings change) ----
  const built = useMemo(() => {
    const { w, h } = size
    if (!w || !h || !items.length) return null
    const perTurn = Math.max(3, Math.round(cardsPerTurn))
    const gap = clamp(cardGap, 0, 0.8)
    const stepRad = (Math.PI * 2) / perTurn
    const stepDeg = 360 / perTurn
    const base = Math.min(w, h * 1.3)
    // Wide on phones; on short, wide screens the size is capped so cards stay in proportion.
    const maxR = (h * 0.26) / (stepRad * (1 - gap) * cardRatio)
    const R = Math.max(60, Math.min(base * (radius / 100), maxR))
    const cardW = R * stepRad * (1 - gap)
    const cardH = cardW * cardRatio
    const pitch = Math.max(4, cardH * rise)
    const skewDeg = cardLean ? (Math.atan(pitch / (R * stepRad)) * 180) / Math.PI : 0
    const dirSign = direction === "right" ? 1 : -1
    const screw = travel !== "spin"
    const totalRot = spins * 360 * dirSign
    const travelCards = screw ? Math.ceil(Math.abs(totalRot / stepDeg)) : 0
    const diag = Math.hypot(w, h) / 2 + cardH * 1.5
    const startIdx = -Math.ceil(diag / pitch) - (screw && totalRot > 0 ? travelCards : 0)
    const endIdx = Math.ceil(diag / pitch) + (screw && totalRot < 0 ? travelCards : 0)
    const count = Math.min(160, endIdx - startIdx + 1)
    const slices = curved ? 6 : 1
    const sliceRad = cardW / R / slices
    // Each slice is a chord of the circle; it overlaps its neighbours by 2px to hide seams.
    const sliceTrue = curved ? 2 * R * Math.sin(sliceRad / 2) : cardW
    const ov = curved ? 2 : 0
    const sliceW = sliceTrue + ov * 2
    const imgW = sliceTrue * slices
    const cr = corners
    const dim = clamp(mirrorDim, 0, 1)

    const nodes: React.ReactNode[] = []
    for (let n = 0; n < count; n++) {
      const i = startIdx + n
      const angle = i * stepDeg
      const y = i * pitch
      const item = items[((i % items.length) + items.length) % items.length]
      for (let k = 0; k < slices; k++) {
        const off = ((k + 0.5 - slices / 2) * sliceRad * 180) / Math.PI
        const first = k === 0
        const last = k === slices - 1
        const rad = `${first ? cr : 0}px ${last ? cr : 0}px ${last ? cr : 0}px ${first ? cr : 0}px`
        const radB = `${last ? cr : 0}px ${first ? cr : 0}px ${first ? cr : 0}px ${last ? cr : 0}px`
        const ty = y + (cardLean ? (off / stepDeg) * pitch : 0)
        const face = (
          <img
            src={item.src}
            alt=""
            draggable={false}
            decoding="async"
            className="pointer-events-none absolute top-0 block max-w-none select-none object-cover"
            style={{ left: ov - k * sliceTrue, width: imgW, height: cardH }}
          />
        )
        nodes.push(
          <div
            key={n + "-" + k}
            className="absolute [transform-style:preserve-3d]"
            style={{
              left: -sliceW / 2,
              top: -cardH / 2,
              width: sliceW,
              height: cardH,
              transform: `translateY(${ty}px) rotateY(${angle + off}deg) translateZ(${R}px) skewY(${skewDeg}deg)`,
            }}
          >
            {/* Front: the image as uploaded */}
            <div
              className="absolute inset-0 overflow-hidden bg-neutral-900 [backface-visibility:hidden]"
              style={{ borderRadius: rad }}
            >
              {face}
            </div>
            {/* Back: the same image seen from behind = the mirror version, slightly darker */}
            <div
              className="absolute inset-0 overflow-hidden bg-neutral-900 [backface-visibility:hidden] [transform:rotateY(180deg)]"
              style={{ borderRadius: radB }}
            >
              <div className="absolute inset-0 -scale-x-100">
                {face}
                {dim > 0 && <div className="absolute inset-0 bg-black" style={{ opacity: dim }} />}
              </div>
            </div>
          </div>
        )
      }
    }
    return { nodes, geo: { totalRot, screw, stepDeg, pitch } }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.w, size.h, itemsKey, cardsPerTurn, cardGap, cardRatio, radius, rise, cardLean, direction, travel, spins, curved, corners, mirrorDim])

  // ---- Scroll → turn ----
  const geoRef = useRef(built ? built.geo : null)
  geoRef.current = built ? built.geo : null
  const settingsRef = useRef({ pin, tilt, smoothing, reduceMotion })
  settingsRef.current = { pin, tilt, smoothing, reduceMotion }
  const curRef = useRef(-1) // smoothed progress 0–1 (-1 = not set yet)
  const targetRef = useRef(0.5)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let raf = 0
    let inView = true

    const read = () => {
      const r = host.getBoundingClientRect()
      const vh = window.innerHeight
      if (settingsRef.current.pin) {
        const dist = r.height - vh
        return dist > 0 ? clamp(-r.top / dist, 0, 1) : 0.5
      }
      return clamp((vh - r.top) / (vh + r.height), 0, 1)
    }
    const apply = (p: number) => {
      const g = geoRef.current
      const el = helixRef.current
      if (!g || !el) return
      const rot = (p - 0.5) * g.totalRot
      const ty = g.screw ? (rot / g.stepDeg) * g.pitch : 0
      el.style.transform = `rotateZ(${settingsRef.current.tilt}deg) translateY(${ty}px) rotateY(${rot}deg)`
    }
    const tick = () => {
      raf = 0
      const s = settingsRef.current
      const k = s.reduceMotion ? 1 : clamp(s.smoothing, 0.02, 1)
      const t = targetRef.current
      let c = curRef.current
      c = c < 0 ? t : c + (t - c) * (1 - Math.pow(1 - k, 1.5))
      if (Math.abs(t - c) < 0.00005) c = t
      curRef.current = c
      apply(c)
      if (c !== t) raf = requestAnimationFrame(tick)
    }
    const onScroll = () => {
      if (!inView) return
      targetRef.current = read()
      if (!raf) raf = requestAnimationFrame(tick)
    }

    // Only do work while the gallery is on screen.
    let io: IntersectionObserver | null = null
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(([e]) => {
        inView = e.isIntersecting
        if (inView) onScroll()
      })
      io.observe(host)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    // First position straight away, without easing.
    targetRef.current = read()
    curRef.current = -1
    tick()
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      if (io) io.disconnect()
      if (raf) cancelAnimationFrame(raf)
    }
  }, [built])

  const hostHeight = pin ? `${Math.max(100, scrollLength)}vh` : typeof height === "number" ? `${height}px` : height

  return (
    <section
      ref={hostRef}
      aria-label={label}
      className={"relative block w-full " + className}
      style={{ height: hostHeight, background, ...style }}
    >
      <div
        ref={stageRef}
        className={"left-0 top-0 w-full overflow-hidden [contain:paint] " + (pin ? "sticky h-svh" : "absolute h-full")}
        style={{ background, perspective: `${perspective}px` }}
      >
        <div
          ref={helixRef}
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 h-0 w-0 [transform-style:preserve-3d]"
        >
          {built ? built.nodes : null}
        </div>
        {edgeFade && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-[18%]"
              style={{ background: `linear-gradient(${background}, transparent)` }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[18%]"
              style={{ background: `linear-gradient(transparent, ${background})` }}
            />
          </>
        )}
        {/* Screen readers get the list of pictures once. */}
        <ul className="sr-only">
          {items.map((p, i) => (
            <li key={i}>
              <img src={p.src} alt={p.alt || ""} loading="lazy" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default HelixScrollGallery
