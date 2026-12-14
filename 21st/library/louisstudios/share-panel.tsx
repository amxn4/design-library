"use client";

// Share Panel by Louis Studios.
// 220 more hand-made React components at https://studios.lou15.com/?ref=21st-code

import * as React from "react"

/* Share Panel: a calm share dialog that folds into a pill.
   Closed, it is a white pill with a stack of member avatars and a dark Share button. Open, the
   button stretches into the header of a panel with an email field, a role switch, the people who
   already have access and two actions. Invited emails drop out of the field as chips, ride down
   into the list when the invite lands, and every label change keeps its shared letters while the
   new ones blur in. All motion is computed from a list of timed events, so a pinned `time` renders
   the same frame every time and the showcase loop is perfectly seamless.
   Geometry is in "ref px": the open panel is 319 px wide; `scale` resizes the whole piece. */

export interface SharePanelMember {
  /** Display name shown in the list. */
  name: string
  /** Role label shown on the right of the row, for example "Owner". */
  role: string
  /** Two letters for the avatar. Defaults to the first letters of the name. */
  initials?: string
  /** Email address, if you track one. Not shown. */
  email?: string
}

export interface SharePanelInvite {
  /** Addresses being invited. */
  emails: string[]
  /** Role picked for them. */
  role: string
}

export interface SharePanelProps {
  /** Name of the thing being shared. The open header reads Share "title". */
  title?: string
  /** Visible text of the closed button and the first word of the open header. */
  label?: string
  /** People who already have access, in order. The first three also fill the avatar stack. */
  members?: SharePanelMember[]
  /** Roles the role switch cycles through, in order. */
  roles?: string[]
  /** Role picked when the panel opens. */
  defaultRole?: string
  /** Controlled open state. Pair it with `onOpenChange`. Leave undefined to let the panel keep it. */
  open?: boolean
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean
  /** Called whenever the panel opens or closes. */
  onOpenChange?: (open: boolean) => void
  /** Called when the role switch changes. */
  onRoleChange?: (role: string) => void
  /** Called with the invite when Send invite is pressed. Return a promise to keep the button spinning until it settles; a rejected promise puts the chips back. */
  onInvite?: (invite: SharePanelInvite) => void | Promise<unknown>
  /** Called with the link after Copy link wrote it to the clipboard. */
  onCopy?: (link: string) => void
  /** Link that Copy link puts on the clipboard. */
  link?: string
  /** Placeholder of the email field. */
  placeholder?: string
  /** Small heading above the member list. */
  listLabel?: string
  /** Visible text of the copy button. */
  copyLabel?: string
  /** Visible text of the copy button right after copying. */
  copiedLabel?: string
  /** Visible text of the invite button. */
  sendLabel?: string
  /** Visible text of the invite button while the invite is on its way. */
  sendingLabel?: string
  /** Visible text of the invite button once the invite is sent. */
  sentLabel?: string
  /** Shows a small monospaced line under the panel echoing the last event and its payload. Handy in demos; turn it off in a product. */
  showEvents?: boolean
  /** Plays the showcase tour: open, type an address, switch the role, send, copy the link, close. The first real click or key press hands the panel to the user. */
  autoPlay?: boolean
  /** Length of the showcase tour: "full" is about 20 s with every pause, "compact" about 12 s. */
  tour?: "full" | "compact"
  /** Pins the showcase tour to this time in ms instead of playing it. Handy for posters and tests. */
  time?: number
  /** Draws a pointer that walks through the showcase tour (only while it plays). */
  showCursor?: boolean
  /** Page colour behind the panel. Use "transparent" to sit it on your own surface. */
  background?: string
  /** Fill of the panel and of the closed pill. */
  panel?: string
  /** Fill of the header, the email field and the light buttons. */
  surface?: string
  /** Main text and icon colour. */
  color?: string
  /** Secondary text: role labels, the list heading, the placeholder. */
  muted?: string
  /** Fill of the dark Share and Send invite buttons. */
  button?: string
  /** Text and icon colour on the dark button. */
  buttonText?: string
  /** Fill of the invite button while there is nothing to send. */
  disabled?: string
  /** Colour of the sent and copied states. */
  success?: string
  /** Caret and focus ring colour. */
  accent?: string
  /** Avatar fills, used in turn for each member and invite chip. */
  avatarColors?: string[]
  /** Font stack for every label. */
  font?: string
  /** Font stack of the event line. */
  monoFont?: string
  /** Scale of the whole piece: 1 is a 319 px wide panel. It shrinks further on its own when the container is too small. */
  scale?: number
  /** Class name for the wrapper element. */
  className?: string
  /** Inline styles for the wrapper element. */
  style?: React.CSSProperties
}

/* ------------------------------------------------------------------ motion maths */

type Spring = { w: number; z: number; d: number }
type Axis = { x: Spring; y: Spring }

function springAt(ms: number, s: Spring): number {
  const t = (ms - s.d) / 1000
  if (t <= 0) return 0
  const { w, z } = s
  if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t)
  const wd = w * Math.sqrt(1 - z * z)
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t))
}

function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by
  return (x: number) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let t = x
    for (let i = 0; i < 8; i++) {
      const f = ((ax * t + bx) * t + cx) * t - x
      const d = (3 * ax * t + 2 * bx) * t + cx
      if (Math.abs(f) < 1e-5 || d === 0) break
      t -= f / d
    }
    return ((ay * t + by) * t + cy) * t
  }
}
const ease = bezier(0.25, 0.1, 0.25, 1)
const easeOut = bezier(0.2, 0.7, 0.3, 1)
const easeInOut = bezier(0.42, 0, 0.58, 1)
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const lerp = (a: number, b: number, k: number) => a + (b - a) * k
/** 0..1 progress of a tween that starts at `t0` and lasts `dur` ms. */
const tween = (now: number, t0: number, dur: number, fn = ease) => fn(clamp01((now - t0) / dur))

const SP_SMOOTH: Spring = { w: 18.5, z: 0.86, d: 0 }
const MOTION: Record<string, Axis> = {
  open: { x: { w: 18.5, z: 0.86, d: 0 }, y: { w: 14, z: 0.66, d: 57 } },
  close: { x: { w: 31.5, z: 0.94, d: 290 }, y: { w: 27, z: 0.96, d: 197 } },
  chip: { x: SP_SMOOTH, y: { w: 16.5, z: 0.64, d: -52 } },
  sent: { x: SP_SMOOTH, y: { w: 15.5, z: 0.64, d: -23 } },
  land: { x: SP_SMOOTH, y: { w: 18.5, z: 0.86, d: 0 } },
  base: { x: SP_SMOOTH, y: SP_SMOOTH },
  copy: { x: { w: 27, z: 0.9, d: 0 }, y: SP_SMOOTH },
  copyDone: { x: { w: 26, z: 0.92, d: 0 }, y: SP_SMOOTH },
}

/* ------------------------------------------------------------------ colour helpers */

function parseColor(c: string): [number, number, number, number] {
  const s = c.trim()
  if (s[0] === "#") {
    let h = s.slice(1)
    if (h.length === 3 || h.length === 4) h = h.split("").map((ch) => ch + ch).join("")
    const n = parseInt(h.slice(0, 6), 16)
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, a]
  }
  const m = s.match(/rgba?\(([^)]+)\)/i)
  if (m) {
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(parseFloat)
    return [p[0] || 0, p[1] || 0, p[2] || 0, p.length > 3 ? p[3] : 1]
  }
  const hm = s.match(/hsla?\(([^)]+)\)/i)
  if (hm) {
    const p = hm[1].split(/[ ,/]+/).filter(Boolean).map(parseFloat)
    const h = (((p[0] || 0) % 360) + 360) % 360, sat = (p[1] || 0) / 100, l = (p[2] || 0) / 100
    const k = (n: number) => (n + h / 30) % 12
    const a = sat * Math.min(l, 1 - l)
    const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
    return [f(0) * 255, f(8) * 255, f(4) * 255, p.length > 3 ? p[3] : 1]
  }
  return [0, 0, 0, 1]
}
function mix(a: string, b: string, k: number): string {
  const A = parseColor(a), B = parseColor(b)
  const r = (i: number) => Math.round(lerp(A[i], B[i], k))
  return `rgba(${r(0)}, ${r(1)}, ${r(2)}, ${lerp(A[3], B[3], k).toFixed(3)})`
}
function alpha(c: string, a: number): string {
  const A = parseColor(c)
  return `rgba(${Math.round(A[0])}, ${Math.round(A[1])}, ${Math.round(A[2])}, ${(A[3] * a).toFixed(3)})`
}

/* ------------------------------------------------------------------ text measuring */

