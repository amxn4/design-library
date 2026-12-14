"use client"

import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react"
import Lenis from "lenis"

/**
 * Harbour House landing page: a complete scroll-driven property page in one component,
 * with the same motion as the DEVOPS showcase it comes from.
 *
 * 1. Layered hero. Sky, title, villa and two halves of the foreground planting sit on
 *    separate planes in one 16:9 box. Scrolling crossfades every plane from an unlit
 *    golden-hour version to a lit dusk version; the title sinks behind the roofline and
 *    the planting parts outward. Portrait phones load a dedicated 9:16 layer set.
 * 2. Statement. Headings rise word by word from a mask; the statement brightens word by
 *    word as it is read; small copy fades up.
 * 3. Rooms. Vertical scroll drives a pinned horizontal gallery; each photograph grows
 *    from 0.88 to full size and its caption rises as it crosses the screen. A "View"
 *    cursor ring follows the pointer, and a lightbox opens each room.
 * 4. Walkthrough. The scroll scrubs a film from the corridor to the pool terrace.
 * 5. Close. The house from the water, opening from an inset, with the call to action.
 *
 * Smooth scrolling uses Lenis. Everything else is one progress value per section written
 * on requestAnimationFrame, with CSS doing the drawing. Reduced motion shows still
 * compositions with no pinned scroll, no smoothing, and never loads the walkthrough film.
 */

const DEFAULT_ASSET_BASE = "https://automateflows-previews.vercel.app/devops-showcase/assets/"

export interface HarbourRoom {
  name: string
  note: string
  /** File name in img/gallery/ without -landscape.webp / -portrait.webp, or a full URL. */
  image: string
  alt: string
}

const DEFAULT_ROOMS: HarbourRoom[] = [
  { name: "Arrival", note: "Lit path and pivot door", image: "hh-entry", alt: "Timber pivot door at the end of a lit travertine path beside a reflecting rill and monstera planting" },
  { name: "Hall", note: "Travertine and timber", image: "hh-hall", alt: "Entrance hall of travertine and timber opening through glass to the harbour at sunset" },
  { name: "Kitchen", note: "Open to the pool", image: "hh-kitchen", alt: "Kitchen with a travertine island and pendant lights, the glass wall open to the infinity pool" },
  { name: "Primary suite", note: "Sunset over the bay", image: "hh-suite", alt: "Primary suite with a low bed and sheer curtain, sunset over the harbour through the glass" },
  { name: "Bath", note: "Stone, brass and planting", image: "hh-bath", alt: "Carved stone bath before a glass wall onto palms, ferns and the harbour at sunset" },
  { name: "Pool terrace", note: "The edge of the bay", image: "hh-terrace", alt: "Travertine terrace with two loungers beside the infinity pool, the harbour at sunset beyond" },
]

export interface HarbourHouseLandingProps {
  brand?: string
  title?: string
  closingLine?: string
  location?: string
  statement?: string
  body?: string
  roomsTitle?: string
  rooms?: HarbourRoom[]
  walkTitle?: string
  walkBody?: string
  closeTitle?: string
  /** Primary call to action, used in the header, hero, statement and close. */
  ctaLabel?: string
  /** A purchase URL. Leave blank to show an availability notice instead. */
  ctaHref?: string
  /** Pinned hero scroll length, in viewport heights (2 to 5). */
  heroLength?: number
  /** How far the foreground planting parts, 0 to 2 (1 = default). */
  foliageSpread?: number
  /** Lenis smooth scrolling (off under reduced motion either way). */
  smoothScroll?: boolean
  /** Base URL of the asset folder (img/scene, img/gallery, img, video). */
  assetBase?: string
  /** Small print in the footer. */
  footnote?: string
  className?: string
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Calls fn(el, rect) for an element on every scroll and resize frame. */
function useScrollFrame<T extends HTMLElement>(ref: RefObject<T | null>, fn: (el: T, r: DOMRect) => void) {
  const cb = useRef(fn)
  cb.current = fn
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let frame = 0
    const update = () => {
      frame = 0
      cb.current(el, el.getBoundingClientRect())
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    motion.addEventListener("change", request)
    window.addEventListener("scroll", request, { passive: true })
    window.addEventListener("resize", request)
    return () => {
      motion.removeEventListener("change", request)
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener("scroll", request)
      window.removeEventListener("resize", request)
    }
  }, [ref])
}

/** Pinned-section progress: 0 when the section's top meets the viewport top, 1 when its bottom does. */
const pinnedProgress = (r: DOMRect) => {
  if (prefersReduced()) return 1
  const travel = r.height - window.innerHeight
  return travel > 0 ? clamp01(-r.top / travel) : 0
}

/** Adds .is-in once the element reaches `start` (fraction of viewport height from the top). */
function useEnter<T extends HTMLElement>(ref: RefObject<T | null>, start = 0.88) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefersReduced() || !("IntersectionObserver" in window)) {
      el.classList.add("is-in")
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add("is-in")
            io.disconnect()
          }
        })
      },
      { rootMargin: `0px 0px -${Math.round((1 - start) * 100)}% 0px` },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, start])
}

/** A heading whose words rise out of a mask on enter (the site's data-split). */
function RiseWords({ as: Tag = "h2", text, className, id }: { as?: "h1" | "h2" | "p" | "span"; text: string; className?: string; id?: string }) {
  const ref = useRef<HTMLElement>(null)
  useEnter(ref)
  const words = text.split(" ")
  return (
    <Tag ref={ref as never} id={id} className={["hl-rise", className].filter(Boolean).join(" ")} aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="hl-mask" aria-hidden="true">
            <span className="hl-word" style={{ "--i": i } as CSSProperties}>{w}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  )
}

