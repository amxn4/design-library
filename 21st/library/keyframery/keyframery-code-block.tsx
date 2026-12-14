"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { announce, css, definePrimitive, type StateOf } from "@ui-sdk/core"
import { createParts, type PartProps, usePart } from "@ui-sdk/react/primitive"

// ---- inlined from registry/components/keyframery/core/code-block-core.ts ----
/** What a piece of a line is, for colouring it. */
type CodeTokenKind =
  | "keyword"
  | "string"
  | "number"
  | "comment"
  | "function"
  | "type"
  | "property"
  | "tag"
  | "attribute"
  | "punctuation"
  | "variable"

type CodeToken = { text: string; kind?: CodeTokenKind }

/** The languages the tokenizer knows. Anything else shows as plain text. */
type CodeBlockLanguage = "ts" | "tsx" | "js" | "jsx" | "json" | "css" | "html" | "bash" | "text"

type Rule = [RegExp, CodeTokenKind | ((match: string, rest: string) => CodeTokenKind | undefined) | undefined]

const jsKeywords =
  "import|export|from|as|default|const|let|var|function|return|if|else|for|while|of|in|new|class|extends|async|await|try|catch|finally|throw|type|interface|enum|typeof|instanceof|void|null|undefined|true|false|this|switch|case|break|continue|satisfies|keyof|readonly"