const measureCache = new Map<string, number>()
let measureCtx: CanvasRenderingContext2D | null | undefined
function textWidth(text: string, weight: number, size: number, font: string): number {
  const key = `${weight}|${size}|${font}|${text}`
  const hit = measureCache.get(key)
  if (hit !== undefined) return hit
  if (measureCtx === undefined) {
    measureCtx = typeof document !== "undefined" ? document.createElement("canvas").getContext("2d") : null
  }
  let w = text.length * size * 0.56
  if (measureCtx) {
    measureCtx.font = `${weight} ${size}px ${font}`
    w = measureCtx.measureText(text).width
  }
  measureCache.set(key, w)
  return w
}

/* ------------------------------------------------------------------ state model */

type Chip = { id: number; email: string; t: number; color: number }
type Row = SharePanelMember & { id: number; t: number; from?: number; color: number }
type Hover = "" | "share" | "close" | "role" | "copy" | "send" | "input"

type Model = {
  open: boolean
  openT: number
  email: string
  typeT: number
  focus: boolean
  focusT: number
  role: number
  chips: Chip[]
  chipRowGone: boolean
  rows: Row[]
  phase: "idle" | "sending" | "sent"
  phaseT: number
  copied: boolean
  copyT: number
  log: string
  hover: Hover
  hoverT: number
  press: Hover
  pressT: number
  motion: string
  nextId: number
  nextColor: number
}

type Ev =
  | { t: number; k: "open" | "close" | "focus" | "blur" | "role" | "send" | "sending" | "copy" | "copyDone" | "sentDone" | "land" }
  | { t: number; k: "reset"; trim?: boolean }
  | { t: number; k: "type"; v: string }
  | { t: number; k: "commit" }
  | { t: number; k: "remove"; id: number }
  | { t: number; k: "sent"; ok: boolean }
  | { t: number; k: "hover"; v: Hover }
  | { t: number; k: "press"; v: Hover }

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim())
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s)
const initialsOf = (name: string) => {
  const parts = name.trim().split(/\s+/)
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : name.slice(0, 2)).toUpperCase()
}
const chipInitials = (email: string) => {
  const [a, b] = email.split("@")
  return ((a || "?")[0] + ((b || a || "?")[0] || "")).toUpperCase()
}
const nameFromEmail = (email: string) => cap(email.split("@")[0].split(/[._+-]/)[0])

function makeInitial(members: SharePanelMember[], roleIdx: number, open: boolean): Model {
  return {
    open,
    openT: -1e9,
    email: "",
    typeT: -1e9,
    focus: false,
    focusT: -1e9,
    role: roleIdx,
    chips: [],
    chipRowGone: true,
    rows: members.map((m, i) => ({ ...m, id: i, t: -1e9, color: i })),
    phase: "idle",
    phaseT: -1e9,
    copied: false,
    copyT: -1e9,
    log: "",
    hover: "",
    hoverT: -1e9,
    press: "",
    pressT: -1e9,
    motion: "base",
    nextId: members.length + 1,
    nextColor: members.length,
  }
}

type Ctx = { roles: string[]; defaultRole: number; link: string; baseRows: number }

function step(m: Model, e: Ev, c: Ctx): Model {
  const n: Model = { ...m, motion: "base" }
  switch (e.k) {
    case "open":
      if (m.open) return m
      n.open = true
      n.openT = e.t
      n.motion = "open"
      n.hover = ""
      break
    case "close":
      if (!m.open) return m
      n.open = false
      n.openT = e.t
      n.motion = "close"
      n.focus = false
      n.log = "close → {}"
      n.hover = ""
      break
    case "reset":
      if (e.trim) n.rows = m.rows.slice(0, c.baseRows)
      n.role = c.defaultRole
      n.email = ""
      n.chips = []
      n.chipRowGone = true
      n.phase = "idle"
      n.copied = false
      break
    case "focus":
      n.focus = true
      n.focusT = e.t
      break
    case "blur":
      n.focus = false
      break
    case "type":
      n.email = e.v
      n.typeT = e.t
      break
    case "role":
      n.role = (m.role + 1) % c.roles.length
      n.log = `role → {"role":"${c.roles[n.role]}"}`
      n.focus = false
      break
    case "commit": {
      const v = m.email.trim()
      if (!isEmail(v)) return m
      n.chips = [...m.chips, { id: m.nextId, email: v, t: e.t, color: m.nextColor }]
      n.nextId = m.nextId + 1
      n.nextColor = m.nextColor + 1
      n.email = ""
      n.typeT = e.t
      n.chipRowGone = false
      n.motion = "chip"
      break
    }
    case "remove":
      n.chips = m.chips.filter((ch) => ch.id !== e.id)
      if (!n.chips.length) n.chipRowGone = true
      n.motion = "chip"
      break
    case "send": {
      const v = m.email.trim()
      if (isEmail(v)) {
        n.chips = [...m.chips, { id: m.nextId, email: v, t: e.t, color: m.nextColor }]
        n.nextId = m.nextId + 1
        n.nextColor = m.nextColor + 1
        n.email = ""
        n.typeT = e.t
        n.chipRowGone = false
        n.motion = "chip"
      }
      break
    }
    case "sending":
      n.phase = "sending"
      n.phaseT = e.t
      n.focus = false
      break
    case "sent":
      if (!e.ok) {
        n.phase = "idle"
        n.phaseT = e.t
        break
      }
      n.phase = "sent"
      n.phaseT = e.t
      n.log = `invite → ${JSON.stringify({ emails: m.chips.map((ch) => ch.email), role: c.roles[m.role] })}`
      n.rows = [
        ...m.rows,
        ...m.chips.map((ch) => ({ name: nameFromEmail(ch.email), role: c.roles[m.role], email: ch.email, id: ch.id, t: e.t, from: ch.id, color: ch.color })),
      ]
      n.chips = []
      n.motion = "sent"
      break
    case "land":
      n.chipRowGone = true
      n.motion = "land"
      break
    case "sentDone":
      n.phase = "idle"
      n.phaseT = e.t
      break
    case "copy":
      n.copied = true
      n.copyT = e.t
      n.log = `copy → ${JSON.stringify({ link: c.link })}`
      n.motion = "copy"
      break
    case "copyDone":
      n.copied = false
      n.copyT = e.t
      n.motion = "copyDone"
      break
    case "hover":
      if (m.hover === e.v) return m
      n.hover = e.v
      n.hoverT = e.t
      break
    case "press":
      n.press = e.v
      n.pressT = e.t
      break
  }
  return n
}

/* ------------------------------------------------------------------ layout */

const TYPE = { fontFamily: '-apple-system, BlinkMacSystemFont, SF Pro Text, Inter, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif' }
const MONO = { fontFamily: 'ui-monospace, SF Mono, SFMono-Regular, Menlo, Consolas, monospace' }
const FONT_DEFAULT = TYPE.fontFamily
const MONO_DEFAULT = MONO.fontFamily

const PW = 319 // open panel width (white box)
const PAD = 8.75
const CH = 46.75 // control height
const ROW = 46.5
const CHIP_ROW = 42.5
const PILL_H = 57
const BTN_H = 46.75

type Rect = { x: number; y: number; w: number; h: number }
type Layout = Record<string, number>

function shareLabelW(label: string, font: string) {
  return 17.5 + 16 + 8 + textWidth(label, 600, 16, font) + 20
}

/** Every animated coordinate for one model, relative to the panel centre. */
function layoutOf(m: Model, c: Ctx & { label: string; font: string; copyLabel: string; copiedLabel: string; roleNames: string[] }): Layout {
  const L: Layout = {}
  const rows = m.rows.length
  // chips: x/y of each chip id (laid out left to right, wrapping onto new lines)
  let cx = 8, line = 0
  m.chips.forEach((ch) => {
    const w = chipWidth(ch.email, c.font)
    if (cx > 8 && cx + w > PW - 8) {
      cx = 8
      line++
    }
    L["chipX" + ch.id] = cx
    L["chipOff" + ch.id] = 127.5 + line * 40
    cx += w + 6
  })
  const chipRow = m.chipRowGone ? 0 : CHIP_ROW + line * 40
  const H = 376 + (rows - 3) * ROW + chipRow
  const btnW = shareLabelW(c.label, c.font)
  const stackW = 36 + 23.5 * 2
  const pillW = 11 + stackW + 6 + btnW + 5
  if (m.open) {
    L.boxW = PW
    L.boxH = H
  } else {
    L.boxW = pillW
    L.boxH = PILL_H
  }
  const top = -L.boxH / 2
  const left = -L.boxW / 2
  L.top = top
  L.left = left
  if (m.open) {
    L.hx0 = left + PAD
    L.hx1 = left + PW - PAD - CH - 9
    L.hy0 = top + 8.5
    L.hy1 = top + 8.5 + CH
  } else {
    L.hx1 = left + pillW - 5
    L.hx0 = L.hx1 - btnW
    L.hy0 = -BTN_H / 2
    L.hy1 = BTN_H / 2
  }
  // panel content, as offsets from the top of the box (kept while closed)
  L.listOff = chipRow
  L.footOff = H - 8.25 - CH
  // role chip width
  const roleText = c.roleNames[m.role] || ""
  L.roleW = 13 + textWidth(roleText, 600, 14, c.font) + 6 + 10 + 12
  // copy button width
  const copyText = m.copied ? c.copiedLabel : c.copyLabel
  L.copyW = 17.5 + 15 + 9.5 + textWidth(copyText, 600, 16, c.font) + 23
  // rows: y centre of each row id
  m.rows.forEach((r, i) => {
    L["rowOff" + r.id] = chipRow + 186.75 + i * 46.75
  })
  return L
}