/** A block that fades up 53px on enter (the site's data-fade). */
function FadeUp({ children, className, delay = 0, as: Tag = "div" }: { children: ReactNode; className?: string; delay?: number; as?: "div" | "p" | "span" }) {
  const ref = useRef<HTMLElement>(null)
  useEnter(ref, 0.9)
  return (
    <Tag ref={ref as never} className={["hl-fade", className].filter(Boolean).join(" ")} style={{ "--d": `${delay}s` } as CSSProperties}>
      {children}
    </Tag>
  )
}

/** Words brighten from 0.16 to 1 between "top 78%" and "bottom 42%" (the site's data-words). */
function ReadWords({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const words = text.split(" ")
  useScrollFrame(ref, (el, r) => {
    const vh = window.innerHeight
    const p = prefersReduced() ? 1 : clamp01((vh * 0.78 - r.top) / (vh * 0.36 + r.height))
    el.style.setProperty("--rp", p.toFixed(4))
  })
  const total = 1 + 0.1 * (words.length - 1)
  return (
    <p ref={ref} className={["hl-read", className].filter(Boolean).join(" ")} style={{ "--rt": total } as CSSProperties} aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span aria-hidden="true" style={{ "--i": i } as CSSProperties}>{w}</span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </p>
  )
}

/** A full-bleed frame that opens from an inset as its section travels up (the site's data-open). */
function useOpen<T extends HTMLElement>(ref: RefObject<T | null>) {
  useScrollFrame(ref, (el, r) => {
    const vh = window.innerHeight
    const q = prefersReduced() ? 1 : clamp01((vh - r.top) / vh)
    el.style.setProperty("--op", q.toFixed(4))
  })
}

function Layer({ base, name, day }: { base: string; name: string; day?: boolean }) {
  const s = `${base}img/scene/`
  return (
    <picture className={day ? "hl-day" : undefined}>
      <source media="(max-width: 820px) and (orientation: portrait)" srcSet={`${s}harbour-m-${name}.webp`} />
      <source media="(max-width: 1100px)" srcSet={`${s}harbour-${name}-1600.webp`} />
      <img src={`${s}harbour-${name}-2560.webp`} alt="" decoding="async" draggable={false} />
    </picture>
  )
}

const roomSrc = (base: string, image: string, kind: "landscape" | "portrait") =>
  /^https?:\/\//.test(image) ? image : `${base}img/gallery/${image}-${kind}.webp`

export function HarbourHouseLanding({
  brand = "Harbour House",
  title = "Harbour House",
  closingLine = "As the sun leaves the bay, the house takes over.",
  location = "Westshore",
  statement = "A house of stone and glass at the edge of the bay, made for the hour the light goes.",
  body = "One long room of travertine and glass, set so close to the water that the bay is never out of sight. In the evening it is lit from within and the pool edge runs out into the harbour.",
  roomsTitle = "Inside, the view follows you",
  rooms = DEFAULT_ROOMS,
  walkTitle = "From the corridor to the water's edge",
  walkBody = "Down the long hall, past the kitchen and out onto the terrace.",
  closeTitle = "See it at dusk",
  ctaLabel = "Full template",
  ctaHref = "",
  heroLength = 3.3,
  foliageSpread = 1,
  smoothScroll = true,
  assetBase = DEFAULT_ASSET_BASE,
  footnote = "Sample render. Images and film are generated visualisations.",
  className,
}: HarbourHouseLandingProps) {
  const infoRef = useRef<HTMLDialogElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const statementRef = useRef<HTMLElement>(null)
  const roomsRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const walkRef = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const closeRef = useRef<HTMLElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)
  const [active, setActive] = useState(0)
  const [filmReady, setFilmReady] = useState(false)
  const [reduced, setReduced] = useState(prefersReduced)

  // Motion is on unless the visitor asks for less; CSS hides pre-animation states only under .hl-motion.
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const apply = () => {
      root.classList.toggle("hl-motion", !mq.matches)
      setReduced(mq.matches)
    }
    apply()
    mq.addEventListener("change", apply)
    return () => mq.removeEventListener("change", apply)
  }, [])

  // Smooth scrolling, as on the showcase (Lenis 1.2s).
  useEffect(() => {
    if (!smoothScroll || reduced) return
    const lenis = new Lenis({ duration: 1.2, smoothWheel: true, syncTouch: true, touchMultiplier: 1.5, anchors: true })
    let raf = 0
    const loop = (t: number) => {
      lenis.raf(t)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
    }
  }, [smoothScroll, reduced])

  // Header: dark over the light sections, hides on scroll down, returns on scroll up.
  useEffect(() => {
    const head = headRef.current
    if (!head) return
    let lastY = window.scrollY
    let frame = 0
    const update = () => {
      frame = 0
      const y = window.scrollY
      const light = [statementRef.current, roomsRef.current].some((el) => {
        if (!el) return false
        const r = el.getBoundingClientRect()
        return r.top <= 40 && r.bottom > 40
      })
      head.classList.toggle("is-light", light)
      if (y < 120) head.classList.remove("is-hidden")
      else if (y > lastY + 6 && y > window.innerHeight * 0.6) head.classList.add("is-hidden")
      else if (y < lastY - 6) head.classList.remove("is-hidden")
      lastY = y
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", request, { passive: true })
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener("scroll", request)
    }
  }, [])

  // 1. Hero
  useScrollFrame(heroRef, (el, r) => el.style.setProperty("--p", pinnedProgress(r).toFixed(4)))

  // 3. Rooms: the track travels by its overflow; each card grows and its caption rises.
  const measure = useCallback(() => {
    const track = trackRef.current
    const section = roomsRef.current
    if (!track || !section) return
    const overflow = Math.max(0, track.scrollWidth - window.innerWidth)
    section.style.setProperty("--hl-overflow", `${overflow}px`)
    section.style.setProperty("--hl-rooms-length", `${Math.max(100, (overflow / window.innerHeight) * 100 + 100)}vh`)
  }, [])
  useEffect(() => {
    measure()
    window.addEventListener("resize", measure)
    const imgs = trackRef.current?.querySelectorAll("img") ?? []
    imgs.forEach((img) => img.addEventListener("load", measure))
    return () => {
      window.removeEventListener("resize", measure)
      imgs.forEach((img) => img.removeEventListener("load", measure))
    }
  }, [measure, rooms, reduced])
  useScrollFrame(roomsRef, (el, r) => {
    el.style.setProperty("--p", pinnedProgress(r).toFixed(4))
    const track = trackRef.current
    if (!track) return
    const vw = window.innerWidth
    const pinned = window.matchMedia("(min-width: 768px)").matches && !prefersReduced()
    track.querySelectorAll<HTMLElement>(".hl-room").forEach((card) => {
      if (!pinned) {
        card.style.setProperty("--cs", "1")
        card.style.setProperty("--cc", "1")
        return
      }
      const left = card.getBoundingClientRect().left / vw
      // frame: "left 90%" -> "left 35%"; caption: "left 85%" -> "left 45%"
      card.style.setProperty("--cs", clamp01((0.9 - left) / 0.55).toFixed(4))
      card.style.setProperty("--cc", clamp01((0.85 - left) / 0.4).toFixed(4))
    })
  })

  // 4. Walkthrough: the scroll scrubs the film. Not loaded under reduced motion or save-data.
  const target = useRef(0)
  const shown = useRef(0)
  const easing = useRef(0)
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData)
    if (reduced || saveData) return
    const phone = window.matchMedia("(max-width: 767px)").matches
    v.src = `${assetBase}video/${phone ? "harbour-walk-m" : "harbour-walk"}.mp4`
    v.preload = "auto"
    const ready = () => setFilmReady(true)
    v.addEventListener("loadeddata", ready, { once: true })
    return () => {
      v.removeEventListener("loadeddata", ready)
      if (easing.current) cancelAnimationFrame(easing.current)
      easing.current = 0
      v.removeAttribute("src")
      v.load()
      setFilmReady(false)
    }
  }, [assetBase, reduced])
  useScrollFrame(walkRef, (el, r) => {
    const p = pinnedProgress(r)
    el.style.setProperty("--p", p.toFixed(4))
    target.current = p
    const step = () => {
      easing.current = 0
      const v = videoRef.current
      if (!v || !v.duration) return
      shown.current += (target.current - shown.current) * 0.22
      const t = shown.current * (v.duration - 0.05)
      if (Math.abs(v.currentTime - t) > 0.02) v.currentTime = t
      if (Math.abs(target.current - shown.current) > 0.001) easing.current = requestAnimationFrame(step)
    }
    if (!easing.current) easing.current = requestAnimationFrame(step)
  })

  // 5. The closing frame opens from an inset.
  useOpen(closeRef)

  // Cursor ring with a label, desktop pointers only (the site's data-cursor).
  useEffect(() => {
    const tip = cursorRef.current
    const root = rootRef.current
    if (!tip || !root) return
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || reduced) return
    const label = tip.querySelector<HTMLElement>(".hl-cursor-label span")
    let x = 0, y = 0, tx = 0, ty = 0, on = false, raf = 0
    const loop = () => {
      x += (tx - x) * 0.2
      y += (ty - y) * 0.2
      tip.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
      raf = on || Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5 ? requestAnimationFrame(loop) : 0
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop) }
    const move = (e: PointerEvent) => { tx = e.clientX; ty = e.clientY; kick() }
    const over = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-hl-cursor]")
      if (t && !on) {
        if (label) label.textContent = t.dataset.hlCursor ?? ""
        x = tx = e.clientX
        y = ty = e.clientY
        on = true
        tip.classList.add("is-on")
        kick()
      } else if (!t && on) {
        on = false
        tip.classList.remove("is-on")
      }
    }
    window.addEventListener("pointermove", move, { passive: true })
    root.addEventListener("pointerover", over)
    root.addEventListener("pointerout", over)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("pointermove", move)
      root.removeEventListener("pointerover", over)
      root.removeEventListener("pointerout", over)
      tip.classList.remove("is-on")
    }
  }, [reduced])

  // Lightbox
  const open = (i: number, opener: HTMLElement) => {
    openerRef.current = opener
    setActive(i)
    cursorRef.current?.classList.remove("is-on")
    dialogRef.current?.showModal()
  }
  const close = () => dialogRef.current?.close()
  const go = useCallback((d: number) => setActive((i) => (i + d + rooms.length) % rooms.length), [rooms.length])
  useEffect(() => {
    const dlg = dialogRef.current
    if (!dlg) return
    const onKey = (e: KeyboardEvent) => {
      if (!dlg.open) return
      if (e.key === "ArrowRight") go(1)
      if (e.key === "ArrowLeft") go(-1)
    }
    const onClose = () => openerRef.current?.focus()
    window.addEventListener("keydown", onKey)
    dlg.addEventListener("close", onClose)
    return () => {
      window.removeEventListener("keydown", onKey)
      dlg.removeEventListener("close", onClose)
    }
  }, [go])

  const length = Math.min(5, Math.max(2, heroLength))
  const spread = Math.min(2, Math.max(0, foliageSpread))
  const room = rooms[active] ?? rooms[0]
  const templateAction = (className: string) => ctaHref.trim() ? (
    <a className={className} href={ctaHref} target="_blank" rel="noopener noreferrer">{ctaLabel}</a>
  ) : (
    <button type="button" className={className} aria-haspopup="dialog" onClick={() => infoRef.current?.showModal()}>
      {ctaLabel}
    </button>
  )

  return (
    <div
      ref={rootRef}
      className={["hl bg-background text-foreground", className].filter(Boolean).join(" ")}
      style={{ "--hl-length": `${length * 100}vh`, "--hl-spread": spread } as CSSProperties}
    >
      <style>{CSS}</style>

      <header ref={headRef} className="hl-head">
        <a className="hl-mark" href="#hl-top">{brand}</a>
        {templateAction("hl-head-cta")}
      </header>

      {/* 1. Hero */}
      <section id="hl-top" ref={heroRef} className="hl-hero" aria-label={`${title}, from golden hour into dusk`}>
        <div className="hl-stage">
          <div className="hl-plane hl-sky" aria-hidden="true">
            <Layer base={assetBase} name="sky-dusk" />
            <Layer base={assetBase} name="sky-golden" day />
          </div>
          <h1 className="hl-title">{title}</h1>
          <div className="hl-plane hl-villa" aria-hidden="true">
            <Layer base={assetBase} name="villa-dusk" />
            <Layer base={assetBase} name="villa-day" day />
          </div>
          <div className="hl-plane hl-fg-l" aria-hidden="true">
            <Layer base={assetBase} name="fg-dusk" />
            <Layer base={assetBase} name="fg-day" day />
          </div>
          <div className="hl-plane hl-fg-r" aria-hidden="true">
            <Layer base={assetBase} name="fg-dusk" />
            <Layer base={assetBase} name="fg-day" day />
          </div>
          <div className="hl-shade-top" aria-hidden="true" />
          <div className="hl-shade" aria-hidden="true" />
          <div className="hl-after">
            <p>{closingLine}</p>
            <div className="hl-after-side">
              <span className="hl-eyebrow">{location}</span>
              {templateAction("hl-btn hl-btn--light")}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Statement */}
      <section ref={statementRef} className="hl-statement">
        <FadeUp as="p" className="hl-eyebrow hl-eyebrow--ink">The house</FadeUp>
        <ReadWords className="hl-statement-text" text={statement} />
        <div className="hl-statement-foot">
          <FadeUp as="p" className="text-muted-foreground">{body}</FadeUp>
          <FadeUp delay={0.1}>
            {templateAction("hl-link")}
          </FadeUp>
        </div>
      </section>

      {/* 3. Rooms */}
      <section ref={roomsRef} className="hl-rooms bg-muted" aria-labelledby="hl-rooms-title">
        <div className="hl-rooms-stage">
          <RiseWords id="hl-rooms-title" className="hl-h2" text={roomsTitle} />
          <div ref={trackRef} className="hl-track" role="list" data-lenis-prevent-horizontal="">
            {rooms.map((r, i) => (
              <button
                key={r.name}
                type="button"
                role="listitem"
                className="hl-room"
                data-hl-cursor="View"
                aria-label={`Open ${r.name} photograph`}
                onClick={(e) => open(i, e.currentTarget)}
              >
                <span className="hl-room-frame">
                  <picture>
                    <source media="(max-width: 767px)" srcSet={roomSrc(assetBase, r.image, "portrait")} />
                    <img src={roomSrc(assetBase, r.image, "landscape")} alt={r.alt} width={1600} height={900} loading="lazy" decoding="async" />
                  </picture>
                </span>
                <span className="hl-room-cap text-muted-foreground">
                  <b className="text-foreground">{r.name}</b>
                  <span>{r.note}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Walkthrough */}
      <section ref={walkRef} className="hl-walk" aria-label="Walkthrough from the corridor to the pool terrace">
        <div className="hl-walk-stage">
          <img src={`${assetBase}img/harbour-walk-poster.webp`} alt="Long corridor with a slatted timber wall and a glass wall onto planting, leading toward the kitchen" loading="lazy" />
          <video ref={videoRef} muted playsInline aria-hidden="true" tabIndex={-1} className={filmReady ? "is-ready" : undefined} />
          <div className="hl-walk-shade" aria-hidden="true" />
          <div className="hl-walk-copy">
            <p className="hl-eyebrow">Walk through</p>
            <RiseWords className="hl-h2" text={walkTitle} />
            <p>{walkBody}</p>
          </div>
        </div>
      </section>

      {/* 5. Close */}
      <section ref={closeRef} className="hl-close" aria-labelledby="hl-close-title">
        <span className="hl-open" aria-hidden="true">
          <span className="hl-open-media">
            <img src={`${assetBase}img/harbour-water-2200.webp`} alt="" loading="lazy" />
          </span>
        </span>
        <div className="hl-close-shade" aria-hidden="true" />
        <div className="hl-close-inner">
          <FadeUp as="p" className="hl-eyebrow">Private viewings</FadeUp>
          <RiseWords id="hl-close-title" className="hl-h1" text={closeTitle} />
          <FadeUp delay={0.15}>
            {templateAction("hl-btn hl-btn--light")}
          </FadeUp>
        </div>
        <footer className="hl-foot">
          <span>{brand}</span>
          <span>{footnote}</span>
        </footer>
      </section>

      <div ref={cursorRef} className="hl-cursor" aria-hidden="true">
        <span className="hl-cursor-ring" />
        <span className="hl-cursor-label"><span>View</span></span>
      </div>

      {!ctaHref.trim() && (
        <dialog ref={infoRef} className="hl-template" aria-labelledby="hl-template-title" data-lenis-prevent="">
          <p className="hl-eyebrow">{brand} · $89.99</p>
          <h2 id="hl-template-title" className="hl-h2">Full template coming soon</h2>
          <p>The six-page website includes the homepage, a project gallery, three residences and a contact page. It will be available on 21st after review.</p>
          <button type="button" className="hl-btn hl-btn--ghost" onClick={() => infoRef.current?.close()}>Back to {brand}</button>
        </dialog>
      )}

      <dialog ref={dialogRef} className="hl-lightbox" aria-label={`${room?.name ?? ""} photograph`}>
        <div className="hl-lb-bar">
          <button type="button" className="hl-btn hl-btn--ghost" onClick={close}>Close</button>
        </div>
        {room ? (
          <picture className="hl-lb-figure">
            <source media="(max-width: 767px)" srcSet={roomSrc(assetBase, room.image, "portrait")} />
            <img src={roomSrc(assetBase, room.image, "landscape")} alt={room.alt} />
          </picture>
        ) : null}
        <div className="hl-lb-foot">
          <button type="button" className="hl-btn hl-btn--ghost" onClick={() => go(-1)}>Previous</button>
          <p>{room?.name} · Sample render</p>
          <button type="button" className="hl-btn hl-btn--ghost" onClick={() => go(1)}>Next</button>
        </div>
      </dialog>
    </div>
  )
}

