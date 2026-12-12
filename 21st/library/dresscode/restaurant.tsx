"use client"

// Ordering ahead as a bakery box: a box on the theme's button color with round wells that fills while you watch. Press
// a pastry and it drops into the next well; press one in the box and it comes out and the rest close up. Four or six
// to a box. The sentence beside it says where and when it will be ready: the bakehouse and pickup time are the order
// bag's own (store.ts), so the box, the bag and checkout always agree, and the times still ahead today are read from
// that bakehouse's pickup times against the clock in Port Avery, in the browser only. On Morrow Bakehouse's home under
// the morning paper (whose notice "A box for pickup" links here), and at the top of its order-ahead page.
import { Plus, X } from "lucide-react"
import Link from "next/link"
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react"

import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

import { photo } from "./assets"
import { BRANDS, LOCATIONS, MENU_ITEMS } from "./data"
import { money, to } from "./site"
import { cart, cartDrawer, useCart } from "./store"
import { useFit, useNow, useReady, useReducedMotion, useReveal } from "./ui"

/** A crop of one photo that shows a single piece: the point to center (as a share of the photo) and how much of the
 *  photo's width the round well shows. Several crops per pastry, so two of the same in a box are not one picture. */
type Crop = { x: number; y: number; w: number }

const PIECES: { slug: string; short: string; crops: Crop[] }[] = [
  {
    slug: "butter-croissant",
    short: "Croissant",
    crops: [
      { x: 0.47, y: 0.6, w: 0.2 },
      { x: 0.66, y: 0.55, w: 0.2 },
      { x: 0.3, y: 0.62, w: 0.2 },
    ],
  },
  {
    slug: "pain-au-chocolat",
    short: "Pain au chocolat",
    crops: [
      { x: 0.38, y: 0.5, w: 0.25 },
      { x: 0.62, y: 0.53, w: 0.25 },
    ],
  },
  {
    slug: "cardamom-bun",
    short: "Cardamom bun",
    crops: [
      { x: 0.52, y: 0.64, w: 0.17 },
      { x: 0.29, y: 0.62, w: 0.17 },
      { x: 0.67, y: 0.74, w: 0.17 },
    ],
  },
  {
    slug: "focaccia-slice",
    short: "Focaccia",
    crops: [
      { x: 0.43, y: 0.56, w: 0.26 },
      { x: 0.64, y: 0.56, w: 0.26 },
    ],
  },
]

type Pastry = { slug: string; short: string; crops: Crop[]; name: string; price: number; photo: string }

const PASTRIES: Pastry[] = PIECES.map((p) => {
  const m = MENU_ITEMS.find((x) => x.slug === p.slug)!
  return { ...p, name: m.name, price: m.price, photo: m.photo! }
})
const pastryOf = (slug: string) => PASTRIES.find((p) => p.slug === slug)!

/** The box a first visit opens on: five of six, so the last well is there to fill. */
const HOUSE_BOX = ["butter-croissant", "cardamom-bun", "pain-au-chocolat", "butter-croissant", "focaccia-slice"]

type Piece = { id: number; slug: string; crop: number }

function houseBox(): Piece[] {
  const used: Record<string, number> = {}
  return HOUSE_BOX.map((slug, id) => {
    used[slug] = (used[slug] ?? -1) + 1
    return { id, slug, crop: used[slug] }
  })
}

const BAKEHOUSES = LOCATIONS.filter((l) => l.brand === "cafe")

/** "8:30 AM" to minutes since midnight. */
function minutesOf(label: string) {
  const m = label.match(/(\d+):(\d+)\s*(AM|PM)/i)
  if (!m) return 0
  let h = Number(m[1]) % 12
  if (m[3].toUpperCase() === "PM") h += 12
  return h * 60 + Number(m[2])
}

/** Pickup times still ahead today (twenty minutes' notice), else tomorrow's. */
function pickupFrom(ms: number, times: string[]) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: BRANDS.cafe.timezone, hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date(ms))
  const get = (k: string) => Number(parts.find((p) => p.type === k)?.value ?? "0")
  const now = (get("hour") % 24) * 60 + get("minute")
  const today = times.filter((t) => minutesOf(t) > now + 20)
  return today.length ? { day: "today" as const, times: today } : { day: "tomorrow" as const, times }
}

