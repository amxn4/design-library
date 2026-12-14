"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { FocusEvent, KeyboardEvent, PointerEvent } from "react"
import { motion, useReducedMotion } from "framer-motion"
import type { TargetAndTransition, Transition } from "framer-motion"
import { Pause, Play } from "lucide-react"
import { cn } from "@/lib/utils"

/** Screen Shuffle: product screenshots held in a fanned stack that steps up and to
 *  the right, each window tilted a little further round. The front window swings
 *  out and tucks in at the back while the rest step forward. Rear windows shrink,
 *  blur and fade toward the page, so the depth reads in light and dark. A screen
 *  without an image gets a themed skeleton window instead. */

export type ScreenShuffleScreen = {
  /** Stable key for the screen. */
  id: string
  /** Shown in the window's title pill and in the caption. */
  title: string
  /** Caption line under the title, clamped to two lines. */
  description?: string
  /** Screenshot URL. Without it (or if it fails) the window shows a themed skeleton. */
  image?: string
  /** Alt text for the screenshot. Falls back to the title. */
  alt?: string
}

export type ScreenShuffleProps = {
  screens: ScreenShuffleScreen[]
  /** Milliseconds each screen stays in front while auto-advancing. Defaults to 2600. */
  interval?: number
  /** Auto-advance through the screens. Never runs under prefers-reduced-motion. */
  autoPlay?: boolean
  /** Screen in front on first render. */
  defaultIndex?: number
  /** Called with the front screen's index whenever it changes. */
  onIndexChange?: (index: number) => void
  /** Accessible name for the carousel. */
  label?: string
  className?: string
}

const EASE = [0.16, 1, 0.3, 1] as const
const SWING_EASE = [0.4, 0, 0.2, 1] as const
const DEPTH = 5 // windows drawn in the stack; any extra wait hidden at the back
// The fan: on a 360px window each slot steps 26px right and 20px up, shrinks 5.5%
// and turns 1.2deg about a point 60% down the window. The front window is 84% of the
// stage, which leaves exactly the room the four rear windows fan out into.
const SX = 7.2 // per-slot x step, % of the window width
const SY = 8.1 // per-slot y step, % of the window height
const LIFT = 2.3 // per-slot drop of the whole fan, % of the window height, to centre it
const SHRINK = 0.055 // per-slot scale step
const TILT = 1.2 // per-slot rotation, degrees, centred on the middle window
const BLUR = 0.7 // per-slot blur, px
const FADE = 0.14 // per-slot fade toward the page background
const FRONT_S = 0.8 // a window arriving at the front
const STEP_S = 0.7 // every other window stepping along
const SWING_S = 0.8
const DOT = 24 // dot button size, px (WCAG 2.5.8 target size)

const mod = (a: number, n: number) => ((a % n) + n) % n
const tint = (color: string, pct: number) => `color-mix(in oklab, ${color} ${pct}%, transparent)`
const ink = (pct: number) => tint("var(--foreground)", pct)

type Pose = { x: number; y: number; scale: number; rotate: number; blur: number }

function poseFor(slot: number, spread: number): Pose {
  const s = Math.min(slot, DEPTH - 1)
  return {
    x: s * SX, // the front window sits flush left, in line with the caption
    y: -50 + LIFT * spread - s * SY, // centre the whole fan, not just the front window
    scale: 1 - s * SHRINK,
    rotate: (s - spread / 2) * TILT,
    blur: s * BLUR,
  }
}

// where a window swings to on its way round the stack: just right of and below `p`
const swing = (p: Pose): Pose => ({ ...p, x: p.x + 16, y: p.y + 5, scale: p.scale * 0.95, rotate: p.rotate + 5 })

const target = (p: Pose) => ({
  x: `${p.x}%`,
  y: `${p.y}%`,
  scale: p.scale,
  rotate: p.rotate,
  filter: `blur(${p.blur.toFixed(2)}px)`,
})