const js: Rule[] = [
  [/\/\*[\s\S]*?(?:\*\/|$)/y, "comment"],
  [/\/\/[^\n]*/y, "comment"],
  [/`(?:\\.|[^`\\])*`?/y, "string"],
  [/"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?/y, "string"],
  [/<\/?[A-Za-z][\w.]*/y, "tag"],
  [/\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?n?\b/iy, "number"],
  [new RegExp(`\\b(?:${jsKeywords})\\b`, "y"), "keyword"],
  [/[A-Za-z_$][\w$]*/y, (word, rest) => {
    if (/^\s*\(/.test(rest)) return "function"
    if (/^\s*=(?!=)/.test(rest) && /^[a-z]/.test(word)) return undefined
    if (/^[A-Z]/.test(word)) return "type"
    return undefined
  }],
  [/\.(?=[A-Za-z_$])/y, "punctuation"],
  [/=>|[{}()[\];,.:?<>=+\-*/!&|%]/y, "punctuation"],
]

const rules: Record<Exclude<CodeBlockLanguage, "text">, Rule[]> = {
  ts: js,
  tsx: js,
  js,
  jsx: js,
  json: [
    [/"(?:\\.|[^"\\\n])*"(?=\s*:)/y, "property"],
    [/"(?:\\.|[^"\\\n])*"?/y, "string"],
    [/-?\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b/iy, "number"],
    [/\b(?:true|false|null)\b/y, "keyword"],
    [/[{}[\]:,]/y, "punctuation"],
  ],
  css: [
    [/\/\*[\s\S]*?(?:\*\/|$)/y, "comment"],
    [/@[\w-]+/y, "keyword"],
    [/--[\w-]+/y, "variable"],
    [/[\w-]+(?=\s*:(?!:))/y, "property"],
    [/"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?/y, "string"],
    [/#[0-9a-f]{3,8}\b/iy, "number"],
    [/-?\b\d*\.?\d+(?:px|rem|em|ms|s|%|deg|vh|vw|fr)?\b/y, "number"],
    [/[\w-]+(?=\()/y, "function"],
    [/[{}();:,>+~]/y, "punctuation"],
  ],
  html: [
    [/<!--[\s\S]*?(?:-->|$)/y, "comment"],
    [/<\/?[\w-]+/y, "tag"],
    [/[\w-:]+(?==)/y, "attribute"],
    [/"[^"\n]*"?|'[^'\n]*'?/y, "string"],
    [/\/?>/y, "tag"],
  ],
  bash: [
    [/#[^\n]*/y, "comment"],
    [/"(?:\\.|[^"\\\n])*"?|'[^'\n]*'?/y, "string"],
    [/\$\{?[\w]+\}?/y, "variable"],
    [/(?<=^|\n|&&\s*|\|\s*|;\s*)[\w./-]+/y, "function"],
    [/(?<=\s)--?[\w-]+/y, "attribute"],
    [/[|&;><]+/y, "punctuation"],
  ],
}

/* Splits code into lines of tokens. Multi-line comments and strings keep their kind on every line
   they cross. */
function tokenize(code: string, language: CodeBlockLanguage): CodeToken[][] {
  const source = code.replace(/\n$/, "")
  const list = language === "text" ? undefined : rules[language]
  const tokens: CodeToken[] = []
  if (!list) tokens.push({ text: source })
  else {
    let at = 0
    let plain = ""
    while (at < source.length) {
      let matched = false
      for (const [pattern, kind] of list) {
        pattern.lastIndex = at
        const found = pattern.exec(source)
        if (!found || found[0].length === 0) continue
        const text = found[0]
        if (plain) tokens.push({ text: plain }), (plain = "")
        tokens.push({ text, kind: typeof kind === "function" ? kind(text, source.slice(at + text.length)) : kind })
        at += text.length
        matched = true
        break
      }
      if (!matched) plain += source[at++]
    }
    if (plain) tokens.push({ text: plain })
  }
  const lines: CodeToken[][] = [[]]
  for (const token of tokens) {
    const parts = token.text.split("\n")
    parts.forEach((text, index) => {
      if (index > 0) lines.push([])
      if (text) lines[lines.length - 1].push({ text, kind: token.kind })
    })
  }
  return lines
}

/* Options arrive on every render: tokenize again only when the code or language changed, so the
   state keeps the same lines and nothing re-renders for nothing. */
let lastTokens: { code: string; language: CodeBlockLanguage; lines: CodeToken[][] } | undefined
function linesOf(code: string, language: CodeBlockLanguage) {
  if (lastTokens?.code !== code || lastTokens.language !== language) lastTokens = { code, language, lines: tokenize(code, language) }
  return lastTokens.lines
}

type CodeBlockOptions = {
  /** The code to show and to copy. A trailing newline is ignored. */
  code?: string
  /** Which tokenizer colours it: "ts", "tsx", "js", "jsx", "json", "css", "html", "bash" or "text". */
  language?: CodeBlockLanguage
  /** Numbers each line. */
  lineNumbers?: boolean
  /** The number of the first line. */
  startLine?: number
  /** Line numbers (counting from `startLine`) to mark as highlighted. */
  highlight?: number[]
  /** Line numbers to mark as added, for a diff. */
  added?: number[]
  /** Line numbers to mark as removed, for a diff. */
  removed?: number[]
  /** Wraps long lines instead of scrolling them. */
  wrap?: boolean
  /** Called after the copy button copied the code. */
  onCopy?: (code: string) => void
}

type CodeBlockState = {
  code: string
  language: CodeBlockLanguage
  lines: CodeToken[][]
  lineNumbers: boolean
  startLine: number
  highlight: number[]
  added: number[]
  removed: number[]
  wrap: boolean
  copied: boolean
}

type LineVariant = "default" | "highlighted" | "added" | "removed"

const fromOptions = (options: CodeBlockOptions) => {
  const code = options.code ?? ""
  const language = options.language ?? "text"
  return {
    code,
    language,
    lines: linesOf(code, language),
    lineNumbers: options.lineNumbers ?? false,
    startLine: options.startLine ?? 1,
    highlight: options.highlight ?? [],
    added: options.added ?? [],
    removed: options.removed ?? [],
    wrap: options.wrap ?? false,
  }
}

const variantOf = (state: CodeBlockState, number: number): LineVariant =>
  state.added.includes(number)
    ? "added"
    : state.removed.includes(number)
      ? "removed"
      : state.highlight.includes(number)
        ? "highlighted"
        : "default"

const codeBlock = definePrimitive({
  name: "code-block",
  options: {
    code: "string",
    language: "string",
    lineNumbers: "boolean",
    startLine: "number",
    highlight: "value",
    added: "value",
    removed: "value",
    wrap: "boolean",
    onCopy: "callback",
  },
  controlled: ["code", "language", "copied"],
  state: (options: CodeBlockOptions): CodeBlockState => ({ ...fromOptions(options), copied: false }),
  sync: (options) => fromOptions(options),
  api: (context) => {
    let timer: ReturnType<typeof setTimeout> | undefined
    context.onDestroy(() => clearTimeout(timer))

    /* New code clears an earlier "Copied". */
    let code = context.options().code
    context.onOptions((options) => {
      if (options.code === code) return
      code = options.code
      clearTimeout(timer)
      context.store.set({ copied: false })
    })

    const write = async (text: string) => {
      try {
        await navigator.clipboard.writeText(text)
      } catch {
        /* No clipboard permission (an insecure page, an embedded frame): the old way still works. */
        const area = document.createElement("textarea")
        area.value = text
        area.setAttribute("readonly", "")
        area.style.position = "fixed"
        area.style.opacity = "0"
        document.body.append(area)
        area.select()
        document.execCommand("copy")
        area.remove()
      }
    }

    return {
      /** Copies the code, shows "Copied" for two seconds and tells screen readers. */
      async copy() {
        const text = context.store.get().code
        await write(text)
        clearTimeout(timer)
        context.store.set({ copied: true })
        announce("Copied")
        context.options().onCopy?.(text)
        const el = context.element("copy")
        const speed = (el && parseFloat(getComputedStyle(el).getPropertyValue("--kf-speed"))) || 1
        timer = setTimeout(() => context.store.set({ copied: false }), 2000 * speed)
      },
      /** The numbers of the lines, as keys for the line parts. */
      numbers(state: CodeBlockState) {
        return state.lines.map((_, index) => String(state.startLine + index))
      },
    }
  },
  slots: (slot) => ({
    root: slot<{}, { copied: boolean; wrap: boolean; lineNumbers: boolean }>({
      state: (state) => ({ copied: state.copied, wrap: state.wrap, lineNumbers: state.lineNumbers }),
      attrs: (state) => ({
        "data-language": state.language,
        "data-wrap": state.wrap ? "" : undefined,
        "data-numbered": state.lineNumbers ? "" : undefined,
        "data-copied": state.copied ? "" : undefined,
      }),
    }),
    header: slot({}),
    title: slot({}),
    actions: slot({}),
    footer: slot({}),
    copy: slot<{}, { copied: boolean }>({
      role: "button",
      focus: "native",
      state: (state) => ({ copied: state.copied }),
      attrs: (state) => ({
        type: "button",
        "aria-label": state.copied ? "Copied" : "Copy code",
        "data-copied": state.copied ? "" : undefined,
      }),
      press: ({ api }) => void api.copy(),
    }),
    content: slot<{}, { numbers: string[]; wrap: boolean }>({
      state: (state, part) => ({ numbers: part.api.numbers(state), wrap: state.wrap }),
      attrs: (state) => ({
        tabindex: "0",
        dir: "ltr",
        "data-wrap": state.wrap ? "" : undefined,
        "data-numbered": state.lineNumbers ? "" : undefined,
      }),
    }),
    line: slot<{ value: string }, { tokens: CodeToken[]; number: number; variant: LineVariant; lineNumbers: boolean }>({
      props: { value: "string" },
      state: (state, part) => {
        const number = Number(part.key)
        return {
          tokens: state.lines[number - state.startLine] ?? [],
          number,
          variant: variantOf(state, number),
          lineNumbers: state.lineNumbers,
        }
      },
      attrs: (state, part) => {
        const number = Number(part.key)
        const variant = variantOf(state, number)
        return {
          "data-variant": variant,
          "data-highlighted": variant === "highlighted" ? "" : undefined,
          "data-line": part.key,
          /* Its place among the lines, for a stagger. */
          style: css({ "--code-line-index": number - state.startLine }),
        }
      },
    }),
  }),
  agent: { actions: ["copy"] },
})

export { codeBlock, tokenize, CodeBlockLanguage, CodeBlockOptions, CodeToken, CodeTokenKind }
// ---- inlined from registry/components/keyframery/primitives/code-block.tsx ----
const parts = createParts(codeBlock, { root: "div", header: "div", title: "div", actions: "div", footer: "div" })

type ClassName<S> = string | ((state: S) => string | undefined) | undefined
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesCodeBlock<S>(base: string, className: ClassName<S>) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const keyframes = [
  "@keyframes kf-code-line{from{opacity:0;translate:-10px 0;filter:blur(3px)}}",
  "@keyframes kf-code-tick{from{stroke-dashoffset:1}}",
].join("")

function CodeBlockPrimitivesCodeBlock({ className, ...props }: React.ComponentProps<typeof parts.Root>) {
  return (
    <>
      <style href="kf-code-block" precedence="default">
        {keyframes}
      </style>
      <parts.Root className={withClassPrimitivesCodeBlock("group/code-block relative", className)} {...props} />
    </>
  )
}

const CodeBlockHeaderPrimitivesCodeBlock = parts.Header
const CodeBlockTitlePrimitivesCodeBlock = parts.Title
const CodeBlockActionsPrimitivesCodeBlock = parts.Actions
const CodeBlockFooterPrimitivesCodeBlock = parts.Footer

function CopyIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <rect x="5.25" y="5.25" width="8" height="8" rx="2" />
      <path d="M10.75 5.25V4.5a1.75 1.75 0 0 0-1.75-1.75H4.5A1.75 1.75 0 0 0 2.75 4.5V9c0 .97.78 1.75 1.75 1.75h.75" />
    </svg>
  )
}

/* The two icons share one cell. Copied: the copy icon shrinks into a blur, the tick pops in from 60%
   and its stroke draws. Back: the tick fades, the copy icon returns. */
const swapIn = "transition-[opacity,scale,filter] duration-[calc(420ms*var(--kf-speed,1))] ease-pop motion-reduce:transition-none!"
const swapOut = "transition-[opacity,scale,filter] duration-[calc(160ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none!"

function CodeBlockCopyButtonPrimitivesCodeBlock({
  className,
  children,
  ...props
}: PartProps<"button", StateOf<typeof codeBlock, "copy">>) {
  return usePart(
    codeBlock,
    "copy",
    {},
    {
      ...props,
      className: withClassPrimitivesCodeBlock(
        "relative transition-[scale] duration-[calc(260ms*var(--kf-speed,1))] ease-pop active:scale-[calc(1-0.08*var(--kf-flourish,1))] active:duration-[calc(90ms*var(--kf-speed,1))] motion-reduce:transition-none!",
        className,
      ),
      children:
        children ??
        ((state) => (
          <>
            <span className="grid place-items-center *:[grid-area:1/1]">
              <CopyIcon className={cn("size-4", state.copied ? cn(swapOut, "scale-[calc(1-0.5*var(--kf-flourish,1))] opacity-0 blur-[calc(3px*var(--kf-flourish,1))]") : swapIn)} />
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
                className={cn("size-4", state.copied ? swapIn : cn(swapOut, "scale-[calc(1-0.4*var(--kf-flourish,1))] opacity-0"))}
              >
                {state.copied && (
                  <path
                    d="M3.5 8.5 6.5 11.5 12.5 4.75"
                    pathLength={1}
                    className="[stroke-dasharray:1] animate-[kf-code-tick_calc(300ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)_calc(80ms*var(--kf-speed,1)*var(--kf-flourish,1))_backwards] motion-reduce:animate-none"
                  />
                )}
              </svg>
            </span>
          </>
        )),
    },
    "button",
  )
}

/* One line. With no children it renders its tokens, each a span with `data-token` set to its kind. */
function CodeBlockLinePrimitivesCodeBlock({
  value,
  className,
  children,
  ...props
}: { value: string } & Omit<PartProps<"span", StateOf<typeof codeBlock, "line">>, "value">) {
  return usePart(
    codeBlock,
    "line",
    { value },
    {
      ...props,
      className: withClassPrimitivesCodeBlock(
        cn(
          "relative block",
          /* Cascade: each line a beat after the one above it, the first 16 staggered. */
          "animate-[kf-code-line_calc(460ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-spring)_backwards]",
          "[animation-delay:calc((min(var(--code-line-index,0),16)*calc(22ms*var(--kf-speed,1))+calc(60ms*var(--kf-speed,1)))*var(--kf-flourish,1))]",
          /* Draw: the band sweeps in from the left. Its surface follows the text colour; restyle it with before:. */
          "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:content-['']",
          "before:bg-[color-mix(in_oklch,currentColor_7%,transparent)]",
          "before:transition-[scale] before:duration-[calc(180ms*var(--kf-speed,1))] before:ease-house",
          "data-[variant=highlighted]:before:scale-x-100 data-[variant=added]:before:scale-x-100 data-[variant=removed]:before:scale-x-100",
          "data-[variant=highlighted]:before:duration-[calc(560ms*var(--kf-speed,1))] data-[variant=highlighted]:before:ease-spring",
          "data-[variant=highlighted]:before:[transition-delay:calc(min(var(--code-line-index,0),16)*calc(18ms*var(--kf-speed,1))*var(--kf-flourish,1))]",
          "motion-reduce:animate-none! motion-reduce:before:transition-none!",
        ),
        className,
      ),
      children:
        children ??
        ((state) => (
          <>
            {state.lineNumbers && (
              <span data-slot="code-block-line-number" aria-hidden className="select-none">
                {state.number}
              </span>
            )}
            <span data-slot="code-block-line-content">
              {state.tokens.length === 0
                ? "\n"
                : state.tokens.map((token, index) => (
                    <span key={index} data-token={token.kind}>
                      {token.text}
                    </span>
                  ))}
            </span>
          </>
        )),
    },
    "span",
  )
}

/* The scrolling `pre`. With no children it renders a line part for every line of `code`. */
function CodeBlockContentPrimitivesCodeBlock({
  className,
  children,
  ...props
}: PartProps<"pre", StateOf<typeof codeBlock, "content">>) {
  return usePart(
    codeBlock,
    "content",
    {},
    {
      ...props,
      className: withClassPrimitivesCodeBlock("isolate", className),
      children:
        children ??
        ((state) => (
          <code data-slot="code-block-code" className="block min-w-max in-data-wrap:min-w-0">
            {state.numbers.map((number) => (
              <CodeBlockLinePrimitivesCodeBlock key={number} value={number} />
            ))}
          </code>
        )),
    },
    "pre",
  )
}

export { CodeBlockPrimitivesCodeBlock, CodeBlockActionsPrimitivesCodeBlock, CodeBlockContentPrimitivesCodeBlock, CodeBlockCopyButtonPrimitivesCodeBlock, CodeBlockFooterPrimitivesCodeBlock, CodeBlockHeaderPrimitivesCodeBlock, CodeBlockLinePrimitivesCodeBlock, CodeBlockTitlePrimitivesCodeBlock }
// ---- inlined from registry/lib/keyframery.tsx ----
/** `"fast"` (0.6×), `"normal"` (1×), `"slow"` (1.4×), or any multiplier: `0.8` is 20% quicker. */
export type Speed = "fast" | "normal" | "slow" | number

export type SpeedProps = {
  /** How fast the component moves. `"fast"` (0.6×), `"normal"` (1×), `"slow"` (1.4×), or a multiplier like `0.8`. Popups follow it too. */
  speed?: Speed
}

export type MotionStyleName = "subtle" | "springy" | "calm" | "snappy" | "playful"

const presets = { fast: 0.6, normal: 1, slow: 1.4 } as const

export function speedValue(speed: Speed | undefined): number | undefined {
  if (speed === undefined) return undefined
  return typeof speed === "number" ? speed : presets[speed]
}

const SpeedContext = React.createContext<number | undefined>(undefined)

type SpeedStyle = React.CSSProperties & { "--kf-speed"?: number }

/* Wraps a component's parts. Without `speed` it adds nothing to the page. With it, a
   `display: contents` element carries the variable to the parts in place, and context carries it
   to the parts in a portal. */
export function Speed({ speed, children }: SpeedProps & { children?: React.ReactNode }) {
  const value = speedValue(speed)
  if (value === undefined) return children
  const style: SpeedStyle = { display: "contents", "--kf-speed": value }
  return (
    <SpeedContext value={value}>
      <span data-slot="speed" style={style}>
        {children}
      </span>
    </SpeedContext>
  )
}

/* For parts that render in a portal: adds the speed of the component they belong to. `style` can
   be an object or UI SDK's function of the part's state. */
export function useSpeedStyle<S>(style: S): S {
  return withSpeed(style, React.useContext(SpeedContext))
}

/* Adds a speed to a part's own `style`, for a part that takes `speed` and renders in a portal. */
export function withSpeed<S>(style: S, speed: Speed | undefined): S {
  const value = speedValue(speed)
  if (value === undefined) return style
  if (typeof style === "function")
    return ((state: unknown) => ({ "--kf-speed": value, ...(style as (s: unknown) => React.CSSProperties)(state) })) as S
  return { "--kf-speed": value, ...(style as React.CSSProperties | undefined) } as S
}

/* UI SDK parts take `children` as content or as a function of the part's state. A styled part
   that adds elements of its own (a chevron, a moving key) wraps either form with this, so the
   function form keeps working. */
export function mapChildren<State>(
  children: React.ReactNode | ((state: State) => React.ReactNode),
  wrap: (content: React.ReactNode) => React.ReactNode,
): React.ReactNode | ((state: State) => React.ReactNode) {
  return typeof children === "function" ? (state: State) => wrap(children(state)) : wrap(children)
}

/* Sets speed and motion style for the whole app, popups included. A component's own `speed` prop
   still wins inside that component. Server-rendered pages can put `data-motion` on <html> directly
   to avoid a change after hydration. */
export function KeyframeryProvider({
  speed,
  motion,
  children,
}: SpeedProps & {
  /** The motion style for the whole app: `"subtle"` (the default), `"calm"`, `"springy"`, `"snappy"` or `"playful"`. */
  motion?: MotionStyleName
  children?: React.ReactNode
}) {
  const value = speedValue(speed)
  React.useLayoutEffect(() => {
    const html = document.documentElement
    if (motion) html.setAttribute("data-motion", motion)
    if (value !== undefined) html.style.setProperty("--kf-speed", String(value))
    return () => {
      if (motion) html.removeAttribute("data-motion")
      if (value !== undefined) html.style.removeProperty("--kf-speed")
    }
  }, [motion, value])
  return children
}

/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* Token colours, all from theme tokens. */
const tokens = cn(
  "[&_[data-token=keyword]]:text-ring",
  "[&_[data-token=tag]]:text-ring",
  "[&_[data-token=string]]:text-[color-mix(in_oklab,var(--destructive)_72%,var(--foreground))]",
  "[&_[data-token=number]]:text-[color-mix(in_oklab,var(--destructive)_55%,var(--ring))]",
  "[&_[data-token=comment]]:text-[color:var(--code-block-muted,var(--muted-foreground))] [&_[data-token=comment]]:italic",
  "[&_[data-token=function]]:text-foreground [&_[data-token=function]]:font-medium",
  "[&_[data-token=type]]:text-[color-mix(in_oklab,var(--ring)_55%,var(--foreground))]",
  "[&_[data-token=property]]:text-[color-mix(in_oklab,var(--ring)_40%,var(--foreground))]",
  "[&_[data-token=attribute]]:text-[color-mix(in_oklab,var(--ring)_55%,var(--foreground))]",
  "[&_[data-token=variable]]:text-[color-mix(in_oklab,var(--destructive)_55%,var(--ring))]",
  "[&_[data-token=punctuation]]:text-[color:var(--code-block-muted,var(--muted-foreground))]",
)

function CodeBlock({
  speed,
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof CodeBlockPrimitivesCodeBlock> &
  SpeedProps & {
    /** `"destructive"` for an error or failed output. */
    variant?: "default" | "destructive"
    /** `"sm"` has tighter padding and 12px code, for tool output. */
    size?: "default" | "sm"
  }) {
  return (
    <Speed speed={speed}>
      <CodeBlockPrimitivesCodeBlock
        data-variant={variant}
        data-size={size}
        className={withClass(
          cn(
            "flex w-full min-w-0 flex-col overflow-hidden rounded-[var(--code-block-radius,14px)] bg-[var(--code-block-face,var(--card))] text-[13px] text-[color:var(--code-block-ink,var(--card-foreground))]",
            "shadow-[0_0_0_1px_rgb(0_0_0/0.07),0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-12px_rgb(0_0_0/0.12)]",
            "dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_8px_24px_-12px_rgb(0_0_0/0.7)]",
            "has-[>[data-slot=code-block-content]:focus-visible]:ring-2 has-[>[data-slot=code-block-content]:focus-visible]:ring-ring",
            "data-[size=sm]:rounded-[12px] data-[size=sm]:text-[12px]",
            "data-[variant=destructive]:shadow-[0_0_0_1px_color-mix(in_oklab,var(--destructive)_35%,transparent)]",
            tokens,
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

function CodeBlockHeader({ className, ...props }: React.ComponentProps<typeof CodeBlockHeaderPrimitivesCodeBlock>) {
  return (
    <CodeBlockHeaderPrimitivesCodeBlock
      className={withClass(
        cn(
          "flex h-10 min-w-0 shrink-0 items-center gap-2 border-b border-border/70 ps-3.5 pe-1.5 text-[color:var(--code-block-muted,var(--muted-foreground))]",
          "group-data-[size=sm]/code-block:h-8 group-data-[size=sm]/code-block:ps-3",
          "group-data-[variant=destructive]/code-block:text-destructive",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* A filename or a label, with an optional 14px icon before it. It truncates. */
function CodeBlockTitle({ className, ...props }: React.ComponentProps<typeof CodeBlockTitlePrimitivesCodeBlock>) {
  return (
    <CodeBlockTitlePrimitivesCodeBlock
      className={withClass(
        cn(
          "flex min-w-0 items-center gap-1.5 truncate text-[length:var(--code-block-font,12.5px)] leading-none font-medium text-foreground [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-[color:var(--code-block-muted,var(--muted-foreground))]",
          "group-data-[variant=destructive]/code-block:text-destructive",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Buttons at the end of the header. As a direct child of CodeBlock it floats over the code's corner
   and shows on hover or focus. */
function CodeBlockActions({ className, ...props }: React.ComponentProps<typeof CodeBlockActionsPrimitivesCodeBlock>) {
  return (
    <CodeBlockActionsPrimitivesCodeBlock
      className={withClass(
        cn(
          "ms-auto flex shrink-0 items-center gap-1",
          "[[data-slot=code-block]>&]:absolute [[data-slot=code-block]>&]:end-2 [[data-slot=code-block]>&]:top-2 [[data-slot=code-block]>&]:z-10",
          "[[data-slot=code-block]>&]:opacity-0 [[data-slot=code-block]>&]:transition-opacity [[data-slot=code-block]>&]:duration-[calc(150ms*var(--kf-speed,1))]",
          "group-hover/code-block:[[data-slot=code-block]>&]:opacity-100 group-focus-within/code-block:[[data-slot=code-block]>&]:opacity-100 group-data-copied/code-block:[[data-slot=code-block]>&]:opacity-100",
          "pointer-coarse:[[data-slot=code-block]>&]:opacity-100 motion-reduce:transition-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* A small key. Copied, the tick takes the payoff green. */
function CodeBlockCopyButton({ className, ...props }: React.ComponentProps<typeof CodeBlockCopyButtonPrimitivesCodeBlock>) {
  return (
    <CodeBlockCopyButtonPrimitivesCodeBlock
      className={withClass(
        cn(
          "grid size-7 shrink-0 cursor-pointer place-items-center rounded-[8px] text-[color:var(--code-block-muted,var(--muted-foreground))] outline-none",
          "hover:bg-foreground/[0.06] hover:text-foreground",
          "[[data-slot=code-block]>[data-slot=code-block-actions]>&]:bg-background [[data-slot=code-block]>[data-slot=code-block-actions]>&]:shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_1px_2px_rgb(0_0_0/0.06)]",
          "dark:[[data-slot=code-block]>[data-slot=code-block-actions]>&]:bg-accent dark:[[data-slot=code-block]>[data-slot=code-block-actions]>&]:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]",
          "data-copied:text-[oklch(0.62_0.16_150)] data-copied:hover:text-[oklch(0.62_0.16_150)]",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* With no children it renders a styled line for every line of the code. */
function CodeBlockContent({ className, children, ...props }: React.ComponentProps<typeof CodeBlockContentPrimitivesCodeBlock>) {
  return (
    <CodeBlockContentPrimitivesCodeBlock
      className={withClass(
        cn(
          "min-h-0 min-w-0 overflow-auto py-[var(--code-block-inset-y,0.75rem)] font-mono text-[length:var(--code-block-font,12.5px)] leading-[1.7] outline-none [scrollbar-width:thin]",
          "bg-[color-mix(in_oklab,var(--muted)_45%,var(--card))] dark:bg-[color-mix(in_oklab,var(--muted)_35%,var(--card))]",
          "group-data-[size=sm]/code-block:py-2 group-data-[size=sm]/code-block:text-[11.5px]",
          "data-wrap:whitespace-pre-wrap data-wrap:break-words",
        ),
        className,
      )}
      {...props}
    >
      {children ??
        ((state) => (
          <code data-slot="code-block-code" className="block min-w-max in-data-wrap:min-w-0">
            {state.numbers.map((number) => (
              <CodeBlockLine key={number} value={number} />
            ))}
          </code>
        ))}
    </CodeBlockContentPrimitivesCodeBlock>
  )
}

/* A line: gutter number, then the code. Highlighted lines get a band and a ring-coloured edge;
   added and removed lines a tint and a + or − in the gutter, so a diff doesn't rest on colour. */
function CodeBlockLine({ className, ...props }: React.ComponentProps<typeof CodeBlockLinePrimitivesCodeBlock>) {
  return (
    <CodeBlockLinePrimitivesCodeBlock
      className={withClass(
        cn(
          "grid grid-cols-[1fr] px-[var(--code-block-inset-x,0.875rem)] group-data-[size=sm]/code-block:px-3",
          "in-data-numbered:grid-cols-[2.25rem_1fr] in-data-numbered:ps-1",
          "*:data-[slot=code-block-line-number]:pe-3 *:data-[slot=code-block-line-number]:text-end *:data-[slot=code-block-line-number]:text-muted-foreground/60 *:data-[slot=code-block-line-number]:tabular-nums",
          "*:data-[slot=code-block-line-number]:transition-colors *:data-[slot=code-block-line-number]:duration-[calc(200ms*var(--kf-speed,1))]",
          "data-[variant=highlighted]:*:data-[slot=code-block-line-number]:text-foreground",
          "before:bg-[color-mix(in_oklab,var(--ring)_9%,transparent)] dark:before:bg-[color-mix(in_oklab,var(--ring)_14%,transparent)]",
          "before:shadow-[inset_2px_0_0_var(--ring)]",
          "data-[variant=added]:before:bg-[oklch(0.62_0.16_150/0.1)] data-[variant=added]:before:shadow-[inset_2px_0_0_oklch(0.62_0.16_150)]",
          "data-[variant=removed]:before:bg-[color-mix(in_oklab,var(--destructive)_9%,transparent)] data-[variant=removed]:before:shadow-[inset_2px_0_0_var(--destructive)]",
          "after:absolute after:start-1.5 after:top-0 after:text-[color:var(--code-block-muted,var(--muted-foreground))] after:select-none",
          "data-[variant=added]:after:content-['+'] data-[variant=removed]:after:text-destructive data-[variant=removed]:after:content-['−']",
          "in-data-wrap:*:data-[slot=code-block-line-content]:min-w-0",
        ),
        className,
      )}
      {...props}
    />
  )
}

function CodeBlockFooter({ className, ...props }: React.ComponentProps<typeof CodeBlockFooterPrimitivesCodeBlock>) {
  return (
    <CodeBlockFooterPrimitivesCodeBlock
      className={withClass("flex min-w-0 shrink-0 items-center gap-2 border-t border-border/70 px-[var(--code-block-inset-x,0.875rem)] py-2 text-[12px] text-[color:var(--code-block-muted,var(--muted-foreground))]", className)}
      {...props}
    />
  )
}

export { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockFooter, CodeBlockHeader, CodeBlockLine, CodeBlockTitle }


export default CodeBlock
