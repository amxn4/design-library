"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(1 0 0);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-red-bg:oklch(0.970 0.016 20);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-red-bg:oklch(0.660 0.190 22 / 0.13);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-jsx-preview")) {
  const style = document.createElement("style")
  style.id = "chatcn-jsx-preview"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Tree
 * -----------------------------------------------------------------------------------------------*/

export type JsxValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | JsxValue[]
  | { [key: string]: JsxValue }

export type JsxNode =
  | { kind: "text"; value: string }
  | { kind: "expr"; value: JsxValue; unsupported?: boolean }
  | { kind: "element"; name: string; props: Record<string, JsxValue>; children: JsxNode[] }

interface ParseResult {
  nodes: JsxNode[]
  /** True when the input ended early and open elements were closed for it. */
  partial: boolean
}

/* -------------------------------------------------------------------------------------------------
 * Source extraction: model output is often a whole component, not bare JSX.
 * -----------------------------------------------------------------------------------------------*/

/** Finds the JSX in a component source: the first `return (<...` or the first tag. */
export function extractJsx(source: string): string {
  const fence = /```[\w-]*\n([\s\S]*?)(```|$)/.exec(source)
  const text = fence ? (fence[1] ?? "") : source
  const ret = /return\s*\(?\s*(?=<[A-Za-z>])/.exec(text)
  if (ret) return text.slice(ret.index + ret[0].length)
  // A component whose return has not arrived yet: its generics are not JSX.
  if (/\b(function|export|const|import)\b|=>/.test(text.slice(0, text.search(/<|$/)))) return ""
  const tag = /<[A-Za-z>]/.exec(text)
  return tag ? text.slice(tag.index) : ""
}

/** Thrown internally when the input ends mid-construct. Streaming callers render what came before. */
class EndOfInput extends Error {}

export class JsxParseError extends Error {
  /** Offset in the extracted JSX where parsing stopped. */
  readonly position: number

  constructor(message: string, position: number) {
    super(message)
    this.name = "JsxParseError"
    this.position = position
  }
}

/** Marks an expression the parser will not evaluate. */
const UNSUPPORTED = Symbol("unsupported")

/** Evaluates literal-only expressions. Returns UNSUPPORTED for anything that would need code. */
function evaluate(expr: string, bindings: Record<string, unknown>): JsxValue | typeof UNSUPPORTED {
  const src = expr.replace(/\/\*[\s\S]*?\*\//g, "").trim()
  if (src === "") return undefined
  let i = 0
  const ws = () => {
    while (i < src.length && /\s/.test(src[i] as string)) i++
  }
  const fail = () => {
    throw UNSUPPORTED
  }
  const value = (): JsxValue => {
    ws()
    const ch = src[i]
    if (ch === '"' || ch === "'" || ch === "`") {
      const quote = ch
      let out = ""
      i++
      while (i < src.length && src[i] !== quote) {
        if (quote === "`" && src[i] === "$" && src[i + 1] === "{") fail()
        if (src[i] === "\\") {
          const next = src[i + 1] ?? ""
          out += next === "n" ? "\n" : next === "t" ? "\t" : next
          i += 2
        } else out += src[i++]
      }
      if (src[i] !== quote) fail()
      i++
      return out
    }
    if (ch === "{") {
      i++
      const obj: Record<string, JsxValue> = {}
      ws()
      while (src[i] !== "}") {
        ws()
        let key: string
        if (src[i] === '"' || src[i] === "'") key = String(value())
        else {
          const m = /^[A-Za-z_$][\w$-]*/.exec(src.slice(i))
          if (!m) fail()
          key = (m as RegExpExecArray)[0]
          i += key.length
        }
        ws()
        if (src[i] !== ":") fail()
        i++
        obj[key] = value()
        ws()
        if (src[i] === ",") i++
        ws()
        if (i >= src.length) fail()
      }
      i++
      return obj
    }
    if (ch === "[") {
      i++
      const arr: JsxValue[] = []
      ws()
      while (src[i] !== "]") {
        arr.push(value())
        ws()
        if (src[i] === ",") i++
        ws()
        if (i >= src.length) fail()
      }
      i++
      return arr
    }
    const num = /^-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i.exec(src.slice(i))
    if (num) {
      i += num[0].length
      return Number(num[0])
    }
    const path = /^[A-Za-z_$][\w$]*(?:\??\.[A-Za-z_$][\w$]*|\[(?:\d+|"[^"]*"|'[^']*')\])*/.exec(
      src.slice(i),
    )
    if (path) {
      const word = path[0]
      i += word.length
      if (word === "true") return true
      if (word === "false") return false
      if (word === "null") return null
      if (word === "undefined") return undefined
      const keys = word.match(/[A-Za-z_$][\w$]*|\d+|"[^"]*"|'[^']*'/g) ?? []
      let current: unknown = bindings
      for (const raw of keys) {
        const key = raw.replace(/^["']|["']$/g, "")
        if (current === null || typeof current !== "object" || !Object.hasOwn(current, key)) fail()
        current = (current as Record<string, unknown>)[key]
      }
      if (typeof current === "function" || typeof current === "symbol") fail()
      return current as JsxValue
    }
    return fail()
  }
  try {
    const result = value()
    ws()
    return i === src.length ? result : UNSUPPORTED
  } catch (error) {
    if (error === UNSUPPORTED) return UNSUPPORTED
    throw error
  }
}

/** Reads a balanced `{...}` body, aware of strings, template literals and comments. */
function readBraced(src: string, start: number): { body: string; end: number } {
  let depth = 0
  let i = start
  while (i < src.length) {
    const ch = src[i]
    // A quote right after a letter is prose inside nested JSX ("Don't"), not a string.
    const prose = (ch === "'" || ch === '"') && /[\w.!?]/.test(src[i - 1] ?? "")
    if ((ch === '"' || ch === "'" || ch === "`") && !prose) {
      const quote = ch
      i++
      while (i < src.length && src[i] !== quote) i += src[i] === "\\" ? 2 : 1
      if (i >= src.length) throw new EndOfInput()
    } else if (ch === "/" && src[i + 1] === "*") {
      const close = src.indexOf("*/", i + 2)
      if (close < 0) throw new EndOfInput()
      i = close + 1
    } else if (ch === "{") depth++
    else if (ch === "}") {
      depth--
      if (depth === 0) return { body: src.slice(start + 1, i), end: i + 1 }
    }
    i++
  }
  throw new EndOfInput()
}

/* -------------------------------------------------------------------------------------------------
 * Parser
 * -----------------------------------------------------------------------------------------------*/

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  middot: "·",
  hellip: "…",
  times: "×",
  rarr: "→",
  larr: "←",
  copy: "©",
}

function decodeEntities(text: string) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === "#") {
      const n =
        code[1]?.toLowerCase() === "x" ? Number.parseInt(code.slice(2), 16) : Number(code.slice(1))
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : match
    }
    return ENTITIES[code.toLowerCase()] ?? match
  })
}

