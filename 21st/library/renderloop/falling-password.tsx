"use client"

import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import * as React from "react"

/** idle: waiting. checking: asking for the answer. wrong: the dots just fell. right: let in. */
type Phase = "idle" | "checking" | "wrong" | "right"

const defaultCopy = {
  title: "Log in",
  description: "Enter your email and password.",
  email: "Email",
  password: "Password",
  forgot: "Forgot password?",
  submit: "Log in",
  checking: "Logging in",
  done: "Welcome back",
  wrong: "Wrong password. Try again.",
  or: "or",
  show: "Show password",
  hide: "Hide password",
}

export interface FallingPasswordProps {
  /** Return true, or a promise of true, when the login is correct. */
  onLogin: (login: { email: string; password: string }) => boolean | Promise<boolean>
  /** Called after a correct login. */
  onSuccess?: () => void
  /** Called when the person presses the forgot link. Without it there is no link. */
  onForgot?: () => void
  /** Small mark beside the title. */
  logo?: React.ReactNode
  /** Other ways to log in, shown side by side below the form. */
  options?: { label: string; icon?: React.ReactNode; onClick: () => void }[]
  /** Email that is filled in at the start. */
  defaultEmail?: string
  /** Pull on the dots. 1 is normal, 0.3 is the moon. */
  gravity?: number
  /** How high the dots jump, from 0 to 0.9. */
  bounce?: number
  /** Seconds the last typed letter can be read before it turns into a dot. 0 never shows it. */
  peek?: number
  /** Replace any of the words. */
  copy?: Partial<typeof defaultCopy>
  className?: string
}

const SIZE = 9
const R = SIZE / 2
const PITCH = 14
const PAD = 12
const STEP = 1 / 240
/** Inner corner of the card, rounded-2xl without its border. */
const CORNER = 15
const ease = [0.16, 1, 0.3, 1] as const
/** Seconds the dots need to meet after a right password. */
const JOIN = 0.34
/** Your own success color, then the green of the shadcn chart colors, then the main color. */
const good = "var(--success, var(--chart-2, var(--primary)))"

interface Dot {
  id: number
  /** slot: in the password. free: loose on the card. join: on its way to the check mark. */
  mode: "slot" | "free" | "join"
  slot: number
  x: number
  y: number
  vx: number
  vy: number
  /** Seconds in this mode. Below zero it still waits. */
  t: number
  /** Fading out, because a new character took its place. */
  leaving: boolean
  el: HTMLSpanElement | null
}

const noise = (n: number) => {
  const s = Math.sin(n * 12.9898) * 43758.5453
  return s - Math.floor(s)
}

/**
 * A login card. After a wrong password the dots run out of the field, roll over the real button below
 * and drop to the bottom of the card. Type again and each new character clears one of them.
 * After a right password they slide together and become a check mark.
 */
