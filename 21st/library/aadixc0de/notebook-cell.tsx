"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Collapsible } from "@base-ui/react/collapsible"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import { type ThemedToken, type HighlighterCore, type GrammarState, type ThemeRegistration } from "shiki/core"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-100:oklch(0 0 0 / 0.03);--chatcn-alpha-400:oklch(0 0 0 / 0.1);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-amber-bg:oklch(0.975 0.028 85);--chatcn-amber-border:oklch(0.890 0.075 80);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-purple:oklch(0.530 0.190 300);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-syntax-attribute:var(--chatcn-syntax-constant);--chatcn-syntax-comment:oklch(0.525 0 0);--chatcn-syntax-constant:oklch(0.480 0.160 255);--chatcn-syntax-function:oklch(0.500 0.200 300);--chatcn-syntax-keyword:oklch(0.540 0.190 25);--chatcn-syntax-plain:var(--chatcn-fg);--chatcn-syntax-punctuation:var(--chatcn-fg-muted);--chatcn-syntax-string:oklch(0.400 0.120 255);--chatcn-syntax-tag:oklch(0.480 0.120 150);--chatcn-syntax-type:oklch(0.500 0.120 55);--chatcn-teal:oklch(0.540 0.095 195)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-100:oklch(1 0 0 / 0.04);--chatcn-alpha-400:oklch(1 0 0 / 0.11);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-amber-bg:oklch(0.780 0.150 74 / 0.12);--chatcn-amber-border:oklch(0.780 0.150 74 / 0.32);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-purple:oklch(0.740 0.140 305);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-syntax-attribute:var(--chatcn-syntax-constant);--chatcn-syntax-comment:oklch(0.620 0 0);--chatcn-syntax-constant:oklch(0.790 0.120 245);--chatcn-syntax-function:oklch(0.800 0.120 300);--chatcn-syntax-keyword:oklch(0.740 0.150 22);--chatcn-syntax-plain:var(--chatcn-fg);--chatcn-syntax-punctuation:var(--chatcn-fg-muted);--chatcn-syntax-string:oklch(0.830 0.080 240);--chatcn-syntax-tag:oklch(0.800 0.130 150);--chatcn-syntax-type:oklch(0.800 0.110 65);--chatcn-teal:oklch(0.770 0.100 190)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-shimmer{color: transparent; background-image: linear-gradient(90deg, var(--chatcn-fg-subtle) 0%, var(--chatcn-fg-subtle) 40%, var(--chatcn-fg) 50%, var(--chatcn-fg-subtle) 60%, var(--chatcn-fg-subtle) 100%); background-size: 250% 100%; background-clip: text; -webkit-background-clip: text; animation: chatcn-shimmer 1.6s linear infinite;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }@media (prefers-reduced-motion: reduce){.chatcn-shimmer{animation:none;color:var(--chatcn-fg-subtle);background-image:none}}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-notebook-cell")) {
  const style = document.createElement("style")
  style.id = "chatcn-notebook-cell"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface NotebookStreamOutput {
  type: "stream"
  name: "stdout" | "stderr"
  /** Raw text. ANSI colors and carriage returns (progress bars) are honored. */
  text: string
}

export interface NotebookTextOutput {
  /** An `execute_result` or `display_data` with only `text/plain`. */
  type: "text"
  text: string
}

export interface NotebookTableColumn {
  name: string
  /** Numbers align to the end by default, everything else to the start. */
  align?: "start" | "end"
}

/** One table cell. `null` shows a NULL badge, `NaN` a NaN badge. */
export type NotebookCellValue = string | number | boolean | null | undefined

export interface NotebookTableOutput {
  /** A DataFrame, the way pandas prints one: index column, typed cells, size footer. */
  type: "table"
  columns: Array<string | NotebookTableColumn>
  rows: NotebookCellValue[][]
  /** Index labels. Defaults to 0, 1, 2 and so on. `false` hides the index. */
  index?: Array<string | number> | false
  /** Header above the index column, for example `plan`. */
  indexName?: string
  /** Full size of the frame when `rows` is a sample. Shows the "611 rows x 6 columns" footer. */
  totalRows?: number
  totalColumns?: number
  /**
   * `rows` holds a head and a tail: the first `headRows` rows, then the last ones. A quiet
   * ellipsis row marks the gap, like pandas.
   */
  headRows?: number
}

export interface NotebookImageOutput {
  /** `image/png`, `image/svg+xml` or any image URL. Width and height reserve the space. */
  type: "image"
  src: string
  alt: string
  width: number
  height: number
}

export interface NotebookErrorOutput {
  type: "error"
  /** Exception name, for example `KeyError`. */
  ename: string
  evalue: string
  /** Traceback lines as the kernel sends them, ANSI escapes included. */
  traceback?: string[]
}

export type NotebookOutput =
  | NotebookStreamOutput
  | NotebookTextOutput
  | NotebookTableOutput
  | NotebookImageOutput
  | NotebookErrorOutput

const OutputContext = React.createContext<{ maxHeight: number | string; running: boolean }>({
  maxHeight: 320,
  running: false,
})

/**
 * One output's own scroll area, capped at `maxOutputHeight`. While the cell runs it follows the
 * newest line until the reader scrolls up, and follows again once they return to the bottom.
 */
function OutputScroll({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: React.ReactNode
}) {
  const { maxHeight, running } = React.useContext(OutputContext)
  const ref = React.useRef<HTMLElement>(null)
  const stuck = React.useRef(true)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (el && running && stuck.current) el.scrollTop = el.scrollHeight
  })
  return (
    <section
      ref={ref}
      aria-label={label}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable regions must be reachable by keyboard
      tabIndex={0}
      onScroll={(event) => {
        const el = event.currentTarget
        stuck.current = el.scrollHeight - el.scrollTop - el.clientHeight < 8
      }}
      style={{ maxHeight }}
      className={cn(
        "chatcn-scroll relative overflow-auto overscroll-contain outline-none [overflow-anchor:none]",
        "focus-visible:outline-(color:--chatcn-accent) focus-visible:outline-2 focus-visible:outline-offset-2",
        className,
      )}
    >
      {children}
    </section>
  )
}

/**
 * ANSI terminal output to theme-aware styled spans.
 *
 * Parses SGR (bold, dim, italic, underline, inverse, reset, 8 and 16 colors, 256 colors and
 * truecolor) and maps every color onto the kit palette: six hues (red, green, amber, blue,
 * purple, teal) tuned for contrast in light and dark, plus four gray tones. Grays and low
 * saturation colors go by lightness, so a tool's own palette never fights the theme. Cursor movement and other control sequences are stripped. OSC 8
 * hyperlinks keep their text and become links. A carriage return rewinds the line, so progress
 * bars that redraw themselves collapse to their latest frame.
 *
 * The parser is incremental: `push(chunk)` only reads the new text, finished lines are frozen
 * objects that never change, and only the last line is rebuilt. Streaming output stays cheap.
 */

/** The kit hues ANSI colors map onto. */
type AnsiHue = "red" | "green" | "amber" | "blue" | "purple" | "teal"

/** Four gray tones plus the kit hues. */
type AnsiTone = "strong" | "default" | "muted" | "subtle" | AnsiHue

interface AnsiStyle {
  bold?: boolean
  dim?: boolean
  italic?: boolean
  underline?: boolean
  inverse?: boolean
  strike?: boolean
  /** Foreground tone. Undefined means the default text color. */
  tone?: AnsiTone
  /** A colored background becomes that hue's tint; a gray one becomes a subtle fill. */
  background?: "fill" | AnsiHue
  /** OSC 8 hyperlink target. */
  href?: string
}

interface AnsiSpan {
  text: string
  style: AnsiStyle
}

/** A line of output. Finished lines are frozen and keep their identity across pushes. */
type AnsiLine = readonly AnsiSpan[]

function sameStyle(a: AnsiStyle, b: AnsiStyle) {
  return (
    a.bold === b.bold &&
    a.dim === b.dim &&
    a.italic === b.italic &&
    a.underline === b.underline &&
    a.inverse === b.inverse &&
    a.strike === b.strike &&
    a.tone === b.tone &&
    a.background === b.background &&
    a.href === b.href
  )
}

const ESC = "\u001b"

/** Tones for the 16 basic colors (0 to 7 normal, 8 to 15 bright). */
const BASIC: AnsiTone[] = [
  "subtle", // black: unreadable on dark canvases, so it reads as secondary text
  "red",
  "green",
  "amber", // yellow: pure yellow fails contrast on white, amber reads in both themes
  "blue",
  "purple", // magenta
  "teal", // cyan
  "default", // white
  "subtle", // bright black (gray): the usual "dim" color
  "red",
  "green",
  "amber",
  "blue",
  "purple",
  "teal",
  "strong",
]

const HUES = new Set<AnsiTone>(["red", "green", "amber", "blue", "purple", "teal"])

const asBackground = (tone: AnsiTone | undefined): AnsiStyle["background"] =>
  tone && HUES.has(tone) ? (tone as AnsiHue) : "fill"

function rgbFor256(n: number): [number, number, number] {
  if (n >= 232) {
    const v = 8 + (n - 232) * 10
    return [v, v, v]
  }
  const i = n - 16
  const steps = [0, 95, 135, 175, 215, 255]
  return [steps[Math.floor(i / 36)] ?? 0, steps[Math.floor(i / 6) % 6] ?? 0, steps[i % 6] ?? 0]
}

/** Hue angle (degrees) to the nearest kit hue. */
function hueFor(angle: number): AnsiHue {
  if (angle < 20 || angle >= 330) return "red"
  if (angle < 70) return "amber"
  if (angle < 160) return "green"
  if (angle < 200) return "teal"
  if (angle < 260) return "blue"
  return "purple"
}

/** Maps an RGB color to a tone: saturated colors take the nearest kit hue, grays go by lightness. */
function toneForRgb(r: number, g: number, b: number): AnsiTone {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const chroma = max - min
  if (chroma > 60 && max > 80) {
    let h: number
    if (max === r) h = ((g - b) / chroma) % 6
    else if (max === g) h = (b - r) / chroma + 2
    else h = (r - g) / chroma + 4
    return hueFor((h * 60 + 360) % 360)
  }
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b
  if (l < 70) return "subtle"
  if (l < 150) return "muted"
  if (l < 225) return "default"
  return "strong"
}