function chipWidth(email: string, font: string) {
  return Math.min(199.75, 35.75 + textWidth(email, 500, 14, font) + 32)
}

/* ------------------------------------------------------------------ the showcase tour */

const F = 1000 / 30 // one reference frame in ms
const DEMO_EMAIL = "nadia@example.com"
const KEY_FRAMES = [109, 112, 121, 124, 128, 134, 141, 163, 175, 184, 189, 194, 202, 209, 214, 219, 227]

type Script = { period: number; events: Ev[]; toFull: (t: number) => number }

/* Pointer path of the reference tour, one point every second frame (ref px from the panel centre). */
const CURSOR_PATH = "142,-161 142,-161 140,-160 140,-160 140,-160 136,-139 107,-62 86,-17 63,32 61,42 61,59 60,75 60,76 60,76 60,76 60,76 60,76 60,76 60,76 60,76 60,76 60,76 60,76 60,76 60,76 57,72 53,63 50,58 48,51 46,45 44,38 42,34 40,28 38,21 38,16 38,13 38,13 38,13 37,12 36,11 36,11 41,27 56,61 63,85 67,97 68,101 68,101 68,101 68,101 68,101 68,101 68,101 68,101 68,101 68,101 68,101 68,101 68,101 68,101 68,101 68,101 68,101 68,101 68,101 69,101 69,101 69,101 69,101 69,101 69,101 69,101 69,101 69,101 69,101 69,101 69,101 70,101 70,101 70,101 70,101 70,101 70,101 70,101 70,101 70,101 70,101 70,101 70,101 70,101 70,101 70,101 71,101 71,101 71,101 71,101 71,101 71,101 71,101 71,101 71,101 71,101 71,101 71,101 72,101 72,101 72,101 72,101 72,101 72,101 72,101 72,101 72,101 72,101 72,101 72,101 72,101 72,101 72,101 73,101 73,101 73,101 105,102 127,103 137,103 139,102 114,-6 104,-72 103,-75 102,-75 102,-75 102,-76 104,-81 105,-82 106,-83 106,-83 106,-83 106,-83 106,-83 106,-83 106,-83 106,-83 106,-83 106,-83 106,-83 107,-83 109,-83 109,-83 109,-83 109,-83 109,-83 109,-83 109,-83 109,-83 109,-83 109,-83 109,-74 108,-54 105,-36 102,-15 99,8 97,32 96,56 96,80 96,98 98,114 100,126 102,133 103,139 104,145 104,151 105,154 105,154 105,154 105,154 105,154 105,154 105,154 105,154 105,154 105,154 105,154 105,154 105,154 106,154 106,154 106,154 106,154 106,154 107,154 107,155 107,155 107,155 107,155 108,155 117,158 137,163 156,168 171,171 181,174 194,177 206,180 213,181 217,182 221,183 223,183 223,183 223,183 223,183 223,183 223,183 223,183 223,183 223,183 223,183 223,183 223,183 223,183 223,183 223,183 223,183 223,183 223,183 223,183 223,183 223,183 223,183 223,183 223,183 223,183 223,183 223,183 221,185 219,187 215,189 211,191 207,194 200,195 182,177 172,150 171,147 166,114 156,26 151,-26 148,-50 146,-71 145,-80 144,-75 102,16 1,120 -48,157 -60,166 -58,174 -59,177 -60,176 -60,175 -60,175 -60,175 -59,176 -52,180 -38,187 -24,195 4,206 28,214 47,218 69,221 88,225 105,228 110,230 110,230 110,230 110,230 110,230 110,230 124,224 170,198 191,185 200,178 212,169 222,158 236,129 245,96 233,47 200,-12 175,-49 158,-73 147,-96 143,-121 139,-146 137,-156 137,-157 138,-158 140,-159 141,-160 142,-161 142,-161 142,-161"
const HAND_RUNS: [number, number][] = [[1, 4.5], [66.5, 78.5], [253.5, 311.5], [333.5, 392.5], [500.5, 520.5], [579.5, 592]]
let cursorPts: number[][] | null = null
function cursorAt(frame: number): { x: number; y: number; hand: boolean } {
  if (!cursorPts) cursorPts = CURSOR_PATH.split(" ").map((p) => p.split(",").map(Number))
  const u = (frame - 1) / 2
  const i = Math.max(0, Math.min(cursorPts.length - 1, Math.floor(u)))
  const j = Math.min(cursorPts.length - 1, i + 1)
  const k = clamp01(u - i)
  const hand = HAND_RUNS.some(([a, b]) => frame >= a && frame < b)
  return { x: lerp(cursorPts[i][0], cursorPts[j][0], k), y: lerp(cursorPts[i][1], cursorPts[j][1], k), hand }
}

const CURSOR_INK = "#000000" // ls:keep
const CURSOR_FILL = "#ffffff" // ls:keep
const CURSOR_SHADOW = "drop-shadow(0 0.6px 0.8px rgba(0, 0, 0, 0.35))" // ls:keep

/* The compact tour replays the full one with the idle stretches sped up: [full frame, speed]. */
const COMPACT_WARP: [number, number][] = [
  [1, 1], [22, 6], [64, 1], [108, 2], [230, 2], [252, 2], [273, 1], [310, 1.3], [336, 2], [361, 1], [430, 6], [498, 1], [530, 4], [578, 1],
]

function buildScript(tour: "full" | "compact"): Script {
  // Frame times from the reference recording (frame n is shown at (n - 1) / 30 s).
  const at = (frame: number) => (frame - 1) * F
  const ev: Ev[] = []
  ev.push({ t: at(1), k: "hover", v: "close" })
  ev.push({ t: at(4.6), k: "close" })
  ev.push({ t: at(40), k: "reset", trim: true })
  ev.push({ t: at(67), k: "hover", v: "share" })
  ev.push({ t: at(78.5), k: "open" })
  ev.push({ t: at(78.5), k: "hover", v: "" })
  ev.push({ t: at(89.5), k: "focus" })
  KEY_FRAMES.forEach((f, i) => ev.push({ t: at(f - 0.5), k: "type", v: DEMO_EMAIL.slice(0, i + 1) }))
  ev.push({ t: at(253), k: "hover", v: "role" })
  ev.push({ t: at(273.5), k: "role" })
  ev.push({ t: at(296.5), k: "role" })
  ev.push({ t: at(311.5), k: "hover", v: "" })
  ev.push({ t: at(334), k: "hover", v: "send" })
  ev.push({ t: at(361.05), k: "send" })
  ev.push({ t: at(371.5), k: "sending" })
  ev.push({ t: at(399.1), k: "sent", ok: true })
  ev.push({ t: at(412.8), k: "land" })
  ev.push({ t: at(392.5), k: "hover", v: "" })
  ev.push({ t: at(444.6), k: "sentDone" })
  ev.push({ t: at(501), k: "hover", v: "copy" })
  ev.push({ t: at(517.5), k: "copy" })
  ev.push({ t: at(520.5), k: "hover", v: "" })
  ev.push({ t: at(561.6), k: "copyDone" })
  ev.push({ t: at(580), k: "hover", v: "close" })
  ev.sort((p, q) => p.t - q.t)
  const fullPeriod = at(591)
  if (tour === "full") return { period: fullPeriod, events: ev, toFull: (t) => t }
  // piecewise-linear warp: compact ms -> full ms
  const knots: [number, number][] = [[0, 0]] // [compact, full]
  for (let i = 0; i < COMPACT_WARP.length; i++) {
    const [f0, sp] = COMPACT_WARP[i]
    const f1 = i + 1 < COMPACT_WARP.length ? COMPACT_WARP[i + 1][0] : 591
    const c0 = knots[knots.length - 1][0]
    knots.push([c0 + ((f1 - f0) * F) / sp, at(f1)])
  }
  // stretch the last stretch so the lap is a whole 12 s
  const target = 12000
  const last = knots[knots.length - 1], prev = knots[knots.length - 2]
  last[0] = target
  void prev
  const toFull = (c: number) => {
    for (let i = 1; i < knots.length; i++) {
      if (c <= knots[i][0]) {
        const [c0, u0] = knots[i - 1], [c1, u1] = knots[i]
        return u0 + ((c - c0) / (c1 - c0)) * (u1 - u0)
      }
    }
    return knots[knots.length - 1][1]
  }
  const toCompact = (u: number) => {
    for (let i = 1; i < knots.length; i++) {
      if (u <= knots[i][1]) {
        const [c0, u0] = knots[i - 1], [c1, u1] = knots[i]
        return c0 + ((u - u0) / (u1 - u0)) * (c1 - c0)
      }
    }
    return target
  }
  return { period: target, events: ev.map((e) => ({ ...e, t: toCompact(e.t) }) as Ev), toFull }
}

