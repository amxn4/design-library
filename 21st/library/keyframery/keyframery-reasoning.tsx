"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { CollapsiblePanel as CollapsiblePanelPart, Collapsible, CollapsibleTrigger } from "@ui-sdk/react/collapsible"
import { announce, css, definePrimitive, type StateOf } from "@ui-sdk/core"
import { createParts, type PartProps, usePart } from "@ui-sdk/react/primitive"

// ---- inlined from registry/components/keyframery/primitives/collapsible.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesCollapsible<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* Height: the panel grows to its measured height over 380ms. Cascade: each direct child
   rises 8px out of a 4px blur, 32ms after the one before, so the content arrives as the space
   opens (the children jump to their start while the panel has data-starting-style, otherwise
   their own delay would hold them visible through that first frame). On close everything
   leaves together, quickly. Only opacity, translate and filter
   transition on the children, so the stagger never slows their own hover states. The rise, blur and
   stagger scale with --kf-flourish; at 0 the content only fades in as the height opens. */
function CollapsiblePanel({ className, ...props }: React.ComponentProps<typeof CollapsiblePanelPart>) {
  return (
    <CollapsiblePanelPart
      className={withClassPrimitivesCollapsible(
        cn(
          "h-(--collapsible-panel-height) overflow-hidden",
          "transition-[height] duration-[calc(380ms*var(--kf-speed,1))] ease-house",
          "data-starting-style:h-0 data-ending-style:h-0 data-ending-style:duration-[calc(260ms*var(--kf-speed,1))]",
          "*:transition-[opacity,translate,filter] *:duration-[calc(420ms*var(--kf-speed,1))] *:ease-spring",
          "*:[transition-delay:calc((min(sibling-index(),10)-1)*calc(32ms*var(--kf-speed,1)*var(--kf-flourish,1))+calc(40ms*var(--kf-speed,1)*var(--kf-flourish,1)))]",
          "data-starting-style:*:translate-y-[calc(0.5rem*var(--kf-flourish,1))] data-starting-style:*:opacity-0 data-starting-style:*:blur-[calc(4px*var(--kf-flourish,1))] data-starting-style:*:transition-none",
          "data-ending-style:*:opacity-0 data-ending-style:*:blur-[calc(4px*var(--kf-flourish,1))] data-ending-style:*:duration-[calc(150ms*var(--kf-speed,1))] data-ending-style:*:ease-house data-ending-style:*:[transition-delay:0ms]",
          "motion-reduce:transition-none! motion-reduce:*:transition-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { CollapsiblePanel }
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

function CodeBlock({ className, ...props }: React.ComponentProps<typeof parts.Root>) {
  return (
    <>
      <style href="kf-code-block" precedence="default">
        {keyframes}
      </style>
      <parts.Root className={withClassPrimitivesCodeBlock("group/code-block relative", className)} {...props} />
    </>
  )
}

const CodeBlockHeader = parts.Header
const CodeBlockTitle = parts.Title
const CodeBlockActions = parts.Actions
const CodeBlockFooter = parts.Footer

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

function CodeBlockCopyButton({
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
function CodeBlockLine({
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
function CodeBlockContent({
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
              <CodeBlockLine key={number} value={number} />
            ))}
          </code>
        )),
    },
    "pre",
  )
}

export { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockFooter, CodeBlockHeader, CodeBlockLine, CodeBlockTitle }
// ---- inlined from registry/components/keyframery/core/agent-content-core.ts ----
/* Read-only content for the agent bridge. Field values belong to their own SDK components;
   decorative, hidden and secret descendants must not leak through a parent's readable content. */
const omitted = 'script, style, template, input, textarea, select, [aria-hidden="true"], [hidden], [inert], [data-agent-hidden]'

function readAgentContent(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? ""
  if (!(node instanceof Element) || node.matches(omitted)) return ""
  const style = node.ownerDocument.defaultView?.getComputedStyle(node)
  if (style?.display === "none" || style?.visibility === "hidden" || style?.visibility === "collapse") return ""
  if (node.hasAttribute("data-agent-secret")) return "[redacted]"
  /* Inline pieces join as written ("€1,284, so"), block-level ones on their own, so a sentence with a
     <strong> or a link inside reads as one sentence and separate blocks don't run together. */
  let text = ""
  let previousBlock = false
  for (const child of Array.from(node.childNodes)) {
    const part = readAgentContent(child)
    if (!part) continue
    const block = child instanceof Element && !(child.ownerDocument.defaultView?.getComputedStyle(child).display ?? "inline").startsWith("inline")
    text += text && (block || previousBlock) ? ` ${part}` : part
    previousBlock = block
  }
  return text
}

/** Keep rendered content in primitive state without adding a writable agent action. */
function bindAgentContent(el: HTMLElement, write: (content: string) => void) {
  let previous: string | undefined
  const update = () => {
    const content = readAgentContent(el).replace(/\s+/g, " ").trim()
    if (content === previous) return
    previous = content
    write(content)
  }
  update()
  const observer = new MutationObserver(update)
  observer.observe(el, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["aria-hidden", "hidden", "inert", "data-agent-hidden", "data-agent-secret", "class", "style"],
  })
  return () => observer.disconnect()
}

export { bindAgentContent }
// ---- inlined from registry/components/keyframery/core/markdown-core.ts ----
/* ---------- The tree ---------- */

type MarkdownInline =
  | { type: "text"; text: string }
  | { type: "strong" | "em" | "del"; children: MarkdownInline[] }
  | { type: "code"; text: string }
  /** `href` is missing while the address is still arriving, or when it was unsafe. */
  | { type: "link"; href?: string; title?: string; children: MarkdownInline[] }
  | { type: "break" }

type MarkdownAlign = "left" | "center" | "right" | undefined

type MarkdownListItem = { checked?: boolean; children: MarkdownBlock[] }

type BlockBase = {
  /** The source lines the block came from: equal source, equal block. */
  source: string
  /** The block is the end of a stream that is still arriving. */
  live: boolean
}

type MarkdownBlock = BlockBase &
  (
    | { type: "paragraph"; children: MarkdownInline[] }
    | { type: "heading"; level: 1 | 2 | 3 | 4 | 5 | 6; children: MarkdownInline[] }
    | { type: "code"; info: string; language: CodeBlockLanguage; code: string; complete: boolean }
    | { type: "list"; ordered: boolean; start: number; items: MarkdownListItem[] }
    | { type: "quote"; children: MarkdownBlock[] }
    | { type: "rule" }
    | { type: "table"; align: MarkdownAlign[]; head: MarkdownInline[][]; rows: MarkdownInline[][][] }
  )

/* A block without its source and live flag, kept per kind. */
type BlockBody = MarkdownBlock extends infer B ? (B extends unknown ? Omit<B, "source" | "live"> : never) : never

/* ---------- Safety ---------- */

/** An address a link may open, or undefined. Relative addresses and http, https, mailto and tel only. */
function safeHref(url: string): string | undefined {
  const href = url.trim()
  if (!href) return undefined
  const plain = href.replace(/[\u0000- \u007f-\u009f]/g, "").toLowerCase()
  const scheme = /^([a-z][a-z0-9+.-]*):/.exec(plain)
  if (!scheme) return href
  return ["http", "https", "mailto", "tel"].includes(scheme[1]) ? href : undefined
}

/* ---------- Code languages ---------- */

const languages: Record<string, CodeBlockLanguage> = {
  ts: "ts", typescript: "ts", tsx: "tsx", js: "js", javascript: "js", mjs: "js", cjs: "js", jsx: "jsx",
  json: "json", jsonc: "json", css: "css", scss: "css", html: "html", xml: "html", svg: "html", vue: "html",
  bash: "bash", sh: "bash", shell: "bash", zsh: "bash", console: "bash", terminal: "bash",
}

/** The code block tokenizer's language for a fence's info string; anything unknown is plain text. */
function codeLanguage(info: string): CodeBlockLanguage {
  return languages[info.trim().split(/\s+/)[0]?.toLowerCase() ?? ""] ?? "text"
}

/* ---------- Inline ---------- */

const ESCAPABLE = /[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/
const isSpace = (c: string | undefined) => c === undefined || /\s/.test(c)
const isWord = (c: string | undefined) => c !== undefined && /[\p{L}\p{N}]/u.test(c)

const runOf = (src: string, at: number) => {
  let end = at
  while (src[end] === src[at]) end++
  return end - at
}

/* The end of a code span that opens at `at`, or -1. */
function codeSpanEnd(src: string, at: number) {
  const run = runOf(src, at)
  let j = at + run
  while (j < src.length) {
    if (src[j] === "`") {
      const close = runOf(src, j)
      if (close === run) return j + close
      j += close
    } else j++
  }
  return -1
}

/* Where the closing `delim` (`*`, `**`, `_`, `__` or `~~`) for an opener whose content starts at
   `from` begins, or -1. Code spans and escapes are skipped; a run that also opens (space before it)
   is not a closer. */
function findCloser(src: string, from: number, delim: string) {
  const ch = delim[0]
  const size = delim.length
  let j = from
  while (j < src.length) {
    const c = src[j]
    if (c === "\\") {
      j += 2
      continue
    }
    if (c === "`") {
      const end = codeSpanEnd(src, j)
      if (end > 0) {
        j = end
        continue
      }
    }
    if (c === ch) {
      const run = runOf(src, j)
      const fits = ch === "~" ? run >= 2 : size === 1 ? run === 1 || run >= 3 : run >= 2
      const after = src[j + run]
      if (fits && j > from && !isSpace(src[j - 1]) && !(ch === "_" && isWord(after))) return j + run - size
      j += run
      continue
    }
    j++
  }
  return -1
}

/* The `]` that closes a `[` at `at`, or -1. */
function bracketEnd(src: string, at: number) {
  let depth = 0
  for (let j = at; j < src.length; j++) {
    const c = src[j]
    if (c === "\\") j++
    else if (c === "`") {
      const end = codeSpanEnd(src, j)
      if (end > 0) j = end - 1
    } else if (c === "[") depth++
    else if (c === "]" && --depth === 0) return j
  }
  return -1
}

/* The `)` that closes a `(` at `at`, or -1. */
function parenEnd(src: string, at: number) {
  let depth = 0
  for (let j = at; j < src.length; j++) {
    const c = src[j]
    if (c === "\\") j++
    else if (c === "(") depth++
    else if (c === ")" && --depth === 0) return j
    else if (c === "\n") return -1
  }
  return -1
}

const BARE_URL = /^https?:\/\/[^\s<>"]*[^\s<>".,:;'!?)\]*_~]/

/** Inline markdown to nodes. `live`: the text is the end of a stream that is still arriving. */
function parseInline(src: string, live = false): MarkdownInline[] {
  const out: MarkdownInline[] = []
  let text = ""
  const flush = () => {
    if (text) out.push({ type: "text", text })
    text = ""
  }
  const push = (...nodes: MarkdownInline[]) => {
    flush()
    out.push(...nodes)
  }

  let i = 0
  while (i < src.length) {
    const c = src[i]
    const next = src[i + 1]

    if (c === "\\") {
      if (next === "\n") {
        push({ type: "break" })
        i += 2
      } else if (next !== undefined && ESCAPABLE.test(next)) {
        text += next
        i += 2
      } else {
        if (!(live && next === undefined)) text += c
        i++
      }
      continue
    }

    if (c === "\n") {
      const hard = / {2,}$/.test(text)
      text = text.replace(/ +$/, "")
      if (hard) push({ type: "break" })
      else text += "\n"
      i++
      continue
    }

    if (c === "`") {
      const run = runOf(src, i)
      const end = codeSpanEnd(src, i)
      if (end > 0) {
        let code = src.slice(i + run, end - run).replace(/\n/g, " ")
        if (code.length > 2 && code.startsWith(" ") && code.endsWith(" ") && code.trim()) code = code.slice(1, -1)
        push({ type: "code", text: code })
        i = end
      } else if (live) {
        const code = src.slice(i + run).replace(/\n/g, " ")
        if (code) push({ type: "code", text: code })
        i = src.length
      } else {
        text += src.slice(i, i + run)
        i += run
      }
      continue
    }

    if (c === "<") {
      const auto = /^<((?:https?:\/\/|mailto:)[^\s<>]+)>/i.exec(src.slice(i))
      if (auto) {
        const href = safeHref(auto[1])
        push({ type: "link", href, children: [{ type: "text", text: auto[1].replace(/^mailto:/i, "") }] })
        i += auto[0].length
        continue
      }
      const br = /^<br\s*\/?>/i.exec(src.slice(i))
      if (br) {
        push({ type: "break" })
        i += br[0].length
        continue
      }
    }

    if (c === "h" && !isWord(src[i - 1]) && (src.startsWith("http://", i) || src.startsWith("https://", i))) {
      const url = BARE_URL.exec(src.slice(i))
      if (url) {
        push({ type: "link", href: safeHref(url[0]), children: [{ type: "text", text: url[0] }] })
        i += url[0].length
        continue
      }
    }

    if (c === "[" || (c === "!" && next === "[")) {
      const at = c === "!" ? i + 1 : i
      const close = bracketEnd(src, at)
      if (close < 0) {
        if (live) {
          /* Maybe a link, maybe not: show its words without the bracket for now. */
          push(...parseInline(src.slice(at + 1), live))
          i = src.length
          continue
        }
      } else {
        const label = src.slice(at + 1, close)
        const children = parseInline(label, false)
        if (src[close + 1] === "(") {
          const end = parenEnd(src, close + 1)
          if (end > 0) {
            const target = /^\s*<?([^\s>]*)>?(?:\s+["'(](.*)["')])?\s*$/.exec(src.slice(close + 2, end))
            const href = target ? safeHref(target[1]) : undefined
            /* An unsafe address (javascript:, data: and the like) leaves only the words. */
            if (href === undefined) push(...children)
            else push({ type: "link", href, title: target?.[2], children })
            i = end + 1
            continue
          }
          if (live) {
            /* The address is still arriving. */
            push({ type: "link", children })
            i = src.length
            continue
          }
        } else if (live && close === src.length - 1) {
          push(...children)
          i = src.length
          continue
        }
      }
      text += c
      i++
      continue
    }

    if (c === "*" || c === "_" || c === "~") {
      const run = runOf(src, i)
      const after = src[i + run]
      if (live && after === undefined) {
        /* A marker with nothing after it yet: wait for the next character. */
        i += run
        continue
      }
      const opens = !isSpace(after) && !(c === "_" && isWord(src[i - 1])) && (c !== "~" || run >= 2)
      if (opens) {
        const size = c === "~" ? 2 : Math.min(run, 2)
        const delim = c.repeat(size)
        const type = c === "~" ? "del" : size === 2 ? "strong" : "em"
        const from = i + size
        const close = findCloser(src, from, delim)
        if (close > 0) {
          push({ type, children: parseInline(src.slice(from, close), false) })
          i = close + size
          continue
        }
        if (live) {
          const rest = src.slice(from)
          if (rest.trim()) push({ type, children: parseInline(rest, live) })
          i = src.length
          continue
        }
      }
      text += src.slice(i, i + run)
      i += run
      continue
    }

    text += c
    i++
  }
  flush()
  return out
}

/* ---------- Blocks ---------- */

const FENCE = /^( {0,3})(`{3,}|~{3,})(.*)$/
const HEADING = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/
const RULE = /^ {0,3}([-*_])[ \t]*(?:\1[ \t]*){2,}$/
const QUOTE = /^ {0,3}>/
const LIST = /^( *)([-*+]|\d{1,9}[.)])(?:([ \t]+)(.*)|$)/
const DELIMITER = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/
const PARTIAL_DELIMITER = /^\s*\|?[\s:|-]*$/
/* A last line that is only the start of something: wait for the next character. */
const PARTIAL = /^\s*(?:[-*+_=>|~]{1,3}|`{1,3}|#{1,6}|\d{1,9}[.)]?)\s*$/

const blank = (line: string | undefined) => line === undefined || !line.trim()
const indentOf = (line: string) => line.length - line.trimStart().length

function splitRow(line: string): string[] {
  let row = line.trim()
  if (row.startsWith("|")) row = row.slice(1)
  if (row.endsWith("|") && !row.endsWith("\\|")) row = row.slice(0, -1)
  const cells: string[] = []
  let cell = ""
  for (let j = 0; j < row.length; j++) {
    const c = row[j]
    if (c === "\\" && row[j + 1] === "|") {
      cell += "|"
      j++
    } else if (c === "`") {
      const end = codeSpanEnd(row, j)
      if (end > 0) {
        cell += row.slice(j, end)
        j = end - 1
      } else cell += c
    } else if (c === "|") {
      cells.push(cell.trim())
      cell = ""
    } else cell += c
  }
  cells.push(cell.trim())
  return cells
}

const alignOf = (cell: string): MarkdownAlign => {
  const left = cell.startsWith(":")
  const right = cell.endsWith(":")
  return left && right ? "center" : right ? "right" : left ? "left" : undefined
}

/* A table starts here: a row with pipes over a divider line, or, at the live end of a stream, a row
   that starts with a pipe and may yet get one. */
function tableStarts(lines: string[], i: number, live: boolean) {
  const line = lines[i]
  if (!line.includes("|")) return false
  const next = lines[i + 1]
  if (next !== undefined && DELIMITER.test(next) && next.includes("|") && !(live && i + 1 === lines.length - 1 && !next.includes("-"))) return true
  if (!live || !line.trimStart().startsWith("|")) return false
  return i === lines.length - 1 || (i + 1 === lines.length - 1 && PARTIAL_DELIMITER.test(next))
}

function startsBlock(lines: string[], i: number, live: boolean) {
  const line = lines[i]
  return FENCE.test(line) || HEADING.test(line) || RULE.test(line) || QUOTE.test(line) || LIST.test(line) || tableStarts(lines, i, live)
}

/** Block markdown to blocks. `live`: the lines are the end of a stream that is still arriving. */
function parseBlocks(lines: string[], live: boolean): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = []
  const last = lines.length - 1
  let i = 0

  /* Each block is live when the stream is and the block reaches the end of the lines. */
  const add = (block: BlockBody, from: number, to: number) =>
    blocks.push({ ...block, source: lines.slice(from, to).join("\n"), live: live && to > last } as MarkdownBlock)
  const reachesEnd = (to: number) => live && to > last

  while (i <= last) {
    const line = lines[i]
    if (blank(line)) {
      i++
      continue
    }
    if (live && i === last && PARTIAL.test(line)) break
    const from = i

    const fence = FENCE.exec(line)
    if (fence && !(fence[2][0] === "`" && fence[3].includes("`"))) {
      const [, indent, marks, info] = fence
      const close = new RegExp(`^ {0,3}${marks[0] === "`" ? "`" : "~"}{${marks.length},}\\s*$`)
      const code: string[] = []
      let complete = false
      i++
      while (i <= last) {
        if (close.test(lines[i])) {
          complete = true
          i++
          break
        }
        code.push(lines[i].startsWith(indent) ? lines[i].slice(indent.length) : lines[i].trimStart())
        i++
      }
      /* A closing fence still being typed is not code. */
      if (!complete && live && code.length && new RegExp(`^ {0,3}\\${marks[0]}{1,${marks.length}}\\s*$`).test(code[code.length - 1])) code.pop()
      add({ type: "code", info: info.trim(), language: codeLanguage(info), code: code.join("\n"), complete }, from, i)
      continue
    }

    const heading = HEADING.exec(line)
    if (heading) {
      i++
      add({ type: "heading", level: heading[1].length as 1 | 2 | 3 | 4 | 5 | 6, children: parseInline(heading[2] ?? "", reachesEnd(i)) }, from, i)
      continue
    }

    if (RULE.test(line)) {
      i++
      add({ type: "rule" }, from, i)
      continue
    }

    if (QUOTE.test(line)) {
      const inner: string[] = []
      while (i <= last && !blank(lines[i]) && (QUOTE.test(lines[i]) || !startsBlock(lines, i, live))) {
        inner.push(lines[i].replace(/^ {0,3}> ?/, ""))
        i++
      }
      add({ type: "quote", children: parseBlocks(inner, reachesEnd(i)) }, from, i)
      continue
    }

    const first = LIST.exec(line)
    if (first) {
      const ordered = /\d/.test(first[2])
      const indent = first[1].length
      const items: { checked?: boolean; lines: string[] }[] = []
      while (i <= last) {
        const m = LIST.exec(lines[i])
        if (!m || /\d/.test(m[2]) !== ordered || m[1].length > indent + 1 || m[1].length < indent) break
        if (live && i === last && PARTIAL.test(lines[i])) break
        const gap = m[3]?.length ?? 1
        const contentIndent = m[1].length + m[2].length + (gap > 4 ? 1 : gap)
        const item = { lines: [m[4] ?? ""] } as { checked?: boolean; lines: string[] }
        i++
        while (i <= last) {
          const l = lines[i]
          if (blank(l)) {
            let j = i
            while (j <= last && blank(lines[j])) j++
            if (j > last || indentOf(lines[j]) <= indent) break
            item.lines.push("")
            i++
            continue
          }
          if (indentOf(l) > indent) {
            item.lines.push(l.slice(Math.min(indentOf(l), contentIndent)))
            i++
            continue
          }
          /* A line that carries on the paragraph before it, without indenting. */
          if (!blank(lines[i - 1]) && !startsBlock(lines, i, live)) {
            item.lines.push(l.trimStart())
            i++
            continue
          }
          break
        }
        const task = /^\[([ xX])\](?:\s+|$)/.exec(item.lines[0])
        if (task) {
          item.checked = task[1] !== " "
          item.lines[0] = item.lines[0].slice(task[0].length)
        } else if (live && i > last && item.lines.length === 1 && /^\[[ xX]?$/.test(item.lines[0])) {
          item.lines[0] = ""
        }
        items.push(item)
        /* Blank lines between items: the next item continues the list. */
        let j = i
        while (j <= last && blank(lines[j])) j++
        if (j > i && j <= last && LIST.test(lines[j])) i = j
      }
      if (items.length) {
        const start = ordered ? parseInt(first[2], 10) : 1
        add(
          {
            type: "list",
            ordered,
            start,
            items: items.map((item, n) => ({
              checked: item.checked,
              children: parseBlocks(item.lines, reachesEnd(i) && n === items.length - 1),
            })),
          },
          from,
          i,
        )
        continue
      }
      if (i === from) break
      continue
    }

    if (tableStarts(lines, i, live)) {
      const head = splitRow(line)
      const divider = lines[i + 1]
      if (divider === undefined || !DELIMITER.test(divider) || !divider.includes("-")) {
        /* A header with no divider yet: wait, rather than show pipes. */
        if (live && i + 2 > last) break
      }
      const align = head.map((_, n) => alignOf(splitRow(divider ?? "")[n] ?? ""))
      i += divider === undefined ? 1 : 2
      const rows: string[][] = []
      while (i <= last && !blank(lines[i]) && lines[i].includes("|")) {
        rows.push(splitRow(lines[i]))
        i++
      }
      const end = reachesEnd(i)
      const fit = (cells: string[]) => head.map((_, n) => cells[n] ?? "")
      add(
        {
          type: "table",
          align,
          head: head.map((cell) => parseInline(cell, false)),
          rows: rows.map((cells, r) =>
            fit(cells).map((cell, n) => parseInline(cell, end && r === rows.length - 1 && n === Math.min(cells.length, head.length) - 1)),
          ),
        },
        from,
        i,
      )
      continue
    }

    const text: string[] = []
    while (i <= last && !blank(lines[i]) && (i === from || !startsBlock(lines, i, live))) {
      if (live && i === last && i > from && PARTIAL.test(lines[i])) break
      text.push(i === from ? lines[i].trimStart() : lines[i])
      i++
    }
    if (!text.length) break
    add({ type: "paragraph", children: parseInline(text.join("\n"), reachesEnd(i)) }, from, i)
  }
  return blocks
}

/** Markdown to blocks. While `streaming`, the end is read as unfinished (see the top of this file). */
function parseMarkdown(source: string, { streaming = false }: { streaming?: boolean } = {}): MarkdownBlock[] {
  const lines = source.replace(/\r\n?/g, "\n").replace(/^\t+/gm, (tabs) => "    ".repeat(tabs.length)).split("\n")
  return parseBlocks(lines, streaming)
}

/** The plain text of inline nodes, for labels and agents. */
function inlineText(nodes: MarkdownInline[]): string {
  return nodes.map((node) => ("text" in node ? node.text : node.type === "break" ? "\n" : inlineText(node.children))).join("")
}

/* ---------- The primitive ---------- */

type MarkdownOptions = {
  /** True while the text is still arriving: the end reads as unfinished, and the caret shows. */
  streaming?: boolean
}

const markdown = definePrimitive({
  name: "markdown",
  options: { streaming: "boolean" },
  state: (options: MarkdownOptions) => ({ content: "", streaming: options.streaming ?? false }),
  sync: (options) => ({ streaming: options.streaming ?? false }),
  controlled: ["content"],
  api: () => ({}),
  slots: (slot) => ({
    root: slot<{}, { streaming: boolean }>({
      state: (state) => ({ streaming: state.streaming }),
      attrs: (state) => ({
        "data-streaming": state.streaming ? "" : undefined,
        "aria-busy": state.streaming ? "true" : undefined,
      }),
      /* An agent reads the answer as text. */
      bind: (el, part) => bindAgentContent(el, (content) => part.store.set({ content })),
    }),
    /* Decorative: shows where the text is arriving. */
    caret: slot({
      attrs: () => ({ "aria-hidden": "true" }),
    }),
  }),
  agent: { actions: [] },
})

export { codeLanguage, inlineText, markdown, parseInline, parseMarkdown, safeHref, MarkdownAlign, MarkdownBlock, MarkdownInline, MarkdownListItem, MarkdownOptions }
// ---- inlined from registry/components/keyframery/primitives/markdown.tsx ----
const partsPrimitivesMarkdown = createParts(markdown, { root: "div", caret: "span" })

type ClassNamePrimitivesMarkdown<S> = string | ((state: S) => string | undefined) | undefined
function withClassPrimitivesMarkdown<S>(base: string, className: ClassNamePrimitivesMarkdown<S>) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/** What a fenced code block renderer receives. */
type MarkdownCodeBlockProps = {
  /** The code, without its fences. */
  code: string
  /** The tokenizer's language for the fence's info string ("text" when unknown). */
  language: CodeBlockLanguage
  /** The fence's info string as written, like "tsx" or "python". */
  info: string
  /** False while the closing fence has not arrived yet. */
  complete: boolean
}

type MarkdownElement =
  | "p" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "a" | "strong" | "em" | "del" | "code" | "br"
  | "ul" | "ol" | "li" | "blockquote" | "hr" | "table" | "thead" | "tbody" | "tr" | "th" | "td"

/** Your own element for any of them, and `codeBlock` for fenced code. Each gets the element's props, including its `data-slot`. */
type MarkdownComponents = Partial<Record<MarkdownElement, React.ElementType>> & {
  codeBlock?: React.ComponentType<MarkdownCodeBlockProps>
}

const keyframesPrimitivesMarkdown = [
  "@keyframes kf-markdown-rise{from{opacity:0;translate:0 calc(6px*var(--kf-flourish,1));filter:blur(calc(3px*var(--kf-flourish,1)))}}",
  "@keyframes kf-markdown-caret{50%{opacity:0.2}}",
].join("")

/* The default code block: the animated code block's parts, with the fence's language and a copy
   button. Its lines arrive as they stream in. */
function DefaultCodeBlock({ code, language, info, complete }: MarkdownCodeBlockProps) {
  return (
    <CodeBlock code={code} language={language} data-writing={complete ? undefined : ""}>
      <CodeBlockHeader>
        <CodeBlockTitle>{info || "code"}</CodeBlockTitle>
        <CodeBlockCopyButton />
      </CodeBlockHeader>
      <CodeBlockContent />
    </CodeBlock>
  )
}

type Ctx = { components: MarkdownComponents }

const el = (ctx: Ctx, tag: MarkdownElement) => ctx.components[tag] ?? tag

function Inlines({ nodes, ctx }: { nodes: MarkdownInline[]; ctx: Ctx }) {
  return nodes.map((node, i) => {
    switch (node.type) {
      case "text":
        return <React.Fragment key={i}>{node.text}</React.Fragment>
      case "break": {
        const Br = el(ctx, "br")
        return <Br key={i} />
      }
      case "code": {
        const Code = el(ctx, "code")
        return (
          <Code key={i} data-slot="markdown-code">
            {node.text}
          </Code>
        )
      }
      case "strong":
      case "em":
      case "del": {
        const Tag = el(ctx, node.type)
        return (
          <Tag key={i} data-slot={`markdown-${node.type}`}>
            <Inlines nodes={node.children} ctx={ctx} />
          </Tag>
        )
      }
      case "link": {
        const A = el(ctx, "a")
        const external = node.href ? /^(?:https?:)?\/\//i.test(node.href) : false
        return (
          <A
            key={i}
            data-slot="markdown-link"
            data-pending={node.href ? undefined : ""}
            href={node.href}
            title={node.title}
            rel="noreferrer"
            target={external ? "_blank" : undefined}
          >
            <Inlines nodes={node.children} ctx={ctx} />
          </A>
        )
      }
    }
  })
}

/* A block that takes the caret at its end. */
function BlockView({ block, ctx, caret }: { block: MarkdownBlock; ctx: Ctx; caret?: React.ReactNode }) {
  switch (block.type) {
    case "paragraph": {
      const P = el(ctx, "p")
      return (
        <P data-slot="markdown-paragraph">
          <Inlines nodes={block.children} ctx={ctx} />
          {caret}
        </P>
      )
    }
    case "heading": {
      const H = el(ctx, `h${block.level}`)
      return (
        <H data-slot="markdown-heading" data-level={block.level}>
          <Inlines nodes={block.children} ctx={ctx} />
          {caret}
        </H>
      )
    }
    case "rule": {
      const Hr = el(ctx, "hr")
      return <Hr data-slot="markdown-rule" />
    }
    case "quote": {
      const Quote = el(ctx, "blockquote")
      return (
        <Quote data-slot="markdown-quote">
          <Blocks blocks={block.children} ctx={ctx} caret={caret} />
        </Quote>
      )
    }
    case "code": {
      const Code = ctx.components.codeBlock ?? DefaultCodeBlock
      return (
        <div data-slot="markdown-code-block" data-writing={block.complete ? undefined : ""}>
          <Code code={block.code} language={block.language} info={block.info} complete={block.complete} />
        </div>
      )
    }
    case "list": {
      const List = el(ctx, block.ordered ? "ol" : "ul")
      const Li = el(ctx, "li")
      const tasks = block.items.some((item) => item.checked !== undefined)
      return (
        <List
          data-slot="markdown-list"
          data-ordered={block.ordered ? "" : undefined}
          data-tasks={tasks ? "" : undefined}
          start={block.ordered && block.start !== 1 ? block.start : undefined}
        >
          {block.items.map((item, n) => {
            const end = n === block.items.length - 1 ? caret : undefined
            const only = item.children.length === 1 && item.children[0].type === "paragraph" ? item.children[0] : undefined
            return (
              <Li
                key={n}
                data-slot="markdown-item"
                data-task={item.checked === undefined ? undefined : ""}
                data-checked={item.checked ? "" : undefined}
              >
                {item.checked !== undefined && <TaskMark checked={item.checked} />}
                {only && only.type === "paragraph" ? (
                  <>
                    <Inlines nodes={only.children} ctx={ctx} />
                    {end}
                  </>
                ) : (
                  <Blocks blocks={item.children} ctx={ctx} caret={end} />
                )}
              </Li>
            )
          })}
        </List>
      )
    }
    case "table": {
      const Table = el(ctx, "table")
      const Thead = el(ctx, "thead")
      const Tbody = el(ctx, "tbody")
      const Tr = el(ctx, "tr")
      const Th = el(ctx, "th")
      const Td = el(ctx, "td")
      const align = (n: number) => (block.align[n] ? { textAlign: block.align[n] } : undefined)
      /* The caret sits in the last cell that has text so far. */
      const lastRow = block.rows[block.rows.length - 1]
      const caretCell = lastRow ? Math.max(0, lastRow.findLastIndex((cell) => cell.length > 0)) : -1
      return (
        <div data-slot="markdown-table">
          <Table>
            <Thead>
              <Tr>
                {block.head.map((cell, n) => (
                  <Th key={n} scope="col" style={align(n)} data-align={block.align[n]}>
                    <Inlines nodes={cell} ctx={ctx} />
                  </Th>
                ))}
              </Tr>
            </Thead>
            {block.rows.length > 0 && (
              <Tbody>
                {block.rows.map((row, r) => (
                  <Tr key={r}>
                    {row.map((cell, n) => (
                      <Td key={n} style={align(n)} data-align={block.align[n]}>
                        <Inlines nodes={cell} ctx={ctx} />
                        {r === block.rows.length - 1 && n === caretCell ? caret : undefined}
                      </Td>
                    ))}
                  </Tr>
                ))}
              </Tbody>
            )}
          </Table>
        </div>
      )
    }
  }
}

/* Read only: a task's tick. Screen readers hear "done" or "to do" before the item. */
function TaskMark({ checked }: { checked: boolean }) {
  return (
    <span data-slot="markdown-checkbox" data-checked={checked ? "" : undefined} role="img" aria-label={checked ? "Done" : "To do"}>
      {checked && (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 8.5 6.75 11 12 5.25" />
        </svg>
      )}
    </span>
  )
}

/* Equal source, equal block: a finished block is never drawn again while the text after it grows. */
const Block = React.memo(
  BlockView,
  (a, b) => a.block.source === b.block.source && a.block.live === b.block.live && a.block.type === b.block.type && a.ctx === b.ctx && a.caret === b.caret,
)

function Blocks({ blocks, ctx, caret }: { blocks: MarkdownBlock[]; ctx: Ctx; caret?: React.ReactNode }) {
  return blocks.map((block, i) => <Block key={i} block={block} ctx={ctx} caret={i === blocks.length - 1 ? caret : undefined} />)
}

type MarkdownProps = Omit<React.ComponentProps<typeof partsPrimitivesMarkdown.Root>, "children" | "content"> & {
  /** The markdown. `content` works too; `children` wins when both are given. */
  children?: string | null
  content?: string | null
  /** True while the text is still arriving: its end reads as unfinished, and the caret shows. */
  streaming?: boolean
  /** Show the caret while streaming. Default true. */
  caret?: boolean
  /** Your own elements, by tag name, and `codeBlock` for fenced code. Keep the object stable (outside render or memoized). */
  components?: MarkdownComponents
}

const none: MarkdownComponents = {}

/* Each direct child (a block) rises in as it arrives. */
function Markdown({ children, content, streaming = false, caret = true, components = none, className, ...props }: MarkdownProps) {
  const source = children ?? content ?? ""
  const blocks = React.useMemo(() => parseMarkdown(source, { streaming }), [source, streaming])
  const ctx = React.useMemo(() => ({ components }), [components])
  const mark = streaming && caret ? <MarkdownCaret /> : undefined
  return (
    <>
      <style href="kf-markdown" precedence="default">
        {keyframesPrimitivesMarkdown}
      </style>
      <partsPrimitivesMarkdown.Root
        streaming={streaming}
        className={withClassPrimitivesMarkdown(
          cn(
            "*:animate-[kf-markdown-rise_calc(380ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)_backwards]",
            /* Code lines arrive as they stream; none waits for a cascade. */
            "[&_[data-slot=code-block-line]]:[animation-delay:0ms]",
            "motion-reduce:*:animate-none!",
          ),
          className,
        )}
        {...props}
      >
        <Blocks blocks={blocks} ctx={ctx} caret={mark} />
        {mark && !blocks.length && <p data-slot="markdown-paragraph">{mark}</p>}
      </partsPrimitivesMarkdown.Root>
    </>
  )
}

/* The caret pulses softly while the text arrives. It is the "still writing" signal, so it keeps
   pulsing at any flourish; reduced motion holds it still. */
function MarkdownCaret({ className, ...props }: React.ComponentProps<typeof partsPrimitivesMarkdown.Caret>) {
  return (
    <partsPrimitivesMarkdown.Caret
      className={withClassPrimitivesMarkdown(
        "animate-[kf-markdown-caret_calc(1000ms*var(--kf-speed,1))_var(--ease-house)_infinite] motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  )
}

export { Markdown, MarkdownCaret }
export type { MarkdownCodeBlockProps, MarkdownComponents, MarkdownElement, MarkdownProps }
// ---- inlined from registry/components/keyframery/core/reasoning-core.ts ----
type ReasoningOptions = {
  /** True while the model is still thinking. */
  streaming?: boolean
  /** How long it thought, in seconds. Without it, the time is measured from `streaming`. */
  duration?: number
}

type ReasoningState = {
  streaming: boolean
  duration: number | undefined
  /** Seconds measured between `streaming` turning on and off. */
  measured: number | undefined
  content: string
}

const now = () => (typeof performance === "undefined" ? Date.now() : performance.now())

/** The seconds to show: the given duration, else the measured one, at least 1. */
const secondsOf = (state: Pick<ReasoningState, "duration" | "measured">) => {
  const seconds = state.duration ?? state.measured
  return seconds === undefined ? undefined : Math.max(1, Math.round(seconds))
}

const reasoning = definePrimitive({
  name: "reasoning",
  options: { streaming: "boolean", duration: "number" },
  state: (options: ReasoningOptions): ReasoningState => ({
    streaming: options.streaming ?? false,
    duration: options.duration,
    measured: undefined,
    content: "",
  }),
  sync: (options) => ({ streaming: options.streaming ?? false, duration: options.duration }),
  controlled: ["content"],
  api: (context) => {
    let started = context.options().streaming ? now() : undefined
    let streaming = Boolean(context.options().streaming)
    context.onOptions((options) => {
      const next = Boolean(options.streaming)
      if (next === streaming) return
      streaming = next
      if (next) {
        started = now()
        context.store.set({ measured: undefined })
        return
      }
      const measured = started === undefined ? undefined : (now() - started) / 1000
      started = undefined
      context.store.set({ measured })
      const seconds = secondsOf({ duration: options.duration, measured })
      announce(seconds === undefined ? "Finished thinking" : `Thought for ${seconds} second${seconds === 1 ? "" : "s"}`)
    })
    return {
      /** The seconds to show once it has finished, or undefined when they are unknown. */
      seconds: (state: ReasoningState) => secondsOf(state),
    }
  },
  slots: (slot) => ({
    root: slot<{}, { streaming: boolean; seconds: number | undefined }>({
      state: (state, part) => ({ streaming: state.streaming, seconds: part.api.seconds(state) }),
      attrs: (state) => ({ "data-streaming": state.streaming ? "" : undefined }),
      /* An agent reads the label, and the thinking while it is open. */
      bind: (el, part) => bindAgentContent(el, (content) => part.store.set({ content })),
    }),
    /* The trigger's words: "Thinking…" or "Thought for 12s". */
    label: slot<{}, { streaming: boolean; seconds: number | undefined }>({
      state: (state, part) => ({ streaming: state.streaming, seconds: part.api.seconds(state) }),
      attrs: (state) => ({ "data-streaming": state.streaming ? "" : undefined }),
    }),
  }),
  agent: { actions: [] },
})

export { reasoning, ReasoningOptions, ReasoningState }
// ---- inlined from registry/components/keyframery/primitives/reasoning.tsx ----
const partsPrimitivesReasoning = createParts(reasoning, { root: "div", label: "span" })

type ClassNamePrimitivesReasoning<S> = string | ((state: S) => string | undefined) | undefined
function withClassPrimitivesReasoning<S>(base: string, className: ClassNamePrimitivesReasoning<S>) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const keyframesPrimitivesReasoning = "@keyframes kf-reasoning-shimmer{from{background-position:100% 0}to{background-position:0% 0}}"

const ReasoningContext = React.createContext<{ streaming: boolean }>({ streaming: false })

type CollapsibleProps = React.ComponentProps<typeof Collapsible>
type OpenChangeDetails = Parameters<NonNullable<CollapsibleProps["onOpenChange"]>>[1]

type ReasoningProps = Omit<React.ComponentProps<typeof partsPrimitivesReasoning.Root>, "children"> & {
  /** True while the model is still thinking: the trigger shimmers and the thinking shows. */
  streaming?: boolean
  /** How long it thought, in seconds. Without it, the time between `streaming` turning on and off. */
  duration?: number
  /** Close on its own when the thinking ends, unless the reader toggled it. Default true. */
  autoClose?: boolean
  /** Open at first, when not streaming. */
  defaultOpen?: boolean
  /** Controlled open state. Streaming starting and ending still asks for a change through `onOpenChange`. */
  open?: boolean
  /** Called with the new open state, from the reader or from streaming starting and ending (no details then). */
  onOpenChange?: (open: boolean, details?: OpenChangeDetails) => void
  children?: React.ReactNode
}

/* Opens on its own while streaming, closes when it ends; a reader's toggle wins until the next stream. */
function ReasoningPrimitivesReasoning({
  streaming = false,
  duration,
  autoClose = true,
  defaultOpen = false,
  open: controlled,
  onOpenChange,
  className,
  children,
  ...props
}: ReasoningProps) {
  const [auto, setAuto] = React.useState(streaming || defaultOpen)
  const [chosen, setChosen] = React.useState<boolean | undefined>(undefined)
  const [was, setWas] = React.useState(streaming)
  if (was !== streaming) {
    setWas(streaming)
    if (streaming) {
      setChosen(undefined)
      setAuto(true)
    } else if (autoClose && chosen === undefined) setAuto(false)
  }

  /* A controlled owner hears about the automatic changes too. */
  const report = React.useRef(onOpenChange)
  report.current = onOpenChange
  const first = React.useRef(true)
  React.useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    report.current?.(auto)
  }, [auto])

  const open = controlled ?? chosen ?? auto
  const context = React.useMemo(() => ({ streaming }), [streaming])

  return (
    <ReasoningContext value={context}>
      <style href="kf-reasoning" precedence="default">
        {keyframesPrimitivesReasoning}
      </style>
      <partsPrimitivesReasoning.Root streaming={streaming} duration={duration} className={className} {...props}>
        <Collapsible
          open={open}
          onOpenChange={(next, details) => {
            setChosen(next)
            onOpenChange?.(next, details)
          }}
        >
          {children}
        </Collapsible>
      </partsPrimitivesReasoning.Root>
    </ReasoningContext>
  )
}

/* "Thinking…" with a light passing through it while it streams, "Thought for 12s" after. */
function ReasoningLabel({
  thinkingLabel = "Thinking…",
  doneLabel = (seconds) => (seconds === undefined ? "Thought for a few seconds" : `Thought for ${seconds}s`),
  className,
  ...props
}: Omit<React.ComponentProps<typeof partsPrimitivesReasoning.Label>, "children"> & {
  thinkingLabel?: React.ReactNode
  doneLabel?: (seconds: number | undefined) => React.ReactNode
}) {
  return (
    <partsPrimitivesReasoning.Label
      className={withClassPrimitivesReasoning(
        cn(
          "data-streaming:bg-[linear-gradient(90deg,currentColor_0%,currentColor_38%,color-mix(in_oklch,currentColor_25%,transparent)_50%,currentColor_62%,currentColor_100%)]",
          "data-streaming:bg-[length:250%_100%] data-streaming:bg-clip-text data-streaming:[-webkit-text-fill-color:transparent]",
          "data-streaming:animate-[kf-reasoning-shimmer_calc(1800ms*var(--kf-speed,1))_var(--ease-house)_infinite]",
          "motion-reduce:animate-none! motion-reduce:bg-none! motion-reduce:[-webkit-text-fill-color:currentColor]!",
        ),
        className,
      )}
      {...props}
    >
      {(state) => (state.streaming ? thinkingLabel : doneLabel(state.seconds))}
    </partsPrimitivesReasoning.Label>
  )
}

/* The button. With no children it shows the label, then a chevron that turns down as it opens. */
function ReasoningTriggerPrimitivesReasoning({
  className,
  children,
  thinkingLabel,
  doneLabel,
  ...props
}: React.ComponentProps<typeof CollapsibleTrigger> & Pick<React.ComponentProps<typeof ReasoningLabel>, "thinkingLabel" | "doneLabel">) {
  return (
    <CollapsibleTrigger
      className={withClassPrimitivesReasoning(
        "group/reasoning-trigger transition-[scale] duration-[calc(220ms*var(--kf-speed,1))] ease-pop active:scale-[calc(1-0.02*var(--kf-flourish,1))] motion-reduce:transition-none!",
        className,
      )}
      {...props}
    >
      {(state) => (
        <>
          {children === undefined ? (
            <ReasoningLabel thinkingLabel={thinkingLabel} doneLabel={doneLabel} />
          ) : typeof children === "function" ? (
            children(state)
          ) : (
            children
          )}
          <span
            data-slot="reasoning-chevron"
            aria-hidden
            className="inline-grid shrink-0 place-items-center transition-[rotate] duration-[calc(280ms*var(--kf-speed,1))] ease-spring group-data-open/reasoning-trigger:rotate-90 rtl:-scale-x-100 motion-reduce:transition-none!"
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-3.5">
              <path d="m6 4 4 4-4 4" />
            </svg>
          </span>
        </>
      )}
    </CollapsibleTrigger>
  )
}

/* The thinking: opens to its real height and its content rises in (from the collapsible primitive).
   A string is rendered as streaming markdown; while it streams, the newest line stays in view. */
function ReasoningContentPrimitivesReasoning({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof CollapsiblePanel>, "children"> & { children?: React.ReactNode }) {
  const { streaming } = React.useContext(ReasoningContext)
  const scroller = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    const el = scroller.current
    if (el && streaming) el.scrollTop = el.scrollHeight
  })
  return (
    <CollapsiblePanel className={className} {...props}>
      <div ref={scroller} data-slot="reasoning-scroll">
        {typeof children === "string" ? <Markdown streaming={streaming} caret={false}>{children}</Markdown> : children}
      </div>
    </CollapsiblePanel>
  )
}

export { ReasoningPrimitivesReasoning, ReasoningContentPrimitivesReasoning, ReasoningContext, ReasoningLabel, ReasoningTriggerPrimitivesReasoning }
export type { ReasoningProps }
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

// ---- inlined from registry/components/keyframery/code-block.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassCodeBlock<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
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

function CodeBlockCodeBlock({
  speed,
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof CodeBlock> &
  SpeedProps & {
    /** `"destructive"` for an error or failed output. */
    variant?: "default" | "destructive"
    /** `"sm"` has tighter padding and 12px code, for tool output. */
    size?: "default" | "sm"
  }) {
  return (
    <Speed speed={speed}>
      <CodeBlock
        data-variant={variant}
        data-size={size}
        className={withClassCodeBlock(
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

function CodeBlockHeaderCodeBlock({ className, ...props }: React.ComponentProps<typeof CodeBlockHeader>) {
  return (
    <CodeBlockHeader
      className={withClassCodeBlock(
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
function CodeBlockTitleCodeBlock({ className, ...props }: React.ComponentProps<typeof CodeBlockTitle>) {
  return (
    <CodeBlockTitle
      className={withClassCodeBlock(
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
function CodeBlockActionsCodeBlock({ className, ...props }: React.ComponentProps<typeof CodeBlockActions>) {
  return (
    <CodeBlockActions
      className={withClassCodeBlock(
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
function CodeBlockCopyButtonCodeBlock({ className, ...props }: React.ComponentProps<typeof CodeBlockCopyButton>) {
  return (
    <CodeBlockCopyButton
      className={withClassCodeBlock(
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
function CodeBlockContentCodeBlock({ className, children, ...props }: React.ComponentProps<typeof CodeBlockContent>) {
  return (
    <CodeBlockContent
      className={withClassCodeBlock(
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
              <CodeBlockLineCodeBlock key={number} value={number} />
            ))}
          </code>
        ))}
    </CodeBlockContent>
  )
}

/* A line: gutter number, then the code. Highlighted lines get a band and a ring-coloured edge;
   added and removed lines a tint and a + or − in the gutter, so a diff doesn't rest on colour. */
function CodeBlockLineCodeBlock({ className, ...props }: React.ComponentProps<typeof CodeBlockLine>) {
  return (
    <CodeBlockLine
      className={withClassCodeBlock(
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

function CodeBlockFooterCodeBlock({ className, ...props }: React.ComponentProps<typeof CodeBlockFooter>) {
  return (
    <CodeBlockFooter
      className={withClassCodeBlock("flex min-w-0 shrink-0 items-center gap-2 border-t border-border/70 px-[var(--code-block-inset-x,0.875rem)] py-2 text-[12px] text-[color:var(--code-block-muted,var(--muted-foreground))]", className)}
      {...props}
    />
  )
}

export { CodeBlockCodeBlock, CodeBlockActionsCodeBlock, CodeBlockContentCodeBlock, CodeBlockCopyButtonCodeBlock, CodeBlockFooterCodeBlock, CodeBlockHeaderCodeBlock, CodeBlockLineCodeBlock, CodeBlockTitleCodeBlock }
// ---- inlined from registry/components/keyframery/markdown.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassMarkdown<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}


/* Fenced code: the styled code block, its language in the header and a copy key that waits for the
   closing fence. */
function MarkdownCodeBlock({ code, language, info, complete }: MarkdownCodeBlockProps) {
  return (
    <CodeBlockCodeBlock code={code} language={language} data-writing={complete ? undefined : ""} className="text-[13px]">
      <CodeBlockHeaderCodeBlock>
        <CodeBlockTitleCodeBlock className="font-mono font-normal">{info || "code"}</CodeBlockTitleCodeBlock>
        <CodeBlockCopyButtonCodeBlock className="ms-auto transition-[opacity,scale] duration-[calc(150ms*var(--kf-speed,1))] ease-house in-data-writing:pointer-events-none in-data-writing:opacity-0 motion-reduce:transition-none" />
      </CodeBlockHeaderCodeBlock>
      <CodeBlockContentCodeBlock />
    </CodeBlockCodeBlock>
  )
}

const styled: MarkdownComponents = { codeBlock: MarkdownCodeBlock }

const look = cn(
  "flex min-w-0 flex-col gap-[var(--markdown-gap,0.75rem)] text-[length:var(--markdown-font,14px)] leading-[1.65] [overflow-wrap:anywhere]",
  "text-[color:var(--markdown-ink,var(--foreground))]",
  /* Headings: one weight step up, a little more air above them than between paragraphs. */
  "[&_[data-slot=markdown-heading]]:font-semibold [&_[data-slot=markdown-heading]]:leading-[1.3] [&_[data-slot=markdown-heading]]:tracking-tight",
  "[&>[data-slot=markdown-heading]:not(:first-child)]:mt-[calc(var(--markdown-gap,0.75rem)*0.6)]",
  "[&_[data-level='1']]:text-[1.43em] [&_[data-level='2']]:text-[1.22em] [&_[data-level='3']]:text-[1.07em]",
  /* Inline. */
  "[&_[data-slot=markdown-strong]]:font-semibold [&_[data-slot=markdown-em]]:italic",
  "[&_[data-slot=markdown-del]]:line-through [&_[data-slot=markdown-del]]:decoration-[color-mix(in_oklab,currentColor_55%,transparent)]",
  "[&_[data-slot=markdown-del]]:text-[color:var(--markdown-muted,var(--muted-foreground))]",
  "[&_[data-slot=markdown-code]]:rounded-[5px] [&_[data-slot=markdown-code]]:bg-[var(--markdown-code-face,var(--muted))] [&_[data-slot=markdown-code]]:px-[0.35em] [&_[data-slot=markdown-code]]:py-[0.12em] [&_[data-slot=markdown-code]]:font-mono [&_[data-slot=markdown-code]]:text-[0.86em] [&_[data-slot=markdown-code]]:[box-decoration-break:clone]",
  "[&_[data-slot=markdown-link]]:rounded-[3px] [&_[data-slot=markdown-link]]:text-[color:var(--markdown-link,var(--foreground))] [&_[data-slot=markdown-link]]:underline [&_[data-slot=markdown-link]]:decoration-[color-mix(in_oklab,currentColor_32%,transparent)] [&_[data-slot=markdown-link]]:decoration-1 [&_[data-slot=markdown-link]]:underline-offset-[3px] [&_[data-slot=markdown-link]]:outline-none",
  "[&_[data-slot=markdown-link]]:transition-[text-decoration-color] [&_[data-slot=markdown-link]]:duration-[calc(150ms*var(--kf-speed,1))] [&_[data-slot=markdown-link]]:ease-house motion-reduce:[&_[data-slot=markdown-link]]:transition-none",
  "[&_[data-slot=markdown-link][href]:hover]:decoration-current [&_[data-slot=markdown-link]]:focus-visible:ring-2 [&_[data-slot=markdown-link]]:focus-visible:ring-ring [&_[data-slot=markdown-link]]:focus-visible:ring-offset-2 [&_[data-slot=markdown-link]]:focus-visible:ring-offset-background",
  /* Lists: muted markers, a hanging indent, a little air between items. */
  "[&_[data-slot=markdown-list]]:list-disc [&_[data-slot=markdown-list]]:ps-[1.35em] [&_[data-slot=markdown-list][data-ordered]]:list-decimal",
  "[&_[data-slot=markdown-list]_[data-slot=markdown-list]:not([data-ordered])]:list-[circle]",
  "[&_[data-slot=markdown-item]]:ps-[0.15em] [&_[data-slot=markdown-item]]:marker:tabular-nums",
  "[&_[data-slot=markdown-item]]:marker:text-[color:var(--markdown-muted,var(--muted-foreground))]",
  "[&_[data-slot=markdown-item]+[data-slot=markdown-item]]:mt-[0.3em] [&_[data-slot=markdown-item]>*+*]:mt-[0.3em] [&_[data-slot=markdown-item]>[data-slot=markdown-list]]:mt-[0.3em]",
  /* Tasks: a small read-only box in place of the bullet. */
  "[&_[data-slot=markdown-list][data-tasks]]:list-none [&_[data-slot=markdown-list][data-tasks]]:ps-0",
  "[&_[data-slot=markdown-item][data-task]]:ps-[1.6em] [&_[data-slot=markdown-item][data-task]]:-indent-[1.6em] [&_[data-slot=markdown-item][data-task]_*]:indent-0",
  "[&_[data-slot=markdown-checkbox]]:me-[0.6em] [&_[data-slot=markdown-checkbox]]:inline-grid [&_[data-slot=markdown-checkbox]]:size-[1em] [&_[data-slot=markdown-checkbox]]:translate-y-[0.14em] [&_[data-slot=markdown-checkbox]]:place-items-center [&_[data-slot=markdown-checkbox]]:rounded-[4px] [&_[data-slot=markdown-checkbox]]:align-baseline",
  "[&_[data-slot=markdown-checkbox]]:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_24%,transparent)]",
  "[&_[data-slot=markdown-checkbox][data-checked]]:bg-primary [&_[data-slot=markdown-checkbox][data-checked]]:text-primary-foreground [&_[data-slot=markdown-checkbox][data-checked]]:shadow-none [&_[data-slot=markdown-checkbox]_svg]:size-[0.75em]",
  /* Quote: a hairline rule at the start, muted text. */
  "[&_[data-slot=markdown-quote]]:flex [&_[data-slot=markdown-quote]]:flex-col [&_[data-slot=markdown-quote]]:gap-[calc(var(--markdown-gap,0.75rem)*0.6)] [&_[data-slot=markdown-quote]]:border-s-2 [&_[data-slot=markdown-quote]]:border-border [&_[data-slot=markdown-quote]]:ps-[0.9em]",
  "[&_[data-slot=markdown-quote]]:text-[color:var(--markdown-muted,var(--muted-foreground))]",
  "[&_[data-slot=markdown-rule]]:my-[calc(var(--markdown-gap,0.75rem)*0.4)] [&_[data-slot=markdown-rule]]:h-px [&_[data-slot=markdown-rule]]:border-0 [&_[data-slot=markdown-rule]]:bg-border",
  /* Table: a hairline sheet that scrolls sideways on a narrow screen. */
  "[&_[data-slot=markdown-table]]:max-w-full [&_[data-slot=markdown-table]]:overflow-x-auto [&_[data-slot=markdown-table]]:rounded-[10px] [&_[data-slot=markdown-table]]:[scrollbar-width:thin]",
  "[&_[data-slot=markdown-table]]:shadow-[inset_0_0_0_1px_var(--border)]",
  "[&_[data-slot=markdown-table]_table]:w-full [&_[data-slot=markdown-table]_table]:border-collapse [&_[data-slot=markdown-table]_table]:text-[0.93em] [&_[data-slot=markdown-table]_table]:leading-[1.45] [&_[data-slot=markdown-table]_table]:tabular-nums",
  "[&_[data-slot=markdown-table]_th]:bg-[color-mix(in_oklab,var(--muted)_60%,transparent)] [&_[data-slot=markdown-table]_th]:px-3 [&_[data-slot=markdown-table]_th]:py-2 [&_[data-slot=markdown-table]_th]:text-start [&_[data-slot=markdown-table]_th]:font-medium [&_[data-slot=markdown-table]_th]:whitespace-nowrap",
  "[&_[data-slot=markdown-table]_th]:text-[color:var(--markdown-muted,var(--muted-foreground))]",
  "[&_[data-slot=markdown-table]_td]:border-t [&_[data-slot=markdown-table]_td]:border-border [&_[data-slot=markdown-table]_td]:px-3 [&_[data-slot=markdown-table]_td]:py-2",
  "[&_[data-slot=markdown-table]_:is(th,td):first-child]:ps-3.5 [&_[data-slot=markdown-table]_:is(th,td):last-child]:pe-3.5",
  /* Caret: a slim bar at the end of the text. */
  "[&_[data-slot=markdown-caret]]:ms-[1px] [&_[data-slot=markdown-caret]]:inline-block [&_[data-slot=markdown-caret]]:h-[1.1em] [&_[data-slot=markdown-caret]]:w-[2px] [&_[data-slot=markdown-caret]]:translate-y-[0.2em] [&_[data-slot=markdown-caret]]:rounded-full [&_[data-slot=markdown-caret]]:bg-[var(--markdown-caret,var(--foreground))]",
)

/* The answer's text, as markdown. Pass the string as children or `content`; set `streaming` while it
   is still arriving. */
function MarkdownMarkdown({ speed, className, components, ...props }: MarkdownProps & SpeedProps) {
  const merged = React.useMemo(() => (components ? { ...styled, ...components } : styled), [components])
  return (
    <Speed speed={speed}>
      <Markdown className={withClassMarkdown(look, className)} components={merged} {...props} />
    </Speed>
  )
}

export { MarkdownMarkdown, MarkdownCodeBlock }
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function Reasoning({ speed, className, ...props }: ReasoningProps & SpeedProps) {
  return (
    <Speed speed={speed}>
      <ReasoningPrimitivesReasoning className={withClass("flex w-full min-w-0 flex-col", className)} {...props} />
    </Speed>
  )
}

function ReasoningTrigger({ className, ...props }: React.ComponentProps<typeof ReasoningTriggerPrimitivesReasoning>) {
  return (
    <ReasoningTriggerPrimitivesReasoning
      className={withClass(
        cn(
          "-mx-1.5 flex h-7 w-fit max-w-full min-w-0 cursor-pointer items-center gap-1 rounded-[7px] px-1.5 text-start text-[13px] leading-none font-medium outline-none select-none",
          "text-[color:var(--reasoning-ink,var(--muted-foreground))] transition-[color,background-color] duration-[calc(150ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none",
          "hover:text-foreground data-open:text-foreground in-data-streaming:text-foreground",
          "*:data-[slot=reasoning-chevron]:text-muted-foreground/70",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "*:data-[slot=reasoning-label]:truncate *:data-[slot=reasoning-label]:py-px",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Pass the thinking as a markdown string (it streams with the trigger's `streaming`), or your own content. */
function ReasoningContent({ className, children, ...props }: React.ComponentProps<typeof ReasoningContentPrimitivesReasoning>) {
  const { streaming } = React.useContext(ReasoningContext)
  return (
    <ReasoningContentPrimitivesReasoning
      className={withClass(
        cn(
          "ms-[3px] min-w-0 border-s border-[color:var(--reasoning-rule,var(--border))]",
          "*:data-[slot=reasoning-scroll]:mt-2 *:data-[slot=reasoning-scroll]:mb-1 *:data-[slot=reasoning-scroll]:max-h-[var(--reasoning-max-height,18rem)] *:data-[slot=reasoning-scroll]:overflow-y-auto *:data-[slot=reasoning-scroll]:overscroll-contain *:data-[slot=reasoning-scroll]:[scrollbar-width:thin]",
          "*:data-[slot=reasoning-scroll]:ps-[var(--reasoning-indent,0.875rem)] *:data-[slot=reasoning-scroll]:text-[length:var(--reasoning-font,13px)] *:data-[slot=reasoning-scroll]:leading-relaxed",
          "*:data-[slot=reasoning-scroll]:text-[color:var(--reasoning-text,var(--muted-foreground))]",
        ),
        className,
      )}
      {...props}
    >
      {typeof children === "string" ? (
        <MarkdownMarkdown
          streaming={streaming}
          caret={false}
          className="[--markdown-font:var(--reasoning-font,13px)] [--markdown-gap:0.5rem] [--markdown-ink:var(--reasoning-text,var(--muted-foreground))] [&_[data-slot=markdown-heading]]:text-[1em]! [&_[data-slot=markdown-strong]]:font-medium [&_[data-slot=markdown-strong]]:text-foreground/80"
        >
          {children}
        </MarkdownMarkdown>
      ) : (
        children
      )}
    </ReasoningContentPrimitivesReasoning>
  )
}

export { Reasoning, ReasoningContent, ReasoningTrigger }


export default Reasoning