const SERIF = `"Newsreader", "Iowan Old Style", "Times New Roman", serif`
const OUT = "cubic-bezier(0.25, 1, 0.5, 1)"
const IN_OUT = "cubic-bezier(0.75, 0, 0.25, 1)"

const CSS = `
@import url("https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,300..500&display=swap");
html.lenis, html.lenis body { height: auto; }
.lenis.lenis-smooth { scroll-behavior: auto !important; }
.hl { --ink-on: #fbf8f4; --dusk-ink: #211a19; position: relative; }
.hl a { color: inherit; }

/* Header */
.hl-head { position: fixed; z-index: 40; inset: 0 0 auto 0; display: flex; justify-content: space-between; align-items: center;
  padding: clamp(14px, 2vw, 24px) clamp(16px, 3vw, 44px); color: var(--ink-on); pointer-events: none;
  background: linear-gradient(180deg, rgba(20,16,15,.35), rgba(20,16,15,0)); text-shadow: 0 1px 10px rgba(20,16,15,.5);
  transition: color .3s ease, background-color .3s ease, transform .6s ${OUT}; }
.hl-head > * { pointer-events: auto; }
.hl-head.is-light { color: var(--color-foreground, #211a19); text-shadow: none;
  background: color-mix(in oklab, var(--color-background, #f9f4ee) 88%, transparent); backdrop-filter: blur(8px); }
.hl-head.is-hidden { transform: translateY(-110%); }
.hl-motion .hl-head { animation: hl-head-in 1s ${OUT} .5s both; }
@keyframes hl-head-in { from { opacity: 0; translate: 0 -12px; } to { opacity: 1; translate: 0 0; } }
.hl-mark { font-family: ${SERIF}; font-size: 1.3rem; text-decoration: none; }
.hl-head-cta { font-size: .74rem; letter-spacing: .14em; text-transform: uppercase; text-decoration: none; padding: 10px 2px;
  border-bottom: 1px solid color-mix(in oklab, currentColor 45%, transparent); }

/* Type */
.hl-eyebrow { margin: 0; font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; }
.hl-eyebrow--ink { color: var(--color-muted-foreground, #74695f); }
.hl-h1, .hl-h2 { font-family: ${SERIF}; font-weight: 300; letter-spacing: -.025em; margin: 0; }
.hl-h1 { display: block; font-size: clamp(2.8rem, 1.6rem + 5vw, 6.4rem); line-height: .96; }
.hl-h2 { font-size: clamp(2.1rem, 1.4rem + 2.8vw, 4.2rem); line-height: 1; }
.hl-btn { display: inline-block; padding: .9rem 1.5rem; border-radius: 999px; text-decoration: none; cursor: pointer;
  font-family: inherit; font-weight: 500; font-size: .78rem; line-height: 1; letter-spacing: .12em; text-transform: uppercase; border: 1px solid transparent; }
.hl-btn--light { background: var(--ink-on); color: var(--dusk-ink) !important; }
.hl-btn--ghost { background: transparent; color: var(--ink-on); border-color: color-mix(in oklab, var(--ink-on) 55%, transparent); }
.hl a:focus-visible, .hl button:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }

/* Rise (data-split): words come up out of a mask on enter */
.hl-mask { display: inline-block; overflow: hidden; vertical-align: top; padding-bottom: .14em; margin-bottom: -.14em; }
.hl-word { display: inline-block; }
.hl-motion .hl-rise .hl-word { transform: translateY(135%); transition: transform 1.2s ${OUT}; transition-delay: calc(var(--i, 0) * .04s); }
.hl-motion .hl-rise.is-in .hl-word { transform: none; }

/* Fade (data-fade): 53px up, 1.2s */
.hl-motion .hl-fade { opacity: 0; transform: translateY(53px); transition: opacity 1.2s ${OUT}, transform 1.2s ${OUT}; transition-delay: var(--d, 0s); }
.hl-motion .hl-fade.is-in { opacity: 1; transform: none; }

/* Read (data-words): each word brightens 0.16 -> 1 as the paragraph is read */
.hl-read span { opacity: clamp(.16, calc(.16 + .84 * (var(--rp, 1) * var(--rt, 1) - var(--i, 0) * .1)), 1); }

/* Open (data-open): full-bleed frame opens from an inset as it arrives */
.hl-open { position: absolute; inset: 0; display: block; overflow: hidden;
  clip-path: inset(calc((1 - var(--op, 1)) * var(--hl-inset, 10%))); }
.hl-open-media { position: absolute; inset: 0; display: block; transform: scale(calc(1.2 - var(--op, 1) * .2)); transform-origin: 50% 50%; }
.hl-open-media img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }

/* 1. Hero */
.hl-hero { position: relative; height: var(--hl-length, 330vh); --p: 0; --day: clamp(0, calc((0.64 - var(--p)) / 0.46), 1); }
.hl-stage { position: sticky; top: 0; height: 100vh; height: 100svh; overflow: clip; background: #c9b9a4; }
.hl-plane { position: absolute; left: 50%; top: 50%; width: max(100vw, 177.78svh); height: max(100svh, 56.25vw);
  transform: translate(-50%, -50%) var(--move, scale(1)); transform-origin: var(--origin, 50% 50%); will-change: transform; pointer-events: none; }
.hl-plane picture, .hl-plane img { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.hl-plane img { object-fit: cover; user-select: none; }
.hl-plane .hl-day { opacity: var(--day); }
.hl-sky { z-index: 1; --move: translateY(calc(var(--p) * -1.6%)) scale(calc(1.02 + var(--p) * 0.015)); }
.hl-villa { z-index: 3; --origin: 40% 62%; --move: translateY(calc(var(--p) * -3.2%)) scale(calc(1 + var(--p) * 0.05)); }
.hl-fg-l { z-index: 4; clip-path: inset(0 50% 0 0); --origin: 0% 100%;
  --move: translate(calc(var(--p) * var(--hl-spread) * -9%), calc(var(--p) * 4%)) scale(calc(1 + var(--p) * 0.2)); }
.hl-fg-r { z-index: 4; clip-path: inset(0 0 0 50%); --origin: 100% 0%;
  --move: translate(calc(var(--p) * var(--hl-spread) * 9%), calc(var(--p) * -5%)) scale(calc(1 + var(--p) * 0.2)); }
.hl-title { position: absolute; z-index: 2; left: 0; right: 0; margin: 0; top: clamp(58px, 8svh, 100px); padding: 0 5vw;
  text-align: center; font-family: ${SERIF}; font-weight: 300; letter-spacing: -.03em; line-height: .92;
  font-size: clamp(2.8rem, 0.9rem + 4.4vw, 6.2rem);
  color: color-mix(in oklab, var(--dusk-ink) calc(var(--day) * 100%), var(--ink-on));
  transform: translateY(calc(var(--p) * 46svh)); }
.hl-motion .hl-stage .hl-plane img { animation: hl-settle 2.2s ${OUT} both; }
@keyframes hl-settle { from { scale: 1.08; } to { scale: 1; } }
.hl-motion .hl-title { animation: hl-title-in 1.4s ${OUT} .3s both; }
@keyframes hl-title-in { from { opacity: 0; translate: 0 40px; } to { opacity: 1; translate: 0 0; } }
.hl-shade-top { position: absolute; inset: 0 0 auto 0; height: 22svh; z-index: 5; pointer-events: none;
  background: linear-gradient(180deg, rgba(33,26,25,.3), rgba(33,26,25,0)); }
.hl-shade { position: absolute; inset: auto 0 0 0; height: 46svh; z-index: 5; pointer-events: none;
  background: linear-gradient(0deg, rgba(33,26,25,.72), rgba(33,26,25,0)); opacity: clamp(0, calc((var(--p) - 0.6) * 3), 1); }
.hl-after { position: absolute; z-index: 6; left: clamp(16px, 3vw, 44px); right: clamp(16px, 3vw, 44px); bottom: clamp(28px, 7svh, 84px);
  display: flex; justify-content: space-between; align-items: flex-end; gap: 2rem; color: var(--ink-on);
  opacity: clamp(0, calc((var(--p) - 0.68) * 4), 1); transform: translateY(calc((1 - clamp(0, calc((var(--p) - 0.68) * 4), 1)) * 24px)); }
.hl-after p { margin: 0; max-width: 24ch; font-family: ${SERIF}; font-weight: 300; line-height: 1.12; font-size: clamp(1.5rem, 1.1rem + 1.2vw, 2.1rem); }
.hl-after-side { display: flex; align-items: center; gap: 1.25rem; flex-wrap: wrap; justify-content: flex-end; }

/* 2. Statement */
.hl-statement { display: grid; grid-template-columns: repeat(12, 1fr); gap: clamp(16px, 2.2vw, 32px);
  padding: clamp(96px, 12vw, 180px) clamp(16px, 3vw, 44px); max-width: 1440px; margin: 0 auto; }
.hl-statement > .hl-eyebrow { grid-column: 1 / span 3; padding-top: .9em; }
.hl-statement-text { grid-column: 4 / span 8; margin: 0; font-family: ${SERIF}; font-weight: 300; letter-spacing: -.015em;
  font-size: clamp(1.7rem, 3.3vw, 3.2rem); line-height: 1.12; }
.hl-statement-foot { grid-column: 4 / span 8; display: flex; flex-wrap: wrap; gap: 28px 56px; align-items: end; justify-content: space-between; margin-top: clamp(40px, 6vw, 80px); }
.hl-statement-foot p { margin: 0; max-width: 46ch; line-height: 1.6; }
.hl-link { display: inline-block; font-size: .78rem; letter-spacing: .14em; text-transform: uppercase; text-decoration: none; padding-bottom: 6px; border-bottom: 1px solid currentColor; }

/* 3. Rooms: pinned horizontal track on tablets and up, native swipe on phones */
.hl-rooms { position: relative; height: var(--hl-rooms-length, 260vh); --p: 0; }
.hl-rooms-stage { position: sticky; top: 0; height: 100vh; height: 100svh; overflow: clip; display: flex; flex-direction: column; justify-content: center; gap: clamp(24px, 4vh, 48px); }
.hl-rooms .hl-h2 { padding: 0 clamp(16px, 3vw, 44px); }
.hl-track { display: flex; gap: clamp(16px, 2.2vw, 32px); padding: 0 clamp(16px, 3vw, 44px); width: max-content;
  transform: translateX(calc(var(--p) * var(--hl-overflow, 0px) * -1)); will-change: transform; }
.hl-room { all: unset; cursor: zoom-in; flex: 0 0 auto; width: clamp(300px, 46vw, 720px); display: flex; flex-direction: column; gap: .8rem; }
.hl-room:nth-child(even) { width: clamp(260px, 34vw, 540px); }
.hl-room-frame { display: block; aspect-ratio: 16 / 9; overflow: hidden; transform: scale(calc(.88 + var(--cs, 1) * .12)); transform-origin: 50% 50%; }
.hl-room:nth-child(even) .hl-room-frame { aspect-ratio: 4 / 5; max-height: 56svh; }
.hl-room-frame picture, .hl-room-frame img { display: block; width: 100%; height: 100%; object-fit: cover; }
.hl-room-frame img { transform: scale(1.001); transition: transform .8s ${OUT}; }
.hl-room:hover .hl-room-frame img { transform: scale(1.04); }
.hl-room-cap { display: flex; justify-content: space-between; gap: 2rem; font-size: .9rem;
  opacity: var(--cc, 1); transform: translateY(calc((1 - var(--cc, 1)) * 28px)); }
.hl-room-cap b { font-weight: 500; }
.hl-room:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }
@media (hover: hover) and (pointer: fine) { .hl-motion .hl-room { cursor: none; } }
@media (max-width: 767px) {
  .hl-rooms { height: auto; padding: 80px 0; }
  .hl-rooms-stage { position: relative; height: auto; }
  .hl-track { transform: none; width: auto; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 12px; }
  .hl-room, .hl-room:nth-child(even) { width: 78vw; scroll-snap-align: center; }
  .hl-room-frame, .hl-room:nth-child(even) .hl-room-frame { aspect-ratio: 4 / 5; max-height: none; transform: none; }
  .hl-room-cap { opacity: 1; transform: none; }
}

/* 4. Walkthrough */
.hl-walk { position: relative; height: 260vh; --p: 0; }
.hl-walk-stage { position: sticky; top: 0; height: 100vh; height: 100svh; overflow: clip; background: #211a19; color: var(--ink-on); }
.hl-walk-stage > img, .hl-walk-stage video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.hl-walk-stage video { opacity: 0; transition: opacity .4s ease; }
.hl-walk-stage video.is-ready { opacity: 1; }
.hl-walk-shade { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(33,26,25,.62) 0%, rgba(33,26,25,.1) 55%, rgba(33,26,25,0) 100%); }
.hl-walk-copy { position: absolute; left: clamp(16px, 3vw, 44px); bottom: clamp(40px, 10svh, 120px); max-width: 30rem; opacity: clamp(0, calc(var(--p) * 6), 1); }
.hl-walk-copy .hl-h2 { margin: .4em 0 .35em; }
.hl-walk-copy p:last-child { margin: 0; color: rgba(251,248,244,.82); line-height: 1.6; }


/* 5. Close */
.hl-close { position: relative; min-height: 100svh; display: grid; place-items: start center; color: var(--ink-on); overflow: clip; background: #211a19; }
.hl-close-shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(33,26,25,.55) 0%, rgba(33,26,25,.05) 48%, rgba(33,26,25,.5) 100%); }
.hl-close .hl-open-media img { object-position: 50% 62%; }
.hl-close-inner { position: relative; text-align: center; padding: clamp(110px, 18svh, 200px) clamp(16px, 3vw, 44px) 0; }
.hl-close-inner .hl-h1 { margin: .25em 0 .6em; }
.hl-foot { position: absolute; left: 0; right: 0; bottom: 0; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 1rem;
  padding: 18px clamp(16px, 3vw, 44px); font-size: .8rem; color: rgba(251,248,244,.72); }

/* Cursor ring (data-cursor) */
.hl-cursor { position: fixed; left: 0; top: 0; z-index: 60; width: 92px; height: 92px; pointer-events: none;
  opacity: 0; scale: .6; transition: opacity .4s ${IN_OUT}, scale .6s ${OUT}; }
.hl-cursor.is-on { opacity: 1; scale: 1; }
.hl-cursor-ring { position: absolute; inset: 0; border-radius: 50%; border: 1px solid rgba(251,248,244,.85);
  background: rgba(20,16,15,.28); backdrop-filter: blur(6px); }
.hl-cursor-label { position: absolute; inset: 0; display: grid; place-items: center; overflow: hidden; color: var(--ink-on);
  font-size: .68rem; letter-spacing: .14em; text-transform: uppercase; }
.hl-cursor-label span { transform: translateY(110%); transition: transform .8s ${OUT}; }
.hl-cursor.is-on .hl-cursor-label span { transform: none; }

/* Template availability */
.hl button.hl-head-cta, .hl button.hl-link { appearance: none; cursor: pointer; font-family: inherit; background: transparent; color: inherit; border-width: 0 0 1px; border-style: solid; }
.hl button.hl-link { padding: 0 0 6px; }
.hl-template { position: fixed; inset: 0; border: 0; margin: auto; width: min(490px, calc(100vw - 36px)); padding: clamp(26px, 4vw, 44px); background: #211a19; color: #fbf8f4; }
.hl-template::backdrop { background: rgb(12 10 8 / .58); backdrop-filter: blur(6px); }
.hl-template .hl-h2 { font-size: clamp(2.35rem, 6vw, 3.75rem); text-wrap: balance; margin: 24px 0 14px; }
.hl-template p:not(.hl-eyebrow) { line-height: 1.6; margin: 0 0 26px; color: #e3dcd4; }
.hl:has(dialog[open]) .hl-cursor { display: none; }

/* Lightbox */
.hl-lightbox { border: 0; padding: 0; width: 100vw; height: 100dvh; max-width: none; max-height: none; background: #14100f; color: var(--ink-on);
  display: none; grid-template-rows: auto 1fr auto; }
.hl-lightbox[open] { display: grid; }
.hl-lightbox::backdrop { background: rgba(20,16,15,.9); }
.hl-lb-bar { display: flex; justify-content: flex-end; padding: 14px clamp(16px, 3vw, 32px); }
.hl-lb-figure { display: grid; place-items: center; min-height: 0; padding: 0 clamp(16px, 5vw, 72px); }
.hl-lb-figure img { max-width: 100%; max-height: 100%; object-fit: contain; display: block; }
.hl-lb-foot { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 14px clamp(16px, 3vw, 32px); }
.hl-lb-foot p { margin: 0; font-size: .85rem; opacity: .8; }

/* Phones */
@media (max-width: 820px) {
  .hl { --hl-inset: 5%; }
  .hl-plane { top: auto; bottom: 0; width: min(250vw, 113.8svh); height: min(140.625vw, 64svh); transform: translate(-34%, 0) var(--move, scale(1)); }
  .hl-sky { --origin: 50% 46%; --move: translateY(calc(var(--p) * -1.2%)) scale(calc(2.5 + var(--p) * 0.03)); }
  .hl-title { font-size: clamp(2.6rem, 13vw, 4.2rem); transform: translateY(calc(var(--p) * 30svh)); }
  .hl-after { flex-direction: column; align-items: flex-start; gap: .9rem; }
  .hl-after-side { justify-content: flex-start; }
  .hl-statement > .hl-eyebrow, .hl-statement-text, .hl-statement-foot { grid-column: 1 / -1; }
}
@media (max-width: 820px) and (orientation: portrait) {
  .hl-plane { top: 50%; bottom: auto; width: max(100vw, 56.25svh); height: max(100svh, 177.78vw); transform: translate(-50%, -50%) var(--move, scale(1)); }
  .hl-sky { --origin: 50% 50%; --move: translateY(calc(var(--p) * -1.5%)) scale(calc(1.02 + var(--p) * 0.02)); }
  .hl-villa { --origin: 30% 62%; --move: translateY(calc(var(--p) * -2%)) scale(calc(1 + var(--p) * 0.05)); }
  .hl-fg-l { clip-path: none; --origin: 0% 100%; --move: translate(calc(var(--p) * var(--hl-spread) * -12%), calc(var(--p) * 4%)) scale(calc(1 + var(--p) * 0.18)); }
  .hl-fg-r { display: none; }
  .hl-title { top: clamp(68px, 13svh, 120px); }
}

/* Reduced motion: still compositions, no pinned scroll */
@media (prefers-reduced-motion: reduce) {
  .hl-hero, .hl-walk { height: auto; }
  .hl-stage, .hl-walk-stage { position: relative; }
  .hl-rooms { height: auto; padding: 80px 0; }
  .hl-rooms-stage { position: relative; height: auto; }
  .hl-track { transform: none; width: auto; overflow-x: auto; scroll-snap-type: x mandatory; }
  .hl-title { transform: none; color: var(--ink-on); }
  .hl-after, .hl-walk-copy { opacity: 1; transform: none; }
  .hl-room-frame img, .hl-head { transition: none; }
  .hl-cursor { display: none; }
}
`

export default HarbourHouseLanding