function toneFor256(n: number): AnsiTone {
  if (n < 16) return BASIC[n] ?? "default"
  const [r, g, b] = rgbFor256(n)
  return toneForRgb(r, g, b)
}

/** Reads an extended color (38;5;n or 38;2;r;g;b) starting at `i`. Returns the tone and new index. */
function readExtended(codes: number[], i: number): [AnsiTone | undefined, number] {
  const mode = codes[i + 1]
  if (mode === 5) return [toneFor256(codes[i + 2] ?? 0), i + 2]
  if (mode === 2) {
    return [toneForRgb(codes[i + 2] ?? 0, codes[i + 3] ?? 0, codes[i + 4] ?? 0), i + 4]
  }
  return [undefined, i]
}

/** Applies one SGR parameter list to a style. Returns a new style object. */
function applySgr(style: AnsiStyle, params: string): AnsiStyle {
  const codes = params === "" ? [0] : params.split(/[;:]/).map((p) => (p === "" ? 0 : Number(p)))
  let next: AnsiStyle = { ...style }
  for (let i = 0; i < codes.length; i++) {
    const c = codes[i] ?? 0
    if (c === 0) next = next.href ? { href: next.href } : {}
    else if (c === 1) next.bold = true
    else if (c === 2) next.dim = true
    else if (c === 3) next.italic = true
    else if (c === 4) next.underline = true
    else if (c === 7) next.inverse = true
    else if (c === 9) next.strike = true
    else if (c === 21 || c === 22) {
      next.bold = false
      next.dim = false
    } else if (c === 23) next.italic = false
    else if (c === 24) next.underline = false
    else if (c === 27) next.inverse = false
    else if (c === 29) next.strike = false
    else if (c >= 30 && c <= 37) next.tone = BASIC[c - 30]
    else if (c >= 90 && c <= 97) next.tone = BASIC[c - 90 + 8]
    else if (c === 39) next.tone = undefined
    else if (c >= 40 && c <= 47) next.background = asBackground(BASIC[c - 40])
    else if (c >= 100 && c <= 107) next.background = asBackground(BASIC[c - 100 + 8])
    else if (c === 49) next.background = undefined
    else if (c === 38) {
      const [tone, j] = readExtended(codes, i)
      next.tone = tone
      i = j
    } else if (c === 48) {
      const [tone, j] = readExtended(codes, i)
      next.background = asBackground(tone)
      i = j
    }
  }
  for (const key of Object.keys(next) as (keyof AnsiStyle)[]) {
    if (next[key] === undefined || next[key] === false) delete next[key]
  }
  return next
}

const BEL = "\u0007"

/** Incremental ANSI parser. Feed it chunks; read `lines`. */
class AnsiParser {
  /** Finished lines. Entries never change once pushed. */
  readonly done: AnsiLine[] = []
  private current: AnsiSpan[] = []
  private style: AnsiStyle = {}
  /** An escape sequence cut off at the end of the last chunk. */
  private pending = ""
  /** A carriage return was seen: the next printable character starts the line over. */
  private rewind = false

  /** Every line, the last one possibly unfinished. */
  get lines(): AnsiLine[] {
    return this.current.length > 0 ? [...this.done, this.current.slice()] : [...this.done]
  }

  /** Number of lines, counting an unfinished last line. */
  get lineCount() {
    return this.done.length + (this.current.length > 0 ? 1 : 0)
  }

  /** The last, unfinished line. Rebuilt on every push. */
  get tail(): AnsiLine {
    return this.current.slice()
  }

  reset() {
    this.done.length = 0
    this.current = []
    this.style = {}
    this.pending = ""
    this.rewind = false
  }

  private write(text: string) {
    if (!text) return
    if (this.rewind) {
      this.current = []
      this.rewind = false
    }
    const last = this.current.at(-1)
    if (last && sameStyle(last.style, this.style)) {
      this.current[this.current.length - 1] = { text: last.text + text, style: last.style }
    } else {
      this.current.push({ text, style: this.style })
    }
  }

  private newline() {
    this.done.push(Object.freeze(this.current))
    this.current = []
    this.rewind = false
  }

  private backspace() {
    const last = this.current.at(-1)
    if (!last) return
    const text = last.text.slice(0, -1)
    if (text) this.current[this.current.length - 1] = { text, style: last.style }
    else this.current.pop()
  }

  /** Feeds the next chunk of raw terminal output. */
  push(chunk: string) {
    const input = this.pending + chunk
    this.pending = ""
    let text = ""
    let i = 0
    const flush = () => {
      this.write(text)
      text = ""
    }
    while (i < input.length) {
      const ch = input[i] as string
      if (ch === ESC) {
        const next = input[i + 1]
        if (next === undefined) {
          flush()
          this.pending = input.slice(i)
          return
        }
        if (next === "[") {
          // CSI: parameters, then one final byte in @ to ~.
          let j = i + 2
          while (j < input.length && !/[@-~]/.test(input[j] as string)) j++
          if (j >= input.length) {
            flush()
            this.pending = input.slice(i)
            return
          }
          const final = input[j]
          const params = input.slice(i + 2, j)
          flush()
          if (final === "m") this.style = applySgr(this.style, params)
          else if (final === "K") {
            // Erase in line. Clearing the whole line or the rest of it both empty our model,
            // because the cursor is always at the end of `current`.
            if (params === "2" || params === "" || params === "0") this.current = []
          } else if (final === "G" && (params === "" || params === "1")) this.rewind = true
          // Everything else (cursor movement, scroll regions, modes) is dropped.
          i = j + 1
          continue
        }
        if (next === "]") {
          // OSC: ends with BEL or ESC \.
          let j = i + 2
          let end = -1
          let terminator = 0
          while (j < input.length) {
            if (input[j] === BEL) {
              end = j
              terminator = 1
              break
            }
            if (input[j] === ESC && input[j + 1] === "\\") {
              end = j
              terminator = 2
              break
            }
            j++
          }
          if (end < 0) {
            flush()
            this.pending = input.slice(i)
            return
          }
          flush()
          const body = input.slice(i + 2, end)
          if (body.startsWith("8;")) {
            const href = body.slice(body.indexOf(";", 2) + 1)
            const next = { ...this.style }
            if (href) next.href = href
            else delete next.href
            this.style = next
          }
          i = end + terminator
          continue
        }
        // Two-byte escapes (ESC 7, ESC c, ...): drop both bytes.
        i += 2
        continue
      }
      if (ch === "\n") {
        flush()
        this.newline()
      } else if (ch === "\r") {
        flush()
        if (input[i + 1] === "\n") {
          this.newline()
          i++
        } else if (i + 1 >= input.length) {
          // Could be the first half of CRLF split across chunks.
          this.pending = "\r"
        } else this.rewind = true
      } else if (ch === "\b") {
        flush()
        this.backspace()
      } else if (ch === "\t" || ch >= " ") {
        text += ch
      }
      i++
    }
    flush()
  }

  /** Plain text without escape codes, for copying. */
  toPlainText() {
    return this.lines.map((line) => line.map((s) => s.text).join("")).join("\n")
  }
}

/** Parses a whole string at once. */
function parseAnsi(input: string): AnsiLine[] {
  const parser = new AnsiParser()
  parser.push(input)
  return parser.lines
}

/* -------------------------------------------------------------------------------------------------
 * Outputs
 * -----------------------------------------------------------------------------------------------*/

const ANSI_TONE: Record<NonNullable<AnsiStyle["tone"]>, string> = {
  strong: "text-(color:--chatcn-fg) font-medium",
  default: "text-(color:--chatcn-fg)",
  muted: "text-(color:--chatcn-fg-muted)",
  subtle: "text-(color:--chatcn-fg-subtle)",
  red: "text-(color:--chatcn-red)",
  green: "text-(color:--chatcn-green)",
  amber: "text-(color:--chatcn-amber)",
  blue: "text-(color:--chatcn-blue)",
  purple: "text-(color:--chatcn-purple)",
  teal: "text-(color:--chatcn-teal)",
}

function ansiClass(style: AnsiStyle) {
  return cn(
    style.tone ? ANSI_TONE[style.tone] : undefined,
    style.dim && "opacity-75",
    style.bold && "font-semibold",
    style.italic && "italic",
    style.underline && "underline underline-offset-2",
  )
}

const AnsiRow = React.memo(function AnsiRow({ line }: { line: AnsiLine }) {
  return (
    <div className="min-h-5">
      {line.map((span, i) => {
        const className = ansiClass(span.style)
        return className ? (
          <span key={i} className={className}>
            {span.text}
          </span>
        ) : (
          <React.Fragment key={i}>{span.text}</React.Fragment>
        )
      })}
    </div>
  )
})

function AnsiText({ text, className }: { text: string; className?: string }) {
  const lines = React.useMemo(() => parseAnsi(text.replace(/\n$/, "")), [text])
  return (
    <div
      dir="ltr"
      className={cn(
        "text-[0.75rem]/[1rem] font-mono leading-5 [overflow-wrap:anywhere] whitespace-pre-wrap",
        className,
      )}
    >
      {lines.map((line, i) => (
        <AnsiRow key={i} line={line} />
      ))}
    </div>
  )
}

function StreamOutput({ output }: { output: NotebookStreamOutput }) {
  if (output.name === "stderr") {
    // Standard error is usually warnings: amber tint, never the red of a failure.
    return (
      <div
        data-slot="notebook-output"
        data-output-type="stderr"
        className="bg-(color:--chatcn-amber-bg) rounded-(--chatcn-radius-md) px-3 py-2 shadow-[inset_0_0_0_1px_var(--chatcn-amber-border)]"
      >
        <OutputScroll label="Standard error">
          <AnsiText text={output.text} className="text-(color:--chatcn-fg)" />
        </OutputScroll>
      </div>
    )
  }
  return (
    <div data-slot="notebook-output" data-output-type="stdout">
      <OutputScroll label="Standard output">
        <AnsiText text={output.text} className="text-(color:--chatcn-fg)" />
      </OutputScroll>
    </div>
  )
}

