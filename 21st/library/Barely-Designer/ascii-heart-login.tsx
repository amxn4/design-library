"use client"

import * as React from "react"

/**
 * AsciiHeartLogin
 *
 * A clinician sign-in card set over an anatomical human heart drawn in ASCII
 * glyphs on a <canvas>. The glyphs lean toward the pointer, scatter calmly on a
 * wrong passphrase (no shake), drift back, and the heart beats once on success
 * before the card switches to a welcome state.
 *
 * - No dependencies beyond React. Animation is plain requestAnimationFrame.
 * - Colours come from theme tokens: the heart uses `--color-heart` when your
 *   theme defines it, otherwise Tailwind's rose (`--color-rose-600`). Shading is
 *   mixed against `--color-foreground` / `--color-background`, so it follows
 *   light and dark themes. Pass `heartColor` to override.
 * - prefers-reduced-motion: the heart is drawn once, static; no follow,
 *   scatter, beat or card transitions.
 */

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export interface AsciiHeartLoginCredentials {
  badgeId: string
  passphrase: string
}

/** `true` = signed in. `false` = show `errorMessage`. A string = show that string. */
export type AsciiHeartLoginValidateResult = boolean | string

export interface AsciiHeartLoginProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "onSubmit" | "title"> {
  /** Product name shown in the card kicker. */
  brandName?: string
  /** Text after the brand in the kicker, e.g. "Clinician sign-in". */
  kicker?: string
  /** Card heading. */
  title?: React.ReactNode
  /** Optional line under the heading. */
  description?: React.ReactNode
  badgeLabel?: string
  badgePlaceholder?: string
  /** Pre-fills the badge field. */
  defaultBadgeId?: string
  passphraseLabel?: string
  passphrasePlaceholder?: string
  submitLabel?: string
  /** Button text while `validate` is pending. */
  pendingLabel?: string
  /** Message shown (and announced) when `validate` returns `false`. */
  errorMessage?: string
  /** Messages for empty fields. These do not scatter the heart. */
  requiredMessages?: { badgeId?: string; passphrase?: string }
  /** Decide whether the credentials are accepted. Defaults to accepting anything. */
  validate?: (
    credentials: AsciiHeartLoginCredentials,
  ) => AsciiHeartLoginValidateResult | Promise<AsciiHeartLoginValidateResult>
  /** Called on every submit with filled-in fields, before `validate`. */
  onSubmit?: (credentials: AsciiHeartLoginCredentials) => void
  /** Called after the welcome state is shown. */
  onSuccess?: (credentials: AsciiHeartLoginCredentials) => void
  /** Called when the welcome state's sign-out button is pressed. */
  onSignOut?: () => void
  welcomeKicker?: string
  /** Welcome heading. A function receives the accepted credentials. */
  welcomeTitle?: React.ReactNode | ((credentials: AsciiHeartLoginCredentials) => React.ReactNode)
  welcomeDescription?: React.ReactNode
  /** Label in front of the badge ID on the welcome card. */
  welcomeBadgeLabel?: string
  signOutLabel?: string
  /** Hide the sign-out button on the welcome card. */
  hideSignOut?: boolean
  /** Any CSS colour or token, e.g. "var(--color-primary)". */
  heartColor?: string
  /** Let the glyphs lean toward the pointer. */
  followCursor?: boolean
  /** Rendered at the bottom of the card (hints, links). */
  footer?: React.ReactNode
}

/* -------------------------------------------------------------------------- */
/* Heart glyph map                                                            */
/* -------------------------------------------------------------------------- */

