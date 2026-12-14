"use client"

// Scratch Card by Louis Studios.
// 200 more hand-made React components at https://studios.lou15.com/?ref=21st-code

import * as React from "react"

export interface ScratchCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onCopy"> {
  /** The big value printed on the card, e.g. "$50" or "€25". */
  amount?: string
  /** First brand line, top left of the card (bold). */
  brand?: string
  /** Second brand line under the brand name (lighter). */
  tagline?: string
  /** One line of small print above the silver panel. Truncates with an ellipsis when the card is narrow. */
  note?: string
  /** The code hidden under the silver panel. It stays hidden from assistive tech until it is revealed. */
  code?: string
  /** Text printed on the silver panel; it scratches away with the foil. */
  panelLabel?: string
  /** Line under the card before the code is revealed. */
  hint?: string
  /** Line under the card once the code is revealed, shown beside the copy button. */
  readyHint?: string
  /** Visible text on the copy button. */
  copyLabel?: string
  /** Visible text on the copy button after a copy. */
  copiedLabel?: string
  /** Screen reader name of the silver panel before it is revealed (Enter or Space on it reveals the code). */
  revealLabel?: string
  /** Share of the silver panel (0 to 1) that must be scratched before the code counts as revealed. */
  threshold?: number
  /** Controlled reveal. true clears the foil and shows the copy row; false restores a fresh card. Leave undefined for uncontrolled use. */
  revealed?: boolean
  /** Called once when the code is revealed by scratching or by keyboard. */
  onReveal?: () => void
  /** Called with the code after the copy button wrote it to the clipboard. */
  onCopy?: (code: string) => void
  /** How long the button reads "Copied" before it returns, in ms. 0 keeps it. */
  copiedDuration?: number
  /** The coin scratches the card by itself on a seamless 10 s loop (for previews). Any real pointer press takes over. */
  autoplay?: boolean
  /** Card colour. */
  color?: string
  /** Text and mark colour on the card. */
  ink?: string
  /** Base colour of the brushed silver foil; its sheen and streaks are derived from it. */
  foil?: string
  /** Colour of the strip under the foil that carries the code. */
  paper?: string
  /** Base colour of the gold coin; rim, highlight and engraving are derived from it. */
  coin?: string
  /** Page colour behind the card. */
  background?: string
  /** Dark colour for the code, the hint text and the copy button. */
  textColor?: string
  /** Copy button colour after a successful copy. */
  success?: string
  /** Font stack for the brand, small print, panel label, hint and button. */
  font?: string
  /** Font stack for the big amount (a heavy condensed face reads best). */
  amountFont?: string
  /** Font stack for the code (monospace). */
  codeFont?: string
  /** Largest card width in px. The card scales down to fit its container. */
  cardWidth?: number
}