export default function ScreenShuffle({
  screens,
  interval = 2600,
  autoPlay = true,
  defaultIndex = 0,
  onIndexChange,
  label = "Product screenshots",
  className,
}: ScreenShuffleProps) {
  const reduced = useReducedMotion() ?? false
  const n = screens.length
  const [nav, setNav] = useState(() => ({ step: defaultIndex, from: defaultIndex }))
  const [userPaused, setUserPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [status, setStatus] = useState<Record<string, "loaded" | "error">>({})
  const fillRef = useRef<HTMLSpanElement>(null)
  const runRef = useRef<Animation | null>(null)
  const swipeRef = useRef<{ x: number; moved: boolean } | null>(null)

  const index = n ? mod(nav.step, n) : 0
  const autoplay = autoPlay && !reduced && n > 1 && interval > 0
  const paused = userPaused || hovered || focused

  const go = useCallback((d: number) => {
    if (d) setNav((v) => ({ step: v.step + d, from: v.step }))
  }, [])
  const goTo = (i: number) => go(i - index)

  const mark = useCallback((src: string, s: "loaded" | "error") => {
    setStatus((m) => (m[src] === s ? m : { ...m, [src]: s }))
  }, [])

  // the progress fill in the active dot is the timer: when it finishes, advance
  useEffect(() => {
    const el = fillRef.current
    if (!autoplay || !el || typeof el.animate !== "function") return
    const run = el.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
      duration: interval,
      easing: "linear",
      fill: "forwards",
    })
    run.onfinish = () => go(1)
    runRef.current = run
    return () => {
      run.onfinish = null
      run.cancel()
      runRef.current = null
    }
  }, [autoplay, interval, nav.step, go])

  // hover, keyboard focus or the pause button hold the fill where it is
  useEffect(() => {
    const run = runRef.current
    if (!run) return
    if (paused) run.pause()
    else run.play()
  }, [paused, autoplay, interval, nav.step])

  const reported = useRef(index)
  const onChangeRef = useRef(onIndexChange)
  useEffect(() => {
    onChangeRef.current = onIndexChange
  })
  useEffect(() => {
    if (reported.current === index) return
    reported.current = index
    onChangeRef.current?.(index)
  }, [index])

  if (!n) return null

  const current = screens[index]
  const spread = Math.min(n, DEPTH) - 1
  const d = nav.step - nav.from
  const controlsWidth = n * DOT + 8 + (autoplay ? DOT + 4 : 0)

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (n < 2) return
    const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, Home: -index, End: n - 1 - index }
    if (!(e.key in moves)) return
    e.preventDefault()
    go(moves[e.key])
  }
  const onFocus = (e: FocusEvent<HTMLElement>) => {
    try {
      if (e.target.matches(":focus-visible")) setFocused(true)
    } catch {
      setFocused(true)
    }
  }
  const onBlur = (e: FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false)
  }
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const s = swipeRef.current
    if (!s) return
    const dx = e.clientX - s.x
    if (Math.abs(dx) > 40 && n > 1) {
      s.moved = true
      go(dx < 0 ? 1 : -1)
    }
  }
  const onStackClick = () => {
    const swiped = swipeRef.current?.moved
    swipeRef.current = null
    if (!swiped && n > 1) go(1)
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onBlur={onBlur}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
      className={cn("w-full max-w-[428px]", className)}
    >
      <div
        role="group"
        aria-roledescription="slide"
        aria-label={`${index + 1} of ${n}`}
        tabIndex={0}
        onClick={onStackClick}
        onPointerDown={(e) => {
          swipeRef.current = { x: e.clientX, moved: false }
        }}
        onPointerUp={onPointerUp}
        className={cn(
          "relative aspect-[15/11] w-full touch-pan-y select-none rounded-xl",
          "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          n > 1 && "cursor-pointer",
        )}
      >
        {screens.map((screen, i) => {
          const slot = mod(i - nav.step, n)
          const prev = mod(i - nav.from, n)
          const front = slot === 0
          const to = poseFor(slot, spread)
          const z = n - slot
          const opacity = slot < DEPTH ? 1 : 0
          const wraps = !reduced && d !== 0 && (d > 0 ? slot > prev : slot < prev)

          let animate: TargetAndTransition
          let transition: Transition
          if (wraps) {
            // tuck (front to back) or pull (back to front): the window takes its new layer
            // at once, so a tucked window slips straight behind the stack, arcs out to the
            // right and settles at the back; a pulled one arcs in over the top
            const a = target(swing(d > 0 ? poseFor(prev, spread) : to))
            const b = target(to)
            animate = {
              x: [null, a.x, b.x],
              y: [null, a.y, b.y],
              scale: [null, a.scale, b.scale],
              rotate: [null, a.rotate, b.rotate],
              filter: [null, a.filter, b.filter],
              opacity: [null, 1, opacity],
              zIndex: z,
            }
            transition = {
              duration: SWING_S,
              times: [0, 0.42, 1],
              ease: [SWING_EASE, EASE],
              zIndex: { duration: 0 },
            }
          } else {
            animate = { ...target(to), opacity, zIndex: z }
            transition = reduced
              ? { duration: 0 }
              : front
                ? { duration: FRONT_S, ease: EASE, zIndex: { duration: 0 } }
                : { duration: STEP_S, ease: EASE, delay: d > 0 ? 0.08 : 0, zIndex: { duration: 0 } }
          }

          const src = screen.image && status[screen.image] !== "error" ? screen.image : undefined
          const loaded = !!src && status[src] === "loaded"

          return (
            <motion.div
              key={screen.id}
              aria-hidden={front ? undefined : true}
              initial={false}
              animate={animate}
              transition={transition}
              style={{ transformOrigin: "50% 60%" }}
              className="@container absolute left-0 top-1/2 aspect-[1495/1024] w-[84%] overflow-hidden rounded-xl border border-foreground/[0.04] bg-background"
            >
              <motion.div
                initial={false}
                animate={{ opacity: 1 - Math.min(slot, DEPTH - 1) * FADE }}
                transition={reduced ? { duration: 0 } : { duration: STEP_S, ease: EASE }}
                className="flex h-full flex-col bg-card"
              >
                {/* 6cqw of chrome leaves a 16:10 opening, so a 16:10 screenshot shows whole */}
                <div className="grid h-[6cqw] shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-foreground/[0.07] px-[3.2cqw]">
                  <div className="flex gap-[1.6cqw]">
                    {[20, 12, 12].map((pct, k) => (
                      <span key={k} className="size-[1.6cqw] rounded-full" style={{ background: ink(pct) }} />
                    ))}
                  </div>
                  <div className="flex h-[3.6cqw] w-[36cqw] min-w-0 items-center justify-center rounded-full border border-foreground/[0.07] px-[1.6cqw]">
                    <motion.span
                      initial={false}
                      animate={front ? { visibility: "visible", filter: "blur(0px)" } : { visibility: "hidden", filter: "blur(3px)" }}
                      transition={reduced || !front ? { duration: 0 } : { duration: 0.3, delay: 0.55 }}
                      className="truncate text-[clamp(8px,2cqw,10.5px)] font-medium leading-none text-muted-foreground"
                    >
                      {screen.title}
                    </motion.span>
                  </div>
                </div>
                <div className="relative min-h-0 flex-1 overflow-hidden">
                  <SkeletonScreen index={i} />
                  {src && (
                    <img
                      src={src}
                      alt={screen.alt ?? screen.title}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      ref={(el) => {
                        if (el && el.complete && el.naturalWidth > 0) mark(src, "loaded")
                      }}
                      onLoad={() => mark(src, "loaded")}
                      onError={() => mark(src, "error")}
                      className={cn(
                        "absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500",
                        loaded ? "opacity-100" : "opacity-0",
                      )}
                    />
                  )}
                </div>
              </motion.div>
            </motion.div>
          )
        })}
      </div>

      <div className="relative mt-3">
        <div aria-live={autoplay && !paused ? "off" : "polite"} aria-atomic="true">
          <motion.div
            key={current.id}
            initial={reduced ? false : { filter: "blur(3px)", y: 4 }}
            animate={{ filter: "blur(0px)", y: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <p
              title={current.title}
              style={{ paddingRight: n > 1 ? controlsWidth + 12 : 0 }}
              className="truncate text-[13px] font-medium leading-6 text-foreground"
            >
              {current.title}
            </p>
            <p title={current.description} className="line-clamp-2 h-[33px] text-[12px] leading-snug text-muted-foreground">
              {current.description}
            </p>
          </motion.div>
        </div>

        {n > 1 && (
          <div className="absolute right-0 top-0 flex h-6 items-center">
            <div role="group" aria-label="Choose a screen" className="flex items-center">
              {screens.map((screen, i) => {
                const on = i === index
                return (
                  <button
                    key={screen.id}
                    type="button"
                    aria-label={`Show ${screen.title}`}
                    aria-current={on ? "true" : undefined}
                    onClick={() => goTo(i)}
                    className={cn(
                      "group/dot flex h-6 shrink-0 cursor-pointer items-center justify-center rounded-full transition-[width] duration-300",
                      "outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      on ? "w-8" : "w-6",
                    )}
                  >
                    <span
                      className={cn(
                        "relative block h-1.5 overflow-hidden rounded-full transition-[width,background-color] duration-300",
                        on ? "w-5" : "w-1.5 bg-muted-foreground/45 group-hover/dot:bg-muted-foreground",
                      )}
                      style={on ? { background: ink(16) } : undefined}
                    >
                      {on && (
                        <span
                          ref={fillRef}
                          className="absolute inset-0 origin-left rounded-full bg-foreground"
                          style={{ transform: autoplay ? "scaleX(0)" : "scaleX(1)" }}
                        />
                      )}
                    </span>
                  </button>
                )
              })}
            </div>
            {autoplay && (
              <button
                type="button"
                aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
                onClick={() => setUserPaused((p) => !p)}
                className="ml-1 flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                {userPaused ? (
                  <Play aria-hidden className="size-3" fill="currentColor" />
                ) : (
                  <Pause aria-hidden className="size-3" fill="currentColor" />
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

/** Themed stand-in window: sidebar, KPI tiles, an accent chart and table rows,
 *  all from theme tokens so it follows light and dark. */
function SkeletonScreen({ index }: { index: number }) {
  const accent = `var(--chart-${(index % 5) + 1})`
  const { line, area } = wave(index)
  return (
    <div aria-hidden className="absolute inset-0 flex bg-card">
      <div className="flex w-[21%] flex-col gap-[1.6cqw] border-r border-foreground/[0.07] p-[2.2cqw]">
        <span className="mb-[1.2cqw] h-[1.8cqw] w-[55%] rounded-full" style={{ background: ink(22) }} />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <span
            key={k}
            className="h-[1.3cqw] rounded-full"
            style={{
              width: `${58 + ((k * 17 + index * 11) % 34)}%`,
              background: k === index % 6 ? tint(accent, 75) : ink(11),
            }}
          />
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-[2cqw] p-[2.6cqw]">
        <div className="flex items-center justify-between">
          <span className="h-[1.7cqw] w-[32%] rounded-full" style={{ background: ink(20) }} />
          <span className="h-[2.4cqw] w-[16%] rounded-full" style={{ background: ink(9) }} />
        </div>
        <div className="grid grid-cols-3 gap-[1.6cqw]">
          {[0, 1, 2].map((k) => (
            <div key={k} className="flex flex-col gap-[1cqw] rounded-[1cqw] border border-foreground/[0.07] p-[1.6cqw]">
              <span className="h-[1cqw] w-1/2 rounded-full" style={{ background: ink(12) }} />
              <span className="h-[2cqw] w-3/4 rounded-full" style={{ background: k === 0 ? accent : ink(22) }} />
            </div>
          ))}
        </div>
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-[1cqw] border border-foreground/[0.07]">
          <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <path d={area} fill={tint(accent, 16)} />
            <path d={line} fill="none" stroke={accent} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <div className="flex flex-col">
          {[0, 1, 2].map((k) => (
            <div key={k} className="flex h-[3cqw] items-center gap-[1.4cqw] border-t border-foreground/[0.07]">
              <span className="size-[1.6cqw] rounded-full" style={{ background: ink(14) }} />
              <span className="h-[1.1cqw] rounded-full" style={{ width: `${22 + ((k * 13 + index * 7) % 14)}%`, background: ink(16) }} />
              <span className="ml-auto h-[1.1cqw] w-[14%] rounded-full" style={{ background: ink(11) }} />
              <span className="h-[1.1cqw] w-[9%] rounded-full" style={{ background: tint(accent, 60) }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// a gently rising line, different per screen, in a 100 x 40 box
function wave(seed: number) {
  const pts: string[] = []
  for (let k = 0; k <= 20; k++) {
    const y = 31 - k * 0.75 - Math.sin(k * 0.9 + seed * 1.7) * 2.6 - Math.sin(k * 0.37 + seed) * 3.6
    pts.push(`${k * 5},${y.toFixed(1)}`)
  }
  const line = `M${pts.join(" L")}`
  return { line, area: `${line} L100,40 L0,40 Z` }
}

export { ScreenShuffle as Component }