// Rest pose of the anatomical heart, baked from shaded luma/edge maps.
// One character per cell: " " empty, "0"-"9" fill shade bucket (glyph comes
// from RAMP), "a"+ an outline glyph from EDGE_GLYPHS * 3 + shade band.
const HEART_ROWS: readonly string[] = [
  "      j555v         0j0             jm                yj0",
  "     046654j       0554m           k55j              j553",
  "     046654j        454j           454j             j554j",
  "     046654j        k55j          j554             j554j",
  "     046654j        j55j          j552            0554j",
  "     046654j        j553          q55j           0455v",
  "     046654j        0554s        0554m           k553",
  "     046654j         z55j        j553           j5530",
  "     046654j         j55j        j55j          j554j",
  "     046654j         j553        k55j         j554j",
  "     046654j         0554m       454m        j554j",
  "     046654j          q55j      y554        0455j",
  "     046654j          j553      j553        k552",
  "     046654j          s5540     j55s       j5530",
  "     046654j           455j     k55j      j554j",
  "     046654j           j55p     454j     j554j",
  "     046654j           y554v   p554j    0455j",
  "     046654j        0jz45653j0 j553     k552                                    045j",
  "     046654j       j56666666553k55j    j5530                                    j55j",
  "     046654j       j5565555666554j    j554j                                     454j",
  "     046654j        j232sj34566655j   v54j                                     j553",
  "     046654j               0j45666530  y0                                      j55j",
  "     046654j                 j3556654j                                        0554j",
  "     046654j                   j456654j                                       j55j",
  "     046654j                    j456654j                                      454j",
  "     046654j                     j456654s                                    j553           0jj",
  "     j56654j                      j5566530                                   k54j         j4554j",
  "     j56654j                       j56665j                                  j552        j4554j0",
  "     v56654j                        j56654j                                 454j     0j5554j",
  "     j56654j                        0456653                                j55v   mj55553j",
  "     j56654j                         j56654j                              0554jj455554pvjt3m",
  "     j56654j                          456653                              j5565554445655554j",
  "     j56654j                          j56654j                           0455554456666543jg",
  "     j56654j                           45665y                          j555456666543jg",
  "     s56654j                           j56654y                        k555665543jg          mjj4554",
  "     045654j                           v55664j                      j5555543jg        mj455555543pj",
  "      45665j                            356653                     j5553jg       0jk5555432jjg",
  "      j566530                           j56654v                  s4554j      0j455543jj0",
  "      j5666533333333jj0                 j56654j                 j5553j    pk55543jg                 0",
  "       j5666544444444433jj               45665j               j5554j   0k5554sg           0mjjk4555553",
  "       s4566655555555444443jm            z56652              j5553j  j4554jy        mjk45555554433jjjs",
  "      j34566666555555555444432j          j56653            j4554j  j5552g      mj45555543jjg0",
  "     j34455677766666665555544433j        j56653           j5553j j554j0    jk555543jjy",
  "    j34455567777766666665555544432j      j566540         k5552  j44j    j45553jj0",
  "   p3445556667788777766666555554443y0    j56654m        k5552222jjjm j45542j              pjj4s0",
  "   3445556666778888777766666555554443j   j56654m    mj356553444444455553j           0jj45555542",
  "  j34455666677778888777776666655554443j  j56654m  j3446664455555555543333j     vjt5555543jjg",
  " 03445556667777777777777777666665555443j j56654j034456664566655555555554444jk5555432jg",
  " j34455666677777777777777777766665555443jj56654jv44577656666666666666566666543jjg",
  " 344555666777777778777777777776666555544335666423457765666777777766677765433320",
  "j34455566677777778887777777777766666555444666653456765667777777777877555655443p",
  "j344556666777777788888777777777776666555556666524666556677778788877677666555443m",
  "v4455566667777777888888777777777776666655566664jk665456667777887787777766555443j",
  "3445556667777777788888888777777777766666557766546653555666777788887777666555443j",
  "34455566677777777888888888777777777776666677665665344555666777888777766655544420",
  "344555666777777778888888887777777777776666777656642344555666777877776665554443j",
  "34455566677777777888888888777777777777666677766652 j3445566677777654433333333j",
  "2445556666777777788888888877777777777766667766664j  j44555654334555554444333j",
  "j444556666777777788888888877777777777766667766653 j34444333555566777766655433jm",
  "j3445556667777777788888888777777777777666677666523433334445678888777666554444432j",
  "j344555666777777778888888887777777777776666665423333444566677788877766555555544433j",
  "034455566677777777888888888877777777777666655244444456655666677766776666665555544433j",
  " 244555666677777778888888888877777777777666434445566666355777777777777666666555554443yv",
  " j3445556667777777778888888887777777777743555566666666645567777777777777766666555554443j",
  " 0344555666777777777788888888877777776445567776666667777455677777777777777766666555544432m",
  "  j344555666777777777778888888877774355678777777777777777555777777777777777776666655554443j",
  "  03445556666777777777778888888774455688777777777777777776555777777777777777776666655554443j",
  "   j3445556666777777777777788873455788777777777777777777776556777777777777777777666665554443j",
  "    j3445556666777777777777763556788877777777777777777777775556887777777777777777666665555443j",
  "     y3445556666777777777743556888888888777777777777777777774557888777777777777777766665555443j",
  "      j3445556666667777634556887788888877777777777777778888875558888877777777777777766665555443j",
  "       j44455556666664355578777777888878877777777778888888888555688888877777777777777666655544430",
  "      j56654555555533555777777777778778888888777888888888888884557888888777777777777776666555443j",
  "     04666533445534445666677777777777777888888888888888888888874558888888777777777777776666555443m",
  "     04666422334444565566667777777777777788888888888888888888886556888888887777777777777666555443j",
  "     046654j j233444455566667777777777777788888888888888888888884557888888887777777777776666555443m",
  "     046654j   yj233445556666777777777777778888888888888888888887455888888888777777777776666555443j",
  "     046654j      023445556666677777777777777888888888888888888885556888888887777777777776665554432",
  "     046654j      j555455556666677777777777777778888888888888888884557888888877777777777766665544430",
  "     046654j      456643455556666777777777777777777788888888888888745688888887777777777776666555443m",
  "     046654j      456542345555666677777777777777777777778888888888845578888887777777777776666555443j",
  "     046654j      45653s334555566667777777777777777777778888888888884558888887777777777776666555443j",
  "     046654j      45653 j33445556666677777777777777777777888888888885556888887777777777776666555443j",
  "     046654j      45653  j3334555566666777777777777777777788888888888455788887777777777776666555443j",
  "     046654j      45653   j3334555566666667777777777777777788888888886556888777777777777766655544430",
  "     046654j      45653    j23344555566666666677777777777777788888888845578877777777777776665554432",
  "     046654j      45653      j33345555555566666677777777777777888888887455887777777777776666555443j",
  "     046654j      45653       j2334455555555566667777777777777778888888555687777777777776666555443j",
  "     046654j      45653         j234444444555566667777777777777777888888455777777777777766655544430",
  "     046654j      45653           j23333344455566667777777777777777788887455777777777776666555443j",
  "     046654j      45653              0sgj34445556666677777777777777777777555677777777776666555443j",
  "     046654j      45653                  j3444555566667777777777777777777745567777777776665554433",
  "     046654j      45653                   j34445555666667777777777777777777455777777776666555443j",
  "     046654j      45653                    02344555566666677777777777777777555677777776665554443j",
  "     046654j      45653                      j3444555566666677777777777777774556777776666555443j",
  "     046654j      45653                       j344445555666666777777777777777455677766665554432",
  "     046654j      45653                        0j344455555666666677777777777765557766665554443j",
  "     046654j      45653                          j2344445555566666666677777777555566665554443j",
  "     046654j      45653                            j2344445555556666666666666664555665554443j",
  "     046654j      45653                              jj334444555555566666666666645555554443j",
  "     046654j      45653                                 j234444455555555555555555444554443j",
  "     046654j      45653                                   0j23344444455555555555554454443j",
  "     046654j      45653                                       gj333444444444444444444433g",
  "     046654j      45653                                           gjj33333344444444332j",
  "     046654j      45653                                                 0sjjjjjjjjjg0",
  "     045654j      35653",
  "      j444s       j332g",
]