// Written as a fontFamily literal so the designer can swap the text face for a product.
const UI = { fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Inter, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif" }
const UI_FONT = UI.fontFamily
const AMOUNT_FONT = '"Helvetica Neue", "Arial Narrow", "Roboto Condensed", Impact, sans-serif'
const CODE_FONT = '"SF Mono", ui-monospace, Menlo, "JetBrains Mono", Consolas, "Liberation Mono", monospace'

// The Louis Studios mark, from mark-solid.svg.
const MARK_VIEWBOX = "337 309 532 544"
const MARK_PATH =
  "M466.0 847.5C468.2 847.2 470.5 846.7 472.5 845.8C484.4 840.0 495.5 832.8 507.5 827.3C512.6 825.0 518.1 823.6 523.5 822.3C528.1 821.3 532.8 820.6 537.5 820.3C543.5 820.0 549.5 820.2 555.5 820.7C566.2 821.5 576.8 823.3 587.5 824.3C594.5 825.0 601.5 825.6 608.5 825.6C637.2 825.9 665.8 824.9 694.5 825.3C699.9 825.4 705.2 826.3 710.5 827.3C719.2 829.0 727.7 832.0 736.5 833.3C743.4 834.3 750.5 834.3 757.5 834.3C760.5 834.2 763.5 833.6 766.5 833.0C789.2 828.2 811.9 823.2 834.5 818.0C837.1 817.4 839.6 816.5 842.0 815.5C844.9 814.3 847.9 813.1 850.5 811.3C853.8 808.9 857.0 806.2 859.5 803.0C861.2 800.8 862.1 798.1 862.8 795.5C863.3 793.6 863.3 791.5 863.0 789.5C862.8 787.4 862.4 785.3 861.4 783.5C859.9 780.9 858.1 778.5 855.9 776.5C853.4 774.2 850.6 772.2 847.5 770.7C838.0 766.0 827.9 762.8 818.5 758.0C815.2 756.3 812.3 754.0 809.6 751.5C807.9 749.9 806.3 748.1 805.5 745.9C804.3 742.6 803.4 739.0 803.7 735.5C804.7 722.7 807.8 710.2 809.3 697.5C809.9 692.9 809.9 688.2 809.8 683.5C809.8 679.8 809.6 676.1 809.1 672.5C808.5 668.1 807.8 663.8 806.6 659.5C805.7 655.7 804.4 652.1 802.8 648.5C801.3 645.0 799.5 641.7 797.5 638.4C795.6 635.3 793.5 632.2 791.1 629.5C786.9 624.9 782.7 620.3 777.8 616.5C772.1 612.0 765.9 608.1 759.5 604.6C752.8 601.0 745.7 597.9 738.5 595.4C723.0 590.0 707.1 585.9 691.5 580.9C687.4 579.6 683.3 578.3 679.5 576.4C675.6 574.5 671.8 572.1 668.4 569.5C667.0 568.5 666.0 567.0 665.2 565.5C664.3 563.9 663.6 562.3 663.2 560.5C662.9 558.9 662.9 557.2 663.1 555.5C663.3 554.1 663.7 552.7 664.5 551.5C666.2 549.1 668.0 546.6 670.5 545.0C673.5 543.0 677.0 541.7 680.5 540.9C685.1 539.9 689.8 539.6 694.5 539.7C700.2 539.8 705.9 540.4 711.5 541.5C716.6 542.5 721.6 544.0 726.5 545.8C731.0 547.5 735.3 549.6 739.5 552.0C746.0 555.8 751.8 560.7 758.5 564.3C760.0 565.0 761.8 565.0 763.5 564.8C765.2 564.6 767.0 564.0 768.5 563.1C771.1 561.6 773.4 559.6 775.5 557.5C785.4 548.0 795.0 538.2 804.5 528.3C806.5 526.2 808.5 523.9 810.1 521.5C811.0 520.3 811.7 518.9 812.0 517.5C812.4 515.5 812.5 513.5 812.1 511.5C811.7 509.5 810.7 507.7 809.5 506.1C807.4 503.3 805.0 500.8 802.4 498.5C798.0 494.6 793.4 490.9 788.5 487.6C782.4 483.7 776.1 479.9 769.5 477.0C761.1 473.2 752.4 469.9 743.5 467.4C734.3 464.8 724.9 463.0 715.5 461.9C705.2 460.7 694.8 460.3 684.5 460.5C675.5 460.6 666.4 461.5 657.5 463.1C649.4 464.5 641.3 466.6 633.5 469.3C626.6 471.7 619.9 474.8 613.5 478.5C607.5 481.9 602.0 486.1 596.5 490.4C593.8 492.5 591.4 495.0 589.0 497.5C586.2 500.7 583.4 504.0 580.9 507.5C578.9 510.4 577.0 513.4 575.4 516.5C573.8 519.4 572.5 522.4 571.3 525.5C570.3 528.1 569.3 530.8 568.6 533.5C567.6 537.8 566.6 542.1 566.0 546.5C565.5 550.1 565.2 553.8 565.2 557.5C565.1 561.8 565.0 566.2 565.6 570.5C566.5 577.2 567.7 583.9 569.5 590.5C570.4 594.0 571.8 597.3 573.4 600.5C574.9 603.6 576.6 606.6 578.6 609.5C580.7 612.6 583.1 615.7 585.6 618.5C588.1 621.2 590.6 623.9 593.5 626.2C598.7 630.3 604.0 634.2 609.7 637.5C617.1 641.7 624.8 645.5 632.8 648.5C647.8 654.2 663.4 658.2 678.5 663.8C684.0 665.8 689.4 668.3 694.5 671.2C697.1 672.6 699.5 674.4 701.6 676.5C703.2 678.2 704.7 680.3 705.5 682.5C706.2 684.4 706.5 686.5 706.1 688.5C705.5 690.7 704.2 692.8 702.7 694.5C701.0 696.4 698.8 697.8 696.5 698.9C693.7 700.3 690.6 701.3 687.5 702.0C683.9 702.9 680.2 703.6 676.5 703.8C671.3 704.1 666.0 704.2 660.8 703.5C653.2 702.4 645.8 700.5 638.5 698.4C633.7 697.0 629.1 695.1 624.5 693.1C617.7 690.1 611.4 686.0 604.5 683.4C602.3 682.6 599.8 682.6 597.5 682.9C595.9 683.0 594.4 683.7 593.0 684.5C591.0 685.6 589.2 687.1 587.5 688.6C582.0 693.4 576.6 698.4 571.3 703.5C566.4 708.3 561.6 713.3 556.9 718.5C554.7 721.0 552.3 723.5 550.7 726.5C548.4 730.6 547.6 735.3 545.5 739.5C544.9 740.8 543.7 741.8 542.5 742.6C541.3 743.3 539.9 743.6 538.5 743.8C536.5 744.0 534.4 744.3 532.5 743.7C530.0 743.0 527.6 741.8 525.5 740.1C523.6 738.6 522.1 736.6 520.8 734.5C519.5 732.3 518.5 729.9 517.8 727.5C516.6 723.6 515.6 719.6 515.2 715.5C513.9 703.9 512.9 692.2 512.8 680.5C512.0 565.2 512.8 449.8 512.5 334.5C512.5 331.8 512.2 329.1 511.7 326.5C511.3 324.8 510.7 323.0 509.8 321.5C509.0 320.2 507.8 319.0 506.5 318.1C505.0 317.2 503.3 316.5 501.5 316.0C499.5 315.5 497.5 315.3 495.5 315.3C474.2 315.1 452.8 314.9 431.5 315.3C428.8 315.4 426.0 315.7 423.5 316.6C421.4 317.4 419.5 318.8 418.0 320.5C416.7 321.9 416.0 323.8 415.5 325.7C414.8 328.2 414.5 330.9 414.5 333.5C414.2 454.5 415.1 575.5 414.6 696.5C414.5 705.8 414.1 715.2 412.9 724.5C412.3 729.6 411.1 734.7 409.2 739.5C407.6 743.4 405.4 747.2 402.5 750.3C399.4 753.5 395.5 756.0 391.5 758.0C383.1 762.1 374.0 764.5 365.5 768.2C361.4 770.0 357.3 772.1 353.5 774.5C351.5 775.9 349.9 777.7 348.3 779.5C347.2 780.7 346.3 782.1 345.6 783.5C344.7 785.1 343.8 786.7 343.4 788.5C342.8 791.4 342.6 794.5 342.7 797.5C342.8 798.9 343.2 800.2 343.8 801.5C344.9 803.9 346.1 806.4 347.8 808.5C349.7 810.9 352.0 813.0 354.5 814.8C356.8 816.4 359.4 817.5 362.0 818.5C365.4 819.7 368.9 820.8 372.5 821.3C382.4 822.8 392.5 823.2 402.5 824.7C406.6 825.2 410.6 826.2 414.5 827.3C417.4 828.2 420.3 829.2 423.0 830.5C432.6 835.3 441.8 841.0 451.5 845.8C453.7 846.8 456.1 847.5 458.5 847.8C461.0 848.0 463.5 847.9 466.0 847.5Z"

// The card is designed at 596 x 375 px (the reference size) and every measure below is in those
// design pixels, multiplied by one scale at render time.
const CW = 596
const CH = 375
const CARD_R = 15
const PAD = 30
const PANEL_Y = 265
const PANEL_H = 79
const PANEL_R = 9
const PANEL_W = CW - PAD * 2
// Where the hint row sits under the card, and the room it needs.
const HINT_Y = CH + 82
const READY_Y = CH + 93.5
const BELOW = 122
// The coin: diameter, and how far above the pointer it rides (its lower rim does the scratching).
const COIN_D = 52
const COIN_LIFT = 20
// The coin edge scrapes an ellipse this size, in design px.
const BRUSH_RX = 18
const BRUSH_RY = 10
const STAMP_STEP = 5
// Coverage grid cell, in design px.
const CELL = 3
const GX = Math.ceil(PANEL_W / CELL)
const GY = Math.ceil(PANEL_H / CELL)
// Autoplay loop length, seconds.
const LOOP = 10
const MAX_FLAKES = 1600

type RGB = [number, number, number]

function parseColor(c: string): RGB {
  const s = c.trim()
  if (s[0] === "#") {
    let h = s.slice(1)
    if (h.length === 3 || h.length === 4) h = h.split("").map((x) => x + x).join("")
    const n = parseInt(h.slice(0, 6), 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  }
  const m = s.match(/rgba?\(([^)]+)\)/i)
  if (m) {
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat)
    return [p[0] || 0, p[1] || 0, p[2] || 0]
  }
  const hm = s.match(/hsla?\(([^)]+)\)/i)
  if (hm) {
    const p = hm[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat)
    const h = (((p[0] || 0) % 360) + 360) % 360, sat = (p[1] || 0) / 100, l = (p[2] || 0) / 100
    const k = (n: number) => (n + h / 30) % 12
    const a = sat * Math.min(l, 1 - l)
    const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
    return [f(0) * 255, f(8) * 255, f(4) * 255]
  }
  return [128, 128, 128] // ls:keep
}

const WHITE: RGB = [255, 255, 255] // ls:keep
const BLACK: RGB = [0, 0, 0] // ls:keep
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const css = (c: RGB, a = 1) =>
  a >= 1
    ? `rgb(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])})`
    : `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${a.toFixed(3)})`

function mulberry(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hash2(x: number, y: number) {
  let h = (x * 374761393 + y * 668265263) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function vnoise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y)
  const xf = x - xi, yf = y - yi
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf)
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)

