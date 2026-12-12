"use client"

// The brand home's first screen (homes.tsx): the brand's pictures pinned up loose around the headline, the
// things in use, the workshop and the cloth up close, with one note in the theme's band color. The board moves
// with the pointer, each picture at its own depth; point at one and it straightens up and says what it is.
// Scroll and the board tidies itself into the store's rooms: every picture flies to its cell in a grid and its
// name comes up. The loose board is laid out by CSS (board-css.ts), so it stands before the script runs; with
// reduced motion the pictures stand in a plain grid under the headline, and the script does nothing.
import Link from "next/link"
import { useEffect, useRef, type CSSProperties } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { photo } from "./assets"
import { HOME_BRAND } from "./data"
import { to } from "./site"
import { PRIMARY, WRAP } from "./styles"

/** Where a picture sits on the loose board: its middle in % of the board, its width in % of the board's width,
 *  its turn in degrees and how far it moves with the pointer. Null leaves it off a phone's board. */
type Spot = [x: number, y: number, w: number, turn: number, depth: number]

/** The board's places, in the order of HOME_BRAND.board.items: the shape of the picture (width / height), its
 *  spot on a wide screen and on a phone. Eight pictures fill the tidy grid (four by two; two by three on a phone). */
const SPOTS: { ratio: number; wide: Spot; phone: Spot | null }[] = [
  { ratio: 1.5, wide: [84, 15, 21, 3, 0.9], phone: [69, 11, 50, 3, 0.9] },
  { ratio: 0.75, wide: [12, 31, 14, -5, 0.6], phone: [17, 21, 30, -5, 0.6] },
  { ratio: 1.5, wide: [27, 75, 21, 4, 1], phone: [28, 79, 46, 4, 1] },
  { ratio: 1, wide: [90, 62, 12, -6, 0.5], phone: [81, 73, 30, -6, 0.5] },
  { ratio: 1.5, wide: [68, 79, 18, -3, 0.8], phone: [23, 96, 40, -3, 0.7] },
  { ratio: 1, wide: [45, 84, 11, 6, 0.7], phone: null },
  { ratio: 1.5, wide: [38, 12, 15, -4, 0.4], phone: null },
  { ratio: 0.8, wide: [8, 72, 12, 5, 0.7], phone: [79, 94, 32, 5, 0.7] },
]

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const span = (p: number, from: number, until: number) => clamp((p - from) / (until - from))
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

type Rect = { x: number; y: number; w: number; h: number }

const ITEMS = HOME_BRAND.board.items.slice(0, SPOTS.length)