const RAMP = ".:;+*#%@#@"
const EDGE_GLYPHS = ["_", "-", "/", "|", "\\", ",", ".", ";", "`"]
const CELL_W = 5
const CELL_H = 8
const GRID_ROWS = HEART_ROWS.length
const GRID_COLS = HEART_ROWS.reduce((m, r) => Math.max(m, r.length), 0)
const SHADES = 10

interface Glyph {
  col: number
  row: number
  ch: string
  shade: number
  bucket: number
  seed: number
}

function cellSeed(col: number, row: number) {
  let n = Math.imul(col, 73856093) ^ Math.imul(row, 19349663) ^ 20261123
  n = Math.imul(n ^ (n >>> 16), 2246822507)
  return (n >>> 0) / 4294967296
}

let glyphCache: Glyph[] | null = null
function heartGlyphs(): Glyph[] {
  if (glyphCache) return glyphCache
  const out: Glyph[] = []
  HEART_ROWS.forEach((line, row) => {
    for (let col = 0; col < line.length; col++) {
      const code = line.charCodeAt(col)
      if (code === 32) continue
      let ch: string
      let shade: number
      if (code >= 48 && code <= 57) {
        const b = code - 48
        shade = (b + 0.5) / SHADES
        ch = RAMP[Math.min(RAMP.length - 1, Math.floor(shade * (RAMP.length - 0.01)))]
      } else {
        const v = code - 97
        ch = EDGE_GLYPHS[Math.floor(v / 3)] ?? "."
        shade = [0.2, 0.5, 0.85][v % 3]
      }
      const bucket = Math.min(SHADES - 1, Math.floor(shade * SHADES))
      out.push({ col, row, ch, shade, bucket, seed: cellSeed(col, row) })
    }
  })
  // Batch by colour bucket so the canvas changes fillStyle rarely.
  out.sort((a, b) => a.bucket - b.bucket)
  glyphCache = out
  return out
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ")
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

type RGB = [number, number, number]
const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
]

/** Resolve any CSS colour string (oklch, color-mix result, ...) to sRGB bytes. */
function resolveChannels(color: string, scratch: CanvasRenderingContext2D): RGB {
  scratch.clearRect(0, 0, 1, 1)
  scratch.fillStyle = color
  scratch.fillRect(0, 0, 1, 1)
  const d = scratch.getImageData(0, 0, 1, 1).data
  return [d[0], d[1], d[2]]
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false)
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReduced(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])
  return reduced
}

