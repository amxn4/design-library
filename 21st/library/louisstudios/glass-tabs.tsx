"use client"

// Glass Tabs by Louis Studios.
// 200 more hand-made React components at https://studios.lou15.com/?ref=21st-code

import * as React from "react"

// ─── Public props ────────────────────────────────────────────────────────────

export interface GlassTabsProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue" | "role"> {
  /** The labels, two or more. Each label is also the value reported by `onChange`. */
  options?: string[]
  /** Controlled selected label. Pair it with `onChange`. */
  value?: string
  /** Label selected on first render when uncontrolled. Defaults to the first option. */
  defaultValue?: string
  /** Called with the newly selected label and its index whenever the user picks another segment. */
  onChange?: (value: string, index: number) => void
  /** Height of the control in px. Width, type size, rim and shadow all scale from it. */
  size?: number
  /** Colour of the recessed selection pill. Any CSS colour; it is laid over the glass translucently. */
  tint?: string
  /** ARIA pattern. `tablist` for switching views (default), `radiogroup` for picking a value. */
  semantics?: "tablist" | "radiogroup"
  /** For `tablist`: id prefix of the panels each tab controls, wired as `aria-controls="<prefix>-<index>"`. */
  panelIdPrefix?: string
  /** Disable every segment. */
  disabled?: boolean
}

/** The teal-grey studio backdrop the reference control sits on. Use it as a CSS `background`. */
export const glassTabsBackdrop =
  "linear-gradient(30deg, rgba(180,200,200,0.54) 0%, rgba(180,200,200,0.457) 8.3%, rgba(180,200,200,0.37) 16.7%, rgba(180,200,200,0.272) 25%, rgba(180,200,200,0.188) 33.3%, rgba(180,200,200,0.117) 41.7%, rgba(180,200,200,0.069) 50%, rgba(180,200,200,0.044) 58.3%, rgba(180,200,200,0.023) 66.7%, rgba(180,200,200,0.003) 75%, rgba(180,200,200,0) 83.3%), " +
  "linear-gradient(0deg, rgb(78,101,109) 0%, rgb(80,104,111) 8.3%, rgb(79,104,110) 16.7%, rgb(73,98,105) 25%, rgb(64,88,96) 33.3%, rgb(55,79,87) 41.7%, rgb(48,70,79) 50%, rgb(41,61,72) 58.3%, rgb(34,53,63) 66.7%, rgb(28,47,57) 75%, rgb(23,40,50) 83.3%, rgb(19,35,44) 91.7%, rgb(16,30,39) 100%)"

// ─── Geometry (in units of the reference, where the control is 525 tall) ────

const REF_H = 525
const INSET = 45 // capsule edge to pill
const GAP = 36 // between neighbouring pills
const PILL_W = 720 // minimum pill width
const FONT = 146
const RIM = 11 // specular rim band
const IDLE = 0.52 // label opacity when not selected

// ─── Springs ────────────────────────────────────────────────────────────────

type Spring = { x: number; v: number }
const step = (s: Spring, target: number, w: number, z: number, dt: number) => {
  // semi-implicit Euler, w = angular frequency, z = damping ratio
  const a = -w * w * (s.x - target) - 2 * z * w * s.v
  s.v += a * dt
  s.x += s.v * dt
}

const FONT_STACK = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", "Inter", system-ui, sans-serif'