export function PastryBox({ base, page = false }: { base: string; page?: boolean }) {
  const now = useNow()
  const ready = useReady(90)
  const reduce = useReducedMotion()
  const { ref, state } = useReveal<HTMLElement>()
  const bag = useCart()
  const [size, setSize] = useState(6)
  const [pieces, setPieces] = useState<Piece[]>(houseBox)
  const [nextId, setNextId] = useState(HOUSE_BOX.length)

  const house = BAKEHOUSES.find((b) => b.slug === bag.locationSlug) ?? BAKEHOUSES[0]
  const pickup = useMemo(() => (now ? pickupFrom(now, house.pickupTimes) : null), [now, house])
  const at = pickup ? (pickup.times.includes(bag.pickupTime) ? bag.pickupTime : pickup.times[0]) : null
  const total = Math.round(pieces.reduce((n, p) => n + pastryOf(p.slug).price, 0) * 100) / 100
  const full = pieces.length >= size
  const reveal = page ? (ready || reduce ? undefined : "wait") : state === "idle" ? undefined : state

  // A pickup time already gone today (the bag's first default, or one left from an earlier visit) moves on to the
  // next one still ahead, so the box, the bag and checkout say the same time.
  useEffect(() => {
    if (at && bag.locationSlug === house.slug && at !== bag.pickupTime) cart.setPickupTime(at)
  }, [at, bag.locationSlug, bag.pickupTime, house.slug])

  // FLIP: where each piece stood before a change, so it glides to its new well instead of jumping.
  const wells = useRef<Record<number, HTMLElement | null>>({})
  const before = useRef<Record<number, DOMRect>>({})
  const record = () => {
    before.current = {}
    for (const [id, el] of Object.entries(wells.current)) if (el) before.current[Number(id)] = el.getBoundingClientRect()
  }
  useLayoutEffect(() => {
    const was = before.current
    before.current = {}
    if (reduce) return
    for (const [id, el] of Object.entries(wells.current)) {
      const from = was[Number(id)]
      if (!el || !from) continue
      const to = el.getBoundingClientRect()
      const dx = from.left - to.left
      const dy = from.top - to.top
      const s = from.width / to.width
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(s - 1) < 0.01) continue
      el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${s})` }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" })
    }
  }, [pieces, size, reduce])

  const add = (p: Pastry) => {
    if (full) return
    const used = pieces.filter((x) => x.slug === p.slug).length
    record()
    setPieces((ps) => [...ps, { id: nextId, slug: p.slug, crop: used % p.crops.length }])
    setNextId((n) => n + 1)
  }
  const remove = (id: number) => {
    const el = wells.current[id]
    const go = () => {
      record()
      setPieces((ps) => ps.filter((x) => x.id !== id))
    }
    if (!el || reduce) return go()
    el.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: "scale(0.4) rotate(16deg)", opacity: 0 },
      ],
      { duration: 240, easing: "ease-in", fill: "forwards" },
    ).onfinish = go
  }
  const resize = (n: number) => {
    record()
    setSize(n)
    setPieces((ps) => ps.slice(0, n))
  }
  /** The box goes into the order bag as its pastries, for this bakehouse and time, and the bag opens. */
  const order = () => {
    if (!pieces.length) return
    cart.setLocation(house.slug, at ?? undefined)
    const counts = new Map<string, number>()
    for (const p of pieces) counts.set(p.slug, (counts.get(p.slug) ?? 0) + 1)
    for (const [slug, n] of counts) {
      const p = pastryOf(slug)
      cart.add({ slug, name: p.name, price: p.price, photo: p.photo }, n)
    }
    cartDrawer.open()
  }

  const box = useRef<HTMLDivElement>(null)
  const ghost = useRef<HTMLDivElement>(null)
  const fit = useFit(box, ghost, 56, 176)
  const Heading = page ? "h1" : "h2"
  const id = page ? "rc-bx-page" : "rc-bx-home"

  return (
    <section ref={ref} className="rc-bx" data-page={page ? "" : undefined} data-reveal={reveal} aria-labelledby={id}>
      <div className="rc-bx-grid">
        <div className="rc-bx-copy" ref={box}>
          <p className="rc-bx-kicker">
            <i aria-hidden="true" />
            Order ahead · Three bakehouses in {BRANDS.cafe.city}
          </p>
          <Heading id={id} className="rc-bx-title" style={{ "--fit": `${fit}px` } as CSSProperties} aria-label="Fill a box.">
            <span className="rc-bx-line" style={{ "--n": 0 } as CSSProperties}>
              <span>Fill</span>
            </span>
            <span className="rc-bx-line" style={{ "--n": 1 } as CSSProperties}>
              <span>a box.</span>
            </span>
          </Heading>
          <div className="rc-bx-ghost" aria-hidden="true" ref={ghost}>
            <span>Fill</span>
            <span>a box.</span>
          </div>
          <p className="rc-bx-say">
            {size === 6 ? "Six" : "Four"} pieces from this morning&apos;s ovens, warm at{" "}
            <Select value={house.slug} onValueChange={(v) => v && cart.setLocation(String(v))} items={BAKEHOUSES.map((b) => ({ value: b.slug, label: b.name }))}>
              <SelectTrigger className="rc-bx-pick" aria-label="Bakehouse">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rc-bx-pop">
                {BAKEHOUSES.map((b) => (
                  <SelectItem key={b.slug} value={b.slug}>
                    {b.name} · {b.address}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>{" "}
            {pickup?.day === "tomorrow" ? "tomorrow " : ""}by{" "}
            <Select value={at ?? ""} onValueChange={(v) => v && cart.setPickupTime(String(v))} items={(pickup?.times ?? []).map((t) => ({ value: t, label: t }))}>
              <SelectTrigger className="rc-bx-pick dc-num" aria-label="Pickup time" data-wait={at ? undefined : ""}>
                <SelectValue placeholder="8:30 AM" />
              </SelectTrigger>
              <SelectContent className="rc-bx-pop">
                {(pickup?.times ?? []).map((t) => (
                  <SelectItem key={t} value={t} className="dc-num">
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            .
          </p>
          <div className="rc-bx-act">
            <Button className="rc-bx-order" disabled={!pieces.length} onClick={order}>
              Add the box · <span className="dc-num">{money(total)}</span>
            </Button>
            <p className="rc-bx-where">
              {house.address}, {house.name}
              {page ? null : (
                <>
                  {" · "}
                  <Link href={to(base, "order")}>Order anything else</Link>
                </>
              )}
            </p>
          </div>
        </div>

        <div className="rc-bx-stage">
          <div className="rc-bx-box" data-size={size}>
            <div className="rc-bx-top">
              <b>{BRANDS.cafe.name}</b>
              <ToggleGroup value={[String(size)]} onValueChange={(v) => v[0] && resize(Number(v[0]))} aria-label="Box size" className="rc-bx-sizes" spacing={0}>
                <ToggleGroupItem value="4" className="rc-bx-size">
                  Four
                </ToggleGroupItem>
                <ToggleGroupItem value="6" className="rc-bx-size">
                  Six
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
            <ol className="rc-bx-wells" aria-label={`In the box: ${pieces.length} of ${size}`}>
              {Array.from({ length: size }, (_, i) => {
                const p = pieces[i]
                if (!p)
                  return (
                    <li key={`empty-${i}`} className="rc-bx-well rc-bx-empty" aria-label="Empty">
                      <Plus aria-hidden="true" />
                    </li>
                  )
                const pastry = pastryOf(p.slug)
                return (
                  <li
                    key={p.id}
                    ref={(el) => {
                      if (el) wells.current[p.id] = el
                      else delete wells.current[p.id]
                    }}
                    className="rc-bx-well"
                    style={{ "--d": p.id < HOUSE_BOX.length ? `${560 + i * 110}ms` : "0ms" } as CSSProperties}
                  >
                    <Button type="button" variant="ghost" className="rc-bx-piece dc-flat" onClick={() => remove(p.id)} aria-label={`Take out ${pastry.name}`}>
                      <Round pastry={pastry} crop={pastry.crops[p.crop]} />
                      <span className="rc-bx-out" aria-hidden="true">
                        <X />
                      </span>
                    </Button>
                  </li>
                )
              })}
            </ol>
            <p className="rc-bx-foot">
              <span>
                {pieces.length} of {size}
                {full ? ", full" : ""}
              </span>
              <b className="dc-num">{money(total)}</b>
            </p>
          </div>
          <ul className="rc-bx-picks" aria-label="Pastries">
            {PASTRIES.map((p) => (
              <li key={p.slug}>
                <Button className="rc-bx-add" variant="ghost" disabled={full} onClick={() => add(p)} aria-label={`Add ${p.name}, ${money(p.price)}`}>
                  <Round pastry={p} crop={p.crops[0]} />
                  <span className="rc-bx-add-text">
                    <b>{p.short}</b>
                    <span className="dc-num">{money(p.price)}</span>
                  </span>
                  <span className="rc-bx-plus" aria-hidden="true">
                    <Plus />
                  </span>
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/** One piece, cut round out of its photo: the crop's point in the middle, the well showing `w` of the photo's width. */
function Round({ pastry, crop }: { pastry: Pastry; crop: Crop }) {
  const width = 100 / crop.w
  const height = width * (933 / 1400)
  return (
    <span className="rc-bx-round">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo(pastry.photo)}
        alt=""
        width={1400}
        height={933}
        loading="lazy"
        style={{ width: `${width}%`, height: `${height}%`, left: `${50 - crop.x * width}%`, top: `${50 - crop.y * height}%` }}
      />
    </span>
  )
}