/** The brushed silver foil, painted once per size and colour. */
function paintFoil(w: number, h: number, dpr: number, s: number, foil: RGB, label: string, font: string) {
  const W = Math.max(1, Math.round(w * dpr)), H = Math.max(1, Math.round(h * dpr))
  const cv = document.createElement("canvas")
  cv.width = W
  cv.height = H
  const ctx = cv.getContext("2d")
  if (!ctx) return cv
  // Sheen across the panel, sampled from the reference: two bright bands and a darker right edge.
  const stops: [number, RGB][] = [
    [0, mix(foil, BLACK, 0.03)],
    [0.3, mix(foil, WHITE, 0.44)],
    [0.52, mix(foil, BLACK, 0.025)],
    [0.76, mix(foil, WHITE, 0.32)],
    [1, mix(foil, BLACK, 0.1)],
  ]
  const ramp: RGB[] = []
  for (let x = 0; x < W; x++) {
    const u = x / Math.max(1, W - 1)
    let i = 0
    while (i < stops.length - 2 && u > stops[i + 1][0]) i++
    const [u0, c0] = stops[i], [u1, c1] = stops[i + 1]
    const t = clamp((u - u0) / (u1 - u0), 0, 1)
    ramp.push(mix(c0, c1, 0.5 - 0.5 * Math.cos(Math.PI * t)))
  }
  const img = ctx.createImageData(W, H)
  const d = img.data
  const k = 1 / (dpr * s)
  for (let y = 0; y < H; y++) {
    const yy = y * k
    for (let x = 0; x < W; x++) {
      const xx = x * k
      // Brushed grain: fine horizontal streaks that ripple gently, as on the reference.
      const wy = yy + 0.9 * Math.sin(xx * 0.16 + yy * 0.3) + 0.6 * Math.sin(xx * 0.047 - yy * 0.21)
      const fine = vnoise(xx * 0.05, wy * 0.85) - 0.5
      const mid = vnoise(xx * 0.03 + 40, wy * 0.28) - 0.5
      const g = 1 + fine * 0.026 + mid * 0.04
      const c = ramp[x]
      const o = (y * W + x) * 4
      d[o] = clamp(c[0] * g, 0, 255)
      d[o + 1] = clamp(c[1] * g, 0, 255)
      d[o + 2] = clamp(c[2] * g, 0, 255)
      d[o + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  // A hairline light rim along the top and a faint shade along the bottom give the foil its edge.
  ctx.fillStyle = css(mix(foil, WHITE, 0.5), 0.55)
  ctx.fillRect(0, 0, W, Math.max(1, Math.round(dpr * 0.75)))
  ctx.fillStyle = css(mix(foil, BLACK, 0.2), 0.25)
  ctx.fillRect(0, H - Math.max(1, Math.round(dpr * 0.75)), W, Math.max(1, Math.round(dpr * 0.75)))
  if (label) {
    ctx.save()
    ctx.scale(dpr, dpr)
    ctx.fillStyle = css(mix(foil, BLACK, 0.53))
    ctx.font = `600 ${Math.max(11, 15.5 * s)}px ${font}`
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(label, w / 2, h / 2 + 0.5 * s, w - 16)
    ctx.restore()
  }
  return cv
}

/** Brush sprites: an elliptical scrape with a grainy, torn edge. */
function paintBrushes(dpr: number, s: number) {
  const out: HTMLCanvasElement[] = []
  const rx = BRUSH_RX * s * dpr, ry = BRUSH_RY * s * dpr
  const W = Math.ceil(rx * 2) + 4, H = Math.ceil(ry * 2) + 4
  for (let v = 0; v < 4; v++) {
    const cv = document.createElement("canvas")
    cv.width = W
    cv.height = H
    const ctx = cv.getContext("2d")
    if (!ctx) continue
    const img = ctx.createImageData(W, H)
    const d = img.data
    const g = 1 / (dpr * s)
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const nx = (x - W / 2) / rx, ny = (y - H / 2) / ry
        const r = Math.sqrt(nx * nx + ny * ny)
        // Torn edge: coarse lumps plus per-grain speckle, so overlapping stamps leave grit at the rim.
        const lump = vnoise(x * g * 0.18 + v * 31, y * g * 0.3 + v * 17) - 0.5
        const grain = hash2(Math.floor(x * g * 1.3) + v * 997, Math.floor(y * g * 1.3)) - 0.5
        const e = r + lump * 0.26 + grain * 0.16
        const a = clamp((1 - e) / 0.24, 0, 1) * (0.9 + 0.1 * (vnoise(x * g * 0.5 + v * 7, y * g * 0.9) > 0.35 ? 1 : 0.4))
        const o = (y * W + x) * 4
        d[o] = d[o + 1] = d[o + 2] = 255
        d[o + 3] = Math.round(a * 255)
      }
    }
    ctx.putImageData(img, 0, 0)
    out.push(cv)
  }
  return out
}

interface Flake {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  vr: number
  len: number
  w: number
  col: string
  age: number
  rest: boolean
  fade: number
}

interface Stamp {
  x: number
  y: number
  v: number
  r: number
}

interface Anim {
  v: number
  from: number
  to: number
  t0: number
  dur: number
  io?: boolean
}

const useIso = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

// The autoplay script: the pointer path in card design px, with presses. The pointer is the
// coin's scraping edge; the coin floats just above it.
const AUTO_PATH: [number, number, number][] = [
  // t, x, y
  [0.0, 330, 470],
  [0.55, 300, 400],
  [0.95, 150, 318],
  [1.25, 96, 300],
  [1.55, 250, 312],
  [1.75, 168, 296],
  [2.0, 360, 318],
  [2.2, 262, 328],
  [2.45, 452, 300],
  [2.65, 350, 292],
  [2.9, 520, 316],
  [3.1, 420, 330],
  [3.35, 230, 318],
  [3.55, 120, 326],
  [3.8, 300, 300],
  [4.0, 210, 288],
  [4.25, 410, 306],
  [4.45, 500, 296],
  [4.75, 470, 360],
  [5.15, 455, 455],
  [5.6, 440, 470],
  [10.0, 330, 470],
]
const AUTO_DOWN: [number, number] = [1.25, 4.5]
const AUTO_COPY = 5.55
const AUTO_RESET = 8.5
const RESET_DUR = 1.0

function autoPoint(t: number): [number, number] {
  const P = AUTO_PATH
  let i = 0
  while (i < P.length - 2 && t > P[i + 1][0]) i++
  const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]
  const u = clamp((t - b[0]) / (c[0] - b[0]), 0, 1)
  // Catmull-Rom through the script points, for a hand-like curve.
  const cr = (p0: number, p1: number, p2: number, p3: number) =>
    0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u)
  return [cr(a[1], b[1], c[1], d[1]), cr(a[2], b[2], c[2], d[2])]
}