const isNumeric = (v: NotebookCellValue) => typeof v === "number"

function NullBadge({ label = "NULL" }: { label?: string }) {
  return (
    <span className="rounded-(--chatcn-radius-xs) bg-(color:--chatcn-fill) text-(color:--chatcn-fg-subtle) text-[0.75rem]/[1rem] px-1 font-mono">
      <span aria-hidden="true">{label}</span>
      <span className="sr-only">{label === "NULL" ? "null" : "not a number"}</span>
    </span>
  )
}

function formatValue(value: NotebookCellValue): React.ReactNode {
  if (value === null || value === undefined) return <NullBadge />
  if (typeof value === "number") {
    if (Number.isNaN(value)) return <NullBadge label="NaN" />
    return value.toLocaleString("en-US", { maximumFractionDigits: 6 })
  }
  if (typeof value === "boolean") return value ? "True" : "False"
  return value
}

function TableOutput({ output }: { output: NotebookTableOutput }) {
  const { maxHeight } = React.useContext(OutputContext)
  const columns = output.columns.map((c) => (typeof c === "string" ? { name: c } : c))
  const align = columns.map((col, c) => {
    if (col.align) return col.align
    const values = output.rows.map((r) => r[c]).filter((v) => v !== null && v !== undefined)
    return values.length > 0 && values.every(isNumeric) ? "end" : "start"
  })
  const showIndex = output.index !== false
  const index = output.index === false ? [] : (output.index ?? output.rows.map((_, i) => i))
  const totalRows = output.totalRows ?? output.rows.length
  const totalColumns = output.totalColumns ?? columns.length
  const truncated = totalRows > output.rows.length || totalColumns > columns.length
  const gapAt =
    output.headRows !== undefined && truncated && output.headRows < output.rows.length
      ? output.headRows
      : -1

  const th = cn(
    "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) bg-(color:--chatcn-bg-subtle) border-(color:--chatcn-border) sticky top-0 z-[1] h-8 border-b px-3 font-medium whitespace-nowrap",
  )
  const td = "border-(color:--chatcn-border) text-[0.8125rem]/[1.25rem] h-7 border-b px-3 whitespace-nowrap"

  return (
    <figure data-slot="notebook-output" data-output-type="table" className="flex flex-col gap-1.5">
      <section
        aria-label="Table"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable regions must be reachable by keyboard
        tabIndex={0}
        style={{ maxHeight }}
        className={cn(
          "rounded-(--chatcn-radius-md) shadow-(--chatcn-shadow-border) chatcn-scroll relative max-w-full overflow-auto overscroll-contain outline-none",
          "focus-visible:outline-(color:--chatcn-accent) focus-visible:outline-2 focus-visible:outline-offset-2",
        )}
      >
        <table className="w-max min-w-full border-separate border-spacing-0 tabular-nums">
          <thead>
            <tr>
              {showIndex ? (
                <th scope="col" className={cn(th, "text-start")}>
                  {output.indexName ?? <span className="sr-only">Index</span>}
                </th>
              ) : null}
              {columns.map((col, c) => (
                <th
                  key={c}
                  scope="col"
                  className={cn(th, align[c] === "end" ? "text-end" : "text-start")}
                >
                  {col.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="[&_tr:last-child>*]:border-b-0">
            {output.rows.map((row, r) => (
              <React.Fragment key={r}>
                {r === gapAt ? (
                  <tr data-slot="notebook-table-gap">
                    {showIndex ? (
                      <td className={cn(td, "text-(color:--chatcn-fg-subtle)")}>
                        <span aria-hidden="true">…</span>
                        <span className="sr-only">Rows omitted</span>
                      </td>
                    ) : null}
                    {columns.map((_, c) => (
                      <td
                        key={c}
                        className={cn(
                          td,
                          "text-(color:--chatcn-fg-subtle)",
                          align[c] === "end" ? "text-end" : "text-start",
                        )}
                      >
                        <span aria-hidden="true">…</span>
                      </td>
                    ))}
                  </tr>
                ) : null}
                <tr>
                  {showIndex ? (
                    <th
                      scope="row"
                      className={cn(td, "text-(color:--chatcn-fg-muted) text-start font-medium")}
                    >
                      {index[r] ?? r}
                    </th>
                  ) : null}
                  {columns.map((_, c) => (
                    <td
                      key={c}
                      className={cn(
                        td,
                        "text-(color:--chatcn-fg) max-w-72 truncate",
                        align[c] === "end" ? "text-end" : "text-start",
                      )}
                      title={typeof row[c] === "string" ? (row[c] as string) : undefined}
                    >
                      {formatValue(row[c])}
                    </td>
                  ))}
                </tr>
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </section>
      {truncated ? (
        <figcaption className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) tabular-nums">
          {totalRows.toLocaleString("en-US")} {totalRows === 1 ? "row" : "rows"} x{" "}
          {totalColumns.toLocaleString("en-US")} {totalColumns === 1 ? "column" : "columns"}
        </figcaption>
      ) : null}
    </figure>
  )
}

interface IconProps extends SVGAttributes<SVGSVGElement> {
  /** Width and height. Number means px. Default 24. */
  size?: number | string
  /** Stroke width in viewBox units (24 grid). Default 1.5. */
  strokeWidth?: number | string
  /** Keep the rendered stroke at `strokeWidth` px at any size. */
  absoluteStrokeWidth?: boolean
  /** Stroke color. Default currentColor. */
  color?: string
  /** Accessible name. Renders <title> and sets role="img"; without it the icon is aria-hidden. */
  title?: string
}

type Icon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>

/** Shape elements an icon may contain. */
type IconElement = "path" | "circle" | "rect" | "ellipse" | "line" | "polyline" | "polygon"

/** An icon's drawing: a flat list of [element, attributes] pairs, lucide compatible. */
type IconNode = ReadonlyArray<readonly [IconElement, Readonly<Record<string, string>>]>

const toPascal = (name: string): string =>
  name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")

/**
 * Builds a React icon component from an icon node.
 * `name` is the kebab-case icon name, used for the class `chatcn-icon-<name>` and displayName.
 */
function createIcon(name: string, iconNode: IconNode): Icon {
  // biome-ignore lint/correctness/noComponentHookFactories: runs once per icon at module load
  const Component = forwardRef<SVGSVGElement, IconProps>(function ChatcnIcon(
    {
      size = 24,
      strokeWidth = 1.5,
      absoluteStrokeWidth = false,
      color = "currentColor",
      title,
      className,
      children,
      ...rest
    },
    ref,
  ) {
    const stroke = absoluteStrokeWidth
      ? (Number(strokeWidth) * 24) / Number.parseFloat(String(size))
      : strokeWidth
    const labelled = Boolean(title || rest["aria-label"] || rest["aria-labelledby"])
    return createElement(
      "svg",
      {
        ref,
        xmlns: "http://www.w3.org/2000/svg",
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: color,
        strokeWidth: stroke,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "data-slot": "icon",
        className: className
          ? `chatcn-icon chatcn-icon-${name} ${className}`
          : `chatcn-icon chatcn-icon-${name}`,
        ...(labelled ? { role: "img" } : { "aria-hidden": true }),
        ...rest,
      },
      title ? createElement("title", null, title) : null,
      ...iconNode.map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs })),
      children,
    )
  })
  Component.displayName = `${toPascal(name)}Icon`
  return Component
}

const iconNode: IconNode = [
  ["path", {"d":"m3.5 3.5 17 17"}],
  ["path", {"d":"M6.64 3H18a3 3 0 0 1 3 3v11.36"}],
  ["path", {"d":"M17.36 21H6a3 3 0 0 1-3-3V6.64"}],
  ["path", {"d":"M13.75 8.5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0"}],
  ["path", {"d":"m6.25 18 1.94-1.94a1.5 1.5 0 0 1 2.12 0L12.25 18"}],
]

const ImageOffIcon: Icon = /* @__PURE__ */ createIcon("image-off", iconNode)

function ImageOutput({ output }: { output: NotebookImageOutput }) {
  const [state, setState] = React.useState<"loading" | "loaded" | "error">("loading")
  const ref = React.useRef<HTMLImageElement>(null)
  // A cached image can finish before React attaches onLoad.
  React.useEffect(() => {
    const img = ref.current
    if (img?.complete && img.naturalWidth > 0) setState("loaded")
  }, [])

  return (
    <div
      data-slot="notebook-output"
      data-output-type="image"
      className={cn(
        "rounded-(--chatcn-radius-md) relative max-w-full overflow-hidden",
        state !== "loaded" && "bg-(color:--chatcn-fill)",
      )}
      style={{ width: output.width, aspectRatio: `${output.width} / ${output.height}` }}
    >
      {state === "error" ? (
        <div className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) absolute inset-0 flex flex-col items-center justify-center gap-1.5 p-4 text-center">
          <ImageOffIcon aria-hidden="true" className="size-4" />
          <span>The image could not load. Re-run the cell to render it again.</span>
        </div>
      ) : (
        <img
          ref={ref}
          src={output.src}
          alt={output.alt}
          width={output.width}
          height={output.height}
          draggable={false}
          onLoad={() => setState("loaded")}
          onError={() => setState("error")}
          className={cn(
            "ease-(--chatcn-ease-out) block size-full object-contain transition-opacity duration-200",
            state === "loaded" ? "opacity-100" : "opacity-0",
          )}
        />
      )}
      {/* Hairline so a light chart never bleeds into the surface. */}
      <span className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_var(--chatcn-alpha-400)]" />
    </div>
  )
}

function ErrorOutput({ output }: { output: NotebookErrorOutput }) {
  const traceback = output.traceback?.join("\n") ?? ""
  return (
    // biome-ignore lint/a11y/useSemanticElements: a labelled group of text, not a form fieldset
    <div
      data-slot="notebook-output"
      data-output-type="error"
      role="group"
      aria-label={`${output.ename}: ${output.evalue}`}
      // A neutral well, as in the terminal: the red name line says what failed and the
      // traceback stays readable instead of sitting in a block of color.
      className="bg-(color:--chatcn-inset) rounded-(--chatcn-radius-md) flex flex-col gap-2 px-3 py-2.5"
    >
      <p
        dir="ltr"
        className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) flex min-w-0 items-baseline gap-2 font-mono [overflow-wrap:anywhere]"
      >
        <span className="text-(color:--chatcn-red) shrink-0 font-medium">{output.ename}:</span>
        <span className="min-w-0">{output.evalue}</span>
      </p>
      {traceback ? (
        <OutputScroll label="Traceback">
          <AnsiText text={traceback} className="text-(color:--chatcn-fg-muted)" />
        </OutputScroll>
      ) : null}
    </div>
  )
}