// Rim light, measured from the reference. The ring is split into an upper and a lower half;
// on each half the light only depends on x, which also maps to the angle around the rounded ends.
const COOL = "160,215,240"
const WHITE = "250,255,255"
const DARK = "5,20,28"
type Stop = [rgb: string, alpha: number, x: number] // x as a fraction of the ring, 0..1
const TOP_RIM: Stop[] = [
  [DARK, 0, 0], [COOL, 0.12, 0.0224], [COOL, 0.27, 0.0838], [COOL, 0.35, 0.1676], [COOL, 0.39, 0.2673],
  [COOL, 0.43, 0.347], [COOL, 0.46, 0.4], [COOL, 0.5, 0.48], [COOL, 0.52, 0.68], [COOL, 0.5, 0.766],
  [COOL, 0.46, 0.8324], [COOL, 0.35, 0.9162], [COOL, 0.17, 0.9776], [DARK, 0, 1],
]
// The dark sides span both halves, so the split between the halves never shows.
const SIDE_RIM: Stop[] = [[DARK, 0.6, 0], [DARK, 0.2, 0.0112], [DARK, 0, 0.0224], [DARK, 0, 0.9776], [DARK, 0.15, 0.9888], [DARK, 0.45, 1]]
const BOTTOM_RIM: Stop[] = [
  [DARK, 0, 0], [WHITE, 0.05, 0.0224], [WHITE, 0.3, 0.0838], [WHITE, 0.79, 0.1676], [WHITE, 0.92, 0.2673],
  [WHITE, 1, 0.5], [WHITE, 1, 0.646], [WHITE, 0.9, 0.7325], [WHITE, 0.82, 0.786], [WHITE, 0.73, 0.8324],
  [WHITE, 0.27, 0.9162], [DARK, 0.22, 0.9776], [DARK, 0, 1],
]
// The stops above assume the reference proportions (radius / width = 0.1676). Remap them so the
// rounded ends keep the same angular light on any width.
const remap = (x: number, k: number) => {
  const K = 0.1676
  if (x <= K) return (x / K) * k
  if (x >= 1 - K) return 1 - ((1 - x) / K) * k
  return k + ((x - K) / (1 - 2 * K)) * (1 - 2 * k)
}
const rimBackground = (H: number, W: number) => {
  const k = W > 0 ? Math.min(0.5, H / 2 / W) : 0.1676
  const g = (stops: Stop[]) =>
    `linear-gradient(90deg, ${stops.map(([c, a, x]) => `rgba(${c},${a}) ${(remap(x, k) * 100).toFixed(3)}%`).join(", ")})`
  return `${g(SIDE_RIM)}, ${g(TOP_RIM)} center top / 100% 50% no-repeat, ${g(BOTTOM_RIM)} center bottom / 100% 50% no-repeat`
}

// ─── Component ──────────────────────────────────────────────────────────────