/* ------------------------------------------------------------------ track evaluation */

type Snap = { t: number; m: Model; L: Layout; motion: Axis }

/** Value of layout key `key` on axis `ax` at time `now`, chained through every retarget. */
function track(snaps: Snap[], key: string, ax: "x" | "y", now: number): number {
  let val = NaN
  let from = NaN
  let target = NaN
  let t0 = 0
  let sp: Spring = SP_SMOOTH
  for (let i = 0; i < snaps.length; i++) {
    const s = snaps[i]
    if (s.t > now) break
    const v = s.L[key]
    if (v === undefined) continue
    if (isNaN(target)) {
      target = v
      from = v
      t0 = s.t
      continue
    }
    if (v !== target) {
      const cur = from + (target - from) * springAt(s.t - t0, sp)
      from = cur
      target = v
      t0 = s.t
      sp = s.motion[ax]
    }
  }
  if (isNaN(target)) return 0
  val = from + (target - from) * springAt(now - t0, sp)
  return val
}

/** Time of the last snapshot where `pick` changed, and its previous value. */
function lastChange<T>(snaps: Snap[], now: number, pick: (m: Model) => T): { t: number; prev: T; cur: T } {
  let cur = pick(snaps[0].m)
  let prev = cur
  let t = -1e9
  for (let i = 1; i < snaps.length; i++) {
    if (snaps[i].t > now) break
    const v = pick(snaps[i].m)
    if (v !== cur) {
      prev = cur
      cur = v
      t = snaps[i].t
    }
  }
  return { t, prev, cur }
}

function modelAt(snaps: Snap[], now: number): Snap {
  let s = snaps[0]
  for (let i = 1; i < snaps.length; i++) {
    if (snaps[i].t > now) break
    s = snaps[i]
  }
  return s
}

/* ------------------------------------------------------------------ morphing text */

type TextHist = { t: number; text: string }[]

function textHistory(snaps: Snap[], now: number, pick: (m: Model) => string): TextHist {
  const out: TextHist = []
  for (let i = 0; i < snaps.length; i++) {
    if (snaps[i].t > now) break
    const v = pick(snaps[i].m)
    if (!out.length || out[out.length - 1].text !== v) out.push({ t: i === 0 ? -1e9 : snaps[i].t, text: v })
  }
  return out
}

const lcp = (a: string, b: string) => {
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i++
  return i
}

function MorphText(props: {
  hist: TextHist
  now: number
  color: string
  weight: number
  size: number
  font: string
  stagger?: number
  dur?: number
  blur?: number
  exitDur?: number
  restartOnGrow?: boolean
  delay?: number
}) {
  const { hist, now, color, weight, size, font } = props
  const stagger = props.stagger ?? 22
  const dur = props.dur ?? 150
  const blurPx = props.blur ?? 4
  const exitDur = props.exitDur ?? 0
  if (!hist.length) return null
  // when did each character of the current text arrive
  let born: number[] = []
  let text = ""
  let leaving: { text: string; t: number; at: number } | null = null
  for (const h of hist) {
    const p = props.restartOnGrow && h.text.length > text.length && text ? 0 : lcp(text, h.text)
    if (text.length > p) leaving = { text: text.slice(p), t: h.t, at: p }
    const nb: number[] = []
    for (let i = 0; i < h.text.length; i++) nb.push(i < p ? born[i] : h.t + (props.delay ?? 0) + (i - p) * stagger)
    born = nb
    text = h.text
  }
  const prefixW = leaving ? textWidth(text.slice(0, leaving.at), weight, size, font) : 0
  const out: React.ReactNode[] = []
  for (let i = 0; i < text.length; i++) {
    const raw = clamp01((now - born[i]) / dur)
    const k = easeOut(raw)
    const b = (1 - k) * blurPx
    out.push(
      <span key={i} style={{ opacity: easeOut(clamp01(raw * 1.7)), filter: b > 0.05 ? `blur(${b.toFixed(2)}px)` : undefined, whiteSpace: "pre" }}>
        {text[i]}
      </span>,
    )
  }
  let ghost: React.ReactNode = null
  if (leaving) {
    const k = exitDur > 0 ? clamp01((now - leaving.t) / exitDur) : 1
    if (k < 1) {
      ghost = (
        <span aria-hidden style={{ position: "absolute", left: prefixW, top: 0, whiteSpace: "pre", opacity: 1 - k, filter: `blur(${(k * 4).toFixed(2)}px)` }}>
          {leaving.text}
        </span>
      )
    }
  }
  return (
    <span style={{ position: "relative", display: "inline-block", color, fontWeight: weight, fontSize: size, fontFamily: font, whiteSpace: "pre" }}>
      {out}
      {ghost}
    </span>
  )
}

/* ------------------------------------------------------------------ icons */

const Icon = {
  share: (c: string) => (
    <svg width="16.75" height="16.75" viewBox="0 0 16 16" fill="none" stroke={c} strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 9.6V1.6M5 4.4 8 1.4l3 3" />
      <path d="M2.4 7.4v4.6a2.4 2.4 0 0 0 2.4 2.4h6.4a2.4 2.4 0 0 0 2.4-2.4V7.4" />
    </svg>
  ),
  mail: (c: string) => (
    <svg width="16.25" height="16.25" viewBox="0 0 16 16" fill="none" stroke={c} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1.2" y="2.6" width="13.6" height="10.8" rx="2.2" />
      <path d="M1.9 4.1 8 8.6l6.1-4.5" />
    </svg>
  ),
  x: (c: string, s = 16, sw = 2) => (
    <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round">
      <path d="M3.4 3.4l9.2 9.2M12.6 3.4l-9.2 9.2" />
    </svg>
  ),
  chev: (c: string) => (
    <svg width="10" height="12" viewBox="0 0 10 12" fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.2 4.4 5 1.6l2.8 2.8M2.2 7.6 5 10.4l2.8-2.8" />
    </svg>
  ),
  link: (c: string) => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={c} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.7 9.3a3.1 3.1 0 0 0 4.4.2l2.3-2.3a3.1 3.1 0 0 0-4.4-4.4l-1 1" />
      <path d="M9.3 6.7a3.1 3.1 0 0 0-4.4-.2L2.6 8.8a3.1 3.1 0 0 0 4.4 4.4l1-1" />
    </svg>
  ),
  send: (c: string) => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.4 1.6 1.6 6.5l5.5 2.4 2.4 5.5z" />
      <path d="M14.4 1.6 7.1 8.9" />
    </svg>
  ),
  check: (c: string) => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={c} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.6 8.4l3.5 3.5 7.3-7.6" />
    </svg>
  ),
  spin: (c: string, now: number) => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ transform: `rotate(${((now / 2.6) % 360).toFixed(1)}deg)` }}>
      <circle cx="8" cy="8" r="6" stroke={alpha(c, 0.3)} strokeWidth="1.8" />
      <path d="M8 2a6 6 0 0 1 6 6" stroke={c} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
}

/* ------------------------------------------------------------------ component */

let uid = 0