export function NotebookOutputView({ output }: { output: NotebookOutput }) {
  switch (output.type) {
    case "stream":
      return <StreamOutput output={output} />
    case "text":
      return (
        <div data-slot="notebook-output" data-output-type="text">
          <OutputScroll label="Result">
            <AnsiText text={output.text} className="text-(color:--chatcn-fg)" />
          </OutputScroll>
        </div>
      )
    case "table":
      return <TableOutput output={output} />
    case "image":
      return <ImageOutput output={output} />
    case "error":
      return <ErrorOutput output={output} />
    default: {
      // Unknown mime bundles never crash the cell: show them as JSON text.
      const unknown = output as { type?: unknown }
      let text: string
      try {
        text = JSON.stringify(unknown, null, 2)
      } catch {
        text = String(unknown)
      }
      return (
        <div data-slot="notebook-output" data-output-type="unknown" className="flex flex-col gap-1">
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle)">
            {`This output type (${String(unknown.type)}) has no viewer. Showing it as text.`}
          </span>
          <AnsiText text={text} className="text-(color:--chatcn-fg-muted)" />
        </div>
      )
    }
  }
}

/* -------------------------------------------------------------------------------------------------
 * Types: outputs follow nbformat, flattened to plain props.
 * -----------------------------------------------------------------------------------------------*/

export type NotebookCellStatus = "idle" | "queued" | "running" | "done" | "error"

export interface NotebookCellProps extends Omit<React.ComponentProps<"div">, "children"> {
  code: string
  /** Kernel language. Defaults to `python`. */
  language?: string
  /** `idle` has never run. Defaults to `idle`. */
  status?: NotebookCellStatus
  /** The `[3]` counter. Shown as `[*]` while queued or running. */
  executionCount?: number | null
  outputs?: NotebookOutput[]
  /** The agent is still writing the code: highlights as it arrives, shows the caret, hides Run. */
  streaming?: boolean
  /** Epoch ms when the run started. Measured automatically when omitted. */
  startedAt?: number
  /** Run time in ms, shown once the cell finishes. */
  durationMs?: number
  /** Run or re-run. Also bound to Shift Enter while the cell has focus. */
  onRun?: () => void
  /** Stop a queued or running cell, like Interrupt kernel. */
  onInterrupt?: () => void
  codeCollapsed?: boolean
  defaultCodeCollapsed?: boolean
  onCodeCollapsedChange?: (collapsed: boolean) => void
  outputCollapsed?: boolean
  defaultOutputCollapsed?: boolean
  onOutputCollapsedChange?: (collapsed: boolean) => void
  /** Outputs taller than this scroll. Number means px. Default 320. */
  maxOutputHeight?: number | string
  /** Extra header actions, placed before Copy. */
  actions?: React.ReactNode
  /** `plain` drops the card surface, for a cell inside a panel you already have. */
  variant?: "card" | "plain"
}

const NotebookContext = React.createContext(false)

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

function useControllable<T>(value: T | undefined, initial: T, onChange?: (v: T) => void) {
  const [inner, setInner] = React.useState(initial)
  const current = value ?? inner
  const set = React.useCallback(
    (next: T) => {
      if (value === undefined) setInner(next)
      onChange?.(next)
    },
    [value, onChange],
  )
  return [current, set] as const
}

interface UseChatcnElapsedOptions {
  /** True while the timed work is happening. */
  running: boolean
  /** Epoch ms when the work started. Measured from the first `running` render when omitted. */
  startedAt?: number
  /** Final duration from the runtime. Wins over the measured one once `running` is false. */
  durationMs?: number
}

interface UseChatcnElapsedResult {
  /** Live elapsed ms while running, the final duration afterwards, `undefined` when unknown. */
  ms: number | undefined
  running: boolean
}

/**
 * Elapsed time for a step, a run or a reasoning block.
 *
 * Ticks once per second, aligned to the start time so the counter turns over exactly at 1 s,
 * 2 s and so on, never at random offsets. A counter that changes faster only adds noise.
 */
function useChatcnElapsed({
  running,
  startedAt,
  durationMs,
}: UseChatcnElapsedOptions): UseChatcnElapsedResult {
  const [autoStart, setAutoStart] = React.useState<number>()
  const [measured, setMeasured] = React.useState<number>()
  // Starts empty and reads the clock after mount: a render must not read it (Next.js prerender).
  const [now, setNow] = React.useState<number | null>(null)
  const start = startedAt ?? autoStart

  // Record our own start when the caller gives none. A new run (running again) starts over.
  React.useEffect(() => {
    if (!running) return
    if (startedAt === undefined) setAutoStart((prev) => prev ?? Date.now())
    setMeasured(undefined)
    setNow(Date.now())
  }, [running, startedAt])

  // Freeze the measured duration when the work stops.
  const wasRunning = React.useRef(running)
  React.useEffect(() => {
    if (wasRunning.current && !running && start !== undefined) {
      setMeasured(Date.now() - start)
      setAutoStart(undefined)
    }
    wasRunning.current = running
  }, [running, start])

  React.useEffect(() => {
    if (!running || start === undefined) return
    let id: number
    const schedule = () => {
      const elapsed = Date.now() - start
      // Next whole-second boundary, plus a few ms so rounding never shows the old second.
      const wait = 1000 - (((elapsed % 1000) + 1000) % 1000) + 8
      id = window.setTimeout(() => {
        setNow(Date.now())
        schedule()
      }, wait)
    }
    schedule()
    return () => window.clearTimeout(id)
  }, [running, start])

  if (running)
    return { ms: start === undefined ? undefined : Math.max(0, (now ?? start) - start), running }
  return { ms: durationMs ?? measured, running }
}

/** Joins consecutive stream chunks of the same name, the way Jupyter prints them. */
function mergeStreams(outputs: NotebookOutput[]) {
  const out: NotebookOutput[] = []
  for (const output of outputs) {
    const last = out.at(-1)
    if (output.type === "stream" && last?.type === "stream" && last.name === output.name) {
      out[out.length - 1] = { ...last, text: last.text + output.text }
    } else out.push(output)
  }
  return out
}

/* -------------------------------------------------------------------------------------------------
 * Languages
 * -----------------------------------------------------------------------------------------------*/

const ALIASES: Record<string, string> = {
  ts: "typescript",
  mts: "typescript",
  cts: "typescript",
  js: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  console: "bash",
  shellsession: "bash",
  py: "python",
  rb: "ruby",
  rs: "rust",
  golang: "go",
  yml: "yaml",
  md: "markdown",
  mdx: "mdx",
  "c++": "cpp",
  cs: "csharp",
  "c#": "csharp",
  kt: "kotlin",
  ps1: "powershell",
  dockerfile: "docker",
  tf: "hcl",
  jsonc: "jsonc",
  plaintext: "text",
  txt: "text",
  plain: "text",
}

/** Lower-cases and resolves common aliases: `ts` to `typescript`, `sh` to `bash`. */
function resolveLanguage(lang?: string | null): string {
  const id = (lang ?? "").trim().toLowerCase()
  if (!id) return "text"
  return ALIASES[id] ?? id
}

const LABELS: Record<string, string> = {
  typescript: "TypeScript",
  tsx: "TSX",
  javascript: "JavaScript",
  jsx: "JSX",
  json: "JSON",
  jsonc: "JSON",
  bash: "Bash",
  python: "Python",
  rust: "Rust",
  go: "Go",
  ruby: "Ruby",
  html: "HTML",
  css: "CSS",
  scss: "SCSS",
  sql: "SQL",
  yaml: "YAML",
  toml: "TOML",
  markdown: "Markdown",
  mdx: "MDX",
  diff: "Diff",
  docker: "Dockerfile",
  graphql: "GraphQL",
  swift: "Swift",
  kotlin: "Kotlin",
  java: "Java",
  cpp: "C++",
  c: "C",
  csharp: "C#",
  php: "PHP",
  powershell: "PowerShell",
  hcl: "HCL",
  prisma: "Prisma",
  vue: "Vue",
  svelte: "Svelte",
  text: "Plain text",
}

/** A readable label for a header: `TypeScript`, `Bash`, or the id as written. */
function languageLabel(lang?: string | null): string {
  const id = resolveLanguage(lang)
  return LABELS[id] ?? id
}

function countLabel(status: NotebookCellStatus, count?: number | null) {
  if (status === "queued" || status === "running") return "[*]"
  return count === undefined || count === null ? "[ ]" : `[${count}]`
}

/**
 * The only shimmer in chatcn: a status label such as "Thinking". Static under reduced motion.
 * Pass `active={false}` to settle it into plain subtle text.
 */
function ShimmerText({
  active = true,
  className,
  ...props
}: React.ComponentProps<"span"> & { active?: boolean }) {
  return (
    <span
      data-slot="shimmer-text"
      className={cn("font-medium", active ? "chatcn-shimmer" : "text-(color:--chatcn-fg-subtle)", className)}
      {...props}
    />
  )
}

const NBSP = " "

/**
 * Formats a duration the chatcn way: numerals, a non-breaking space before the unit.
 * `precise` (the default) keeps a decimal under 10 s and milliseconds under 1 s, for finished
 * steps. Turn it off for live counters and "Thought for 12 s", which read in whole seconds.
 */