export function GlassTabs({
  options = ["Inbox", "Draft"],
  value,
  defaultValue,
  onChange,
  size = 64,
  tint = "rgb(10,30,40)",
  semantics = "tablist",
  panelIdPrefix,
  disabled = false,
  className,
  style,
  ...rest
}: GlassTabsProps) {
  const opts = options.length >= 2 ? options : [...options, ...["Inbox", "Draft"].slice(options.length)]
  const [inner, setInner] = React.useState(() => {
    const i = opts.indexOf(defaultValue ?? "")
    return i >= 0 ? i : 0
  })
  const controlled = value !== undefined
  const ci = controlled ? Math.max(0, opts.indexOf(value as string)) : inner
  const index = Math.min(ci, opts.length - 1)

  const id = "gt" + React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const [rootW, setRootW] = React.useState(0)
  const u = size / REF_H
  const px = (n: number) => n * u

  const rootRef = React.useRef<HTMLDivElement>(null)
  const pathRef = React.useRef<SVGPathElement>(null)
  const flashRef = React.useRef<HTMLDivElement>(null)
  const btnRefs = React.useRef<(HTMLButtonElement | null)[]>([])
  btnRefs.current.length = opts.length

  // Animation state lives in refs so frames never re-render React.
  const anim = React.useRef({
    L: { x: 0, v: 0 } as Spring,
    R: { x: 0, v: 0 } as Spring,
    P: { x: 0, v: 0 } as Spring, // press squish 0..1
    pressTarget: 0,
    tL: 0,
    tR: 0,
    dir: 1,
    ready: false,
    raf: 0,
    last: 0,
    visible: true,
    reduced: false,
    W: 0,
    rects: [] as { l: number; r: number }[],
  })

  const draw = React.useCallback(() => {
    const a = anim.current
    const root = rootRef.current
    const path = pathRef.current
    if (!root || !path) return
    const H = size
    const h0 = H - 2 * px(INSET)
    const cy = H / 2
    const w0 = a.tR - a.tL || 1

    // Leading edge overshoot is rubber-banded so it never climbs onto the rim.
    let L = a.L.x
    let R = a.R.x
    if (a.dir > 0 && R > a.tR) R = a.tR + (R - a.tR) * 0.35
    if (a.dir < 0 && L < a.tL) L = a.tL - (a.tL - L) * 0.35
    if (R - L < 0.5 * w0) {
      const m = (L + R) / 2
      L = m - 0.25 * w0
      R = m + 0.25 * w0
    }
    const w = R - L
    const s = (w - w0) / w0 // >0 stretched, <0 squashed
    const sp = Math.max(0, Math.min(1.2, s))
    const sn = Math.max(0, Math.min(0.3, -s))
    const h = h0 * (1 - 0.1 * sp + 0.55 * sn)
    // Liquid drop: the leading cap swells a little, the trailing cap thins, and the two are
    // joined by smooth S-curves that pinch in at the waist while the pill is stretched.
    const rLead = (h / 2) * (1 + 0.03 * sp)
    const rTrail = (h / 2) * (1 - 0.24 * Math.min(1, sp))
    const r1 = a.dir > 0 ? rTrail : rLead // left cap
    const r2 = a.dir > 0 ? rLead : rTrail // right cap
    let c1 = L + r1
    let c2 = R - r2
    if (c2 < c1) c1 = c2 = (c1 + c2) / 2
    const span = c2 - c1
    const neck = h * 0.07 * Math.min(1, sp)
    const k = 0.5 * span
    const f = (n: number) => n.toFixed(2)
    path.setAttribute(
      "d",
      `M${f(c1)} ${f(cy - r1)}` +
        `C${f(c1 + k)} ${f(cy - r1 + neck)} ${f(c2 - k)} ${f(cy - r2 + neck)} ${f(c2)} ${f(cy - r2)}` +
        `A${f(r2)} ${f(r2)} 0 0 1 ${f(c2)} ${f(cy + r2)}` +
        `C${f(c2 - k)} ${f(cy + r2 - neck)} ${f(c1 + k)} ${f(cy + r1 - neck)} ${f(c1)} ${f(cy + r1)}` +
        `A${f(r1)} ${f(r1)} 0 0 1 ${f(c1)} ${f(cy - r1)}Z`,
    )

    // Labels brighten as the pill flows under them.
    a.rects.forEach((rc, i) => {
      const b = btnRefs.current[i]
      if (!b) return
      const c = (rc.l + rc.r) / 2
      const half = (rc.r - rc.l) * 0.18
      const cover = Math.max(0, Math.min(1, (Math.min(R, c + half) - Math.max(L, c - half)) / (2 * half)))
      b.style.color = `rgba(255,255,255,${(IDLE + (1 - IDLE) * cover).toFixed(3)})`
    })

    // Rim light slides along with the pill while it moves.
    const vel = (a.L.v + a.R.v) / 2
    const flash = flashRef.current
    if (flash) {
      const k = Math.min(1, Math.abs(vel) / (size * 9))
      flash.style.opacity = k.toFixed(3)
      flash.style.setProperty("--gx", `${(((L + R) / 2 + vel * 0.04) / (a.W || 1)) * 100}%`)
    }

    // Press: the whole capsule gives a little, like a soft glass blister.
    const p = a.P.x
    root.style.transform = p === 0 ? "" : `scale(${(1 + 0.014 * p).toFixed(4)}, ${(1 - 0.045 * p).toFixed(4)})`
  }, [size]) // eslint-disable-line react-hooks/exhaustive-deps

  const settled = () => {
    const a = anim.current
    const e = 0.05
    return (
      Math.abs(a.L.x - a.tL) < e && Math.abs(a.R.x - a.tR) < e && Math.abs(a.L.v) < e * 10 && Math.abs(a.R.v) < e * 10 &&
      Math.abs(a.P.x - a.pressTarget) < 0.001 && Math.abs(a.P.v) < 0.01
    )
  }

  const snap = () => {
    const a = anim.current
    a.L.x = a.tL; a.R.x = a.tR; a.L.v = a.R.v = 0
    a.P.x = a.pressTarget; a.P.v = 0
  }

  const tick = React.useCallback((now: number) => {
    const a = anim.current
    a.raf = 0
    let dt = Math.min(0.05, Math.max(0, (now - a.last) / 1000))
    a.last = now
    if (a.reduced || !a.visible || document.hidden) {
      snap()
      draw()
      return
    }
    const lead = { w: 2 * Math.PI * 2.2, z: 0.6 }
    const trail = { w: 2 * Math.PI * 1.35, z: 0.72 }
    const n = Math.max(1, Math.ceil(dt / 0.004))
    dt /= n
    for (let i = 0; i < n; i++) {
      const lw = a.dir > 0 ? trail : lead
      const rw = a.dir > 0 ? lead : trail
      step(a.L, a.tL, lw.w, lw.z, dt)
      step(a.R, a.tR, rw.w, rw.z, dt)
      step(a.P, a.pressTarget, 2 * Math.PI * (a.pressTarget ? 6 : 3.2), a.pressTarget ? 0.9 : 0.42, dt)
    }
    if (settled()) snap()
    draw()
    if (!settled()) a.raf = requestAnimationFrame(tick)
  }, [draw]) // eslint-disable-line react-hooks/exhaustive-deps

  const kick = React.useCallback(() => {
    const a = anim.current
    if (a.raf) return
    a.last = performance.now()
    a.raf = requestAnimationFrame(tick)
  }, [tick])

  // Measure the segments and aim the pill at the selected one.
  const measure = React.useCallback((animate: boolean) => {
    const a = anim.current
    const root = rootRef.current
    if (!root) return
    a.W = root.offsetWidth
    setRootW(a.W)
    a.rects = btnRefs.current.map((b) => (b ? { l: b.offsetLeft, r: b.offsetLeft + b.offsetWidth } : { l: 0, r: 0 }))
    const rc = a.rects[index]
    if (!rc) return
    const oldC = (a.tL + a.tR) / 2
    a.tL = rc.l
    a.tR = rc.r
    if (!a.ready || (!animate && !a.raf)) {
      a.ready = true
      snap()
      draw()
      return
    }
    const newC = (rc.l + rc.r) / 2
    if (newC !== oldC) a.dir = newC > oldC ? 1 : -1
    kick()
  }, [index, draw, kick]) // eslint-disable-line react-hooks/exhaustive-deps

  const measureRef = React.useRef(measure)
  measureRef.current = measure
  const drawRef = React.useRef(draw)
  drawRef.current = draw
  const kickRef = React.useRef(kick)
  kickRef.current = kick

  React.useLayoutEffect(() => {
    measure(true)
  }, [measure])

  React.useEffect(() => {
    const a = anim.current
    const root = rootRef.current
    if (!root) return
    const mq = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null
    const onMq = () => { a.reduced = !!mq?.matches }
    onMq()
    mq?.addEventListener?.("change", onMq)
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(() => measureRef.current(false)) : null
    ro?.observe(root)
    const io = typeof IntersectionObserver === "function"
      ? new IntersectionObserver(([e]) => { a.visible = e.isIntersecting; if (!a.visible) { snap(); drawRef.current() } })
      : null
    io?.observe(root)
    const onVis = () => { if (document.hidden) { snap(); drawRef.current() } }
    document.addEventListener("visibilitychange", onVis)
    const release = () => { if (a.pressTarget) { a.pressTarget = 0; kickRef.current() } }
    window.addEventListener("pointerup", release)
    window.addEventListener("pointercancel", release)
    document.fonts?.ready?.then(() => measureRef.current(false))
    return () => {
      mq?.removeEventListener?.("change", onMq)
      ro?.disconnect()
      io?.disconnect()
      document.removeEventListener("visibilitychange", onVis)
      window.removeEventListener("pointerup", release)
      window.removeEventListener("pointercancel", release)
      if (a.raf) cancelAnimationFrame(a.raf)
      a.raf = 0
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const select = (i: number, focus = false) => {
    if (disabled || i < 0 || i >= opts.length) return
    if (focus) btnRefs.current[i]?.focus()
    if (i === index) return
    if (!controlled) setInner(i)
    onChange?.(opts[i], i)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const n = opts.length
    const k = e.key
    let next = -1
    if (k === "ArrowRight" || k === "ArrowDown") next = (index + 1) % n
    else if (k === "ArrowLeft" || k === "ArrowUp") next = (index - 1 + n) % n
    else if (k === "Home") next = 0
    else if (k === "End") next = n - 1
    if (next < 0) return
    e.preventDefault()
    select(next, true)
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (disabled || anim.current.reduced || (e.pointerType === "mouse" && e.button !== 0)) return
    anim.current.pressTarget = 1
    kick()
  }

  const H = size
  const radius = H / 2
  const ring: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    borderRadius: radius,
    padding: px(RIM),
    WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
    WebkitMaskComposite: "xor",
    mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
    pointerEvents: "none",
  }
  // Fade the bottom glow out towards the rounded ends along curved lines (a blurred, inset
  // rounded rectangle), so the glass dims at the sides like the reference without straight seams.
  const endFade = rootW > 0
    ? `url("data:image/svg+xml,${encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' width='${rootW}' height='${H}' viewBox='0 0 ${rootW} ${H}'><filter id='b' x='-50%' y='-50%' width='200%' height='200%'><feGaussianBlur stdDeviation='${px(38).toFixed(2)}'/></filter><rect x='${px(62).toFixed(2)}' y='${(-0.5 * H).toFixed(2)}' width='${(rootW - 2 * px(62)).toFixed(2)}' height='${(2 * H).toFixed(2)}' rx='${(0.7 * H).toFixed(2)}' filter='url(#b)'/></svg>`,
      )}")`
    : `linear-gradient(90deg, transparent ${px(10)}px, rgba(0,0,0,.45) ${px(70)}px, #000 ${px(140)}px, #000 calc(100% - ${px(140)}px), rgba(0,0,0,.45) calc(100% - ${px(70)}px), transparent calc(100% - ${px(10)}px))`
  const isTabs = semantics === "tablist"
  const pillTop = px(INSET)
  const pillBottom = H - px(INSET)

  return (
    <div
      {...rest}
      ref={rootRef}
      role={isTabs ? "tablist" : "radiogroup"}
      aria-orientation={isTabs ? "horizontal" : undefined}
      aria-disabled={disabled || undefined}
      className={className}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      style={{
        position: "relative",
        display: "inline-grid",
        gridAutoFlow: "column",
        gridAutoColumns: `minmax(${px(PILL_W)}px, 1fr)`,
        columnGap: px(GAP),
        alignItems: "center",
        height: H,
        padding: `0 ${px(INSET)}px`,
        borderRadius: radius,
        isolation: "isolate",
        fontFamily: FONT_STACK,
        WebkitTapHighlightColor: "transparent",
        touchAction: "manipulation",
        userSelect: "none",
        opacity: disabled ? 0.55 : undefined,
        ...style,
      }}
    >
      <style>{`.${id}-b{appearance:none;border:0;margin:0;background:none;cursor:pointer;outline:none}
.${id}-b:focus-visible{box-shadow:0 0 0 ${Math.max(2, px(6)).toFixed(2)}px rgba(255,255,255,.55)}
.${id}-b:disabled{cursor:default}`}</style>

      {/* Glass body: drop shadow, frosted backdrop, inner top glow. */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: radius,
          pointerEvents: "none",
          backdropFilter: `blur(${px(8).toFixed(2)}px)`,
          WebkitBackdropFilter: `blur(${px(8).toFixed(2)}px)`,
          boxShadow: [
            `inset 0 ${px(30)}px ${px(50)}px rgba(255,255,255,0.12)`,
            `0 0 ${px(8)}px ${px(1)}px rgba(0,0,0,0.26)`,
            `0 ${px(4)}px ${px(2)}px rgba(0,0,0,0.2)`,
            `0 ${px(90)}px ${px(100)}px rgba(0,0,0,0.045)`,
            `0 ${px(-12)}px ${px(30)}px rgba(255,255,255,0.05)`,
          ].join(", "),
        }}
      />
      {/* Light gathering towards the bottom edge, fading out into the rounded ends. */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: radius,
          pointerEvents: "none",
          background:
            "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.01) 17%, rgba(255,255,255,0.027) 36%, rgba(255,255,255,0.078) 55%, rgba(255,255,255,0.14) 74%, rgba(255,255,255,0.17) 83%, rgba(255,255,255,0.26) 93%, rgba(255,255,255,0.31) 97%, rgba(255,255,255,0.31) 100%)",
          WebkitMaskImage: endFade,
          maskImage: endFade,
          WebkitMaskSize: "100% 100%",
          maskSize: "100% 100%",
        }}
      />

      {/* The recessed selection pill, drawn as a path so it can stretch into a teardrop. */}
      <svg
        aria-hidden
        width="100%"
        height="100%"
        style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}
      >
        <defs>
          <linearGradient id={`${id}-p`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={pillTop} y2={pillBottom}>
            <stop offset="0" stopColor={tint} stopOpacity={0.42} />
            <stop offset="0.5" stopColor={tint} stopOpacity={0.24} />
            <stop offset="1" stopColor={tint} stopOpacity={0.13} />
          </linearGradient>
        </defs>
        <path ref={pathRef} fill={`url(#${id}-p)`} />
      </svg>

      {/* Specular rim: cool light along the top, bright white along the bottom, dark at the sides. */}
      <div aria-hidden style={{ ...ring, background: rimBackground(H, rootW) }} />
      <div
        aria-hidden
        ref={flashRef}
        style={{
          ...ring,
          opacity: 0,
          background:
            "radial-gradient(18% 70% at var(--gx, 50%) 0%, rgba(255,255,255,0.75), rgba(255,255,255,0) 100%), radial-gradient(22% 80% at var(--gx, 50%) 100%, rgba(255,255,255,0.6), rgba(255,255,255,0) 100%)",
        }}
      />

      {opts.map((o, i) => {
        const on = i === index
        return (
          <button
            key={o + i}
            ref={(el) => { btnRefs.current[i] = el }}
            type="button"
            className={`${id}-b`}
            role={isTabs ? "tab" : "radio"}
            aria-selected={isTabs ? on : undefined}
            aria-checked={isTabs ? undefined : on}
            aria-controls={isTabs && panelIdPrefix ? `${panelIdPrefix}-${i}` : undefined}
            tabIndex={on ? 0 : -1}
            disabled={disabled}
            onClick={() => select(i)}
            style={{
              position: "relative",
              zIndex: 1,
              height: H - 2 * px(INSET),
              padding: `0 ${px(60)}px ${px(3)}px`,
              borderRadius: (H - 2 * px(INSET)) / 2,
              fontFamily: "inherit",
              fontSize: px(FONT),
              fontWeight: 370,
              lineHeight: 1,
              letterSpacing: "0.006em",
              whiteSpace: "nowrap",
              color: on ? "#fff" : `rgba(255,255,255,${IDLE})`,
            }}
          >
            {o}
          </button>
        )
      })}
    </div>
  )
}

export default GlassTabs