/** JSX whitespace: lines are trimmed, blank lines dropped, line breaks become one space. */
function jsxText(raw: string) {
  if (!raw.includes("\n")) return decodeEntities(raw)
  const lines = raw.split(/\r?\n/)
  const kept: string[] = []
  lines.forEach((line, i) => {
    let value = line
    if (i > 0) value = value.trimStart()
    if (i < lines.length - 1) value = value.trimEnd()
    if (value) kept.push(value)
  })
  return decodeEntities(kept.join(" "))
}

/**
 * Parses JSX into a plain tree. With `tolerant`, input that ends mid-way still yields the
 * complete part: open elements are closed and a half-written tag is left out.
 */
export function parseJsx(
  input: string,
  options: { bindings?: Record<string, unknown>; tolerant?: boolean } = {},
): ParseResult {
  const src = extractJsx(input)
  const bindings = options.bindings ?? {}
  let i = 0
  let partial = false

  const ws = () => {
    while (i < src.length && /\s/.test(src[i] as string)) i++
  }
  const need = () => {
    if (i >= src.length) throw new EndOfInput()
  }

  const parseName = () => {
    const m = /^[A-Za-z][\w.:-]*/.exec(src.slice(i))
    if (!m) {
      need()
      throw new JsxParseError(`Expected a tag name at ${i}`, i)
    }
    i += m[0].length
    return m[0]
  }

  /**
   * Two patterns that model-written UI leans on, still without running code:
   * `{flag && <Jsx />}` renders when the binding is truthy, and
   * `{items.map((item, i) => <Jsx />)}` renders the template once per item in a bound array.
   */
  const expand = (body: string): JsxNode[] | null => {
    const sub = (template: string, scope: Record<string, unknown>) =>
      parseJsx(template, { bindings: scope, tolerant: options.tolerant }).nodes
    const cond = /^\s*(!?)\s*([A-Za-z_$][\w$.]*)\s*&&\s*\(?\s*(?=<)/.exec(body)
    if (cond) {
      const value = evaluate(cond[2] as string, bindings)
      if (value === UNSUPPORTED) return [{ kind: "expr", value: null, unsupported: true }]
      const truthy = cond[1] ? !value : Boolean(value)
      return truthy ? sub(body.slice(cond[0].length), bindings) : []
    }
    const map =
      /^\s*([A-Za-z_$][\w$.]*)\.map\(\s*\(?\s*([A-Za-z_$][\w$]*)\s*(?:,\s*([A-Za-z_$][\w$]*)\s*)?\)?\s*=>\s*\(?\s*(?=<)/.exec(
        body,
      )
    if (map) {
      const list = evaluate(map[1] as string, bindings)
      if (!Array.isArray(list)) return [{ kind: "expr", value: null, unsupported: true }]
      const template = body.slice(map[0].length)
      return list.flatMap((item, index) =>
        sub(template, {
          ...bindings,
          [map[2] as string]: item,
          ...(map[3] ? { [map[3]]: index } : {}),
        }),
      )
    }
    return null
  }

  /** Stops at the end of input in tolerant mode, keeping every child that finished. */
  const stop = () => {
    if (!options.tolerant) throw new EndOfInput()
    i = src.length
    partial = true
  }

  const parseChildren = (until: string): JsxNode[] => {
    const children: JsxNode[] = []
    while (i < src.length) {
      if (src.startsWith("</", i)) {
        const at = i
        i += 2
        ws()
        if (i >= src.length || !/[\w>]/.test(src[i] as string)) {
          stop()
          break
        }
        const name = src[i] === ">" ? "" : parseName()
        ws()
        if (i >= src.length) {
          // The closing tag is still arriving: treat the element as closed.
          stop()
          break
        }
        if (src[i] !== ">") throw new JsxParseError(`Expected > at ${i}`, i)
        i++
        if (name !== until) {
          throw new JsxParseError(`Expected </${until}> but found </${name}>`, at)
        }
        return children
      }
      if (src[i] === "<") {
        try {
          children.push(parseElement())
        } catch (error) {
          // Only an unfinished opening tag gets here: leave the half-written element out.
          if (!(error instanceof EndOfInput)) throw error
          stop()
          break
        }
        continue
      }
      if (src[i] === "{") {
        try {
          const { body, end } = readBraced(src, i)
          i = end
          const expanded = expand(body)
          if (expanded) children.push(...expanded)
          else {
            const value = evaluate(body, bindings)
            children.push(
              value === UNSUPPORTED
                ? { kind: "expr", value: null, unsupported: true }
                : { kind: "expr", value },
            )
          }
        } catch (error) {
          if (!(error instanceof EndOfInput)) throw error
          stop()
          break
        }
        continue
      }
      const next = src.slice(i).search(/[<{]/)
      const end = next < 0 ? src.length : i + next
      const text = jsxText(src.slice(i, end))
      if (text) children.push({ kind: "text", value: text })
      i = end
    }
    if (!options.tolerant) throw new JsxParseError(`<${until}> is never closed`, i)
    partial = true
    return children
  }

  const parseElement = (): JsxNode => {
    i++ // <
    ws()
    need()
    let name = ""
    if (src[i] !== ">") name = parseName()
    const props: Record<string, JsxValue> = {}
    while (true) {
      ws()
      need()
      if (src.startsWith("/>", i)) {
        i += 2
        return { kind: "element", name, props, children: [] }
      }
      if (src[i] === "/" && i + 1 >= src.length) throw new EndOfInput()
      if (src[i] === ">") {
        i++
        break
      }
      if (src[i] === "{") {
        // Spread props would need evaluation: skipped.
        i = readBraced(src, i).end
        continue
      }
      const attr = /^[A-Za-z_][\w:.-]*/.exec(src.slice(i))
      if (!attr) throw new JsxParseError(`Unexpected ${src[i]} in <${name}> at ${i}`, i)
      i += attr[0].length
      ws()
      need()
      if (src[i] !== "=") {
        props[attr[0]] = true
        continue
      }
      i++
      ws()
      need()
      const quote = src[i]
      if (quote === '"' || quote === "'") {
        const close = src.indexOf(quote, i + 1)
        if (close < 0) throw new EndOfInput()
        props[attr[0]] = decodeEntities(src.slice(i + 1, close))
        i = close + 1
      } else if (quote === "{") {
        const { body, end } = readBraced(src, i)
        i = end
        const value = evaluate(body, bindings)
        if (value !== UNSUPPORTED) props[attr[0]] = value
      } else throw new JsxParseError(`Unexpected ${quote} in <${name}> at ${i}`, i)
    }
    return { kind: "element", name, props, children: parseChildren(name) }
  }

  ws()
  if (i >= src.length) return { nodes: [], partial: options.tolerant === true }
  if (src[i] !== "<") throw new JsxParseError("Expected JSX to start with a tag", i)
  try {
    const root = parseElement()
    return { nodes: [root], partial }
  } catch (error) {
    if (error instanceof EndOfInput) {
      if (!options.tolerant) throw new JsxParseError("The JSX ends before it is complete", i)
      return { nodes: [], partial: true }
    }
    throw error
  }
}

/* -------------------------------------------------------------------------------------------------
 * JsxPreview
 * -----------------------------------------------------------------------------------------------*/

export interface JsxPreviewProps extends Omit<React.ComponentProps<"div">, "children" | "onError"> {
  /** JSX source. A whole component works too: the returned JSX is extracted. */
  jsx: string
  /** True while the model is still writing. Renders the complete part and holds the last good tree on errors. */
  streaming?: boolean
  /** Components the JSX may use, by tag name: `{ Button, Card }`. Nothing else capitalized renders. */
  components?: Record<string, React.ElementType>
  /** Values for `{name}` and `{user.name}` expressions. */
  bindings?: Record<string, unknown>
  /** Load images from remote hosts and data URLs. Defaults to true. */
  allowImages?: boolean
  /** What to do with a capitalized tag that is not in `components`. */
  unknownComponent?: "unwrap" | "omit"
  /** Called on a parse error (complete input only) or a render error. */
  onError?: (error: Error) => void
  /** Replace the calm fallback. */
  renderError?: (error: Error, source: string) => React.ReactNode
}

/** Where a parse error stopped, as a line and column in the source the caller passed. */
function errorLocation(error: Error, source: string) {
  if (!(error instanceof JsxParseError)) return null
  const extracted = extractJsx(source)
  const base = extracted ? source.indexOf(extracted) : -1
  if (base < 0) return null
  const offset = Math.min(source.length, base + error.position)
  const before = source.slice(0, offset)
  return { line: before.split("\n").length, column: offset - before.lastIndexOf("\n") }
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
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode)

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

function JsxPreviewFallback({ error, source }: { error: Error; source: string }) {
  const [showSource, setShowSource] = React.useState(false)
  const location = React.useMemo(() => errorLocation(error, source), [error, source])
  // The offset is noise once the line is named.
  const message = location ? error.message.replace(/ at \d+$/, "") : error.message
  const lines = React.useMemo(() => source.split("\n"), [source])
  const sourceRef = React.useRef<HTMLPreElement>(null)

  // Opening the source brings the failing line into view inside the box, never scrolling the page.
  React.useLayoutEffect(() => {
    const box = sourceRef.current
    const row = box?.querySelector<HTMLElement>("[data-error-line]")
    if (!box || !row) return
    box.scrollTop = Math.max(0, row.offsetTop - box.clientHeight / 2 + row.offsetHeight / 2)
  }, [showSource])

  return (
    <div role="alert" data-slot="jsx-preview-error" className="flex flex-col gap-3 p-4">
      <div className="flex items-start gap-2.5">
        <CircleAlertIcon className="text-(color:--chatcn-fg-subtle) mt-0.5 size-4 shrink-0" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) font-medium">This preview could not render</p>
          <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) font-mono break-words">
            {location ? (
              <span className="text-(color:--chatcn-fg) tabular-nums">Line {location.line}: </span>
            ) : null}
            {message}
          </p>
        </div>
        <Button
          size="xs"
          variant="ghost"
          aria-expanded={showSource}
          onClick={() => setShowSource((v) => !v)}
        >
          {showSource ? "Hide source" : "Show source"}
        </Button>
      </div>
      {showSource ? (
        <pre
          ref={sourceRef}
          data-slot="jsx-preview-source"
          className="rounded-(--chatcn-radius-md) bg-(color:--chatcn-inset) text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) chatcn-scroll relative max-h-72 overflow-auto py-2.5 font-mono leading-5"
        >
          {lines.map((text, i) => {
            const failing = location?.line === i + 1
            return (
              <span
                key={i}
                data-error-line={failing ? "" : undefined}
                className={cn(
                  "grid grid-cols-[2.5rem_minmax(0,1fr)] pe-3",
                  failing && "bg-(color:--chatcn-red-bg) text-(color:--chatcn-fg)",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "pe-3 text-end tabular-nums select-none",
                    failing ? "text-(color:--chatcn-red)" : "text-(color:--chatcn-fg-subtle)",
                  )}
                >
                  {i + 1}
                </span>
                <span className="break-words whitespace-pre-wrap">{text || " "}</span>
              </span>
            )
          })}
        </pre>
      ) : null}
    </div>
  )
}

interface RenderOptions {
  components: Record<string, React.ElementType>
  allowImages: boolean
  unknownComponent: "unwrap" | "omit"
}

/* -------------------------------------------------------------------------------------------------
 * Error boundary
 * -----------------------------------------------------------------------------------------------*/

class PreviewBoundary extends React.Component<
  {
    resetKey: string
    fallback: (error: Error) => React.ReactNode
    children: React.ReactNode
    onError?: (error: Error) => void
  },
  { error: Error | null; key: string }
> {
  state = { error: null as Error | null, key: this.props.resetKey }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  static getDerivedStateFromProps(
    props: { resetKey: string },
    state: { error: Error | null; key: string },
  ) {
    return props.resetKey === state.key ? null : { error: null, key: props.resetKey }
  }

  componentDidCatch(error: Error) {
    this.props.onError?.(error)
  }

  render() {
    return this.state.error ? this.props.fallback(this.state.error) : this.props.children
  }
}

function toChild(value: JsxValue, key: number): React.ReactNode {
  if (value === null || value === undefined || typeof value === "boolean") return null
  if (typeof value === "string" || typeof value === "number") return value
  if (Array.isArray(value)) return value.map((v, i) => toChild(v, i))
  // Objects are not valid children in React; show nothing rather than crash.
  void key
  return null
}

const DROPPED_TAGS = new Set(
  "script style iframe frame frameset object embed link meta base template noscript portal applet".split(
    " ",
  ),
)

/* -------------------------------------------------------------------------------------------------
 * Renderer
 * -----------------------------------------------------------------------------------------------*/

const ALLOWED_TAGS = new Set(
  (
    "a abbr article aside b blockquote br button caption code col colgroup dd del details dfn div dl dt em figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr i img input ins kbd label legend li main mark meter nav ol optgroup option output p pre progress q s samp section select small span strong sub summary sup table tbody td textarea tfoot th thead time tr u ul var fieldset hgroup " +
    "svg g path circle ellipse line polyline polygon rect text tspan defs lineargradient radialgradient stop clippath mask use title desc"
  ).split(" "),
)

const ATTR_RENAME: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  readonly: "readOnly",
  maxlength: "maxLength",
  colspan: "colSpan",
  rowspan: "rowSpan",
  viewbox: "viewBox",
  "stroke-width": "strokeWidth",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  "stroke-dasharray": "strokeDasharray",
  "fill-rule": "fillRule",
  "clip-rule": "clipRule",
  "stop-color": "stopColor",
  "stop-opacity": "stopOpacity",
  "text-anchor": "textAnchor",
}

const ALLOWED_ATTRS = new Set(
  (
    "className id title role style alt src href target rel type name placeholder value defaultValue checked defaultChecked disabled readOnly required min max step maxLength rows cols colSpan rowSpan htmlFor tabIndex width height loading open dateTime lang dir hidden " +
    "viewBox fill stroke strokeWidth strokeLinecap strokeLinejoin strokeDasharray strokeOpacity fillOpacity fillRule clipRule d cx cy r rx ry x y x1 y1 x2 y2 points transform opacity offset stopColor stopOpacity gradientUnits gradientTransform textAnchor preserveAspectRatio xmlns"
  ).split(" "),
)

function safeStyle(value: JsxValue): React.CSSProperties | undefined {
  let entries: [string, JsxValue][] = []
  if (typeof value === "string") {
    entries = value
      .split(";")
      .map((decl) => decl.split(":"))
      .filter((pair) => pair.length >= 2)
      .map(([k, ...v]) => [
        (k as string).trim().replace(/-([a-z])/g, (_, c: string) => c.toUpperCase()),
        v.join(":").trim(),
      ])
  } else if (value && typeof value === "object" && !Array.isArray(value)) {
    entries = Object.entries(value)
  }
  const style: Record<string, string | number> = {}
  for (const [key, v] of entries) {
    if (typeof v !== "string" && typeof v !== "number") continue
    const text = String(v)
    if (/url\s*\(|expression\s*\(|javascript:|@import/i.test(text)) continue
    if (/^(behavior|MozBinding)$/i.test(key)) continue
    // Fixed boxes could cover the host app; they render in flow instead.
    if (key === "position" && /fixed|sticky/i.test(text)) continue
    style[key] = v
  }
  return Object.keys(style).length ? (style as React.CSSProperties) : undefined
}

const URL_ATTRS = new Set(["href", "src"])

function safeUrl(value: string, tag: string, allowImages: boolean) {
  const url = value.trim()
  if (tag === "img") {
    if (!allowImages) return undefined
    if (/^data:image\/(png|jpe?g|gif|webp|avif|svg\+xml)[;,]/i.test(url)) return url
  }
  if (/^(https?:|mailto:|tel:)/i.test(url)) return url
  return undefined
}

function renderNodes(nodes: JsxNode[], options: RenderOptions, path = "0"): React.ReactNode[] {
  return nodes.map((node, index) => {
    const key = `${path}.${index}`
    if (node.kind === "text") return node.value
    if (node.kind === "expr") return node.unsupported ? null : toChild(node.value, index)
    const children = renderNodes(node.children, options, key)
    if (node.name === "") return <React.Fragment key={key}>{children}</React.Fragment>

    const isComponent = /^[A-Z]/.test(node.name)
    if (isComponent) {
      const Component =
        options.components[node.name] ??
        node.name
          .split(".")
          .reduce<unknown>(
            (acc, part) =>
              acc && (typeof acc === "object" || typeof acc === "function")
                ? (acc as Record<string, unknown>)[part]
                : undefined,
            options.components,
          )
      if (!Component) {
        return options.unknownComponent === "omit" ? null : (
          <React.Fragment key={key}>{children}</React.Fragment>
        )
      }
      const props: Record<string, unknown> = { key }
      for (const [name, value] of Object.entries(node.props)) {
        if (/^on[A-Z]/.test(name) || name === "ref" || name === "dangerouslySetInnerHTML") continue
        props[name] = value
      }
      return React.createElement(
        Component as React.ElementType,
        props,
        ...(children.length ? children : []),
      )
    }

    const tag = node.name.toLowerCase()
    if (DROPPED_TAGS.has(tag)) return null
    if (!ALLOWED_TAGS.has(tag)) return <React.Fragment key={key}>{children}</React.Fragment>
    // SVG gradient and clip tags are case sensitive.
    const element =
      tag === "lineargradient"
        ? "linearGradient"
        : tag === "radialgradient"
          ? "radialGradient"
          : tag === "clippath"
            ? "clipPath"
            : tag

    const props: Record<string, unknown> = { key }
    for (const [raw, value] of Object.entries(node.props)) {
      const name = ATTR_RENAME[raw.toLowerCase()] ?? raw
      const isData = /^(data|aria)-[\w-]+$/.test(name)
      if (!isData && !ALLOWED_ATTRS.has(name)) continue
      if (name === "style") {
        const style = safeStyle(value)
        if (style) props.style = style
        continue
      }
      if (URL_ATTRS.has(name)) {
        const url = typeof value === "string" ? safeUrl(value, tag, options.allowImages) : undefined
        if (url) props[name] = url
        continue
      }
      if (value !== null && typeof value === "object") continue
      props[name] = value
    }
    if (tag === "a") {
      props.target = "_blank"
      props.rel = "noopener noreferrer"
    }
    if (tag === "img") {
      if (!props.src) return null
      props.referrerPolicy = "no-referrer"
      props.loading = "lazy"
    }
    if (tag === "form") props.onSubmit = (event: React.FormEvent) => event.preventDefault()
    if (tag === "input" || tag === "textarea" || tag === "select") {
      // Uncontrolled, so React never warns about a value without onChange.
      if ("value" in props) {
        props.defaultValue = props.value
        delete props.value
      }
      if ("checked" in props) {
        props.defaultChecked = props.checked
        delete props.checked
      }
    }
    if (tag === "input" || tag === "img" || tag === "br" || tag === "hr" || tag === "col") {
      return React.createElement(element, props)
    }
    return React.createElement(element, props, ...children)
  })
}

export function JsxPreview({
  jsx,
  streaming = false,
  components,
  bindings,
  allowImages = true,
  unknownComponent = "unwrap",
  onError,
  renderError,
  className,
  style,
  ...props
}: JsxPreviewProps) {
  // Parsing can trail the stream by a frame without anyone noticing; typing stays smooth.
  const deferred = React.useDeferredValue(jsx)
  const source = streaming ? deferred : jsx
  const lastGood = React.useRef<JsxNode[]>([])

  const parsed = React.useMemo(() => {
    try {
      const result = parseJsx(source, { bindings, tolerant: streaming })
      lastGood.current = result.nodes
      return { nodes: result.nodes, error: null as Error | null }
    } catch (error) {
      // Mid-stream errors are usually a token away from fixing themselves: hold the last tree.
      if (streaming) return { nodes: lastGood.current, error: null }
      return { nodes: [], error: error as Error }
    }
  }, [source, bindings, streaming])

  React.useEffect(() => {
    if (parsed.error) onError?.(parsed.error)
  }, [parsed.error, onError])

  const fallback = (error: Error) =>
    renderError ? renderError(error, jsx) : <JsxPreviewFallback error={error} source={jsx} />

  let content: React.ReactNode
  if (parsed.error) content = fallback(parsed.error)
  else {
    const options: RenderOptions = { components: components ?? {}, allowImages, unknownComponent }
    content = (
      <PreviewBoundary resetKey={source} fallback={fallback} onError={onError}>
        {renderNodes(parsed.nodes, options)}
      </PreviewBoundary>
    )
  }

  return (
    <div
      data-slot="jsx-preview"
      data-streaming={streaming ? "" : undefined}
      className={cn("chatcn-scroll relative isolate min-w-0 overflow-auto", className)}
      // Contain paint and layout: fixed children stay inside, nothing paints over the app.
      style={{ contain: "layout paint", ...style }}
      {...props}
    >
      {content}
    </div>
  )
}

export default JsxPreview