function formatChatcnDuration(ms: number, { precise = true }: { precise?: boolean } = {}) {
  const safe = Math.max(0, ms)
  if (precise && safe < 1000) return `${Math.max(1, Math.round(safe))}${NBSP}ms`
  const s = safe / 1000
  if (precise && s < 10) return `${s.toFixed(1)}${NBSP}s`
  if (s < 60) return `${precise ? Math.round(s) : Math.floor(s)}${NBSP}s`
  const totalS = Math.floor(s)
  const h = Math.floor(totalS / 3600)
  const m = Math.floor((totalS % 3600) / 60)
  const rest = totalS % 60
  if (h > 0) return `${h}${NBSP}h ${m}${NBSP}m`
  return `${m}${NBSP}m ${rest}${NBSP}s`
}

function countName(status: NotebookCellStatus, count?: number | null) {
  if (status === "queued") return "Queued cell"
  if (status === "running") return "Running cell"
  return count === undefined || count === null ? "Cell, not run" : `Cell ${count}`
}

interface TooltipProps {
  content: React.ReactNode
  children: React.ReactElement
  side?: "top" | "bottom" | "left" | "right"
  align?: "start" | "center" | "end"
  /** A shortcut hint shown after the label, for example `⌘C`. */
  shortcut?: React.ReactNode
}

function Tooltip({ content, children, side = "top", align = "center", shortcut }: TooltipProps) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger render={children} />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner side={side} align={align} sideOffset={6} className="z-50">
          <TooltipPrimitive.Popup
            data-slot="tooltip"
            className={cn(
              "rounded-(--chatcn-radius-sm) bg-(color:--chatcn-fg) text-[0.75rem]/[1rem] text-(color:--chatcn-bg) shadow-(--chatcn-shadow-md) flex max-w-xs origin-(--transform-origin) items-center gap-2 px-2 py-1 font-medium text-pretty",
              "ease-(--chatcn-ease-out) transition-[opacity,scale] duration-125",
              "data-[ending-style]:scale-97 data-[ending-style]:opacity-0 data-[ending-style]:duration-100 data-[starting-style]:scale-97 data-[starting-style]:opacity-0",
              // Once one tooltip is open, the next appears without animation. Reduced motion keeps
              // only the fade.
              "data-[instant]:transition-none motion-reduce:transition-opacity motion-reduce:data-[ending-style]:scale-100 motion-reduce:data-[starting-style]:scale-100",
            )}
          >
            {content}
            {shortcut ? <span className="font-normal opacity-60">{shortcut}</span> : null}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
}

type ButtonVariant = "solid" | "outline" | "ghost" | "subtle"

type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon-xs" | "icon-sm" | "icon-md" | "icon-lg"

interface ButtonProps extends React.ComponentProps<"button"> {
  variant?: ButtonVariant
  size?: ButtonSize
}

const base = cn(
  "chatcn-focus inline-flex shrink-0 items-center justify-center gap-1.5 font-medium whitespace-nowrap select-none",
  "ease-(--chatcn-ease-standard) transition-[background-color,color,box-shadow,scale] duration-150",
  "active:scale-(--chatcn-press-scale) active:duration-100 disabled:pointer-events-none disabled:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0",
)

const variants: Record<ButtonVariant, string> = {
  solid: "bg-(color:--chatcn-primary) text-(color:--chatcn-primary-fg) hover:bg-(color:--chatcn-primary-hover)",
  outline: "bg-(color:--chatcn-card) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-xs) hover:bg-(color:--chatcn-fill-hover)",
  ghost: "text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg)",
  subtle: "bg-(color:--chatcn-fill) text-(color:--chatcn-fg) hover:bg-(color:--chatcn-fill-hover)",
}

// Heights follow the control scale: 24, 28, 32, 36. Radii stay concentric inside 12 px surfaces.
const sizes: Record<ButtonSize, string> = {
  xs: "h-6 rounded-(--chatcn-radius-sm) px-2 text-[0.75rem]/[1rem] [&_svg]:size-3.5",
  sm: "h-7 rounded-(--chatcn-radius-sm) px-2.5 text-[0.8125rem]/[1.25rem] [&_svg]:size-3.5",
  md: "h-8 rounded-(--chatcn-radius-md) px-3 text-[0.875rem]/[1.25rem] tracking-[-0.003em] [&_svg]:size-4",
  lg: "h-9 rounded-(--chatcn-radius-md) px-3.5 text-[0.875rem]/[1.25rem] tracking-[-0.003em] [&_svg]:size-4",
  "icon-xs": "size-6 rounded-(--chatcn-radius-sm) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-3.5",
  "icon-sm": "size-7 rounded-(--chatcn-radius-sm) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-3.5",
  "icon-md": "size-8 rounded-(--chatcn-radius-md) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-4",
  "icon-lg": "size-9 rounded-(--chatcn-radius-md) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-4",
}

/** Class names for anything that should look like a button, such as a link. */
function buttonVariants({
  variant = "ghost",
  size = "md",
}: {
  variant?: ButtonVariant
  size?: ButtonSize
} = {}) {
  return cn(base, variants[variant], sizes[size])
}

function Button({
  variant = "ghost",
  size = "md",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      data-slot="button"
      data-variant={variant}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

const iconNode2: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M10.75 8.75h2.5a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2h-2.5a2 2 0 0 1-2-2v-2.5a2 2 0 0 1 2-2"}],
]

const CircleStopIcon: Icon = /* @__PURE__ */ createIcon("circle-stop", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"m9.51 5.75 7.4 4.31a2.25 2.25 0 0 1 0 3.88l-7.4 4.31a2 2 0 0 1-3.01-1.73V7.48a2 2 0 0 1 3.01-1.73"}],
]

const PlayIcon: Icon = /* @__PURE__ */ createIcon("play", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"m8.5 6.5-4.09 4.09a2 2 0 0 0 0 2.82L8.5 17.5"}],
  ["path", {"d":"m15.5 6.5 4.09 4.09a2 2 0 0 1 0 2.82L15.5 17.5"}],
  ["path", {"d":"m14.5 4-5 16"}],
]

const CodeXmlIcon: Icon = /* @__PURE__ */ createIcon("code-xml", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"M20.85 13.64a9 9 0 0 1-1.43 3.46"}],
  ["path", {"d":"M17.1 19.42a9 9 0 0 1-3.46 1.43"}],
  ["path", {"d":"M10.36 20.85a9 9 0 0 1-3.46-1.43"}],
  ["path", {"d":"M4.58 17.1a9 9 0 0 1-1.43-3.46"}],
  ["path", {"d":"M3.15 10.36A9 9 0 0 1 4.58 6.9"}],
  ["path", {"d":"M6.9 4.58a9 9 0 0 1 3.46-1.43"}],
  ["path", {"d":"M13.64 3.15a9 9 0 0 1 3.46 1.43"}],
  ["path", {"d":"M19.42 6.9a9 9 0 0 1 1.43 3.46"}],
]

const CircleDashedIcon: Icon = /* @__PURE__ */ createIcon("circle-dashed", iconNode6)

/** The kit's one spinner. 0.8 s per turn, slowed to 1.2 s under reduced motion. */
function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-slot="spinner"
      className={cn("chatcn-spin size-3.5 shrink-0", className)}
    >
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
      <path
        d="M8 1.75A6.25 6.25 0 0 1 14.25 8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

const iconNode7: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m8 12.25 1.51 1.51a1.75 1.75 0 0 0 2.48 0l4.26-4.26"}],
]

const CircleCheckIcon: Icon = /* @__PURE__ */ createIcon("circle-check", iconNode7)

const iconNode8: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode8)

/* -------------------------------------------------------------------------------------------------
 * Status glyph: swaps with the kit's blur crossfade, like ToolCall and CommitCard.
 * -----------------------------------------------------------------------------------------------*/

function NotebookCellGlyph({ status }: { status: NotebookCellStatus }) {
  let glyph: React.ReactNode = <CodeXmlIcon />
  let tone = "text-(color:--chatcn-fg-subtle)"
  if (status === "queued") glyph = <CircleDashedIcon />
  else if (status === "running") {
    glyph = <Spinner className="size-4" />
    tone = "text-(color:--chatcn-blue)"
  } else if (status === "done") {
    glyph = <CircleCheckIcon />
    tone = "text-(color:--chatcn-green)"
  } else if (status === "error") {
    glyph = <CircleXIcon />
    tone = "text-(color:--chatcn-red)"
  }
  return (
    <span
      data-slot="notebook-cell-status"
      className={cn("grid size-4 shrink-0 place-items-center [&_svg]:size-4", tone)}
    >
      <span
        key={status}
        className="grid place-items-center motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]"
      >
        {glyph}
      </span>
    </span>
  )
}

const iconNode9: IconNode = [
  ["path", {"d":"m7.5 9 3.09-3.09a2 2 0 0 1 2.82 0L16.5 9"}],
  ["path", {"d":"m7.5 15 3.09 3.09a2 2 0 0 0 2.82 0L16.5 15"}],
]

const ChevronsUpDownIcon: Icon = /* @__PURE__ */ createIcon("chevrons-up-down", iconNode9)

const iconNode10: IconNode = [
  ["path", {"d":"m7.5 4.5 3.09 3.09a2 2 0 0 0 2.82 0L16.5 4.5"}],
  ["path", {"d":"m7.5 19.5 3.09-3.09a2 2 0 0 1 2.82 0l3.09 3.09"}],
]

const ChevronsDownUpIcon: Icon = /* @__PURE__ */ createIcon("chevrons-down-up", iconNode10)

interface CopyButtonProps extends Omit<ButtonProps, "value" | "onCopy"> {
  value: string | (() => string)
  label?: string
  onCopy?: (value: string) => void
}

const iconNode11: IconNode = [
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode11)

const iconNode12: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode12)