export function ScratchCard({
  amount = "$50",
  brand = "Louis Studios",
  tagline = "Component studio",
  note = "Studio gift card. Spend it on components or a plan.",
  code = "DEMO-LS50-GIFT",
  panelLabel = "Scratch here with a coin",
  hint = "Scratch the silver panel to reveal your code",
  readyHint = "Your code is ready.",
  copyLabel = "Copy code",
  copiedLabel = "Copied",
  revealLabel = "Reveal code",
  threshold = 0.415,
  revealed,
  onReveal,
  onCopy,
  copiedDuration = 2600,
  autoplay = false,
  color = "#d2352c",
  ink = "#fdf1e0",
  foil = "#c8c9d3",
  paper = "#faf4ec",
  coin = "#e9cf6c",
  background = "#d6cfc8",
  textColor = "#1a1612",
  success = "#1f8342",
  font = UI_FONT,
  amountFont = AMOUNT_FONT,
  codeFont = CODE_FONT,
  cardWidth = 596,
  className,
  style,
  ...rest
}: ScratchCardProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "")
  const rootRef = React.useRef<HTMLDivElement>(null)
  const cardRef = React.useRef<HTMLDivElement>(null)
  const panelRef = React.useRef<HTMLDivElement>(null)
  const foilRef = React.useRef<HTMLCanvasElement>(null)
  const flakeRef = React.useRef<HTMLCanvasElement>(null)
  const coinRef = React.useRef<HTMLDivElement>(null)
  const hintRef = React.useRef<HTMLDivElement>(null)
  const readyRef = React.useRef<HTMLDivElement>(null)
  const btnRef = React.useRef<HTMLButtonElement>(null)
  const lab1Ref = React.useRef<HTMLSpanElement>(null)
  const lab2Ref = React.useRef<HTMLSpanElement>(null)

  const [box, setBox] = React.useState({ w: 0, h: 0 })
  const [shown, setShown] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const [copyTick, setCopyTick] = React.useState(0)
  const isRevealed = revealed ?? shown

  // Layout: one scale for the whole card, so it stays the reference's proportions at any size.
  const W = box.w, H = box.h
  const s = W && H ? Math.max(0.3, Math.min(cardWidth / CW, (W - 32) / CW, (H - 24) / (CH + BELOW * 2 - 70))) : 1
  const cw = CW * s, ch = CH * s
  const cx = (W - cw) / 2
  const cy = Math.max(12, Math.min((H - ch) / 2 - 4 * s, H - ch - BELOW * s - 4))

  const geo = React.useRef({ s, cx, cy })
  geo.current = { s, cx, cy }
  const props = React.useRef({ threshold, onReveal, autoplay, color, ink, foil, coin, textColor, success, code, controlled: revealed !== undefined })
  props.current = { threshold, onReveal, autoplay, color, ink, foil, coin, textColor, success, code, controlled: revealed !== undefined }

  // The engine: all moving parts live here, outside React, on one requestAnimationFrame loop.
  const eng = React.useRef<any>(null)
  if (!eng.current) {
    eng.current = {
      stamps: [] as Stamp[],
      grid: new Uint8Array(GX * GY),
      covered: 0,
      flakes: [] as Flake[],
      rng: mulberry(7),
      ptr: { x: 0, y: 0, in: false, down: false, kind: "mouse", vx: 0, last: 0, has: false },
      coin: { x: 0, y: 0, rot: 0, press: 0 },
      anims: {} as Record<string, Anim>,
      started: false,
      revealed: false,
      copied: false,
      full: false,
      reset: -1,
      auto: { on: false, t: 0, user: false, wasDown: false, copied: false },
      kick: () => {},
      dirty: true,
      flakesDirty: true,
      texture: null as HTMLCanvasElement | null,
      mask: null as HTMLCanvasElement | null,
      brushes: [] as HTMLCanvasElement[],
      reduced: false,
      setShown: setShown,
      setCopied: setCopied,
    }
  }

  useIso(() => {
    const el = rootRef.current
    if (!el) return
    const measure = () => {
      const r = el.getBoundingClientRect()
      setBox((b) => (Math.abs(b.w - r.width) < 0.5 && Math.abs(b.h - r.height) < 0.5 ? b : { w: r.width, h: r.height }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Foil texture, mask and brushes are rebuilt when the size or the look changes; the scratches
  // are kept as stamps in design px and replayed, so a resize never loses them.
  const [dprTick, setDprTick] = React.useState(0)
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return
    const mq = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`)
    const on = () => setDprTick((n) => n + 1)
    mq.addEventListener?.("change", on)
    return () => mq.removeEventListener?.("change", on)
  }, [dprTick])

  useIso(() => {
    const E = eng.current
    const fc = foilRef.current
    if (!fc || !W) return
    const dpr = Math.min(3, window.devicePixelRatio || 1)
    const pw = PANEL_W * s, ph = PANEL_H * s
    fc.width = Math.round(pw * dpr)
    fc.height = Math.round(ph * dpr)
    E.dpr = dpr
    E.texture = paintFoil(pw, ph, dpr, s, parseColor(foil), panelLabel, font)
    E.brushes = paintBrushes(dpr, s)
    const m = E.mask || document.createElement("canvas")
    m.width = fc.width
    m.height = fc.height
    E.mask = m
    const mctx = m.getContext("2d")
    if (mctx && E.drawStamp) {
      mctx.clearRect(0, 0, m.width, m.height)
      for (const st of E.stamps) E.drawStamp(st, mctx)
    }
    const flc = flakeRef.current
    if (flc) {
      flc.width = Math.round(W * dpr)
      flc.height = Math.round(H * dpr)
    }
    E.dirty = true
    E.flakesDirty = true
    E.kick()
  }, [W, H, s, foil, panelLabel, font, dprTick])

  React.useEffect(() => {
    const E = eng.current
    const root = rootRef.current
    if (!root) return
    const now = () => performance.now()
    E.reduced = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)")
    const onMq = () => {
      E.reduced = mq.matches
    }
    mq?.addEventListener?.("change", onMq)

    const anim = (k: string, to: number, dur: number, io = false) => {
      const a: Anim = E.anims[k] || (E.anims[k] = { v: to, from: to, to, t0: 0, dur: 1 })
      if (a.to === to) return
      a.from = a.v
      a.to = to
      a.t0 = now()
      a.dur = Math.max(1, dur)
      a.io = io
      E.kick()
    }
    const val = (k: string, init = 0) => (E.anims[k] ? E.anims[k].v : init)
    E.anim = anim
    anim("hint", 1, 1)
    anim("ready", 0, 1)
    anim("copied", 0, 1)
    anim("coin", 0, 1)
    anim("foilA", 1, 1)
    anim("maskA", 1, 1)
    for (const k in E.anims) E.anims[k].v = E.anims[k].to

    E.drawStamp = (st: Stamp, ctx: CanvasRenderingContext2D) => {
      const b = E.brushes[st.v % Math.max(1, E.brushes.length)]
      if (!b) return
      const k = geo.current.s * E.dpr
      ctx.setTransform(1, 0, 0, 1, st.x * k, st.y * k)
      ctx.rotate(st.r)
      ctx.drawImage(b, -b.width / 2, -b.height / 2)
      ctx.setTransform(1, 0, 0, 1, 0, 0)
    }

    const markGrid = (x: number, y: number) => {
      const rx = BRUSH_RX * 0.86, ry = BRUSH_RY * 0.86
      const x0 = Math.max(0, Math.floor((x - rx) / CELL)), x1 = Math.min(GX - 1, Math.floor((x + rx) / CELL))
      const y0 = Math.max(0, Math.floor((y - ry) / CELL)), y1 = Math.min(GY - 1, Math.floor((y + ry) / CELL))
      for (let gy = y0; gy <= y1; gy++) {
        for (let gx = x0; gx <= x1; gx++) {
          const dx = ((gx + 0.5) * CELL - x) / rx, dy = ((gy + 0.5) * CELL - y) / ry
          if (dx * dx + dy * dy <= 1) {
            const i = gy * GX + gx
            if (!E.grid[i]) {
              E.grid[i] = 1
              E.covered++
            }
          }
        }
      }
    }

    const spawnFlakes = (x: number, y: number, dx: number, dy: number, n: number) => {
      if (E.reduced) return
      const rng = E.rng
      const f = parseColor(props.current.foil)
      const len = Math.hypot(dx, dy) || 1
      const ux = dx / len, uy = dy / len
      for (let i = 0; i < n; i++) {
        // Most chips drop beside the stroke; a few are flicked out sideways past the card edge.
        const kind = rng()
        // Half are flicked off the card sideways, a third stop on the red around the panel,
        // the rest drop where they were scraped.
        const fast = kind < 0.55
        const side = rng() < 0.5 + 0.2 * Math.sign(ux || 1) ? 1 : -1
        const ang = (rng() - 0.5) * (fast ? 0.42 : kind < 0.9 ? 2.0 : 3)
        const sp = fast ? 700 + rng() * 900 : kind < 0.9 ? 60 + rng() * 300 : 8 + rng() * 50
        const tone = rng()
        const col =
          tone < 0.45 ? mix(f, BLACK, 0.32 + rng() * 0.16) : tone < 0.8 ? mix(f, BLACK, 0.12 + rng() * 0.12) : mix(f, WHITE, 0.25)
        E.flakes.push({
          x: PAD + x + (rng() - 0.5) * BRUSH_RX * 2,
          y: PANEL_Y + y + (rng() - 0.5) * BRUSH_RY * 2.2,
          vx: Math.cos(ang) * sp * side,
          vy: Math.sin(ang) * sp - 20 * rng(),
          r: rng() * Math.PI,
          vr: (rng() - 0.5) * 22,
          len: 2.4 + rng() * 2.8,
          w: 1.3 + rng() * 0.9,
          col: css(col),
          age: 0,
          rest: false,
          fade: 1,
        })
        void uy
      }
      if (E.flakes.length > MAX_FLAKES) {
        let over = E.flakes.length - MAX_FLAKES
        for (const fl of E.flakes) {
          if (over <= 0) break
          if (fl.fade >= 1 && fl.rest) {
            fl.fade = 0.999
            over--
          }
        }
      }
      E.flakesDirty = true
    }

    // One scrape from the last contact point to this one, in panel design px.
    const scrape = (x0: number, y0: number, x1: number, y1: number, speed = 0) => {
      const mctx = E.mask?.getContext("2d")
      const dx = x1 - x0, dy = y1 - y0
      const dist = Math.hypot(dx, dy)
      // A fast flick leaves a lumpy chain of scrapes, a slow drag one even band.
      const n = Math.max(1, Math.ceil(dist / clamp(speed / 115, STAMP_STEP, 26)))
      const rng = E.rng
      let any = false
      const step = dist / n
      const ux = dist ? dx / dist : 0, uy = dist ? dy / dist : 0
      for (let i = 1; i <= n; i++) {
        const t = i / n
        const x = x0 + dx * t + (rng() - 0.5) * 2, y = y0 + dy * t + (rng() - 0.5) * 6
        if (x < -BRUSH_RX || x > PANEL_W + BRUSH_RX || y < -BRUSH_RY || y > PANEL_H + BRUSH_RY) continue
        const st: Stamp = { x, y, v: Math.floor(rng() * 4), r: (rng() - 0.5) * 0.22 }
        E.stamps.push(st)
        if (mctx) E.drawStamp(st, mctx)
        markGrid(x, y)
        any = true
        // The coin pushes chips already lying in its path, so they pile up on the foil ahead of it.
        const cxp = PAD + x, cyp = PANEL_Y + y
        const push = Math.min(900, speed * 0.7)
        for (const f of E.flakes) {
          if (!f.rest || f.fade < 1) continue
          const ex = (f.x - cxp) / BRUSH_RX, ey = (f.y - cyp) / (BRUSH_RY * 1.2)
          if (ex * ex + ey * ey > 1) continue
          f.rest = false
          f.age = 0.2
          f.vx = ux * push * (0.4 + rng() * 0.8) + (rng() - 0.5) * 60
          f.vy = uy * push * (0.4 + rng() * 0.8) + (rng() - 0.5) * 60
          f.vr = (rng() - 0.5) * 16
        }
        // About one chip for every dozen pixels scraped.
        let k = step * 0.085
        while (k > 0) {
          if (rng() < Math.min(1, k)) spawnFlakes(x, y, dx, dy, 1)
          k -= 1
        }
      }
      if (any) {
        E.dirty = true
        if (!E.started) {
          E.started = true
          anim("hint", 0, 160)
        }
        const frac = E.covered / (GX * GY)
        if (!E.revealed && frac >= props.current.threshold) doReveal(false, !E.auto.on)
      }
    }

    // request: the user earned the reveal. In controlled use it only asks the parent (onReveal)
    // and waits for the revealed prop; commit shows it.
    const doReveal = (full: boolean, request = true) => {
      if (E.revealed) return
      if (request && props.current.controlled) {
        if (full) E.wantFull = true
        if (!E.asked) {
          E.asked = true
          props.current.onReveal?.()
        }
        return
      }
      E.revealed = true
      E.started = true
      anim("hint", 0, 160)
      anim("ready", 1, 240)
      if (full) {
        E.full = true
        anim("foilA", 0, E.reduced ? 200 : 450)
      }
      E.setShown(true)
      if (request) props.current.onReveal?.()
    }
    E.doReveal = doReveal

    const doReset = (instant: boolean) => {
      E.reset = instant ? -1 : now()
      if (instant) clearAll()
      else {
        anim("maskA", 0, RESET_DUR * 1000)
        anim("hint", 1, 400)
        anim("ready", 0, 300)
        anim("copied", 0, 300)
        for (const f of E.flakes) if (f.fade >= 1) f.fade = 0.999
      }
      E.kick()
    }
    E.doReset = doReset
    const clearAll = () => {
      E.stamps = []
      E.grid.fill(0)
      E.covered = 0
      E.flakes = []
      E.started = false
      E.revealed = false
      E.full = false
      E.copied = false
      E.reset = -1
      E.asked = false
      E.wantFull = false
      const m = E.mask
      m?.getContext("2d")?.clearRect(0, 0, m.width, m.height)
      for (const [k, v] of [["hint", 1], ["ready", 0], ["copied", 0], ["foilA", 1], ["maskA", 1]] as [string, number][]) {
        const a = E.anims[k]
        a.v = a.from = a.to = v
      }
      E.dirty = true
      E.flakesDirty = true
      E.setShown(false)
      E.setCopied(false)
    }
    E.clearAll = clearAll

    // Pointer: positions in card design px.
    const toCard = (clientX: number, clientY: number) => {
      const r = root.getBoundingClientRect()
      const g = geo.current
      return [(clientX - r.left - g.cx) / g.s, (clientY - r.top - g.cy) / g.s]
    }
    const inCard = (x: number, y: number) => x >= 0 && x <= CW && y >= 0 && y <= CH

    const move = (x: number, y: number, down: boolean, t: number) => {
      const p = E.ptr
      if (p.has) {
        const dt = Math.max(1, t - p.last) / 1000
        const vx = (x - p.x) / dt
        p.vx = p.vx * 0.35 + vx * 0.65
        if (down && p.down && !E.full) scrape(p.x - PAD, p.y - PANEL_Y, x - PAD, y - PANEL_Y, Math.hypot(x - p.x, y - p.y) / dt)
      }
      p.x = x
      p.y = y
      p.last = t
      p.has = true
      p.down = down
      p.in = inCard(x, y)
      anim("coin", p.in || (down && p.kind !== "mouse") ? 1 : 0, 130)
      E.kick()
    }
    E.move = move

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return
      const [x, y] = toCard(e.clientX, e.clientY)
      if (!inCard(x, y)) return
      if (E.auto.on) stopAuto()
      E.ptr.kind = e.pointerType
      E.ptr.has = false
      try {
        cardRef.current?.setPointerCapture(e.pointerId)
      } catch {}
      if (e.pointerType === "mouse") e.preventDefault()
      move(x, y, true, now())
    }
    const onMove = (e: PointerEvent) => {
      if (E.auto.on) return
      const [x, y] = toCard(e.clientX, e.clientY)
      E.ptr.kind = e.pointerType
      move(x, y, E.ptr.down && (e.buttons & 1) === 1, now())
    }
    const onUp = (e: PointerEvent) => {
      if (E.auto.on) return
      const [x, y] = toCard(e.clientX, e.clientY)
      move(x, y, false, now())
      if (e.pointerType !== "mouse") anim("coin", 0, 160)
    }
    const onLeave = (e: PointerEvent) => {
      if (E.auto.on || E.ptr.down) return
      E.ptr.in = false
      anim("coin", 0, 130)
      void e
    }
    const card = cardRef.current!
    card.addEventListener("pointerdown", onDown)
    card.addEventListener("pointermove", onMove)
    card.addEventListener("pointerup", onUp)
    card.addEventListener("pointercancel", onUp)
    card.addEventListener("pointerleave", onLeave)

    const stopAuto = () => {
      E.auto.on = false
      E.auto.user = true
      E.ptr.down = false
      E.ptr.has = false
    }

    // Visibility: run only while on screen and the tab is visible.
    let visible = true
    const io = new IntersectionObserver((en) => {
      visible = en[0]?.isIntersecting ?? true
      E.kick()
    })
    io.observe(root)
    const onVis = () => E.kick()
    document.addEventListener("visibilitychange", onVis)

    let raf = 0
    let last = now()
    // While a frame runs, anything that asks for another frame only raises this flag; the end of
    // the frame schedules exactly one next frame.
    let inStep = false
    let wake = false
    const step = () => {
      raf = 0
      inStep = true
      wake = false
      const t = now()
      const dtRaw = Math.min(0.1, Math.max(0, (t - last) / 1000))
      last = t
      let busy = false

      // Autoplay drives the same handlers a hand would.
      if (E.auto.on) {
        busy = true
        const A = E.auto
        const prev = A.t
        let nt = A.t + dtRaw
        if (nt >= LOOP) {
          clearAll()
          E.rng = mulberry(7)
          A.copied = false
          nt -= LOOP
          E.ptr.has = false
        }
        const sub = Math.max(1, Math.ceil((nt - (nt < prev ? 0 : prev)) / (1 / 240)))
        const from = nt < prev ? 0 : prev
        for (let i = 1; i <= sub; i++) {
          const tt = from + ((nt - from) * i) / sub
          const [x, y] = autoPoint(tt)
          const down = tt >= AUTO_DOWN[0] && tt < AUTO_DOWN[1]
          E.ptr.kind = "mouse"
          move(x, y, down, A.base + tt * 1000)
        }
        if (nt >= AUTO_COPY && !A.copied) {
          A.copied = true
          E.copied = true
          anim("copied", 1, 250, true)
          E.setCopied(true)
        }
        if (nt >= AUTO_RESET && E.reset < 0 && E.started) doReset(false)
        A.t = nt
      }

      // Tweens.
      for (const k in E.anims) {
        const a: Anim = E.anims[k]
        if (a.v !== a.to) {
          const u = clamp((t - a.t0) / a.dur, 0, 1)
          a.v = a.from + (a.to - a.from) * (a.io ? easeInOut(u) : easeOut(u))
          if (u >= 1) a.v = a.to
          busy = true
          if (k === "foilA" || k === "maskA") E.dirty = true
        }
      }
      if (E.reset >= 0 && val("maskA", 1) <= 0) {
        clearAll()
      }

      // Coin: follows the pointer, tilts with its sideways speed, dips when pressed.
      const p = E.ptr, c = E.coin
      const g = geo.current
      const tiltTarget = E.reduced ? 0 : clamp(p.vx * 0.0062, -22, 22)
      p.vx *= Math.exp(-dtRaw * 9)
      const kk = 1 - Math.exp(-dtRaw * 16)
      c.rot += (tiltTarget - c.rot) * kk
      c.press += ((p.down ? 1 : 0) - c.press) * (1 - Math.exp(-dtRaw * 20))
      if (Math.abs(c.rot) > 0.05 || Math.abs(c.press - (p.down ? 1 : 0)) > 0.01) busy = true
      const coinEl = coinRef.current
      if (coinEl) {
        const op = val("coin")
        coinEl.style.opacity = op.toFixed(3)
        coinEl.style.visibility = op > 0.001 ? "visible" : "hidden"
        const d = COIN_D * g.s
        const x = g.cx + p.x * g.s - d / 2
        const y = g.cy + (p.y - COIN_LIFT) * g.s - d / 2
        const sc = 1 - 0.07 * c.press
        coinEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${c.rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`
      }

      // Flakes.
      if (E.flakes.length) {
        const sub = Math.max(1, Math.ceil(dtRaw / (1 / 120)))
        const h = dtRaw / sub
        let moving = false
        const keep: Flake[] = []
        for (const f of E.flakes) {
          if (!f.rest) {
            for (let i = 0; i < sub; i++) {
              // Chips slide on the glossy card and catch on the matte page, so they pile up
              // just past the card edges.
              const onCard = f.x > 2 && f.x < CW - 2 && f.y > 2 && f.y < CH - 2
              const drag = Math.exp(-h * (onCard ? 3.2 : 20))
              f.vx *= drag
              f.vy = f.vy * drag + 40 * h
              f.x += f.vx * h
              f.y += f.vy * h
              f.r += f.vr * h
              f.vr *= drag
            }
            f.age += dtRaw
            if (f.age > 0.45 && Math.hypot(f.vx, f.vy) < 26) f.rest = true
            moving = true
          }
          if (f.fade < 1) {
            f.fade -= dtRaw / 0.6
            moving = true
          }
          if (f.fade > 0) keep.push(f)
        }
        E.flakes = keep
        if (moving) {
          busy = true
          E.flakesDirty = true
        }
      }

      if (E.flakesDirty) {
        E.flakesDirty = false
        const fc = flakeRef.current
        const ctx = fc?.getContext("2d")
        if (fc && ctx) {
          const dpr = E.dpr || 1
          ctx.setTransform(1, 0, 0, 1, 0, 0)
          ctx.clearRect(0, 0, fc.width, fc.height)
          const k = g.s * dpr
          for (const f of E.flakes) {
            const cr = Math.cos(f.r), sr = Math.sin(f.r)
            ctx.setTransform(cr * k, sr * k, -sr * k, cr * k, (g.cx + f.x * g.s) * dpr, (g.cy + f.y * g.s) * dpr)
            ctx.globalAlpha = 0.92 * Math.max(0, f.fade)
            ctx.fillStyle = f.col
            const w = Math.max(f.w, 0.9 / g.s)
            ctx.fillRect(-f.len / 2, -w / 2, f.len, w)
          }
          ctx.globalAlpha = 1
          ctx.setTransform(1, 0, 0, 1, 0, 0)
        }
      }

      // Foil = texture minus the scratch mask.
      if (E.dirty) {
        E.dirty = false
        const fc = foilRef.current
        const ctx = fc?.getContext("2d")
        if (fc && ctx && E.texture) {
          ctx.globalCompositeOperation = "copy"
          ctx.globalAlpha = val("foilA", 1)
          ctx.drawImage(E.texture, 0, 0, fc.width, fc.height)
          if (E.mask && E.stamps.length) {
            ctx.globalCompositeOperation = "destination-out"
            ctx.globalAlpha = val("maskA", 1)
            ctx.drawImage(E.mask, 0, 0)
          }
          ctx.globalCompositeOperation = "source-over"
          ctx.globalAlpha = 1
        }
      }

      // Hint row and copy button.
      const hA = val("hint", 1), rA = val("ready"), cA = val("copied")
      const hintEl = hintRef.current
      if (hintEl) {
        hintEl.style.opacity = hA.toFixed(3)
        hintEl.style.visibility = hA > 0.001 ? "visible" : "hidden"
      }
      const readyEl = readyRef.current
      if (readyEl) {
        readyEl.style.opacity = rA.toFixed(3)
        readyEl.style.visibility = rA > 0.001 ? "visible" : "hidden"
        readyEl.style.transform = `translate(-50%, -50%) translateY(${((1 - rA) * 5 * g.s).toFixed(2)}px)`
      }
      const btn = btnRef.current
      if (btn) {
        btn.style.background = css(mix(parseColor(props.current.textColor), parseColor(props.current.success), cA))
        const l1 = lab1Ref.current, l2 = lab2Ref.current
        const dy = 15 * g.s
        if (l1) {
          l1.style.opacity = (1 - cA).toFixed(3)
          l1.style.transform = `translateY(${(-cA * dy).toFixed(2)}px)`
        }
        if (l2) {
          l2.style.opacity = cA.toFixed(3)
          l2.style.transform = `translateY(${((1 - cA) * dy).toFixed(2)}px)`
        }
      }

      inStep = false
      if ((busy || wake || E.dirty || E.flakesDirty) && visible && !document.hidden && !raf) raf = requestAnimationFrame(step)
    }
    E.kick = () => {
      if (inStep) {
        wake = true
        return
      }
      if (!raf && visible && !document.hidden) {
        last = now()
        raf = requestAnimationFrame(step)
      }
    }
    E.kick()

    return () => {
      if (raf) cancelAnimationFrame(raf)
      io.disconnect()
      document.removeEventListener("visibilitychange", onVis)
      mq?.removeEventListener?.("change", onMq)
      card.removeEventListener("pointerdown", onDown)
      card.removeEventListener("pointermove", onMove)
      card.removeEventListener("pointerup", onUp)
      card.removeEventListener("pointercancel", onUp)
      card.removeEventListener("pointerleave", onLeave)
      E.kick = () => {}
    }
  }, [])

  // Autoplay on and off.
  React.useEffect(() => {
    const E = eng.current
    if (autoplay) {
      E.clearAll?.()
      E.rng = mulberry(7)
      E.auto = { on: true, t: 0, user: false, copied: false, base: performance.now() }
      E.ptr.has = false
      E.kick()
    } else if (!autoplay && E.auto.on) {
      E.auto.on = false
      E.ptr.down = false
      E.anim?.("coin", 0, 130)
    }
  }, [autoplay])

  // Controlled reveal.
  React.useEffect(() => {
    const E = eng.current
    // Commit a reveal the parent asked for: keep the scratches if the card was scratched open,
    // clear the foil if it was revealed by keyboard or from outside.
    if (revealed === true && !E.revealed) E.doReveal?.(!!E.wantFull || !E.asked, false)
    if (revealed === false && E.revealed) E.doReset?.(false)
  }, [revealed])

  // Copied returns to Copy after a while.
  React.useEffect(() => {
    if (!copied || !copiedDuration || eng.current.auto.on) return
    const id = setTimeout(() => {
      eng.current.copied = false
      eng.current.anim?.("copied", 0, 250, true)
      setCopied(false)
    }, copiedDuration)
    return () => clearTimeout(id)
  }, [copied, copiedDuration, copyTick])

  const copy = React.useCallback(async () => {
    const E = eng.current
    let ok = false
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code)
        ok = true
      }
    } catch {}
    if (!ok) {
      try {
        const ta = document.createElement("textarea")
        ta.value = code
        ta.setAttribute("readonly", "")
        ta.style.position = "fixed"
        ta.style.opacity = "0"
        document.body.appendChild(ta)
        ta.select()
        ok = document.execCommand("copy")
        document.body.removeChild(ta)
      } catch {}
    }
    E.copied = true
    E.anim?.("copied", 1, 250, true)
    setCopied(true)
    setCopyTick((n) => n + 1)
    if (ok) onCopy?.(code)
  }, [code, onCopy])

  const onPanelKey = (e: React.KeyboardEvent) => {
    if (isRevealed) return
    if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
      e.preventDefault()
      eng.current.doReveal?.(true)
      // Hand keyboard focus on to the copy button once it has faded in.
      setTimeout(() => {
        const b = btnRef.current
        if (b && b.style.visibility !== "hidden" && document.activeElement === panelRef.current) b.focus()
      }, 320)
    }
  }

  const z = (n: number) => `${(n * s).toFixed(2)}px`
  const fs = (n: number, floor = 11) => `${Math.max(floor, n * s).toFixed(2)}px`
  const inkRGB = parseColor(ink)
  const colorRGB = parseColor(color)
  const coinRGB = parseColor(coin)
  const coinHi = css(mix(coinRGB, WHITE, 0.38))
  const coinMid = css(coinRGB)
  const coinLo = css(mix(coinRGB, BLACK, 0.07))
  const coinRim = css(mix(coinRGB, BLACK, 0.3))
  const coinEdge = css(mix(coinRGB, BLACK, 0.12))
  const coinEngrave = css(mix(coinRGB, BLACK, 0.36))
  const muted = css(mix(parseColor(background), parseColor(textColor), 0.58))
  const soft = css(mix(colorRGB, inkRGB, 0.58))
  const sh = mix(mix(parseColor(background), BLACK, 0.62), colorRGB, 0.06)

  return (
    <div
      ref={rootRef}
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: 380,
        overflow: "hidden",
        background,
        fontFamily: font,
        WebkitFontSmoothing: "antialiased",
        ...style,
      }}
      {...rest}
    >
      <style>{`
.lsk${uid}-panel:focus{outline:none}
.lsk${uid}-panel[role=button]:focus-visible{box-shadow:0 0 0 ${z(2.5)} ${css(colorRGB)},0 0 0 ${z(5)} ${css(inkRGB, 0.95)}}
.lsk${uid}-btn{outline:none}
.lsk${uid}-btn:focus-visible{box-shadow:0 0 0 ${z(2.5)} ${background},0 0 0 ${z(4.5)} ${css(parseColor(textColor), 0.85)}}
.lsk${uid}-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
`}</style>
      {(
        <>
          <div
            ref={cardRef}
            role="group"
            aria-label={[amount, brand, "gift card"].filter(Boolean).join(" ")}
            style={{
              position: "absolute",
              left: cx,
              top: cy,
              width: cw,
              height: ch,
              borderRadius: z(CARD_R),
              background: color,
              color: ink,
              userSelect: "none",
              WebkitUserSelect: "none",
              cursor: "none",
              touchAction: "pan-y",
              boxShadow: `inset 0 ${z(1)} 0 ${css(inkRGB, 0.32)}, inset 0 0 0 ${z(1)} ${css(inkRGB, 0.1)}, 0 ${z(2)} ${z(3)} ${css(sh, 0.45)}, 0 ${z(13)} ${z(20)} ${z(-6)} ${css(sh, 0.6)}, 0 ${z(34)} ${z(56)} ${z(-12)} ${css(sh, 0.36)}`,
            }}
          >
            <div
              style={{
                position: "absolute",
                left: z(35),
                top: z(32),
                right: z(170),
                lineHeight: 1.15,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              <div style={{ fontSize: fs(16.5), fontWeight: 650, letterSpacing: "-0.005em" }}>{brand}</div>
              <div style={{ fontSize: fs(14), fontWeight: 400, color: soft, marginTop: z(1.5) }}>{tagline}</div>
            </div>
            <svg
              aria-hidden="true"
              viewBox={MARK_VIEWBOX}
              style={{ position: "absolute", right: z(37), top: z(25), width: z(78), height: z(80), overflow: "visible" }}
            >
              <path fill={ink} d={MARK_PATH} />
            </svg>
            <div
              style={{
                position: "absolute",
                left: z(26),
                top: z(78),
                fontFamily: amountFont,
                fontStretch: "condensed",
                fontWeight: 900,
                fontSize: z(140),
                lineHeight: 1,
                letterSpacing: "-0.032em",
                whiteSpace: "nowrap",
              }}
            >
              {amount}
            </div>
            <div
              style={{
                position: "absolute",
                left: z(35),
                right: z(35),
                top: z(238),
                fontSize: fs(14),
                lineHeight: 1.3,
                color: soft,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {note}
            </div>
            <div
              ref={panelRef}
              className={`lsk${uid}-panel`}
              role={isRevealed ? "group" : "button"}
              tabIndex={isRevealed ? -1 : 0}
              aria-label={isRevealed ? "Gift card code" : revealLabel}
              onKeyDown={onPanelKey}
              onClick={(e) => {
                // A click with no drag from a screen reader or switch control reveals too.
                if (e.detail === 0 && !isRevealed) eng.current.doReveal?.(true)
              }}
              style={{
                position: "absolute",
                left: z(PAD),
                top: z(PANEL_Y),
                width: z(PANEL_W),
                height: z(PANEL_H),
                borderRadius: z(PANEL_R),
                background: paper,
                touchAction: "none",
                overflow: "hidden",
              }}
            >
              <div
                aria-hidden={!isRevealed}
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  paddingTop: z(4),
                  fontFamily: codeFont,
                  fontWeight: 600,
                  fontSize: fs(31, 13),
                  letterSpacing: "0.07em",
                  textIndent: "0.07em",
                  color: textColor,
                  whiteSpace: "nowrap",
                }}
              >
                {code}
              </div>
              <canvas
                ref={foilRef}
                aria-hidden="true"
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
              />
            </div>
          </div>
          <canvas
            ref={flakeRef}
            aria-hidden="true"
            style={{ position: "absolute", left: 0, top: 0, width: W, height: H, pointerEvents: "none" }}
          />
          <div
            ref={coinRef}
            aria-hidden="true"
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: z(COIN_D),
              height: z(COIN_D),
              pointerEvents: "none",
              opacity: 0,
              visibility: "hidden",
              willChange: "transform, opacity",
              filter: `drop-shadow(${z(1.5)} ${z(3)} ${z(2.5)} ${css(mix(coinRGB, BLACK, 0.75), 0.42)})`,
            }}
          >
            <svg viewBox="0 0 52 52" width="100%" height="100%" style={{ display: "block" }}>
              <defs>
                <radialGradient id={`lsk${uid}f`} cx="0.36" cy="0.3" r="0.8">
                  <stop offset="0" stopColor={coinHi} />
                  <stop offset="0.55" stopColor={coinMid} />
                  <stop offset="1" stopColor={coinLo} />
                </radialGradient>
                <linearGradient id={`lsk${uid}r`} x1="0.2" y1="0" x2="0.8" y2="1">
                  <stop offset="0" stopColor={coinEdge} />
                  <stop offset="1" stopColor={coinRim} />
                </linearGradient>
              </defs>
              <circle cx="26" cy="26" r="25.5" fill={coinRim} />
              <circle cx="26" cy="26" r="24" fill={`url(#lsk${uid}r)`} />
              <circle cx="26" cy="26" r="22.8" fill={`url(#lsk${uid}f)`} />
              <circle cx="26" cy="26" r="22.8" fill="none" stroke={coinRim} strokeOpacity="0.5" strokeWidth="0.8" />
              <path
                d="M22.6 22.4 L27.4 18.8 L27.4 33.4"
                fill="none"
                stroke={coinHi}
                strokeOpacity="0.7"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                transform="translate(0.6 0.7)"
              />
              <path
                d="M22.6 22.4 L27.4 18.8 L27.4 33.4"
                fill="none"
                stroke={coinEngrave}
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div
            ref={hintRef}
            aria-hidden={isRevealed}
            style={{
              position: "absolute",
              left: 16,
              right: 16,
              top: cy + HINT_Y * s,
              transform: "translateY(-50%)",
              textAlign: "center",
              fontSize: fs(19),
              lineHeight: 1.3,
              color: muted,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              pointerEvents: "none",
            }}
          >
            {hint}
          </div>
          <div
            ref={readyRef}
            style={{
              position: "absolute",
              left: cx + cw / 2,
              top: cy + READY_Y * s,
              transform: "translate(-50%, -50%) translateY(5px)",
              display: "flex",
              alignItems: "center",
              gap: z(20),
              whiteSpace: "nowrap",
              opacity: 0,
              visibility: "hidden",
            }}
          >
            <span aria-hidden="true" style={{ fontSize: fs(18), color: muted }}>
              {readyHint}
            </span>
            <button
              ref={btnRef}
              type="button"
              className={`lsk${uid}-btn`}
              tabIndex={isRevealed ? 0 : -1}
              aria-hidden={!isRevealed}
              onClick={copy}
              style={{
                position: "relative",
                height: Math.max(32, 48 * s),
                padding: `0 ${z(22)}`,
                minWidth: z(130),
                border: 0,
                borderRadius: 999,
                background: textColor,
                color: "#ffffff",
                font: "inherit",
                fontSize: fs(16),
                fontWeight: 600,
                cursor: "pointer",
                overflow: "hidden",
              }}
            >
              <span ref={lab1Ref} aria-hidden={copied} style={{ display: "block" }}>
                {copyLabel}
              </span>
              <span
                ref={lab2Ref}
                aria-hidden={!copied}
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: z(7),
                  opacity: 0,
                  color: css(mix(parseColor(success), WHITE, 0.8)),
                }}
              >
                <svg aria-hidden="true" viewBox="0 0 16 16" width={z(14)} height={z(14)} style={{ flex: "none" }}>
                  <path d="M2.5 8.6 L6.2 12.2 L13.5 4.4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {copiedLabel}
              </span>
            </button>
          </div>
          <div className={`lsk${uid}-sr`} aria-live="polite">
            {isRevealed ? `${readyHint} ${code}` : ""}
            {copied ? ` ${copiedLabel}.` : ""}
          </div>
        </>
      )}
    </div>
  )
}

export default ScratchCard