export function SharePanel({
  title = "Q4 Plan",
  label = "Share",
  members = [
    { name: "Ava Chen", role: "Owner" },
    { name: "Marco Rossi", role: "Editor" },
    { name: "Lena Park", role: "Viewer" },
  ],
  roles = ["Editor", "Admin", "Viewer"],
  defaultRole = "Editor",
  open,
  defaultOpen = true,
  onOpenChange,
  onRoleChange,
  onInvite,
  onCopy,
  link = "https://lou15.com/s/q4-plan",
  placeholder = "Add people by email",
  listLabel = "People with access",
  copyLabel = "Copy link",
  copiedLabel = "Copied",
  sendLabel = "Send invite",
  sendingLabel = "Sending",
  sentLabel = "Sent",
  showEvents = true,
  autoPlay = true,
  tour = "full",
  time,
  showCursor = true,
  background = "#f7f6f1",
  panel = "#ffffff",
  surface = "#ecece4",
  color = "#16150f",
  muted = "#86857f",
  button = "#181712",
  buttonText = "#ffffff",
  disabled = "#c7c5ba",
  success = "#26be4f",
  accent = "#3e46cf",
  avatarColors = ["#e6ded2", "#d8e2d9", "#dfd9e7", "#e7dfc5", "#d9e3ea", "#ecdcd8"],
  font = FONT_DEFAULT,
  monoFont = MONO_DEFAULT,
  scale = 1,
  className,
  style,
}: SharePanelProps) {
  const rootRef = React.useRef(null as HTMLDivElement | null)
  const inputRef = React.useRef(null as HTMLInputElement | null)
  const shareRef = React.useRef(null as HTMLButtonElement | null)
  const [cls] = React.useState(() => `lssp${(uid++).toString(36)}`)
  const [box, setBox] = React.useState({ w: 640, h: 600 })
  const [visible, setVisible] = React.useState(true)
  const [reduced, setReduced] = React.useState(false)
  const pinned = typeof time === "number"
  const [live, setLive] = React.useState(false) // user took over from the showcase
  const showcase = pinned || (autoPlay && !live)

  // props arrive as fresh arrays on every render; key the memos on their content instead
  const membersKey = JSON.stringify(members)
  const rolesKey = roles.join("|")
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const memberList = React.useMemo(() => members, [membersKey])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const roleList = React.useMemo(() => roles, [rolesKey])
  const roleIdx0 = Math.max(0, roles.indexOf(defaultRole))
  const ctx: Ctx = React.useMemo(() => ({ roles: roleList, defaultRole: roleIdx0, link, baseRows: memberList.length }), [roleList, roleIdx0, link, memberList])

  // ---- live (interactive) events
  const startOpen = open ?? defaultOpen
  const [events, setEvents] = React.useState([] as Ev[])
  const evRef = React.useRef([] as Ev[])
  const nowMs = () => (typeof performance !== "undefined" ? performance.now() : Date.now())
  const push = React.useCallback((e: Omit<Ev, "t"> & { t?: number }) => {
    const ev = { ...e, t: e.t ?? nowMs() } as Ev
    evRef.current = [...evRef.current, ev]
    setEvents(evRef.current)
    setKick((k) => k + 1)
  }, [])
  const [kick, setKick] = React.useState(0)
  const phaseRef = React.useRef("idle")

  // ---- clock
  const [clock, setClock] = React.useState(0)
  const clockStart = React.useRef(null as number | null | null)

  // ---- script
  const script = React.useMemo(() => buildScript(tour), [tour])

  const layoutCtx = React.useMemo(
    () => ({ ...ctx, label, font, copyLabel, copiedLabel, roleNames: roleList }),
    [ctx, label, font, copyLabel, copiedLabel, roleList],
  )

  // Snapshots for the showcase: the script laid over two periods so the loop seam has history.
  const showSnaps = React.useMemo(() => {
    if (!showcase) return null
    const P = script.period
    const members = memberList
    const init = makeInitial(members, ctx.roles.length - 1, true)
    // the tour starts with the panel open after a previous lap: the last invite is still listed
    const lapRows = [...init.rows, { name: nameFromEmail(DEMO_EMAIL), role: ctx.roles[ctx.roles.length - 1], email: DEMO_EMAIL, id: 99, t: -1e9, color: members.length }]
    let m: Model = { ...init, rows: lapRows, log: `copy → ${JSON.stringify({ link })}`, nextId: 100, nextColor: members.length }
    const snaps: Snap[] = [{ t: -1e12, m, L: layoutOf(m, layoutCtx), motion: MOTION.base }]
    for (let lap = -1; lap <= 1; lap++) {
      for (const e of script.events) {
        const ev = { ...e, t: e.t + lap * P } as Ev
        const nm = step(m, ev, ctx)
        if (nm === m) continue
        // keep invite colours and ids stable from lap to lap
        if (ev.k === "reset") {
          nm.nextColor = members.length
          nm.nextId = 100 + (lap + 2) * 10
        }
        m = nm
        snaps.push({ t: ev.t, m, L: layoutOf(m, layoutCtx), motion: MOTION[m.motion] || MOTION.base })
      }
    }
    return snaps
  }, [showcase, script, memberList, ctx, layoutCtx, link])

  const liveSnaps = React.useMemo(() => {
    let m = makeInitial(memberList, roleIdx0, startOpen)
    const snaps: Snap[] = [{ t: -1e12, m, L: layoutOf(m, layoutCtx), motion: MOTION.base }]
    for (const e of events) {
      const nm = step(m, e, ctx)
      if (nm === m) continue
      m = nm
      snaps.push({ t: e.t, m, L: layoutOf(m, layoutCtx), motion: MOTION[m.motion] || MOTION.base })
    }
    return snaps
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events, layoutCtx, ctx, memberList])

  // ---- current time
  let now: number
  let snaps: Snap[]
  if (showcase && showSnaps) {
    const P = script.period
    const t = pinned ? (time as number) : reduced ? 0 : clock
    now = ((t % P) + P) % P
    snaps = showSnaps
  } else {
    // with reduced motion a live panel jumps straight to each new state
    now = reduced ? clock + 1e5 : clock
    snaps = liveSnaps
  }
  const cur = modelAt(snaps, now)
  const m = cur.m
  phaseRef.current = m.phase

  // ---- animation loop
  React.useEffect(() => {
    if (pinned || !visible) return
    let raf = 0
    const tick = () => {
      const t = nowMs()
      if (clockStart.current === null) clockStart.current = t
      setClock(showcase ? t - clockStart.current : t)
      if (!showcase) {
        // a live panel only animates for a moment after each event, then it rests
        const evs = evRef.current
        const last = evs.length ? evs[evs.length - 1].t : -1e9
        if (t - last > 2800 && phaseRef.current !== "sending") return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [pinned, visible, showcase, kick])

  // ---- controlled open
  React.useEffect(() => {
    if (open === undefined || showcase) return
    const isOpen = modelAt(liveSnaps, nowMs()).m.open
    if (open !== isOpen) push({ k: open ? "open" : "close" } as Ev)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // ---- environment: size, visibility, reduced motion
  React.useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    setBox({ w: el.clientWidth, h: el.clientHeight })
    let onScreen = true
    const io = new IntersectionObserver((es) => {
      onScreen = es[0]?.isIntersecting ?? true
      setVisible(onScreen && !document.hidden)
    })
    io.observe(el)
    const vis = () => setVisible(onScreen && !document.hidden)
    document.addEventListener("visibilitychange", vis)
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const rm = () => setReduced(mq.matches)
    rm()
    mq.addEventListener?.("change", rm)
    return () => {
      ro.disconnect()
      io.disconnect()
      document.removeEventListener("visibilitychange", vis)
      mq.removeEventListener?.("change", rm)
    }
  }, [])

  // ---- handing the showcase over to the user
  const takeOver = React.useCallback(() => {
    if (pinned || live || !autoPlay) return
    liveRef.current = true
    // continue from what the showcase shows now: same open state, clean field
    const base = modelAt(showSnaps || liveSnaps, now).m
    setLive(true)
    const t = nowMs()
    evRef.current = base.open ? [] : [{ t: -1e6, k: "close" } as Ev]
    setEvents(evRef.current)
    setClock(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pinned, live, autoPlay, showSnaps, now])

  // ---- timers for live async steps
  const timers = React.useRef([] as number[])
  React.useEffect(() => () => timers.current.forEach((id) => clearTimeout(id)), [])
  const later = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  const interactive = !showcase
  const liveRef = React.useRef(false)
  liveRef.current = interactive
  const can = () => liveRef.current
  const sendable = m.chips.length > 0 || isEmail(m.email)
  const busy = m.phase !== "idle"

  const doOpen = () => {
    if (!can()) return
    push({ k: "open" } as Ev)
    onOpenChange?.(true)
    later(370, () => {
      push({ k: "focus" } as Ev)
      inputRef.current?.focus({ preventScroll: true })
    })
  }
  const doClose = () => {
    if (!can()) return
    push({ k: "close" } as Ev)
    onOpenChange?.(false)
    later(1600, () => push({ k: "reset" } as Ev))
    later(60, () => shareRef.current?.focus({ preventScroll: true }))
  }
  const doRole = () => {
    if (!can()) return
    push({ k: "role" } as Ev)
    onRoleChange?.(roles[(m.role + 1) % roles.length])
  }
  const doSend = () => {
    if (!can() || busy || !sendable) return
    const emails = [...m.chips.map((ch) => ch.email), ...(isEmail(m.email) ? [m.email.trim()] : [])]
    const role = roles[m.role]
    push({ k: "send" } as Ev)
    const t0 = nowMs()
    later(330, () => push({ k: "sending" } as Ev))
    let result: unknown
    try {
      result = onInvite?.({ emails, role })
    } catch {
      result = Promise.reject()
    }
    Promise.resolve(result).then(
      () => {
        const wait = Math.max(0, t0 + 1270 - nowMs())
        later(wait, () => {
          push({ k: "sent", ok: true } as Ev)
          later(445, () => push({ k: "land" } as Ev))
          later(1640, () => push({ k: "sentDone" } as Ev))
        })
      },
      () => {
        const wait = Math.max(0, t0 + 900 - nowMs())
        later(wait, () => push({ k: "sent", ok: false } as Ev))
      },
    )
  }
  const doCopy = () => {
    if (!can()) return
    try {
      navigator.clipboard?.writeText(link).catch(() => {})
    } catch {
      /* clipboard can be unavailable */
    }
    push({ k: "copy" } as Ev)
    onCopy?.(link)
    later(1640, () => push({ k: "copyDone" } as Ev))
  }

  // ---- sizes
  // fit to the tallest panel this content can reach so the scale does not jump between states
  const maxH = Math.max(376 + ROW + CHIP_ROW, 376 + (m.rows.length - 3) * ROW + CHIP_ROW) + 40
  const fit = Math.min(scale, (box.w - 24) / (PW + 16), (box.h - (showEvents ? 40 : 16)) / maxH)
  const S = Math.max(0.3, fit)

  // ---- animated values
  const X = (key: string) => track(snaps, key, "x", now)
  const Y = (key: string) => track(snaps, key, "y", now)
  const boxW = X("boxW")
  const boxH = Y("boxH")
  const hx0 = X("hx0"), hx1 = X("hx1"), hy0 = Y("hy0"), hy1 = Y("hy1")

  const openCh = lastChange(snaps, now, (mm) => mm.open)
  const isOpen = m.open
  const tOC = openCh.t // time of the last open/close
  // header colour: light when open, dark when closed
  let headK: number // 1 = dark
  if (isOpen) headK = 1 - tween(now, tOC, 110)
  else headK = tween(now, tOC, 150)
  // hover on the closed Share button
  const hoverK = (target: Hover) => {
    const hc = lastChange(snaps, now, (mm) => mm.hover)
    if (m.hover === target) return tween(now, hc.t, 200)
    if (hc.prev === target) return 1 - tween(now, hc.t, 200)
    return 0
  }
  const hShare = isOpen ? 0 : hoverK("share")
  const headFill = mix(mix(surface, button, headK), mix(button, buttonText, 0.12), hShare * headK)
  const headText = mix(color, buttonText, headK)
  // content visibility: 1 open, 0 closed
  const contentK = (order: number) => {
    if (isOpen) {
      const t0 = tOC + 230 + order * 30
      return easeOut(clamp01((now - t0) / 170))
    }
    return 1 - easeInOut(clamp01((now - tOC) / 185))
  }
  const stackK = isOpen ? 1 - clamp01((now - tOC) / 60) : easeOut(clamp01((now - tOC - 370) / 180))

  // header title text
  const titleHist = textHistory(snaps, now, (mm) => (mm.open ? `${label} “${title}”` : label))

  // caret (showcase draws its own; live mode uses the native one)
  const typeCh = lastChange(snaps, now, (mm) => mm.email)
  const focusSince = Math.max(m.focusT, typeCh.t)
  const caretOn = showcase && m.focus && isOpen && (now - focusSince < 530 || Math.floor((now - focusSince - 530) / 530) % 2 === 1)

  // role chip
  const roleHist = textHistory(snaps, now, (mm) => roles[mm.role] || "")
  const roleW = cur.L.roleW

  // footer
  const copyW = X("copyW")
  const copyHist = textHistory(snaps, now, (mm) => (mm.copied ? copiedLabel : copyLabel))
  const sendHist = textHistory(snaps, now, (mm) => (mm.phase === "sending" ? sendingLabel : mm.phase === "sent" ? sentLabel : sendLabel))
  const sendState = m.phase
  const sendEnabled = (s: Model) => s.phase !== "idle" || s.chips.length > 0 || isEmail(s.email)
  const enCh = lastChange(snaps, now, (mm) => sendEnabled(mm))
  const enK = sendEnabled(m) ? tween(now, enCh.t, 160) : 1 - tween(now, enCh.t, 160)
  const phCh = lastChange(snaps, now, (mm) => mm.phase)
  const hSend = hoverK("send")
  const darkFill = mix(button, mix(button, buttonText, 0.12), hSend)
  let sendFill = mix(disabled, darkFill, enK)
  if (sendState === "sending") sendFill = darkFill
  if (sendState === "sent") sendFill = mix(darkFill, success, tween(now, phCh.t, 150))
  if (sendState === "idle" && phCh.prev === "sent" && now - phCh.t < 400) {
    sendFill = mix(success, disabled, tween(now, phCh.t, 140))
  }
  const hCopy = hoverK("copy")
  const copyFill = mix(surface, mix(surface, color, 0.04), hCopy)
  const hClose = hoverK("close")
  const closeFill = mix(surface, mix(surface, color, 0.04), hClose)

  // ---- geometry helpers (stage coordinates, origin at the panel centre)
  const left = -boxW / 2
  const top = -boxH / 2
  const px = (v: number) => `${v.toFixed(3)}px`

  const contentStyle = (order: number): React.CSSProperties => {
    const k = contentK(order)
    const b = (1 - k) * 8
    return { opacity: k, filter: b > 0.05 ? `blur(${b.toFixed(2)}px)` : undefined, pointerEvents: k > 0.5 && isOpen ? "auto" : "none" }
  }

  // --- rows
  const rowEls: React.ReactNode[] = []
  const flyEls: React.ReactNode[] = []
  m.rows.forEach((r, i) => {
    const cy = top + Y("rowOff" + r.id)
    const born = r.t
    let k = 1
    let b = 0
    if (r.from !== undefined && now - born < 1500) {
      k = easeOut(clamp01((now - born - 240) / 170))
      b = (1 - k) * 8
    }
    const cs = contentStyle(2 + i)
    const av = avatarColors[r.color % avatarColors.length]
    rowEls.push(
      <div
        key={"r" + r.id}
        aria-hidden={!isOpen || undefined}
        style={{
          position: "absolute",
          left: px(left),
          top: px(cy - 16),
          width: px(PW),
          height: 32,
          opacity: (cs.opacity as number) * k,
          filter: b + (1 - (cs.opacity as number)) * 8 > 0.05 ? `blur(${(b + (1 - (cs.opacity as number)) * 8).toFixed(2)}px)` : undefined,
        }}
      >
        <Avatar x={16} size={32} fill={av} ink={mix(av, color, 0.72)} text={r.initials || initialsOf(r.name)} font={font} fontSize={12} />
        <span style={{ position: "absolute", left: 61, top: 0, lineHeight: "32px", fontSize: 16, fontWeight: 400, color, fontFamily: font, whiteSpace: "nowrap" }}>{r.name}</span>
        <span style={{ position: "absolute", right: PW - 288.5, top: 0.75, lineHeight: "32px", fontSize: 14, fontWeight: 400, color: muted, fontFamily: font, whiteSpace: "nowrap" }}>{r.role}</span>
      </div>,
    )
  })

  // --- chips (pending) and chips flying into rows
  const chipEls: React.ReactNode[] = []
  const drawChip = (key: string, email: string, colorIdx: number, x: number, y: number, op: number, blur: number, id?: number) => {
    const av = avatarColors[colorIdx % avatarColors.length]
    const w = chipWidth(email, font)
    chipEls.push(
      <div
        key={key}
        aria-hidden={id === undefined || !isOpen || undefined}
        style={{
          position: "absolute",
          left: px(left + x),
          top: px(y),
          width: px(w),
          height: 34,
          borderRadius: 17,
          background: surface,
          opacity: op,
          filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
          pointerEvents: id !== undefined && interactive ? "auto" : "none",
        }}
      >
        <Avatar x={4.75} y={5.75} size={22.5} fill={av} ink={mix(av, color, 0.72)} text={chipInitials(email)} font={font} fontSize={9} />
        <span style={{ position: "absolute", left: 35.75, top: 0.75, right: 28, lineHeight: "34px", fontSize: 14, fontWeight: 500, color, fontFamily: font, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{email}</span>
        {id !== undefined ? (
          <button
            type="button"
            className={cls + "f"}
            aria-label={`Remove ${email}`}
            tabIndex={interactive ? 0 : -1}
            onClick={() => can() && push({ k: "remove", id } as Ev)}
            style={{ position: "absolute", right: 5, top: 5, width: 24, height: 24, border: 0, padding: 0, borderRadius: 12, background: "transparent", display: "grid", placeItems: "center", cursor: "pointer" }}
          >
            {Icon.x(muted, 10, 1.6)}
          </button>
        ) : (
          <span style={{ position: "absolute", right: 5, top: 5, width: 24, height: 24, display: "grid", placeItems: "center" }}>{Icon.x(muted, 10, 1.6)}</span>
        )}
      </div>,
    )
  }
  if (isOpen || contentK(1) > 0) {
    m.chips.forEach((ch) => {
      // a chip slides down out of the field when it is created
      const yT = top + Y("chipOff" + ch.id)
      const age = now - ch.t
      const slide = 1 - springAt(age, MOTION.chip.y)
      const y = yT - slide * 40
      const k = easeOut(clamp01(age / 90))
      const cs = contentStyle(1)
      drawChip("c" + ch.id, ch.email, ch.color, X("chipX" + ch.id), y, k * (cs.opacity as number), 0, ch.id)
    })
    // flying chips: rows created from a chip ride from the chip slot to the row, then hand over
    m.rows.forEach((r) => {
      if (r.from === undefined) return
      const age = now - r.t
      if (age > 420) return
      // chip start position: where it sat before the send landed
      const prev = snaps.filter((s) => s.t <= r.t && s.L["chipOff" + r.from] !== undefined).pop()
      if (!prev) return
      const sx = prev.L["chipX" + r.from]
      const sy = prev.L["chipOff" + r.from]
      const ty = Y("rowOff" + r.id) - 17
      const k = springAt(age, MOTION.sent.y)
      const y = top + lerp(sy, ty, k)
      const fade = clamp01((age - 200) / 150)
      drawChip("f" + r.id, r.email || "", r.color, lerp(sx, 8, k), y, 1 - fade, fade * 8)
    })
  }

  const roleNow = roles[m.role] || ""
  const rowsAll = m.rows

  // ---- pointer for the showcase
  let cursorEl: React.ReactNode = null
  if (showcase && showCursor && !reduced) {
    const c = cursorAt(script.toFull(now) / F + 1)
    cursorEl = (
      <div aria-hidden style={{ position: "absolute", left: px(c.x), top: px(c.y), width: 0, height: 0, pointerEvents: "none", zIndex: 5 }}>
        {c.hand ? (
          <svg width="15" height="19" viewBox="0 0 15 19" style={{ position: "absolute", left: -4.6, top: -1, overflow: "visible", filter: CURSOR_SHADOW }}>
            <path
              d="M4.4 10.4V2.3c0-.75.55-1.3 1.25-1.3s1.25.55 1.25 1.3v5.2l.2-1.9c.1-.7.6-1.1 1.25-1.05.65.05 1.1.55 1.05 1.25l-.1 1.9.35-1.3c.2-.65.75-1 1.35-.9.6.1 1 .65.9 1.3l-.25 1.5.4-.85c.25-.55.8-.8 1.3-.6.55.2.8.75.6 1.35l-1.05 3.8c-.55 2.05-2.3 3.55-4.45 3.55H8.1c-1.35 0-2.55-.6-3.4-1.6L1.6 11.2c-.4-.5-.35-1.2.15-1.6.5-.4 1.2-.35 1.65.1z"
              fill={CURSOR_FILL}
              stroke={CURSOR_INK}
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
            <path d="M7.3 12.6v2.6M9.2 12.6v2.6M11.1 12.6v2.6" stroke={CURSOR_INK} strokeWidth="0.8" strokeLinecap="round" />
          </svg>
        ) : (
          <svg width="12" height="19.2" viewBox="0 0 10 16" style={{ position: "absolute", left: -1, top: -2.4, overflow: "visible", filter: CURSOR_SHADOW }}>
            <path d="M0.8 0.8v12.6l3-2.9 1.9 4.4 2-.9-1.9-4.3h4.1z" fill={CURSOR_INK} stroke={CURSOR_FILL} strokeWidth="1" strokeLinejoin="round" />
          </svg>
        )}
      </div>
    )
  }

  // ---- closed avatar stack
  const stack = rowsAll.slice(0, 3)

  const focusCss = `.${cls}f:focus{outline:none}.${cls}f:focus-visible{box-shadow:0 0 0 2px ${panel}, 0 0 0 4px ${alpha(accent, 0.55)} !important}.${cls}i:focus{outline:none}.${cls}w:focus-within{box-shadow:0 0 0 1.5px ${alpha(accent, 0.4)}}.${cls}i::placeholder{color:transparent}.${cls}i{caret-color:${accent}}`

  const sendIcon =
    sendState === "sending" ? Icon.spin(buttonText, now) : sendState === "sent" ? Icon.check(buttonText) : Icon.send(mix(buttonText, buttonText, 0))
  const sendTextW = textWidth(sendHist.length ? sendHist[sendHist.length - 1].text : sendLabel, 600, 16, font)
  const sendContentW = 15 + 10.5 + sendTextW

  const copyIconCopied = m.copied
  const cpCh = lastChange(snaps, now, (mm) => mm.copied)
  const copyInk = m.copied ? mix(color, success, tween(now, cpCh.t, 110)) : mix(success, color, tween(now, cpCh.t, 130))

  // send button geometry (flex: fills what copy leaves)
  const footY = top + Y("footOff")
  const sendX0 = left + PAD + copyW + 12.5
  const sendX1 = left + PW - PAD
  const sendCx = (sendX0 + sendX1) / 2 - 2
  const sendTarget = sendCx - sendContentW / 2
  // animate the send content start with the same smooth spring by easing on text changes
  const sendHC = sendHist.length > 1 ? sendHist[sendHist.length - 1].t : -1e9
  let sendStart = sendTarget
  if (sendHist.length > 1) {
    const prevW = 15 + 10.5 + textWidth(sendHist[sendHist.length - 2].text, 600, 16, font)
    const prevStart = sendCx - prevW / 2
    sendStart = lerp(prevStart, sendTarget, springAt(now - sendHC, SP_SMOOTH))
  }

  // shine over the sent button
  const shineK = sendState === "sent" ? clamp01((now - phCh.t - 430) / 260) : 0

  const sendPress = m.press === "send" ? 1 : 0
  void sendPress

  const evText = m.log

  return (
    <div
      ref={rootRef}
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: 560,
        overflow: "hidden",
        background,
        fontFamily: font,
        WebkitFontSmoothing: "antialiased",
        userSelect: interactive ? undefined : "none",
        ...style,
      }}
      onPointerDownCapture={showcase && !pinned ? takeOver : undefined}
      onKeyDownCapture={showcase && !pinned ? takeOver : undefined}
    >
      <style>{focusCss}</style>
      <div
        role={isOpen ? "dialog" : undefined}
        aria-label={isOpen ? `${label} ${title}` : undefined}
        onKeyDown={(e) => {
          if (e.key === "Escape" && isOpen) doClose()
        }}
        style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0, transform: `scale(${S})` }}
      >
        {/* panel / pill surface */}
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: px(left),
            top: px(top),
            width: px(boxW),
            height: px(boxH),
            borderRadius: Math.min(boxH / 2, 28.5 + 0 * boxW),
            background: panel,
            boxShadow: `0 0 0 1px ${alpha(color, 0.085)}, 0 1px 2px ${alpha(color, 0.05)}, 0 10px 26px -6px ${alpha(color, 0.16)}`,
          }}
        />
        {/* closed avatar stack */}
        {stackK > 0.001 &&
          stack.map((r, i) => {
            const av = avatarColors[r.color % avatarColors.length]
            const b = (1 - stackK) * 6
            return (
              <div
                key={"s" + r.id}
                aria-hidden
                style={{ position: "absolute", left: px(left + 9.5 + i * 23.5), top: px(-19.5), width: 39, height: 39, borderRadius: 19.5, background: panel, zIndex: 3 - i, opacity: stackK, filter: b > 0.05 ? `blur(${b.toFixed(2)}px)` : undefined }}
              >
                <Avatar x={1.5} y={1.5} size={36} fill={av} ink={mix(av, color, 0.72)} text={r.initials || initialsOf(r.name)} font={font} fontSize={13.5} />
              </div>
            )
          })}
        {/* header / share button */}
        <button
          ref={shareRef}
          type="button"
          className={cls + "f"}
          aria-label={isOpen ? undefined : label}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          tabIndex={isOpen || !interactive ? -1 : 0}
          onClick={() => !isOpen && doOpen()}
          onPointerEnter={() => can() && !isOpen && push({ k: "hover", v: "share" } as Ev)}
          onPointerLeave={() => can() && push({ k: "hover", v: "" } as Ev)}
          style={{
            position: "absolute",
            left: px(hx0),
            top: px(hy0),
            width: px(hx1 - hx0),
            height: px(hy1 - hy0),
            borderRadius: 30,
            border: 0,
            padding: 0,
            margin: 0,
            background: headFill,
            cursor: isOpen ? "default" : "pointer",
            overflow: "hidden",
            transform: hShare > 0 ? `scale(${1 + 0.04 * hShare})` : undefined,
            font: "inherit",
          }}
        >
          <span style={{ position: "absolute", left: 15.1, top: (hy1 - hy0) / 2 - 7.9, width: 16.75, height: 16.75, display: "block" }}>{Icon.share(headText)}</span>
          <span style={{ position: "absolute", left: 40.75, top: 0, lineHeight: px(hy1 - hy0), whiteSpace: "nowrap" }}>
            <MorphText hist={titleHist} now={now} color={headText} weight={600} size={16} font={font} stagger={8} dur={110} blur={4} exitDur={0} restartOnGrow delay={40} />
          </span>
        </button>
        {/* close button */}
        <button
          type="button"
          className={cls + "f"}
          aria-label="Close"
          aria-hidden={!isOpen || undefined}
          tabIndex={isOpen && interactive ? 0 : -1}
          onClick={doClose}
          onPointerEnter={() => can() && push({ k: "hover", v: "close" } as Ev)}
          onPointerLeave={() => can() && push({ k: "hover", v: "" } as Ev)}
          style={{
            position: "absolute",
            left: px(left + PW - PAD - CH),
            top: px(top + 8.5),
            width: CH,
            height: CH,
            borderRadius: CH / 2,
            border: 0,
            padding: 0,
            background: closeFill,
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
            ...contentStyle(0),
          }}
        >
          <span style={{ display: "block", width: 16, height: 16, transform: "translateY(0.75px)" }}>{Icon.x(color)}</span>
        </button>
        {/* email field */}
        <div className={cls + "w"} aria-hidden={!isOpen || undefined} style={{ position: "absolute", left: px(left + PAD), top: px(top + 72.25), width: px(PW - 2 * PAD), height: CH, borderRadius: CH / 2, background: surface, ...contentStyle(1) }}>
          <span style={{ position: "absolute", left: 14.75, top: CH / 2 - 8.4, width: 16.25, height: 16.25, display: "block" }}>{Icon.mail(muted)}</span>
          {!m.email && (
            <span aria-hidden style={{ position: "absolute", left: 41.25, top: 0, lineHeight: px(CH), fontSize: 16, color: mix(muted, surface, 0.28), fontFamily: font, whiteSpace: "nowrap", pointerEvents: "none" }}>
              {placeholder}
            </span>
          )}
          <input
            ref={inputRef}
            className={cls + "i"}
            type="email"
            aria-label={placeholder}
            placeholder={placeholder}
            value={m.email}
            readOnly={!interactive}
            tabIndex={isOpen && interactive ? 0 : -1}
            onChange={(e) => can() && push({ k: "type", v: e.target.value } as Ev)}
            onFocus={() => can() && push({ k: "focus" } as Ev)}
            onBlur={() => can() && push({ k: "blur" } as Ev)}
            onKeyDown={(e) => {
              if (!can()) return
              if (e.key === "Enter" || e.key === ",") {
                e.preventDefault()
                if (isEmail(m.email)) push({ k: "commit" } as Ev)
                else if (m.chips.length) doSend()
              } else if (e.key === "Backspace" && !m.email && m.chips.length) {
                push({ k: "remove", id: m.chips[m.chips.length - 1].id } as Ev)
              } else if (e.key === "Escape") doClose()
            }}
            style={{
              position: "absolute",
              left: 41.25,
              top: 0,
              width: px(PW - 2 * PAD - 41.25 - roleW - 12),
              height: CH,
              border: 0,
              outline: "none",
              padding: 0,
              margin: 0,
              background: "transparent",
              fontSize: 16,
              fontFamily: font,
              color,
              borderRadius: 0,
              boxShadow: "none",
            }}
          />
          {caretOn && (
            <span
              aria-hidden
              style={{ position: "absolute", left: px(41.25 + textWidth(m.email, 400, 16, font) - 0.25), top: CH / 2 - 9.5, width: 2, height: 19, borderRadius: 1, background: accent }}
            />
          )}
          {/* role switch */}
          <button
            type="button"
            className={cls + "f"}
            aria-label={`Role ${roleNow}. Switch role`}
            tabIndex={isOpen && interactive ? 0 : -1}
            onClick={doRole}
            onPointerEnter={() => can() && push({ k: "hover", v: "role" } as Ev)}
            onPointerLeave={() => can() && push({ k: "hover", v: "" } as Ev)}
            style={{
              position: "absolute",
              right: 6.75,
              top: 5.75,
              width: px(roleW),
              height: 35.5,
              borderRadius: 18,
              border: 0,
              padding: 0,
              background: panel,
              boxShadow: `0 1px 3px ${alpha(color, 0.1)}, 0 0 0 0.5px ${alpha(color, 0.04)}`,
              cursor: "pointer",
              font: "inherit",
            }}
          >
            <span style={{ position: "absolute", left: 11.5, top: 0.5, lineHeight: "35.5px", whiteSpace: "nowrap" }}>
              <MorphText hist={roleHist} now={now} color={color} weight={600} size={14} font={font} stagger={14} dur={130} blur={5} />
            </span>
            <span style={{ position: "absolute", right: 12, top: 8.5, width: 10, height: 12, display: "block" }}>{Icon.chev(muted)}</span>
          </button>
        </div>
        {/* list heading */}
        <div
          aria-hidden={!isOpen || undefined}
          style={{
            position: "absolute",
            left: px(left + 15.75),
            top: px(top + Y("listOff") + 144),
            lineHeight: "18px",
            fontSize: 12.85,
            fontWeight: 500,
            color: muted,
            fontFamily: font,
            whiteSpace: "nowrap",
            ...contentStyle(1.5),
          }}
        >
          {listLabel}
        </div>
        {rowEls}
        {/* chips ride above the list */}
        {chipEls}
        {/* copy link */}
        <button
          type="button"
          className={cls + "f"}
          tabIndex={isOpen && interactive ? 0 : -1}
          onClick={doCopy}
          aria-hidden={!isOpen || undefined}
          onPointerEnter={() => can() && push({ k: "hover", v: "copy" } as Ev)}
          onPointerLeave={() => can() && push({ k: "hover", v: "" } as Ev)}
          style={{
            position: "absolute",
            left: px(left + PAD),
            top: px(footY),
            width: px(copyW),
            height: CH,
            borderRadius: CH / 2,
            border: 0,
            padding: 0,
            background: copyFill,
            cursor: "pointer",
            font: "inherit",
            ...contentStyle(2 + rowsAll.length),
          }}
        >
          <span style={{ position: "absolute", left: 15, top: CH / 2 - 8, width: 16, height: 16, display: "block" }}>{copyIconCopied ? Icon.check(copyInk) : Icon.link(copyInk)}</span>
          <span style={{ position: "absolute", left: 40.75, top: 0, lineHeight: px(CH), whiteSpace: "nowrap" }}>
            <MorphText hist={copyHist} now={now} color={copyInk} weight={600} size={16} font={font} stagger={22} dur={120} blur={5} />
          </span>
        </button>
        {/* send invite */}
        <button
          type="button"
          className={cls + "f"}
          aria-disabled={!sendable || busy}
          tabIndex={isOpen && interactive ? 0 : -1}
          onClick={doSend}
          aria-hidden={!isOpen || undefined}
          onPointerEnter={() => can() && push({ k: "hover", v: "send" } as Ev)}
          onPointerLeave={() => can() && push({ k: "hover", v: "" } as Ev)}
          style={{
            position: "absolute",
            left: px(sendX0),
            top: px(footY),
            width: px(sendX1 - sendX0),
            height: CH,
            borderRadius: CH / 2,
            border: 0,
            padding: 0,
            background: sendFill,
            cursor: sendable && !busy ? "pointer" : "default",
            overflow: "hidden",
            font: "inherit",
            ...contentStyle(2.5 + rowsAll.length),
          }}
        >
          <span style={{ position: "absolute", left: px(sendStart - sendX0), top: CH / 2 - 8, width: 16, height: 16, display: "block" }}>{sendIcon}</span>
          <span style={{ position: "absolute", left: px(sendStart - sendX0 + 25.5), top: 0, lineHeight: px(CH), whiteSpace: "nowrap" }}>
            <MorphText hist={sendHist} now={now} color={buttonText} weight={600} size={16} font={font} stagger={22} dur={120} blur={5} />
          </span>
          {shineK > 0 && shineK < 1 && (
            <span
              aria-hidden
              style={{
                position: "absolute",
                top: -10,
                bottom: -10,
                width: 60,
                left: px(lerp(-80, sendX1 - sendX0 + 20, shineK)),
                transform: "skewX(-20deg)",
                background: `linear-gradient(90deg, ${alpha(buttonText, 0)}, ${alpha(buttonText, 0.35)}, ${alpha(buttonText, 0)})`,
              }}
            />
          )}
        </button>
        {cursorEl}
      </div>
      {showEvents && (
        <div
          aria-live="polite"
          style={{ position: "absolute", left: 0, right: 0, bottom: -1.5, textAlign: "center", fontFamily: monoFont, fontSize: 10, lineHeight: "16px", color: muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
        >
          {evText}
        </div>
      )}
    </div>
  )
}

function Avatar(props: { x: number; y?: number; size: number; fill: string; ink: string; text: string; font: string; fontSize: number }) {
  const { x, size, fill, ink, text, font, fontSize } = props
  return (
    <span
      style={{
        position: "absolute",
        left: x,
        top: props.y ?? 0,
        width: size,
        height: size,
        borderRadius: size / 2,
        background: fill,
        color: ink,
        fontFamily: font,
        fontSize,
        fontWeight: 600,
        lineHeight: `${size + 1}px`,
        textAlign: "center",
        letterSpacing: 0.2,
      }}
    >
      {text}
    </span>
  )
}

export default SharePanel