/** Copy swaps to a check with a 150 ms blur crossfade, holds for 1.5 s and announces itself. */
function CopyButton({
  value,
  label = "Copy",
  onCopy,
  onClick,
  children,
  size = "icon-sm",
  className,
  ...props
}: CopyButtonProps) {
  // A counter, not a flag: copying again while the check shows restarts the 1.5 s hold.
  const [copies, setCopies] = React.useState(0)
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copies) return
    setCopied(true)
    const id = window.setTimeout(() => setCopied(false), 1500)
    return () => window.clearTimeout(id)
  }, [copies])

  // Reduced motion keeps the crossfade and drops the scale and blur.
  const layer = cn(
    "ease-(--chatcn-ease-out) absolute transition-[opacity,scale,filter] duration-150",
    "motion-reduce:scale-100 motion-reduce:blur-none motion-reduce:transition-opacity",
  )
  return (
    <Button
      {...props}
      size={size}
      aria-label={children ? undefined : copied ? "Copied" : label}
      onClick={(event) => {
        // Compose with handlers injected by wrappers such as Tooltip instead of replacing them.
        onClick?.(event)
        if (event.defaultPrevented) return
        const text = typeof value === "function" ? value() : value
        navigator.clipboard
          ?.writeText(text)
          .then(() => {
            setCopies((n) => n + 1)
            onCopy?.(text)
          })
          // Clipboard access can be denied (insecure context, permissions). Stay quiet and unchanged.
          .catch(() => {})
      }}
      className={cn("relative", className)}
    >
      {children ? (
        <>
          <span className="relative grid size-3.5 place-items-center">
            <CopyIcon
              className={cn(
                layer,
                copied ? "scale-75 opacity-0 blur-[2px]" : "scale-100 opacity-100",
              )}
            />
            <CheckIcon
              className={cn(
                layer,
                copied ? "scale-100 opacity-100" : "scale-75 opacity-0 blur-[2px]",
              )}
            />
          </span>
          {children}
        </>
      ) : null}
      {children ? null : (
        <>
          <CopyIcon
            className={cn(
              layer,
              copied ? "scale-75 opacity-0 blur-[2px]" : "scale-100 opacity-100",
            )}
          />
          <CheckIcon
            className={cn(
              layer,
              copied ? "scale-100 opacity-100" : "scale-75 opacity-0 blur-[2px]",
            )}
          />
        </>
      )}
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </Button>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Roles and theme
 * -----------------------------------------------------------------------------------------------*/

type ChatcnTokenRole =
  | "plain"
  | "keyword"
  | "comment"
  | "string"
  | "constant"
  | "function"
  | "type"
  | "tag"
  | "attribute"
  | "punctuation"

interface ChatcnToken {
  content: string
  role: ChatcnTokenRole
}

type ChatcnTokenLine = ChatcnToken[]

/** Return value of `useChatcnHighlight`. */
interface UseChatcnHighlightResult {
  lines: ChatcnTokenLine[]
  /** False while the grammar loads (lines are plain) or for unknown languages. */
  highlighted: boolean
}

const PLAIN = new Set(["text", "txt", "plain", "plaintext", "ansi", "log", "output"])

let ready: HighlighterCore | undefined

const loaded = new Set<string>()

/** True once `lang` can be tokenized synchronously. */
function isLanguageReady(lang?: string | null) {
  const id = resolveLanguage(lang)
  return PLAIN.has(id) || (ready !== undefined && loaded.has(id))
}

const missing = new Set<string>()

const pending = new Map<string, Promise<boolean>>()

/* -------------------------------------------------------------------------------------------------
 * Loading
 * -----------------------------------------------------------------------------------------------*/

let core: Promise<HighlighterCore> | undefined

// Shiki needs a color per scope. The "color" is the role name, read back in `toLine`.
const role = (name: ChatcnTokenRole) => `var(--chatcn-code-${name})`

const chatcnTheme: ThemeRegistration = {
  name: "chatcn",
  type: "light",
  colors: { "editor.foreground": role("plain"), "editor.background": "transparent" },
  tokenColors: [
    {
      scope: ["comment", "punctuation.definition.comment", "string.quoted.docstring"],
      settings: { foreground: role("comment") },
    },
    {
      scope: [
        "string",
        "string.template",
        "string.regexp",
        "markup.inline.raw",
        "markup.fenced_code",
      ],
      settings: { foreground: role("string") },
    },
    {
      scope: [
        "constant.numeric",
        "constant.language",
        "constant.character",
        "constant.other",
        "support.constant",
        "variable.other.enummember",
      ],
      settings: { foreground: role("constant") },
    },
    {
      scope: [
        "keyword",
        "storage",
        "storage.type",
        "storage.modifier",
        "keyword.control",
        "variable.language",
        "markup.heading",
        "markup.bold",
      ],
      settings: { foreground: role("keyword") },
    },
    {
      scope: [
        "keyword.operator",
        "keyword.operator.assignment",
        "keyword.operator.arithmetic",
        "storage.type.function.arrow",
      ],
      settings: { foreground: role("punctuation") },
    },
    {
      scope: [
        "keyword.operator.new",
        "keyword.operator.expression",
        "keyword.operator.logical.python",
        "keyword.operator.typeof",
        "keyword.operator.instanceof",
      ],
      settings: { foreground: role("keyword") },
    },
    {
      scope: [
        "entity.name.function",
        "support.function",
        "meta.function-call entity.name.function",
        "entity.name.method",
      ],
      settings: { foreground: role("function") },
    },
    {
      scope: [
        "entity.name.type",
        "entity.name.class",
        "entity.other.inherited-class",
        "support.type",
        "support.class",
        "meta.type.annotation",
        "entity.name.namespace",
      ],
      settings: { foreground: role("type") },
    },
    {
      scope: ["entity.name.tag", "support.class.component", "meta.tag.sgml"],
      settings: { foreground: role("tag") },
    },
    {
      scope: [
        "entity.other.attribute-name",
        "meta.object-literal.key",
        "variable.other.property",
        "variable.parameter",
      ],
      settings: { foreground: role("attribute") },
    },
    {
      scope: [
        "punctuation",
        "meta.brace",
        "punctuation.definition.tag",
        "punctuation.separator",
        "punctuation.terminator",
        "punctuation.accessor",
        "meta.delimiter",
      ],
      settings: { foreground: role("punctuation") },
    },
    {
      scope: ["support.type.property-name", "meta.mapping.key", "string.unquoted.argument"],
      settings: { foreground: role("plain") },
    },
    {
      scope: ["punctuation.definition.string", "punctuation.definition.template-expression"],
      settings: { foreground: role("string") },
    },
    {
      scope: ["markup.deleted", "markup.inserted", "markup.changed"],
      settings: { foreground: role("plain") },
    },
  ],
}

function getCore() {
  core ??= (async () => {
    const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
      import("shiki/core"),
      import("shiki/engine/javascript"),
    ])
    const highlighter = await createHighlighterCore({
      themes: [chatcnTheme],
      langs: [],
      engine: createJavaScriptRegexEngine({ forgiving: true }),
    })
    ready = highlighter
    return highlighter
  })()
  return core
}

/**
 * Loads Shiki and one grammar. Resolves `true` when the language can be highlighted, `false`
 * when it is unknown (the block then stays plain, which is the right fallback).
 */
function loadLanguage(lang?: string | null): Promise<boolean> {
  const id = resolveLanguage(lang)
  if (PLAIN.has(id) || missing.has(id)) return Promise.resolve(false)
  if (loaded.has(id) && ready) return Promise.resolve(true)
  const existing = pending.get(id)
  if (existing) return existing
  const task = (async () => {
    try {
      const [highlighter, { bundledLanguages, bundledLanguagesAlias }] = await Promise.all([
        getCore(),
        import("shiki/langs"),
      ])
      const input =
        (bundledLanguages as Record<string, unknown>)[id] ??
        (bundledLanguagesAlias as Record<string, unknown>)[id]
      if (!input) {
        missing.add(id)
        return false
      }
      await highlighter.loadLanguage(input as Parameters<HighlighterCore["loadLanguage"]>[0])
      loaded.add(id)
      return true
    } catch {
      missing.add(id)
      return false
    } finally {
      pending.delete(id)
    }
  })()
  pending.set(id, task)
  return task
}

/**
 * Incremental tokenizer for streaming code. Finished lines are tokenized once and kept (same
 * array identity, so memoized line components never re-render); only the line being written is
 * re-tokenized on each update, continuing from the saved grammar state.
 */
interface ChatcnLineTokenizer {
  update(code: string): ChatcnTokenLine[] | null
  reset(): void
}

/** Plain lines, used before the grammar loads and for unknown languages. */
function plainLines(code: string): ChatcnTokenLine[] {
  return code.split("\n").map((content) => (content ? [{ content, role: "plain" as const }] : []))
}

const ROLE = /--chatcn-code-([a-z]+)/

/* -------------------------------------------------------------------------------------------------
 * Tokenizing
 * -----------------------------------------------------------------------------------------------*/

function toLine(tokens: ThemedToken[] | undefined): ChatcnTokenLine {
  const line: ChatcnTokenLine = []
  for (const token of tokens ?? []) {
    const match = token.color ? ROLE.exec(token.color) : null
    const tokenRole = (match?.[1] as ChatcnTokenRole | undefined) ?? "plain"
    const last = line.at(-1)
    // Merge neighbours with the same role: fewer spans, same look.
    if (last && last.role === tokenRole) last.content += token.content
    else line.push({ content: token.content, role: tokenRole })
  }
  return line
}

function createLineTokenizer(lang?: string | null): ChatcnLineTokenizer {
  const id = resolveLanguage(lang)
  let stableCode = ""
  let stable: ChatcnTokenLine[] = []
  let state: GrammarState | undefined

  const reset = () => {
    stableCode = ""
    stable = []
    state = undefined
  }

  const run = (code: string) => {
    if (!ready) return { tokens: [] as ThemedToken[][], grammarState: undefined }
    return ready.codeToTokens(code, {
      lang: id,
      theme: "chatcn",
      ...(state ? { grammarState: state } : {}),
    })
  }

  return {
    reset,
    update(code) {
      if (PLAIN.has(id) || missing.has(id)) return plainLines(code)
      if (!ready || !loaded.has(id)) return null
      try {
        if (!code.startsWith(stableCode)) reset()
        const rest = code.slice(stableCode.length)
        const lastBreak = rest.lastIndexOf("\n")
        if (lastBreak >= 0) {
          const done = rest.slice(0, lastBreak)
          const result = run(done)
          stable = [...stable, ...result.tokens.map(toLine)]
          state = result.grammarState
          stableCode += rest.slice(0, lastBreak + 1)
        }
        const tail = code.slice(stableCode.length)
        const tailLine = tail ? toLine(run(tail).tokens[0]) : []
        return [...stable, tailLine]
      } catch {
        return plainLines(code)
      }
    },
  }
}