export function BrandBoard({ base }: { base: string }) {
  const h = HOME_BRAND
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const tiles = useRef<(HTMLAnchorElement | null)[]>([])

  useEffect(() => {
    const el = root.current
    const st = stage.current
    const gr = grid.current
    // With reduced motion the board is a plain grid, laid out by CSS alone.
    if (!el || !st || !gr || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let loose: (Rect & { turn: number; depth: number })[] = []
    let tidy: Rect[] = []
    const aim = { x: 0, y: 0 }
    const now = { x: 0, y: 0 }
    let frame = 0

    const measure = () => {
      const phone = innerWidth < 768
      const W = st.clientWidth
      const H = st.clientHeight
      const s = st.getBoundingClientRect()
      loose = ITEMS.map((_, i) => {
        const spot = SPOTS[i]
        const [x, y, w, turn, depth] = (phone ? spot.phone : spot.wide) ?? [50, 50, 10, 0, 0]
        const pw = (w / 100) * W
        const ph = pw / spot.ratio
        return { x: (x / 100) * W - pw / 2, y: (y / 100) * H - ph / 2, w: pw, h: ph, turn, depth }
      })
      tidy = (Array.from(gr.children) as HTMLElement[]).map((c) => {
        const r = c.getBoundingClientRect()
        return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height }
      })
    }

    const paint = () => {
      const r = el.getBoundingClientRect()
      const p = clamp(-r.top / Math.max(1, r.height - innerHeight))
      const t = ease(span(p, 0.1, 0.78))
      const head = 1 - span(p, 0.03, 0.26)
      el.style.setProperty("--tidy", t.toFixed(3))
      el.style.setProperty("--head", String(head))
      // A faded headline and a hidden title can't be clicked or tabbed to.
      el.toggleAttribute("data-gone", head < 0.02)
      el.toggleAttribute("data-tidy", t > 0.66)
      ITEMS.forEach((_, i) => {
        const a = tiles.current[i]
        const from = loose[i]
        const into = tidy[i]
        if (!a || !from || !into) return
        const drift = (1 - t) * from.depth * 26
        const x = mix(from.x, into.x, t) + now.x * drift
        const y = mix(from.y, into.y, t) + now.y * drift
        const turn = mix(from.turn, 0, t)
        a.style.width = `${mix(from.w, into.w, t)}px`
        a.style.height = `${mix(from.h, into.h, t)}px`
        a.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${turn}deg)`
        a.style.setProperty("--tilt", `${turn}deg`)
      })
    }

    // The pointer drift eases in over a few frames; scrolling and resizing paint at once.
    const drift = () => {
      frame = 0
      now.x += (aim.x - now.x) * 0.08
      now.y += (aim.y - now.y) * 0.08
      paint()
      if (Math.abs(aim.x - now.x) + Math.abs(aim.y - now.y) > 0.002) frame = requestAnimationFrame(drift)
    }
    const point = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      aim.x = (e.clientX / innerWidth - 0.5) * 2
      aim.y = (e.clientY / innerHeight - 0.5) * 2
      frame ||= requestAnimationFrame(drift)
    }
    const fit = () => {
      measure()
      paint()
    }
    fit()
    // From here the script places the pictures (the CSS spots step aside).
    el.dataset.placed = ""
    addEventListener("scroll", paint, { passive: true })
    addEventListener("resize", fit)
    addEventListener("pointermove", point, { passive: true })
    void document.fonts?.ready.then(fit)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener("scroll", paint)
      removeEventListener("resize", fit)
      removeEventListener("pointermove", point)
    }
  }, [])

  return (
    <section ref={root} aria-labelledby="ec-hero" className="ec-board">
      <div ref={stage} className="ec-board-stage">
        <div className="ec-board-head">
          <h1 id="ec-hero" className="ec-rise dc-h mx-auto max-w-[12em] text-[clamp(2.5rem,5.6vw,5.2rem)] leading-[0.98]">
            {h.hero.title}
          </h1>
          <p className="ec-rise mx-auto mt-4 max-w-[30em] text-[17px] text-muted-foreground sm:text-[18px]" style={{ animationDelay: "90ms" }}>
            {h.hero.text}
          </p>
          <div className="ec-rise mt-6 flex flex-wrap items-center justify-center gap-x-7 gap-y-3" style={{ animationDelay: "160ms" }}>
            <Button nativeButton={false} render={<Link href={to(base, h.hero.href)} />} className={cn(PRIMARY, "h-12 px-6 text-[16px]")}>
              {h.hero.cta}
            </Button>
            <Link href={to(base, h.hero.linkHref)} className="text-[16px] underline underline-offset-4 hover:no-underline">
              {h.hero.link}
            </Link>
          </div>
        </div>

        <div className={cn(WRAP, "ec-board-title")}>
          <h2 className="dc-h text-[clamp(1.6rem,2.6vw,2.2rem)] leading-tight">{h.board.title}</h2>
          <Link href={to(base, h.board.href)} className="text-[15px] underline underline-offset-4 hover:no-underline">
            {h.board.link}
          </Link>
        </div>
        <div ref={grid} className={cn(WRAP, "ec-board-grid")} aria-hidden="true">
          {ITEMS.map((it, i) => (
            <span key={it.label} data-phone={SPOTS[i].phone ? undefined : "off"} />
          ))}
        </div>

        {ITEMS.map((it, i) => {
          const { ratio, wide, phone } = SPOTS[i]
          const spot = {
            "--r": ratio,
            "--wx": wide[0],
            "--wy": wide[1],
            "--ww": wide[2],
            "--wt": wide[3],
            ...(phone && { "--px": phone[0], "--py": phone[1], "--pw": phone[2], "--pt": phone[3] }),
          } as CSSProperties
          return (
            <Link
              key={it.label}
              ref={(a) => {
                tiles.current[i] = a
              }}
              href={to(base, it.href)}
              aria-label={it.note ? undefined : it.label}
              className="ec-board-tile"
              style={spot}
              data-phone={phone ? undefined : "off"}
              data-note={it.note ? "" : undefined}
            >
              <span className="ec-board-in" style={{ animationDelay: `${120 + i * 60}ms` }}>
                {it.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo(it.photo)} alt="" loading="eager" decoding="async" style={{ objectPosition: it.pos }} />
                ) : (
                  <span className="ec-board-note dc-band dc-h">{it.note}</span>
                )}
                <span className="ec-board-label">{it.label}</span>
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