export function FallingPassword({
  onLogin,
  onSuccess,
  onForgot,
  logo,
  options,
  defaultEmail = "",
  gravity = 1,
  bounce = 0.4,
  peek = 0.6,
  copy,
  className = "",
}: FallingPasswordProps) {
  const text = { ...defaultCopy, ...copy }
  const reduced = useReducedMotion() ?? false
  const id = React.useId()
  const [phase, setPhase] = React.useState<Phase>("idle")
  const [email, setEmail] = React.useState(defaultEmail)
  const [password, setPassword] = React.useState("")
  const [shown, setShown] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const [spacing, setSpacing] = React.useState(0)
  const [caret, setCaret] = React.useState<number | null>(null)
  const [letter, setLetter] = React.useState<number | null>(null)
  const [, redraw] = React.useReducer((n: number) => n + 1, 0)

  const card = React.useRef<HTMLFormElement>(null)
  const field = React.useRef<HTMLDivElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  const line = React.useRef<HTMLSpanElement>(null)
  const dots = React.useRef<Dot[]>([])
  const nextId = React.useRef(0)
  const frame = React.useRef(0)
  const alive = React.useRef(true)
  const pointer = React.useRef<{ x: number; y: number; at: number } | null>(null)
  const live = React.useRef({ g: 0, e: 0, caret })
  live.current = { g: 2700 * gravity, e: Math.min(0.9, Math.max(0, bounce)), caret }

  // Space the hidden browser text exactly like the dots, so caret and selection fit.
  React.useLayoutEffect(() => {
    const el = input.current!
    const probe = el.cloneNode() as HTMLInputElement
    probe.removeAttribute("id")
    probe.type = "password"
    probe.style.cssText = "position:absolute;visibility:hidden;width:1px;padding:0;letter-spacing:0"
    el.parentElement!.append(probe)
    const width = (n: number) => ((probe.value = "x".repeat(n)), probe.scrollWidth)
    setSpacing(PITCH - (width(42) - width(2)) / 40)
    probe.remove()
  }, [])

  /** The card, the field and every solid button, measured from the inner corner of the card. */
  const measure = () => {
    const c = card.current!
    const b = c.getBoundingClientRect()
    const rect = (el: Element) => {
      const r = el.getBoundingClientRect()
      const left = r.left - b.left - c.clientLeft
      const top = r.top - b.top - c.clientTop
      return { left, top, right: left + r.width, bottom: top + r.height }
    }
    return { w: c.clientWidth, h: c.clientHeight, field: rect(field.current!), solid: [...c.querySelectorAll("[data-solid]")].map(rect) }
  }
  type Room = ReturnType<typeof measure>
  const slotAt = (room: Room, n: number): [number, number] => [
    room.field.left + PAD + PITCH * (n + 0.5) - (input.current?.scrollLeft ?? 0),
    (room.field.top + room.field.bottom) / 2,
  ]

  const step = (room: Room, free: Dot[]) => {
    const { g, e } = live.current
    const hit = (d: Dot, nx: number, ny: number, depth: number) => {
      d.x += nx * depth
      d.y += ny * depth
      const into = d.vx * nx + d.vy * ny
      if (into >= 0) return
      const push = -into * (into < -60 ? 1 + e : 1)
      d.vx += nx * push
      d.vy += ny * push
    }
    /** Rolling slows a dot down until it stands still. */
    const roll = (d: Dot, drag: number) => {
      d.vx = Math.sign(d.vx) * Math.max(0, Math.abs(d.vx) - drag * STEP)
    }
    for (const d of free) {
      d.vy += g * STEP
      d.x += d.vx * STEP
      d.y += d.vy * STEP
      if (d.x < R) hit(d, 1, 0, R - d.x)
      if (d.x > room.w - R) hit(d, -1, 0, d.x - room.w + R)
      if (d.y > room.h - R) {
        hit(d, 0, -1, d.y - room.h + R)
        roll(d, 200)
      }
      // The rounded corners at the bottom of the card.
      const ox = d.x < CORNER ? CORNER : d.x > room.w - CORNER ? room.w - CORNER : d.x
      const oy = room.h - CORNER
      const out = Math.hypot(d.x - ox, d.y - oy)
      if (ox !== d.x && d.y > oy && out > CORNER - R) hit(d, (ox - d.x) / out, (oy - d.y) / out, out - CORNER + R)
      for (const s of room.solid) {
        const corner = 8
        const cx = Math.min(s.right - corner, Math.max(s.left + corner, d.x))
        const cy = Math.min(s.bottom - corner, Math.max(s.top + corner, d.y))
        const gap = Math.hypot(d.x - cx, d.y - cy)
        if (gap === 0 || gap >= corner + R) continue
        const ny = (d.y - cy) / gap
        hit(d, (d.x - cx) / gap, ny, corner + R - gap)
        if (ny < -0.99) roll(d, 24)
      }
    }
    for (let i = 0; i < free.length; i++)
      for (let j = i + 1; j < free.length; j++) {
        const a = free[i]
        const b = free[j]
        const dx = b.x - a.x
        const dy = b.y - a.y
        const gap = Math.hypot(dx, dy)
        if (gap === 0 || gap >= SIZE) continue
        const nx = dx / gap
        const ny = dy / gap
        const half = (SIZE - gap) / 2
        a.x -= nx * half
        a.y -= ny * half
        b.x += nx * half
        b.y += ny * half
        const into = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
        if (into >= 0) continue
        const push = (-into * (1 + e)) / 2
        a.vx -= nx * push
        a.vy -= ny * push
        b.vx += nx * push
        b.vy += ny * push
      }
  }

  const paint = (room: Room, spare = 0) => {
    const inside = (x: number) => x > room.field.left + PAD - 1 && x < room.field.right - 40
    for (const d of dots.current) {
      if (d.mode === "slot") [d.x, d.y] = slotAt(room, d.slot)
      if (!d.el) continue
      d.el.style.visibility = d.mode === "free" || inside(d.x) ? "visible" : "hidden"
      // The part of a step that is left over keeps the motion even on every screen.
      const on = d.mode === "free" && d.t >= 0 ? spare : 0
      d.el.style.transform = `translate(${d.x + d.vx * on - R}px, ${d.y - R}px)`
    }
    if (line.current) {
      const [x, y] = slotAt(room, (live.current.caret ?? 0) - 0.5)
      line.current.style.transform = `translate(${x}px, ${y}px)`
      line.current.style.visibility = inside(x) ? "visible" : "hidden"
    }
  }

  /** Runs only while something moves. */
  const wake = () => {
    if (frame.current || !alive.current) return
    let last = performance.now()
    let spare = 0
    let calm = 0
    const run = (now: number) => {
      frame.current = 0
      if (!alive.current || !card.current) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      spare += dt
      const room = measure()
      let busy = false
      for (const d of dots.current) {
        d.t += dt
        if (d.mode === "free" && d.t < 0) busy = true
        if (d.mode !== "join") continue
        const u = Math.min(1, Math.max(0, d.t / (JOIN - 0.08)))
        const k = u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2
        const [from, y] = slotAt(room, d.slot)
        d.x = from + ((room.field.left + room.field.right) / 2 - from) * k
        d.y = y
        if (u < 1) busy = true
      }
      const free = dots.current.filter((d) => d.mode === "free" && d.t >= 0)
      while (spare >= STEP) {
        step(room, free)
        spare -= STEP
      }
      calm = free.some((d) => Math.hypot(d.vx, d.vy) > 24) ? 0 : calm + dt
      paint(room, spare)
      if (busy || (free.length > 0 && calm < 0.25)) frame.current = requestAnimationFrame(run)
    }
    frame.current = requestAnimationFrame(run)
  }

  // One dot for each character. Each new one also clears a fallen dot, the one that lies lowest first.
  React.useLayoutEffect(() => {
    const room = measure()
    const have = dots.current.filter((d) => d.mode === "slot").length
    for (let n = have; n < password.length; n++) {
      const [x, y] = slotAt(room, n)
      const loose = dots.current.filter((d) => d.mode === "free" && !d.leaving).sort((a, b) => b.y - a.y || a.id - b.id)[0]
      if (loose) loose.leaving = true
      dots.current.push({ id: nextId.current++, mode: "slot", slot: n, x, y, vx: 0, vy: 0, t: 0, leaving: false, el: null })
    }
    dots.current = dots.current.filter((d) => d.mode === "free" || d.slot < password.length)
    const typed = password.length - have === 1 && peek > 0
    setLetter(typed ? password.length - 1 : null)
    redraw()
    wake()
    if (!typed) return
    const timer = setTimeout(() => setLetter(null), peek * 1000)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [password])

  // Where the caret is. Null when the field has no focus or some text is selected.
  React.useEffect(() => {
    const read = () => {
      const el = input.current
      setCaret(el && document.activeElement === el && el.selectionStart === el.selectionEnd ? el.selectionStart : null)
    }
    read()
    const later = () => requestAnimationFrame(read)
    const events = ["selectionchange", "focusin", "focusout", "keyup"]
    events.forEach((e) => document.addEventListener(e, later))
    return () => events.forEach((e) => document.removeEventListener(e, later))
  }, [password, shown])

  // New dots get their place before the browser paints.
  React.useLayoutEffect(() => paint(measure()))

  React.useEffect(() => {
    alive.current = true
    const watch = new ResizeObserver(() => {
      if (!card.current) return
      paint(measure())
      wake()
    })
    watch.observe(card.current!)
    return () => {
      alive.current = false
      cancelAnimationFrame(frame.current)
      frame.current = 0
      watch.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const drop = () => {
    const room = measure()
    dots.current = dots.current.filter((d) => d.mode === "free" || (!reduced && d.x > room.field.left + PAD - 1 && d.x < room.field.right - 40))
    const last = Math.max(0, ...dots.current.filter((d) => d.mode !== "free").map((d) => d.slot))
    for (const d of dots.current) {
      if (d.mode === "free") continue
      d.mode = "free"
      // The last dot goes first and the others follow, so they run off as one line.
      d.t = -0.27 - (last - d.slot) * 0.026
      d.vx = 255 + noise(d.id + 5) * 45
      d.vy = 0
    }
    wake()
  }

  /** The opposite of a fall: the dots slide together, the ones that are far away first. */
  const join = () => {
    const last = Math.max(1, password.length - 1)
    for (const d of dots.current) {
      if (d.mode === "free") d.leaving = true
      else Object.assign(d, { mode: "join", t: -0.08 * (d.slot / last) })
    }
    wake()
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (phase === "checking" || phase === "right") return
    if (!password) {
      input.current?.focus()
      return
    }
    const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
    setPhase("checking")
    setLetter(null)
    const answer = Promise.resolve()
      .then(() => onLogin({ email, password }))
      .catch(() => false)
    const [ok] = await Promise.all([answer, wait(380)])
    if (!alive.current) return
    if (ok) {
      setShown(false)
      setPhase("right")
      join()
      await wait(reduced ? 600 : 1000)
      if (alive.current) onSuccess?.()
      return
    }
    setShown(false)
    setFailed(true)
    setPhase("wrong")
    drop()
    setPassword("")
    input.current?.focus({ preventScroll: true })
    await wait(400)
    if (alive.current) setPhase((now) => (now === "wrong" ? "idle" : now))
  }

  const busy = phase === "checking" || phase === "right"
  const box =
    "h-11 w-full rounded-lg border bg-background/50 text-base shadow-xs outline-none transition-[border-color,box-shadow] duration-200 selection:bg-ring/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 sm:text-sm"
  const button =
    "relative inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium whitespace-nowrap outline-none transition-[background-color,border-color,scale] duration-200 focus-visible:ring-3 focus-visible:ring-ring/40 active:scale-[0.985]"
  const edge = "inset-shadow-[0_1px_0_color-mix(in_oklab,var(--card-foreground)_9%,transparent)]"

  return (
    <motion.form
      ref={card}
      // The whole card says no first. Its last swing to the right throws the dots out.
      animate={{ x: phase === "wrong" && !reduced ? [0, -7, 7, -6, 6, 0] : 0 }}
      transition={{ duration: phase === "wrong" ? 0.36 : 0, ease: "easeInOut" }}
      noValidate
      data-phase={phase}
      onSubmit={submit}
      aria-labelledby={`${id}-title`}
      onPointerMove={(e) => {
        const c = e.currentTarget
        const b = c.getBoundingClientRect()
        const x = e.clientX - b.left - c.clientLeft
        const y = e.clientY - b.top - c.clientTop
        const now = performance.now()
        const was = pointer.current
        pointer.current = { x, y, at: now }
        if (!was) return
        // Flick every loose dot between the last place of the pointer and this one, so a fast mouse misses none.
        const dt = Math.max(0.008, (now - was.at) / 1000)
        const vx = (x - was.x) / dt
        const vy = (y - was.y) / dt
        const length = (x - was.x) ** 2 + (y - was.y) ** 2
        const speed = Math.min(1, 620 / Math.max(1, Math.hypot(vx, vy)))
        for (const d of dots.current) {
          if (d.mode !== "free" || d.t < 0 || !length) continue
          const u = Math.min(1, Math.max(0, ((d.x - was.x) * (x - was.x) + (d.y - was.y) * (y - was.y)) / length))
          if (Math.hypot(d.x - was.x - u * (x - was.x), d.y - was.y - u * (y - was.y)) > R + 10) continue
          const give = 0.55 + noise(d.id + 3) * 0.45
          d.vx = vx * speed * give
          d.vy = vy * speed * give - Math.hypot(vx, vy) * speed * (0.35 + noise(d.id + 7) * 0.4)
          wake()
        }
      }}
      onPointerLeave={() => {
        pointer.current = null
      }}
      className={`relative w-96 max-w-full rounded-2xl border border-border bg-card bg-linear-to-b from-card to-[color-mix(in_oklab,var(--card),var(--background)_45%)] p-6 text-card-foreground shadow-2xl ${edge} ${className}`}
    >
      <div className="flex items-center gap-3.5">
        {logo}
        <div className="min-w-0">
          <h1 id={`${id}-title`} className="text-lg leading-tight font-semibold tracking-tight text-balance">
            {text.title}
          </h1>
          <p className="mt-1 text-sm leading-snug text-muted-foreground">{text.description}</p>
        </div>
      </div>

      <label htmlFor={`${id}-email`} className="mt-6 block text-sm font-medium">
        {text.email}
      </label>
      <input
        id={`${id}-email`}
        type="email"
        autoComplete="username"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className={`mt-2 border-input px-3 ${box}`}
      />

      <div className="mt-4 flex items-center justify-between gap-2 text-sm whitespace-nowrap">
        <label htmlFor={`${id}-password`} className="font-medium">
          {text.password}
        </label>
        {onForgot && (
          <button
            type="button"
            onClick={onForgot}
            className="-my-2.5 rounded-sm py-2.5 text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/40"
          >
            {text.forgot}
          </button>
        )}
      </div>
      <div ref={field} className="relative mt-2">
        <input
          ref={input}
          id={`${id}-password`}
          type={shown ? "text" : "password"}
          autoComplete="current-password"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={failed}
          aria-describedby={failed ? `${id}-error` : undefined}
          readOnly={busy}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            setFailed(false)
          }}
          onScroll={() => paint(measure())}
          className={`pr-10 ${box} ${failed ? "border-destructive" : "border-input"} ${shown ? "" : "text-transparent caret-transparent selection:text-transparent"}`}
          style={{
            paddingLeft: PAD - 1,
            letterSpacing: shown ? undefined : spacing,
            ...(phase === "right" && { borderColor: good, boxShadow: `0 0 0 3px color-mix(in oklab, ${good} 25%, transparent)` }),
          }}
        />
        <button
          type="button"
          aria-label={shown ? text.hide : text.show}
          aria-pressed={shown}
          onClick={() => setShown((s) => !s)}
          className="absolute inset-y-0 right-0 grid w-10 place-items-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
            <circle cx="12" cy="12" r="2.75" />
            {!shown && <path d="M4 20L20 4" />}
          </svg>
        </button>
        {phase === "right" && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center">
            <motion.span
              className="grid size-7 place-items-center rounded-full"
              style={{ background: good, color: "var(--card)" }}
              initial={reduced ? false : { scale: SIZE / 28, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                scale: { type: "spring", stiffness: 520, damping: 26, delay: JOIN },
                opacity: { duration: 0.06, delay: JOIN - 0.06 },
              }}
            >
              <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.25">
                <motion.path
                  d="M3.5 8.5l3 3 6-7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={reduced ? false : { pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ pathLength: { duration: 0.26, delay: JOIN + 0.1, ease: "easeOut" }, opacity: { duration: 0.01, delay: JOIN + 0.1 } }}
                />
              </svg>
            </motion.span>
          </span>
        )}
      </div>
      <p id={`${id}-error`} role="alert" className="mt-1.5 h-5 text-sm text-destructive">
        <AnimatePresence>
          {failed && (
            <motion.span
              className="block"
              initial={{ opacity: 0, y: reduced ? 0 : -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease }}
            >
              {text.wrong}
            </motion.span>
          )}
        </AnimatePresence>
      </p>

      <button
        data-solid
        type="submit"
        aria-disabled={busy}
        className={`mt-3 w-full overflow-hidden bg-primary text-primary-foreground shadow-md hover:bg-primary/95 ${button}`}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={phase === "checking" || phase === "right" ? phase : "idle"}
            className="inline-flex items-center gap-2"
            initial={{ opacity: 0, y: reduced ? 0 : 26 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduced ? 0 : -26 }}
            transition={{ duration: 0.45, ease }}
          >
            {phase === "checking" && (
              <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="8" cy="8" r="6.5" opacity="0.25" />
                <motion.path
                  d="M14.5 8A6.5 6.5 0 0 0 8 1.5"
                  strokeLinecap="round"
                  style={{ transformBox: "view-box", transformOrigin: "50% 50%" }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.7, repeat: Infinity, ease: "linear" }}
                />
              </svg>
            )}
            {phase === "checking" ? text.checking : phase === "right" ? text.done : text.submit}
          </motion.span>
        </AnimatePresence>
      </button>

      {options && options.length > 0 && (
        <>
          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            <span>{text.or}</span>
            <span className="h-px flex-1 bg-border" />
          </div>
          <div className="flex gap-4">
            {options.map((o) => (
              <button
                key={o.label}
                data-solid
                type="button"
                onClick={o.onClick}
                className={`flex-1 border border-input bg-background/50 text-foreground shadow-xs hover:bg-accent hover:text-accent-foreground ${button}`}
              >
                {o.icon}
                {o.label}
              </button>
            ))}
          </div>
        </>
      )}

      <p role="status" className="sr-only">
        {phase === "right" ? text.done : ""}
      </p>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {dots.current.map((d) => {
          const readable = letter !== null && d.mode !== "free" && d.slot === letter
          return (
            <span
              key={d.id}
              ref={(el) => {
                d.el = el
              }}
              className="absolute top-0 left-0 grid place-items-center text-base leading-none will-change-transform sm:text-sm"
              style={{ width: SIZE, height: SIZE }}
            >
              <motion.span
                className="absolute inset-0 rounded-full bg-card-foreground"
                initial={{ scale: 0, opacity: 0 }}
                animate={{
                  scale: readable || d.leaving ? 0 : 1,
                  opacity: readable || d.leaving || (shown && d.mode !== "free") || d.mode === "join" ? 0 : 1,
                }}
                onAnimationComplete={() => {
                  if (!d.leaving) return
                  dots.current = dots.current.filter((other) => other !== d)
                  redraw()
                }}
                transition={d.mode === "join" ? { duration: 0.06, delay: reduced ? 0 : JOIN } : { duration: reduced || shown ? 0 : 0.25, ease }}
              />
              <AnimatePresence>
                {readable && !shown && (
                  <motion.span
                    className="absolute -translate-y-px leading-none"
                    initial={false}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.06 }}
                  >
                    {password[d.slot]}
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          )
        })}
        {caret !== null && !busy && !shown && (phase !== "wrong" || password) && (
          <span ref={line} className="absolute top-0 left-0">
            <motion.span
              key={`${caret}-${password.length}`}
              className="absolute -top-2 left-0 h-4 w-px bg-card-foreground"
              animate={reduced ? undefined : { opacity: [1, 1, 0, 0] }}
              transition={{ duration: 1.06, times: [0, 0.5, 0.5, 1], repeat: Infinity, ease: "linear" }}
            />
          </span>
        )}
      </div>
    </motion.form>
  )
}

export default FallingPassword