/** Tokenizes a whole snippet. Returns `null` until the language is ready. */
function tokenize(code: string, lang?: string | null): ChatcnTokenLine[] | null {
  const id = resolveLanguage(lang)
  if (PLAIN.has(id) || missing.has(id)) return plainLines(code)
  if (!ready || !loaded.has(id)) return null
  try {
    return ready.codeToTokens(code, { lang: id, theme: "chatcn" }).tokens.map(toLine)
  } catch {
    return plainLines(code)
  }
}

/**
 * Tokenizes code with the shared lazy Shiki. Renders plain lines first, then swaps to highlighted
 * lines on the frame the grammar is ready. Same text, same metrics: the swap never moves layout.
 * While `streaming`, only the line being written is re-tokenized on each update.
 */
function useChatcnHighlight(
  code: string,
  language?: string,
  { streaming = false }: { streaming?: boolean } = {},
): UseChatcnHighlightResult {
  const lang = resolveLanguage(language)
  const [, setVersion] = React.useState(0)
  const ready = isLanguageReady(lang)

  React.useEffect(() => {
    if (ready) return
    let alive = true
    void loadLanguage(lang).then(() => {
      if (alive) setVersion((v) => v + 1)
    })
    return () => {
      alive = false
    }
  }, [lang, ready])

  // One incremental tokenizer per language, kept across renders.
  const tokenizer = React.useMemo(() => createLineTokenizer(lang), [lang])

  return React.useMemo(() => {
    const lines = streaming ? tokenizer.update(code) : tokenize(code, lang)
    if (lines) return { lines, highlighted: ready }
    return { lines: plainLines(code), highlighted: false }
    // `ready` re-runs this once the grammar arrives.
  }, [code, lang, streaming, tokenizer, ready])
}

/** Each role reads one syntax variable. Keywords lead in red, comments and punctuation recede. */
const chatcnTokenClass: Record<ChatcnTokenRole, string> = {
  plain: "text-(color:--chatcn-syntax-plain)",
  keyword: "text-(color:--chatcn-syntax-keyword)",
  comment: "text-(color:--chatcn-syntax-comment)",
  string: "text-(color:--chatcn-syntax-string)",
  constant: "text-(color:--chatcn-syntax-constant)",
  function: "text-(color:--chatcn-syntax-function)",
  type: "text-(color:--chatcn-syntax-type)",
  tag: "text-(color:--chatcn-syntax-tag)",
  attribute: "text-(color:--chatcn-syntax-attribute)",
  punctuation: "text-(color:--chatcn-syntax-punctuation)",
}

type StreamingCaretStatus = "streaming" | "waiting" | "done"

interface StreamingCaretProps extends Omit<React.ComponentProps<"span">, "children"> {
  /**
   * `streaming` is solid, `waiting` blinks slowly, `done` removes the caret. Defaults to
   * `streaming`.
   */
  status?: StreamingCaretStatus
  /**
   * Pass the streamed text (or anything that changes with each token). While it keeps changing
   * the caret stays solid; once it holds still for `idleMs` the caret starts to blink.
   */
  activity?: unknown
  /** Quiet time before the caret switches to blinking. Defaults to 600 ms. */
  idleMs?: number
}

/**
 * The signature mark: a small rounded square that means "the model is writing here". It sits on
 * the text baseline at 0.55em, so it scales with whatever text it follows. Solid while tokens flow,
 * a slow 1.2 s blink only while waiting, gone when done. Static under reduced motion.
 */