interface Tween {
  key: AnimKey
  from: number
  to: number
  start: number
  dur: number
  ease: (t: number) => number
}
type AnimKey = "scatter" | "beat" | "ripple" | "follow"

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

export function AsciiHeartLogin({
  brandName = "Linetype",
  kicker = "Clinician sign-in",
  title = "Sign in",
  description,
  badgeLabel = "Badge ID",
  badgePlaceholder = "Enter badge ID",
  defaultBadgeId = "",
  passphraseLabel = "Passphrase",
  passphrasePlaceholder = "Enter passphrase",
  submitLabel = "Sign in",
  pendingLabel = "Checking…",
  errorMessage = "Passphrase is incorrect",
  requiredMessages,
  validate,
  onSubmit,
  onSuccess,
  onSignOut,
  welcomeKicker = "Session ready",
  welcomeTitle = "Welcome back",
  welcomeDescription,
  welcomeBadgeLabel = "Badge",
  signOutLabel = "Sign out",
  hideSignOut = false,
  heartColor,
  followCursor = true,
  footer,
  className,
  style,
  ...rest
}: AsciiHeartLoginProps) {
  const uid = React.useId()
  const ids = {
    title: `${uid}-title`,
    badge: `${uid}-badge`,
    badgeMsg: `${uid}-badge-msg`,
    pass: `${uid}-pass`,
    passMsg: `${uid}-pass-msg`,
    welcome: `${uid}-welcome`,
  }

  const reducedMotion = usePrefersReducedMotion()

  const [badgeId, setBadgeId] = React.useState(defaultBadgeId)
  const [passphrase, setPassphrase] = React.useState("")
  const [badgeError, setBadgeError] = React.useState<string | null>(null)
  const [passError, setPassError] = React.useState<string | null>(null)
  const [status, setStatus] = React.useState<"idle" | "pending" | "success">("idle")
  const [accepted, setAccepted] = React.useState<AsciiHeartLoginCredentials | null>(null)
  const [announcement, setAnnouncement] = React.useState("")
  // Focus requests run after React re-enables the inputs.
  const [focusRequest, setFocusRequest] = React.useState<{ field: "badge" | "pass"; select: boolean; n: number } | null>(null)

  const rootRef = React.useRef<HTMLElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const cardRef = React.useRef<HTMLDivElement>(null)
  const toneRefs = React.useRef<Array<HTMLSpanElement | null>>([])
  const badgeRef = React.useRef<HTMLInputElement>(null)
  const passRef = React.useRef<HTMLInputElement>(null)
  const welcomeRef = React.useRef<HTMLHeadingElement>(null)

  const [cardTop, setCardTop] = React.useState<number | null>(null)

  // Mutable animation state, read by the draw loop.
  const anim = React.useRef({
    values: { scatter: 0, beat: 0, ripple: 0, follow: 0 } as Record<AnimKey, number>,
    tweens: [] as Tween[],
    pointer: { x: 0, y: 0 },
    rippleOrigin: { x: 0, y: 0 },
    layout: { w: 0, h: 0, dpr: 1, heartLeft: 0, heartTop: 0, k: 1 },
    palette: [] as string[][], // [tintStep][bucket]
    raf: 0,
    reduced: false,
  })
  const drawRef = React.useRef<() => void>(() => {})
  const kickRef = React.useRef<() => void>(() => {})
  const timers = React.useRef<number[]>([])

  /* ------------------------------ drawing ------------------------------- */

  const draw = React.useCallback(() => {
    const canvas = canvasRef.current
    const a = anim.current
    if (!canvas || !a.layout.w || !a.palette.length) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const { w, h, dpr, heartLeft, heartTop, k } = a.layout
    const v = a.values
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)

    const beatScale = 1 + 0.045 * v.beat
    const cw = CELL_W * k * beatScale
    const ch = CELL_H * k * beatScale
    const heartW = GRID_COLS * CELL_W * k
    const heartH = GRID_ROWS * CELL_H * k
    const cx = heartLeft + heartW / 2
    const cy = heartTop + heartH / 2
    const ox = cx - (heartW * beatScale) / 2
    const oy = cy - (heartH * beatScale) / 2

    const fontPx = Math.max(3, CELL_H * k * beatScale)
    ctx.font = `700 ${fontPx.toFixed(2)}px ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace`
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"

    const sigma = 150 * k
    const twoSigma2 = 2 * sigma * sigma
    const followAmt = v.follow
    const px = a.pointer.x
    const py = a.pointer.y
    const scatter = v.scatter
    const rippleAmp = 8 * k * Math.sin(Math.PI * v.ripple)
    const ro = a.rippleOrigin
    const tint = Math.round(clamp(scatter, 0, 1) * 4)
    const pal = a.palette[tint] ?? a.palette[0]

    let currentBucket = -1
    let currentAlpha = -1
    const glyphs = heartGlyphs()
    for (let i = 0; i < glyphs.length; i++) {
      const g = glyphs[i]
      let x = ox + g.col * cw + cw / 2
      let y = oy + g.row * ch + ch / 2

      if (followAmt > 0.001) {
        const dx = x - px
        const dy = y - py
        const inf = Math.exp(-(dx * dx + dy * dy) / twoSigma2) * followAmt
        x -= dx * inf * 0.12
        y -= dy * inf * 0.12
      }
      if (rippleAmp > 0.01) {
        const dx = x - ro.x
        const dy = y - ro.y
        const dist = Math.hypot(dx, dy) || 1
        const wave = Math.sin(dist / k * 0.042 - v.ripple * 6.2) * Math.exp(-dist / (300 * k))
        x += (dx / dist) * rippleAmp * wave
        y += (dy / dist) * rippleAmp * wave
      }
      if (scatter > 0.001) {
        const ang = g.seed * Math.PI * 2 + (g.seed - 0.5) * 0.8 * scatter
        const mag = scatter * (34 + 90 * g.seed) * k
        x += Math.cos(ang) * mag
        y += Math.sin(ang) * mag * 0.85
      }

      if (g.bucket !== currentBucket) {
        currentBucket = g.bucket
        ctx.fillStyle = pal[g.bucket]
      }
      const alpha = (0.82 + 0.18 * g.shade) * (1 - 0.12 * scatter)
      if (Math.abs(alpha - currentAlpha) > 0.01) {
        currentAlpha = alpha
        ctx.globalAlpha = alpha
      }
      ctx.fillText(g.ch, x, y)
    }
    ctx.globalAlpha = 1
  }, [])
  drawRef.current = draw

  const tick = React.useCallback((now: number) => {
    const a = anim.current
    a.raf = 0
    const remaining: Tween[] = []
    for (const t of a.tweens) {
      if (now < t.start) {
        remaining.push(t)
        continue
      }
      const p = t.dur <= 0 ? 1 : clamp((now - t.start) / t.dur, 0, 1)
      a.values[t.key] = t.from + (t.to - t.from) * t.ease(p)
      if (p < 1) remaining.push(t)
    }
    a.tweens = remaining
    drawRef.current()
    if (a.tweens.length) a.raf = requestAnimationFrame(tick)
  }, [])

  const kick = React.useCallback(() => {
    const a = anim.current
    if (!a.raf) a.raf = requestAnimationFrame(tick)
  }, [tick])
  kickRef.current = kick

  /** Queue a tween; `delay` in ms. Replaces queued tweens of the same key that start later. */
  const tweenTo = React.useCallback(
    (key: AnimKey, to: number, dur: number, ease = easeOutCubic, delay = 0, from?: number) => {
      const a = anim.current
      const start = performance.now() + delay
      if (delay === 0) a.tweens = a.tweens.filter((t) => t.key !== key)
      a.tweens.push({ key, from: from ?? a.values[key], to, start, dur, ease })
      if (delay > 0) {
        // `from` must be read when the tween starts, not now.
        const tw = a.tweens[a.tweens.length - 1]
        if (from === undefined) {
          const id = window.setTimeout(() => {
            tw.from = a.values[key]
          }, delay)
          timers.current.push(id)
        }
      }
      kickRef.current()
    },
    [],
  )

  /* ------------------------------ palette ------------------------------- */

  const readPalette = React.useCallback(() => {
    const scratch = document.createElement("canvas").getContext("2d", { willReadFrequently: true })
    if (!scratch) return
    const tones = toneRefs.current.map((el) =>
      resolveChannels(el ? getComputedStyle(el).color : "transparent", scratch),
    ) as RGB[]
    const [shadow, deep, base, light, danger] = tones
    const shadeColor = (s: number): RGB => {
      if (s < 0.35) return mix(shadow, deep, s / 0.35)
      if (s < 0.7) return mix(deep, base, (s - 0.35) / 0.35)
      return mix(base, light, (s - 0.7) / 0.3)
    }
    const palette: string[][] = []
    for (let step = 0; step <= 4; step++) {
      const row: string[] = []
      for (let b = 0; b < SHADES; b++) {
        const c = mix(shadeColor((b + 0.5) / SHADES), danger, (step / 4) * 0.25)
        row.push(`rgb(${Math.round(c[0])} ${Math.round(c[1])} ${Math.round(c[2])})`)
      }
      palette.push(row)
    }
    anim.current.palette = palette
    drawRef.current()
  }, [])

  /* ------------------------------ layout -------------------------------- */

  React.useLayoutEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return

    const measure = () => {
      const rect = root.getBoundingClientRect()
      const w = rect.width
      const h = rect.height
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`

      const pad = Math.max(16, Math.min(w, h) * 0.03)
      const gridW = GRID_COLS * CELL_W
      const gridH = GRID_ROWS * CELL_H
      const heartH = Math.min(h - pad * 2, ((w - pad * 2) * gridH) / gridW, 900)
      const k = heartH / gridH
      const heartW = gridW * k
      const heartLeft = (w - heartW) / 2
      const heartTop = (h - heartH) / 2
      anim.current.layout = { w, h, dpr, heartLeft, heartTop, k }

      // The card sits on the heart's chambers, below the great vessels (as in
      // the original film), but never past the bottom edge.
      const cardH = cardRef.current?.offsetHeight ?? 340
      const desired = heartTop + heartH * 0.41
      setCardTop(Math.max(pad, Math.min(desired, h - cardH - pad)))
      drawRef.current()
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    if (cardRef.current) ro.observe(cardRef.current)
    return () => ro.disconnect()
  }, [])

  // Palette follows the theme: re-read on mount, class/style changes on <html>
  // (shadcn's .dark), colour-scheme changes, and a new heartColor.
  React.useEffect(() => {
    readPalette()
    const mo = new MutationObserver(() => readPalette())
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] })
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    mq.addEventListener("change", readPalette)
    return () => {
      mo.disconnect()
      mq.removeEventListener("change", readPalette)
    }
  }, [readPalette, heartColor])

  React.useEffect(() => {
    anim.current.reduced = reducedMotion
    if (reducedMotion) {
      const a = anim.current
      a.tweens = []
      a.values = { scatter: 0, beat: 0, ripple: 0, follow: 0 }
      drawRef.current()
    }
  }, [reducedMotion])

  React.useEffect(() => {
    const a = anim.current
    const t = timers.current
    return () => {
      if (a.raf) cancelAnimationFrame(a.raf)
      a.raf = 0
      t.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  /* ------------------------------ pointer ------------------------------- */

  const followOn = followCursor && !reducedMotion
  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!followOn) return
    const rect = e.currentTarget.getBoundingClientRect()
    const a = anim.current
    a.pointer.x = e.clientX - rect.left
    a.pointer.y = e.clientY - rect.top
    if (a.values.follow < 1 && !a.tweens.some((t) => t.key === "follow" && t.to === 1)) {
      tweenTo("follow", 1, 400)
    }
    kick()
  }
  const handlePointerLeave = () => {
    if (!followOn) return
    tweenTo("follow", 0, 600, easeInOutCubic)
  }

  /* ------------------------------ submit -------------------------------- */

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms)
    timers.current.push(id)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (status !== "idle") return
    const creds = { badgeId: badgeId.trim(), passphrase }

    const missingBadge = !creds.badgeId
    const missingPass = !creds.passphrase
    setBadgeError(missingBadge ? requiredMessages?.badgeId ?? `${badgeLabel} is required` : null)
    setPassError(missingPass ? requiredMessages?.passphrase ?? `${passphraseLabel} is required` : null)
    if (missingBadge || missingPass) {
      setAnnouncement(
        [missingBadge && (requiredMessages?.badgeId ?? `${badgeLabel} is required`), missingPass && (requiredMessages?.passphrase ?? `${passphraseLabel} is required`)]
          .filter(Boolean)
          .join(". "),
      )
      setFocusRequest((r) => ({ field: missingBadge ? "badge" : "pass", select: false, n: (r?.n ?? 0) + 1 }))
      return
    }

    onSubmit?.(creds)
    setStatus("pending")
    setAnnouncement("")
    let result: AsciiHeartLoginValidateResult = true
    try {
      result = validate ? await validate(creds) : true
    } catch {
      result = false
    }

    if (result === true) {
      setAnnouncement("")
      const card = cardRef.current?.getBoundingClientRect()
      const root = rootRef.current?.getBoundingClientRect()
      if (card && root) {
        anim.current.rippleOrigin = {
          x: card.left - root.left + card.width / 2,
          y: card.top - root.top + card.height / 2,
        }
      }
      const finish = () => {
        setAccepted(creds)
        setStatus("success")
        setPassphrase("")
        onSuccess?.(creds)
      }
      if (anim.current.reduced) {
        finish()
      } else {
        // One heartbeat: quick systole, slower release, with a soft ripple.
        tweenTo("beat", 1, 180, easeOutCubic, 0, 0)
        tweenTo("beat", 0, 460, easeInOutCubic, 180, 1)
        tweenTo("ripple", 1, 1100, (t) => t, 0, 0)
        later(() => tweenTo("ripple", 0, 0, (t) => t, 0, 0), 1100)
        later(finish, 520)
      }
      return
    }

    const msg = typeof result === "string" && result ? result : errorMessage
    setStatus("idle")
    setPassError(msg)
    setAnnouncement(msg)
    setFocusRequest((r) => ({ field: "pass", select: true, n: (r?.n ?? 0) + 1 }))
    if (!anim.current.reduced) {
      // Calm scatter: drift out, hold, drift home. No shake.
      tweenTo("scatter", 1, 450, easeOutCubic)
      tweenTo("scatter", 0, 1300, easeInOutCubic, 950, 1)
    }
  }

  React.useEffect(() => {
    if (!focusRequest) return
    const el = (focusRequest.field === "badge" ? badgeRef : passRef).current
    el?.focus()
    if (focusRequest.select) el?.select()
  }, [focusRequest])

  // Move focus to the welcome heading so keyboard and screen-reader users land
  // on the new state.
  React.useEffect(() => {
    if (status === "success") {
      welcomeRef.current?.focus()
      setAnnouncement(
        typeof welcomeTitle === "string" ? `${welcomeTitle}. ${welcomeKicker}.` : welcomeKicker,
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status])

  const signOut = () => {
    setStatus("idle")
    setAccepted(null)
    setPassError(null)
    setBadgeError(null)
    setAnnouncement("")
    onSignOut?.()
    requestAnimationFrame(() => badgeRef.current?.focus())
  }

  /* ------------------------------- render ------------------------------- */

  const resolvedWelcome =
    typeof welcomeTitle === "function" ? (accepted ? welcomeTitle(accepted) : null) : welcomeTitle

  const inputCls = cn(
    "h-9 w-full min-w-0 rounded-md border border-input bg-background px-3 py-1 text-base shadow-xs md:text-sm",
    "transition-[color,box-shadow] motion-reduce:transition-none",
    "placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30",
    "outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
    "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
    "disabled:cursor-not-allowed disabled:opacity-50",
  )

  return (
    <section
      ref={rootRef}
      aria-labelledby={status === "success" ? ids.welcome : ids.title}
      data-slot="ascii-heart-login"
      data-state={status}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "relative isolate h-full min-h-[40rem] w-full overflow-hidden bg-background text-foreground",
        // Heart colour token: your theme's --color-heart, else Tailwind rose.
        "[--ascii-heart:var(--color-heart,var(--color-rose-600))]",
        className,
      )}
      style={heartColor ? ({ ...style, ["--ascii-heart" as string]: heartColor } as React.CSSProperties) : style}
      {...rest}
    >
      {/* Theme tone probes: resolved colours feed the canvas palette. */}
      <span aria-hidden className="pointer-events-none absolute size-0 overflow-hidden opacity-0">
        {/* shadow, deep, base, highlight. Dark theme lifts every tone toward the foreground. */}
        <span ref={(el) => { toneRefs.current[0] = el }} className="[color:color-mix(in_oklab,var(--ascii-heart)_50%,var(--color-foreground))] dark:[color:color-mix(in_oklab,var(--ascii-heart)_80%,var(--color-background))]" />
        <span ref={(el) => { toneRefs.current[1] = el }} className="[color:color-mix(in_oklab,var(--ascii-heart)_82%,var(--color-foreground))] dark:[color:var(--ascii-heart)]" />
        <span ref={(el) => { toneRefs.current[2] = el }} className="[color:var(--ascii-heart)] dark:[color:color-mix(in_oklab,var(--ascii-heart)_82%,var(--color-foreground))]" />
        <span ref={(el) => { toneRefs.current[3] = el }} className="[color:color-mix(in_oklab,var(--ascii-heart)_45%,var(--color-background))] dark:[color:color-mix(in_oklab,var(--ascii-heart)_55%,var(--color-foreground))]" />
        <span ref={(el) => { toneRefs.current[4] = el }} className="[color:var(--color-destructive)]" />
      </span>

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        data-slot="ascii-heart-canvas"
        className="pointer-events-none absolute inset-0 -z-10"
      />

      <div
        ref={cardRef}
        data-slot="ascii-heart-card"
        className={cn(
          "absolute left-1/2 w-[min(24rem,calc(100%-2rem))] -translate-x-1/2 rounded-2xl border border-border",
          "bg-card/85 p-6 text-card-foreground shadow-lg backdrop-blur-md sm:p-8",
        )}
        style={{ top: cardTop ?? "45%" }}
      >
        {status !== "success" ? (
          <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5" aria-busy={status === "pending"}>
            <header className="flex flex-col gap-1.5">
              <p className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted-foreground">
                {brandName}
                {kicker ? <span aria-hidden="true"> · </span> : null}
                {kicker ? <span className="sr-only">, </span> : null}
                {kicker}
              </p>
              <h2 id={ids.title} className="text-2xl font-semibold tracking-tight">
                {title}
              </h2>
              {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
            </header>

            <div className="flex flex-col gap-2">
              <label htmlFor={ids.badge} className="text-sm leading-none font-medium">
                {badgeLabel}
              </label>
              <input
                ref={badgeRef}
                id={ids.badge}
                name="badgeId"
                type="text"
                inputMode="text"
                autoComplete="username"
                autoCapitalize="characters"
                spellCheck={false}
                required
                placeholder={badgePlaceholder}
                value={badgeId}
                disabled={status === "pending"}
                aria-invalid={badgeError ? true : undefined}
                aria-describedby={badgeError ? ids.badgeMsg : undefined}
                onChange={(e) => {
                  setBadgeId(e.target.value)
                  if (badgeError) setBadgeError(null)
                }}
                className={cn(inputCls, "font-mono tracking-wide placeholder:font-sans placeholder:tracking-normal")}
              />
              {badgeError ? <FieldMessage id={ids.badgeMsg}>{badgeError}</FieldMessage> : null}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor={ids.pass} className="text-sm leading-none font-medium">
                {passphraseLabel}
              </label>
              <input
                ref={passRef}
                id={ids.pass}
                name="passphrase"
                type="password"
                autoComplete="current-password"
                required
                placeholder={passphrasePlaceholder}
                value={passphrase}
                disabled={status === "pending"}
                aria-invalid={passError ? true : undefined}
                aria-describedby={passError ? ids.passMsg : undefined}
                onChange={(e) => {
                  setPassphrase(e.target.value)
                  if (passError) setPassError(null)
                }}
                className={inputCls}
              />
              {passError ? <FieldMessage id={ids.passMsg}>{passError}</FieldMessage> : null}
            </div>

            <button
              type="submit"
              data-slot="ascii-heart-submit"
              disabled={status === "pending"}
              className={cn(
                "mt-1 inline-flex h-9 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs",
                "transition-[color,background-color,box-shadow] hover:bg-primary/90 motion-reduce:transition-none",
                "outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
                "disabled:cursor-progress disabled:opacity-60",
              )}
            >
              {status === "pending" ? pendingLabel : submitLabel}
            </button>

            {footer ? <div className="text-xs text-muted-foreground">{footer}</div> : null}
          </form>
        ) : (
          <div
            data-slot="ascii-heart-welcome"
            className="flex flex-col gap-2 transition-[opacity,translate] duration-500 ease-out starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none"
          >
            <p className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted-foreground">
              {brandName}
              <span aria-hidden="true"> · </span>
              <span className="sr-only">, </span>
              {welcomeKicker}
            </p>
            <h2
              id={ids.welcome}
              ref={welcomeRef}
              tabIndex={-1}
              className="rounded-sm text-3xl font-semibold tracking-tight outline-none focus-visible:ring-0 focus-visible:underline focus-visible:decoration-ring focus-visible:decoration-2 focus-visible:underline-offset-8"
            >
              {resolvedWelcome}
            </h2>
            {welcomeDescription ? <p className="text-sm text-muted-foreground">{welcomeDescription}</p> : null}
            {accepted ? (
              <p className="mt-2 text-xs text-muted-foreground">
                {welcomeBadgeLabel}{" "}
                <span className="font-mono text-sm font-bold tracking-wide text-foreground">{accepted.badgeId}</span>
              </p>
            ) : null}
            {!hideSignOut ? (
              <button
                type="button"
                onClick={signOut}
                data-slot="ascii-heart-sign-out"
                className={cn(
                  "mt-4 inline-flex h-9 w-full items-center justify-center rounded-md border border-input bg-background px-4 text-sm font-medium shadow-xs",
                  "transition-[color,background-color,box-shadow] hover:bg-accent hover:text-accent-foreground dark:bg-input/30 motion-reduce:transition-none",
                  "outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
                )}
              >
                {signOutLabel}
              </button>
            ) : null}
          </div>
        )}
      </div>

      {/* One polite live region for errors and the welcome state. */}
      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </p>
    </section>
  )
}

function FieldMessage({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="flex items-center gap-1.5 text-sm text-destructive">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-4 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" x2="12" y1="8" y2="12" />
        <line x1="12" x2="12.01" y1="16" y2="16" />
      </svg>
      {children}
    </p>
  )
}

export default AsciiHeartLogin