function StreamingCaret({
  status = "streaming",
  activity,
  idleMs = 600,
  className,
  ...props
}: StreamingCaretProps) {
  const [idle, setIdle] = React.useState(false)
  const tracking = activity !== undefined && status === "streaming"

  React.useEffect(() => {
    if (!tracking) return
    setIdle(false)
    const id = window.setTimeout(() => setIdle(true), idleMs)
    return () => window.clearTimeout(id)
  }, [activity, tracking, idleMs])

  if (status === "done") return null
  const blinking = status === "waiting" || (tracking && idle)

  return (
    <span
      aria-hidden="true"
      data-slot="streaming-caret"
      data-caret-state={blinking ? "waiting" : "streaming"}
      className={cn(
        "bg-(color:--chatcn-accent) ms-0.5 inline-block size-[0.55em] translate-y-[0.04em] rounded-[0.12em] align-baseline forced-colors:bg-[CanvasText]",
        blinking &&
          "animate-[chatcn-caret-blink_1.2s_steps(1,end)_infinite] motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------------------------------
 * Code
 * -----------------------------------------------------------------------------------------------*/

const sameTokens = (a: ChatcnTokenLine, b: ChatcnTokenLine) =>
  a === b ||
  (a.length === b.length && a.every((t, i) => t.content === b[i]?.content && t.role === b[i]?.role))

// Finished lines keep their props, so streaming code only re-renders the line being written.
const CodeLine = React.memo(
  function CodeLine({ tokens, caret }: { tokens: ChatcnTokenLine; caret: boolean }) {
    return (
      <span className="block min-h-5">
        {tokens.map((token, i) => (
          <span key={i} className={chatcnTokenClass[token.role]}>
            {token.content}
          </span>
        ))}
        {caret ? <StreamingCaret /> : null}
      </span>
    )
  },
  (a, b) => a.caret === b.caret && sameTokens(a.tokens, b.tokens),
)

function NotebookCellCode({
  code,
  language,
  streaming,
  collapsed,
  onExpand,
  id,
}: {
  code: string
  language: string
  streaming: boolean
  collapsed: boolean
  onExpand: () => void
  id: string
}) {
  const source = code.endsWith("\n") ? code.slice(0, -1) : code
  const { lines } = useChatcnHighlight(source, language, { streaming })

  if (collapsed) {
    const first = lines.findIndex((l) => l.some((t) => t.content.trim()))
    const shown = lines[Math.max(0, first)] ?? []
    const rest = lines.length - 1
    return (
      <button
        id={id}
        type="button"
        dir="ltr"
        onClick={onExpand}
        className={cn(
          "text-[0.8125rem]/[1.25rem] hover:bg-(color:--chatcn-alpha-100) flex h-9 w-full min-w-0 items-center gap-3 px-3.5 text-start font-mono",
          "ease-(--chatcn-ease-standard) transition-colors duration-150 outline-none",
          "focus-visible:outline-(color:--chatcn-accent) focus-visible:outline-2 focus-visible:-outline-offset-2",
        )}
      >
        <span className="min-w-0 flex-1 truncate opacity-70">
          {shown.map((token, i) => (
            <span key={i} className={chatcnTokenClass[token.role]}>
              {token.content}
            </span>
          ))}
        </span>
        {rest > 0 ? (
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 font-sans tabular-nums">
            {rest} more {rest === 1 ? "line" : "lines"}
          </span>
        ) : null}
        {/* Named by what it shows, then what it does: "by_plan = ( 6 more lines. Show code". */}
        <span className="sr-only">. Show code</span>
      </button>
    )
  }

  return (
    <section id={id} aria-label={`${languageLabel(language)} code`}>
      <pre
        dir="ltr"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable regions must be reachable by keyboard
        tabIndex={0}
        className={cn(
          "chatcn-scroll text-[0.8125rem]/[1.25rem] relative overflow-x-auto overscroll-x-contain px-3.5 pb-3 font-mono whitespace-pre outline-none",
          "focus-visible:shadow-[inset_0_0_0_2px_var(--chatcn-accent)]",
        )}
      >
        <code className="block w-max min-w-full">
          {lines.map((tokens, i) => (
            <CodeLine key={i} tokens={tokens} caret={streaming && i === lines.length - 1} />
          ))}
        </code>
      </pre>
    </section>
  )
}

const iconNode13: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode13)

function outputSummary(outputs: NotebookOutput[]) {
  if (outputs.some((o) => o.type === "error")) return "Error"
  const kinds = new Set(outputs.map((o) => o.type))
  if (kinds.size === 1) {
    if (kinds.has("image")) return outputs.length === 1 ? "1 image" : `${outputs.length} images`
    if (kinds.has("table")) return outputs.length === 1 ? "1 table" : `${outputs.length} tables`
  }
  const lines = outputs
    .filter((o): o is NotebookStreamOutput | NotebookTextOutput => "text" in o)
    .reduce((n, o) => n + o.text.replace(/\n$/, "").split("\n").length, 0)
  const rest = outputs.filter((o) => o.type !== "stream" && o.type !== "text").length
  const parts = []
  if (lines) parts.push(`${lines} ${lines === 1 ? "line" : "lines"}`)
  if (rest) parts.push(`${rest} more ${rest === 1 ? "item" : "items"}`)
  return parts.join(", ")
}

/* -------------------------------------------------------------------------------------------------
 * NotebookCell
 * -----------------------------------------------------------------------------------------------*/

/**
 * One cell a data agent ran: execution count, highlighted code, status with a live timer, and
 * nbformat-style outputs (streams, results, DataFrames, charts and tracebacks). Code and output
 * collapse independently. Shift Enter runs the focused cell.
 */
export function NotebookCell({
  code,
  language = "python",
  status = "idle",
  executionCount,
  outputs = [],
  streaming = false,
  startedAt,
  durationMs,
  onRun,
  onInterrupt,
  codeCollapsed: codeCollapsedProp,
  defaultCodeCollapsed = false,
  onCodeCollapsedChange,
  outputCollapsed: outputCollapsedProp,
  defaultOutputCollapsed = false,
  onOutputCollapsedChange,
  maxOutputHeight = 320,
  actions,
  variant = "card",
  className,
  onKeyDown,
  ...props
}: NotebookCellProps) {
  const inNotebook = React.useContext(NotebookContext)
  const id = React.useId()
  const [codeCollapsed, setCodeCollapsed] = useControllable(
    codeCollapsedProp,
    defaultCodeCollapsed,
    onCodeCollapsedChange,
  )
  const [outputCollapsed, setOutputCollapsed] = useControllable(
    outputCollapsedProp,
    defaultOutputCollapsed,
    onOutputCollapsedChange,
  )

  const running = status === "running"
  const busy = running || status === "queued"
  const elapsed = useChatcnElapsed({ running, startedAt, durationMs })
  const merged = React.useMemo(() => mergeStreams(outputs), [outputs])
  const hasOutputs = merged.length > 0
  const error = merged.find((o): o is NotebookErrorOutput => o.type === "error")
  const label = languageLabel(language)
  const count = countLabel(status, executionCount)

  const outputContext = React.useMemo(
    () => ({ maxHeight: maxOutputHeight, running }),
    [maxOutputHeight, running],
  )

  let meta: React.ReactNode = null
  if (streaming) meta = <ShimmerText>Writing</ShimmerText>
  else if (status === "queued") meta = "Queued"
  else if (running)
    meta =
      elapsed.ms !== undefined && elapsed.ms >= 1000 ? (
        <span dir="ltr">{formatChatcnDuration(elapsed.ms, { precise: false })}</span>
      ) : (
        <ShimmerText>Running</ShimmerText>
      )
  else if (status === "done" || status === "error") {
    const time =
      elapsed.ms !== undefined ? <span dir="ltr">{formatChatcnDuration(elapsed.ms)}</span> : null
    meta =
      status === "error" ? (
        <>
          <span className="text-(color:--chatcn-red)">Failed</span>
          {time}
        </>
      ) : (
        (time ?? "Done")
      )
  } else meta = "Not run"

  const announcement =
    status === "done"
      ? `${countName(status, executionCount)} finished${
          elapsed.ms !== undefined ? ` in ${formatChatcnDuration(elapsed.ms)}` : ""
        }`
      : status === "error"
        ? `${countName(status, executionCount)} failed${error ? `: ${error.ename}` : ""}`
        : ""

  const runButton = streaming ? null : busy ? (
    onInterrupt ? (
      <Tooltip content={running ? "Interrupt" : "Remove from queue"}>
        <Button
          size="icon-sm"
          aria-label={running ? "Interrupt cell" : "Remove from queue"}
          onClick={onInterrupt}
        >
          <CircleStopIcon />
        </Button>
      </Tooltip>
    ) : null
  ) : onRun ? (
    <Tooltip content={status === "idle" ? "Run cell" : "Re-run cell"} shortcut="Shift Enter">
      <Button
        size="icon-sm"
        aria-label={status === "idle" ? "Run cell" : "Re-run cell"}
        onClick={onRun}
      >
        {status === "idle" ? <PlayIcon /> : <RotateCcwIcon />}
      </Button>
    </Tooltip>
  ) : null

  const showOutputRegion = hasOutputs || running

  return (
    // biome-ignore lint/a11y/useSemanticElements: a labelled group of text, not a form fieldset
    <div
      role="group"
      aria-label={`${countName(status, executionCount)}, ${label}`}
      aria-busy={busy || streaming || undefined}
      data-slot="notebook-cell"
      data-notebook-cell-state={status}
      data-variant={variant}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented) return
        const target = event.target as HTMLElement
        if (
          event.key === "Enter" &&
          event.shiftKey &&
          !event.nativeEvent.isComposing &&
          target.tagName !== "BUTTON" &&
          onRun &&
          !busy &&
          !streaming
        ) {
          event.preventDefault()
          onRun()
        }
      }}
      className={cn(
        "group/notebook-cell text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) min-w-0",
        inNotebook && "grid grid-cols-[3rem_minmax(0,1fr)] gap-x-2",
        className,
      )}
      {...props}
    >
      {inNotebook ? (
        <span
          aria-hidden="true"
          className={cn(
            "text-[0.75rem]/[1rem] h-10 text-end font-mono leading-10 tabular-nums select-none",
            busy ? "text-(color:--chatcn-blue)" : "text-(color:--chatcn-fg-subtle)",
          )}
        >
          {count}
        </span>
      ) : null}

      <div
        className={cn(
          "min-w-0",
          variant === "card" &&
            "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) overflow-hidden forced-colors:outline-1 forced-colors:outline-solid",
        )}
      >
        <div
          data-slot="notebook-cell-header"
          className="flex h-10 min-w-0 items-center gap-2.5 ps-3.5 pe-1.5 pointer-coarse:h-11"
        >
          <NotebookCellGlyph status={status} />
          <span className="flex min-w-0 flex-1 items-baseline gap-2">
            {inNotebook ? null : (
              <span
                aria-hidden="true"
                className={cn(
                  "text-[0.75rem]/[1rem] shrink-0 font-mono tabular-nums",
                  busy ? "text-(color:--chatcn-blue)" : "text-(color:--chatcn-fg-subtle)",
                )}
              >
                {count}
              </span>
            )}
            <span className="truncate font-medium">{label}</span>
          </span>
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex shrink-0 items-center gap-1.5 tabular-nums">
            {meta}
          </span>
          <div className="flex shrink-0 items-center gap-0.5">
            {actions}
            <Tooltip content={codeCollapsed ? "Show code" : "Collapse code"}>
              <Button
                size="icon-sm"
                aria-label={codeCollapsed ? "Show code" : "Collapse code"}
                aria-expanded={!codeCollapsed}
                aria-controls={`${id}-code`}
                onClick={() => setCodeCollapsed(!codeCollapsed)}
              >
                {codeCollapsed ? <ChevronsUpDownIcon /> : <ChevronsDownUpIcon />}
              </Button>
            </Tooltip>
            {streaming ? null : <CopyButton value={code.replace(/\n$/, "")} label="Copy code" />}
            {runButton}
          </div>
        </div>

        <NotebookCellCode
          id={`${id}-code`}
          code={code}
          language={language}
          streaming={streaming}
          collapsed={codeCollapsed}
          onExpand={() => setCodeCollapsed(false)}
        />

        {showOutputRegion ? (
          <Collapsible.Root
            open={!outputCollapsed}
            onOpenChange={(open) => setOutputCollapsed(!open)}
            render={<div />}
            data-slot="notebook-cell-outputs"
            className="border-(color:--chatcn-border) group/outputs border-t"
          >
            <Collapsible.Trigger
              className={cn(
                "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg) flex h-8 w-full items-center gap-1.5 ps-3.5 pe-3 text-start outline-none select-none pointer-coarse:h-11",
                "ease-(--chatcn-ease-standard) transition-colors duration-150",
                "focus-visible:outline-(color:--chatcn-accent) focus-visible:outline-2 focus-visible:-outline-offset-2",
              )}
            >
              <ChevronDownIcon
                aria-hidden="true"
                className={cn(
                  "ease-(--chatcn-ease-out) size-3.5 shrink-0 -rotate-90 transition-transform duration-150 motion-reduce:transition-none rtl:rotate-90",
                  "group-data-[open]/outputs:rotate-0",
                )}
              />
              <span className="font-medium">{error ? "Error" : "Output"}</span>
              {outputCollapsed && hasOutputs ? (
                <span className="truncate tabular-nums">{outputSummary(merged)}</span>
              ) : null}
            </Collapsible.Trigger>
            <Collapsible.Panel
              className={cn(
                "h-(--collapsible-panel-height) overflow-hidden",
                "ease-(--chatcn-ease-out) transition-[height,opacity] duration-200 motion-reduce:transition-none",
                "data-[ending-style]:h-0 data-[ending-style]:opacity-0 data-[starting-style]:h-0 data-[starting-style]:opacity-0",
              )}
            >
              <OutputContext.Provider value={outputContext}>
                <div className="flex flex-col gap-3 px-3.5 pt-0.5 pb-3.5">
                  {hasOutputs ? (
                    merged.map((output, i) => <NotebookOutputView key={i} output={output} />)
                  ) : (
                    <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) min-h-5 leading-5">
                      Waiting for output…
                    </p>
                  )}
                </div>
              </OutputContext.Provider>
            </Collapsible.Panel>
          </Collapsible.Root>
        ) : status === "done" ? (
          <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) border-(color:--chatcn-border) border-t px-3.5 py-2">
            No output
          </p>
        ) : null}
      </div>

      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Notebook: cells stacked with their counters in one aligned gutter.
 * -----------------------------------------------------------------------------------------------*/

export interface NotebookProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** File name, for example `churn-march-2026.ipynb`. */
  title?: React.ReactNode
  /** Kernel line, for example `Python 3.12`. */
  kernel?: React.ReactNode
  /** Kernel state shown next to the kernel name. */
  kernelStatus?: "idle" | "busy" | "disconnected"
  /** Header actions, such as Run all. */
  actions?: React.ReactNode
}

export function Notebook({
  title,
  kernel,
  kernelStatus = "idle",
  actions,
  className,
  children,
  ...props
}: NotebookProps) {
  const hasHeader = title !== undefined || kernel !== undefined || actions !== undefined
  return (
    <NotebookContext.Provider value={true}>
      <div
        data-slot="notebook"
        data-kernel-state={kernelStatus}
        className={cn("flex min-w-0 flex-col gap-3", className)}
        {...props}
      >
        {hasHeader ? (
          <div className="flex min-h-9 min-w-0 items-center gap-3 ps-14">
            {title !== undefined ? (
              <h3 className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] min-w-0 truncate font-mono font-medium">{title}</h3>
            ) : null}
            {kernel !== undefined ? (
              <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex shrink-0 items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 rounded-full",
                    kernelStatus === "busy"
                      ? "bg-(color:--chatcn-blue)"
                      : kernelStatus === "disconnected"
                        ? "bg-(color:--chatcn-red)"
                        : "bg-(color:--chatcn-green)",
                  )}
                />
                {kernel}
                <span>
                  {kernelStatus === "busy"
                    ? "Busy"
                    : kernelStatus === "disconnected"
                      ? "Disconnected"
                      : "Idle"}
                </span>
              </span>
            ) : null}
            <span className="flex-1" />
            {actions ? <div className="flex shrink-0 items-center gap-1">{actions}</div> : null}
          </div>
        ) : null}
        {children}
      </div>
    </NotebookContext.Provider>
  )
}

export default NotebookCell
