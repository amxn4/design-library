"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { announce, css, definePrimitive, createChange, type StateOf } from "@ui-sdk/core"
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
// ---- inlined from registry/components/keyframery/core/diff-viewer-diff-core.ts ----
/* The diff behind the diff viewer: no package, no DOM. Plain TypeScript, so it runs anywhere.

   - `diffLines` is Myers' O(ND) difference algorithm in its linear-space form (the "middle snake",
     divide and conquer), on lines hashed to integers. Common prefix and suffix are stripped first, so
     the usual agent edit (a few hunks in a long file) costs close to nothing.
   - `diffWords` runs the same algorithm on the words of two paired lines and returns the character
     ranges that changed on each side.
   - `parsePatch` reads a unified diff (`git diff`, `diff -u`).
   - `buildDiff` groups the edit script into hunks with a few lines of context and leaves the long
     unchanged runs between them as gaps that can be folded. */

/** One line of a diff. `old` and `new` are 1-based line numbers on each side. */
type DiffLine = {
  kind: "context" | "added" | "removed"
  text: string
  old?: number
  new?: number
  /** Character ranges, `[start, end)`, that changed inside this line (set on paired lines only). */
  words?: [number, number][]
}

/** A group of changes with its context. */
type DiffHunk = {
  index: number
  oldStart: number
  oldLines: number
  newStart: number
  newLines: number
  /** The `@@ -a,b +c,d @@` range. */
  range: string
  /** The enclosing function or block, when known. */
  section: string
  lines: DiffLine[]
  additions: number
  deletions: number
}

/** A run of unchanged lines between hunks. Without `lines` (a patch), it can't be expanded. */
type DiffGap = {
  key: string
  count: number
  lines?: DiffLine[]
}

type DiffBlock = { type: "gap"; gap: DiffGap } | { type: "hunk"; hunk: DiffHunk; gap?: DiffGap }

type DiffModel = {
  /** Gaps and hunks in file order. A hunk carries the gap right above it. */
  blocks: DiffBlock[]
  hunks: DiffHunk[]
  gaps: DiffGap[]
  additions: number
  deletions: number
  /** File name read from a patch's `+++` line. */
  filename?: string
}

type Op = { kind: DiffLine["kind"]; a: number; b: number }

/* ---------- Myers, linear space ---------- */

/** The edit script between two integer sequences: equal, delete, insert, in order. */
function myers(a: Int32Array, b: Int32Array): Op[] {
  const out: Op[] = []
  const max = a.length + b.length + 1
  const vf = new Int32Array(2 * max + 2)
  const vb = new Int32Array(2 * max + 2)

  const equal = (aLo: number, aHi: number, bLo: number) => {
    for (let i = aLo; i < aHi; i++) out.push({ kind: "context", a: i, b: bLo + (i - aLo) })
  }

  const run = (aLo: number, aHi: number, bLo: number, bHi: number) => {
    /* Common prefix and suffix. */
    let pre = 0
    while (aLo + pre < aHi && bLo + pre < bHi && a[aLo + pre] === b[bLo + pre]) pre++
    equal(aLo, aLo + pre, bLo)
    aLo += pre
    bLo += pre
    let suf = 0
    while (aHi - suf > aLo && bHi - suf > bLo && a[aHi - suf - 1] === b[bHi - suf - 1]) suf++
    const tailA = aHi - suf
    const tailB = bHi - suf

    if (aLo === tailA) for (let j = bLo; j < tailB; j++) out.push({ kind: "added", a: aLo, b: j })
    else if (bLo === tailB) for (let i = aLo; i < tailA; i++) out.push({ kind: "removed", a: i, b: bLo })
    else {
      const snake = middle(aLo, tailA, bLo, tailB)
      if (!snake || (snake[0] === aLo && snake[1] === bLo && snake[2] === tailA && snake[3] === tailB)) {
        /* Never expected; keeps the recursion finite whatever happens. */
        for (let i = aLo; i < tailA; i++) out.push({ kind: "removed", a: i, b: bLo })
        for (let j = bLo; j < tailB; j++) out.push({ kind: "added", a: tailA, b: j })
      } else {
        const [x, y, u, v] = snake
        run(aLo, x, bLo, y)
        equal(x, u, y)
        run(u, tailA, v, tailB)
      }
    }
    equal(tailA, aHi, tailB)
  }

  /* Finds the middle snake of a[aLo,aHi) against b[bLo,bHi): returns [x, y, u, v] in absolute indices,
     the snake running from (x, y) to (u, v). */
  const middle = (aLo: number, aHi: number, bLo: number, bHi: number): [number, number, number, number] | undefined => {
    const n = aHi - aLo
    const m = bHi - bLo
    const delta = n - m
    const odd = (delta & 1) !== 0
    const dmax = Math.ceil((n + m) / 2)
    const off = max
    vf[off + 1] = 0
    vb[off + 1] = 0
    for (let d = 0; d <= dmax; d++) {
      for (let k = -d; k <= d; k += 2) {
        let x = k === -d || (k !== d && vf[off + k - 1] < vf[off + k + 1]) ? vf[off + k + 1] : vf[off + k - 1] + 1
        let y = x - k
        const x0 = x
        const y0 = y
        while (x < n && y < m && a[aLo + x] === b[bLo + y]) x++, y++
        vf[off + k] = x
        const c = delta - k
        if (odd && c >= -(d - 1) && c <= d - 1 && vf[off + k] + vb[off + c] >= n) {
          return [aLo + x0, bLo + y0, aLo + x, bLo + y]
        }
      }
      for (let c = -d; c <= d; c += 2) {
        let x = c === -d || (c !== d && vb[off + c - 1] < vb[off + c + 1]) ? vb[off + c + 1] : vb[off + c - 1] + 1
        let y = x - c
        const x0 = x
        const y0 = y
        while (x < n && y < m && a[aHi - 1 - x] === b[bHi - 1 - y]) x++, y++
        vb[off + c] = x
        const k = delta - c
        if (!odd && k >= -d && k <= d && vf[off + k] + vb[off + c] >= n) {
          return [aHi - x, bHi - y, aHi - x0, bHi - y0]
        }
      }
    }
    return undefined
  }

  run(0, a.length, 0, b.length)
  return out
}

/** Hashes two lists of strings to shared integer ids. */
function hash(a: string[], b: string[]): [Int32Array, Int32Array] {
  const ids = new Map<string, number>()
  const id = (s: string) => {
    let v = ids.get(s)
    if (v === undefined) ids.set(s, (v = ids.size))
    return v
  }
  return [Int32Array.from(a, id), Int32Array.from(b, id)]
}

const splitLines = (text: string) => {
  if (!text) return []
  const lines = text.replace(/\r\n?/g, "\n").split("\n")
  if (lines[lines.length - 1] === "") lines.pop()
  return lines
}

/** A line-level diff of two texts, as diff lines in order (removals before additions in each change). */
function diffLines(before: string, after: string): DiffLine[] {
  const a = splitLines(before)
  const b = splitLines(after)
  const [ha, hb] = hash(a, b)
  const ops = myers(ha, hb)
  const out: DiffLine[] = []
  let removed: DiffLine[] = []
  let added: DiffLine[] = []
  const flush = () => {
    if (removed.length || added.length) out.push(...removed, ...added)
    removed = []
    added = []
  }
  for (const op of ops) {
    if (op.kind === "context") {
      flush()
      out.push({ kind: "context", text: a[op.a], old: op.a + 1, new: op.b + 1 })
    } else if (op.kind === "removed") removed.push({ kind: "removed", text: a[op.a], old: op.a + 1 })
    else added.push({ kind: "added", text: b[op.b], new: op.b + 1 })
  }
  flush()
  return out
}

/* ---------- Words ---------- */

const wordPattern = /[A-Za-z0-9_$]+|\s+|[^A-Za-z0-9_$\s]/g

/** Ranges that changed between two lines, or undefined when they share too little to be worth marking. */
function diffWords(before: string, after: string): { old: [number, number][]; new: [number, number][] } | undefined {
  if (before === after) return { old: [], new: [] }
  const ta = before.match(wordPattern) ?? []
  const tb = after.match(wordPattern) ?? []
  if (ta.length * tb.length > 250_000) return undefined
  const [ha, hb] = hash(ta, tb)
  const ops = myers(ha, hb)
  const starts = (tokens: string[]) => {
    const at = new Int32Array(tokens.length + 1)
    for (let i = 0; i < tokens.length; i++) at[i + 1] = at[i] + tokens[i].length
    return at
  }
  const sa = starts(ta)
  const sb = starts(tb)
  const old: [number, number][] = []
  const nu: [number, number][] = []
  let same = 0
  const push = (list: [number, number][], from: number, to: number) => {
    const last = list[list.length - 1]
    if (last && last[1] === from) last[1] = to
    else list.push([from, to])
  }
  for (const op of ops) {
    if (op.kind === "context") same += ta[op.a].trim() ? ta[op.a].length : 0
    else if (op.kind === "removed") push(old, sa[op.a], sa[op.a + 1])
    else push(nu, sb[op.b], sb[op.b + 1])
  }
  /* Lines that share less than 40% of their visible text are rewrites: the whole line says it. */
  const visible = Math.min(before.trim().length, after.trim().length) || 1
  if (same / visible < 0.4) return undefined
  /* Whitespace-only ranges at either end of a run read as noise; trim them. */
  const trim = (text: string, list: [number, number][]) =>
    list
      .map(([s, e]): [number, number] => {
        while (s < e && /\s/.test(text[s])) s++
        while (e > s && /\s/.test(text[e - 1])) e--
        return [s, e]
      })
      .filter(([s, e]) => e > s)
  return { old: trim(before, old), new: trim(after, nu) }
}

/** Pairs the removed and added lines of each change, in order, and marks the words that changed. */
function markWords(lines: DiffLine[]) {
  let i = 0
  while (i < lines.length) {
    if (lines[i].kind === "context") {
      i++
      continue
    }
    const removed: DiffLine[] = []
    const added: DiffLine[] = []
    while (i < lines.length && lines[i].kind === "removed") removed.push(lines[i++])
    while (i < lines.length && lines[i].kind === "added") added.push(lines[i++])
    const pairs = Math.min(removed.length, added.length)
    for (let p = 0; p < pairs; p++) {
      const words = diffWords(removed[p].text, added[p].text)
      if (!words) continue
      removed[p].words = words.old
      added[p].words = words.new
    }
  }
}

/* ---------- Patch ---------- */

type ParsedHunk = { oldStart: number; oldLines: number; newStart: number; newLines: number; section: string; lines: DiffLine[] }

/* Whether a hunk has all the lines its header promised. */
const done = (h: ParsedHunk, o: number, n: number) =>
  o >= h.oldStart + h.oldLines + (h.oldLines ? 0 : 1) && n >= h.newStart + h.newLines + (h.newLines ? 0 : 1)

/** Reads a unified diff. Only the first file in it is used. */
function parsePatch(patch: string): { filename?: string; hunks: ParsedHunk[] } {
  const hunks: ParsedHunk[] = []
  let filename: string | undefined
  let current: ParsedHunk | undefined
  let o = 0
  let n = 0
  let files = 0
  for (const raw of patch.replace(/\r\n?/g, "\n").split("\n")) {
    if (raw.startsWith("diff --git ")) {
      if (++files > 1) break
      continue
    }
    if (!current || done(current, o, n)) {
      if (raw.startsWith("+++ ")) {
        const name = raw.slice(4).split("\t")[0].trim()
        if (name !== "/dev/null") filename = name.replace(/^b\//, "")
        continue
      }
      if (raw.startsWith("--- ")) {
        const name = raw.slice(4).split("\t")[0].trim()
        if (!filename && name !== "/dev/null") filename = name.replace(/^a\//, "")
        continue
      }
    }
    const head = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@ ?(.*)$/.exec(raw)
    if (head) {
      current = {
        oldStart: Number(head[1]),
        oldLines: head[2] === undefined ? 1 : Number(head[2]),
        newStart: Number(head[3]),
        newLines: head[4] === undefined ? 1 : Number(head[4]),
        section: head[5].trim(),
        lines: [],
      }
      /* An empty side starts at 0; its first real line is the next one. */
      o = current.oldLines === 0 ? current.oldStart + 1 : current.oldStart
      n = current.newLines === 0 ? current.newStart + 1 : current.newStart
      hunks.push(current)
      continue
    }
    if (!current || raw.startsWith("\\")) continue
    const sign = raw[0]
    const text = raw.slice(1)
    if (sign === "+") current.lines.push({ kind: "added", text, new: n++ })
    else if (sign === "-") current.lines.push({ kind: "removed", text, old: o++ })
    else if (sign === " " || raw === "") {
      if (raw === "" && done(current, o, n)) continue
      current.lines.push({ kind: "context", text, old: o++, new: n++ })
    }
  }
  /* Removals before additions inside each change, as in a computed diff. */
  for (const hunk of hunks) {
    const sorted: DiffLine[] = []
    let removed: DiffLine[] = []
    let added: DiffLine[] = []
    for (const line of hunk.lines) {
      if (line.kind === "context") sorted.push(...removed, ...added, line), (removed = []), (added = [])
      else (line.kind === "removed" ? removed : added).push(line)
    }
    sorted.push(...removed, ...added)
    hunk.lines = sorted
  }
  return { filename, hunks }
}

/* ---------- Model ---------- */

const rangeOf = (h: { oldStart: number; oldLines: number; newStart: number; newLines: number }) =>
  `@@ -${h.oldStart},${h.oldLines} +${h.newStart},${h.newLines} @@`

/* Like git's default function name: the nearest line above that starts at column 0 with a word. */
function sectionBefore(lines: DiffLine[], index: number) {
  for (let i = index - 1, seen = 0; i >= 0 && seen < 400; i--, seen++) {
    const text = lines[i].text
    if (/^[A-Za-z_$@]/.test(text) && !/^(import|from|\/\/|\/\*|\})/.test(text)) return text.replace(/\s*\{\s*$/, "").trim().slice(0, 80)
  }
  return ""
}

type BuildOptions = {
  before?: string
  after?: string
  patch?: string
  /** Unchanged lines kept around each change. Defaults to 3. */
  context?: number
  /** Marks the words that changed inside paired lines. Defaults to true. */
  words?: boolean
}

function hunkOf(index: number, lines: DiffLine[], section: string): DiffHunk {
  let oldStart = 0
  let newStart = 0
  let oldLines = 0
  let newLines = 0
  let additions = 0
  let deletions = 0
  for (const line of lines) {
    if (line.old !== undefined) (oldStart ||= line.old), oldLines++
    if (line.new !== undefined) (newStart ||= line.new), newLines++
    if (line.kind === "added") additions++
    if (line.kind === "removed") deletions++
  }
  /* An empty side points at the line before it, as git writes it. */
  if (!oldLines) oldStart = Math.max(0, (lines.find((l) => l.new !== undefined)?.new ?? 1) - 1)
  if (!newLines) newStart = Math.max(0, (lines.find((l) => l.old !== undefined)?.old ?? 1) - 1)
  const h = { index, oldStart, oldLines, newStart, newLines }
  return { ...h, range: rangeOf(h), section, lines, additions, deletions }
}

/** Builds the hunks and gaps of a diff, from `before` and `after` or from a `patch`. */
function buildDiff(options: BuildOptions): DiffModel {
  const context = Math.max(0, Math.floor(options.context ?? 3))
  const words = options.words ?? true
  const hunks: DiffHunk[] = []
  const gaps: DiffGap[] = []
  const blocks: DiffBlock[] = []
  let filename: string | undefined

  if (options.patch !== undefined && options.before === undefined && options.after === undefined) {
    const parsed = parsePatch(options.patch)
    filename = parsed.filename
    let nextOld = 1
    parsed.hunks.forEach((p, index) => {
      if (words) markWords(p.lines)
      const hunk = hunkOf(index, p.lines, p.section)
      hunk.oldStart = p.oldStart
      hunk.newStart = p.newStart
      hunk.range = rangeOf(hunk)
      const hidden = p.oldStart - nextOld
      const gap = hidden > 0 ? { key: `g${index}`, count: hidden } : undefined
      if (gap) gaps.push(gap)
      hunks.push(hunk)
      blocks.push({ type: "hunk", hunk, gap })
      nextOld = p.oldStart + p.oldLines + (p.oldLines ? 0 : 1)
    })
  } else {
    const lines = diffLines(options.before ?? "", options.after ?? "")
    if (words) markWords(lines)
    /* Every changed line, then runs of them that sit within 2 × context (plus a little) of each other. */
    const changed: number[] = []
    lines.forEach((line, i) => line.kind !== "context" && changed.push(i))
    /* A fold shorter than this isn't worth a click: show those lines instead. */
    const minFold = 4
    const groups: [number, number][] = []
    for (const i of changed) {
      const last = groups[groups.length - 1]
      if (last && i - last[1] - 1 <= context * 2 + minFold - 1) last[1] = i
      else groups.push([i, i])
    }
    let cursor = 0
    const gapOf = (from: number, to: number, key: string): DiffGap | undefined => {
      if (to <= from) return undefined
      const gap = { key, count: to - from, lines: lines.slice(from, to) }
      gaps.push(gap)
      return gap
    }
    groups.forEach(([first, last], index) => {
      let start = Math.max(cursor, first - context)
      /* A leading run too short to fold joins the hunk. */
      if (start - cursor < minFold) start = cursor
      const end = Math.min(lines.length, last + context + 1)
      const gap = gapOf(cursor, start, `g${index}`)
      const hunk = hunkOf(index, lines.slice(start, end), sectionBefore(lines, start))
      hunks.push(hunk)
      blocks.push({ type: "hunk", hunk, gap })
      cursor = end
    })
    /* The rest of the file; a short tail joins the last hunk. */
    const rest = lines.length - cursor
    if (rest > 0) {
      const lastBlock = blocks[blocks.length - 1]
      if (lastBlock?.type === "hunk" && rest < minFold) {
        const merged = hunkOf(lastBlock.hunk.index, [...lastBlock.hunk.lines, ...lines.slice(cursor)], lastBlock.hunk.section)
        hunks[hunks.length - 1] = merged
        lastBlock.hunk = merged
      } else {
        const gap = gapOf(cursor, lines.length, `g${groups.length}`)
        if (gap) blocks.push({ type: "gap", gap })
      }
    }
  }
  let additions = 0
  let deletions = 0
  for (const h of hunks) (additions += h.additions), (deletions += h.deletions)
  return { blocks, hunks, gaps, additions, deletions, filename }
}

/** One row of the split view: the old line on the left, the new on the right. */
type SplitRow = { left?: DiffLine; right?: DiffLine }

/** Pairs lines for the split view: context on both sides, each removal beside the addition it became. */
function splitRows(lines: DiffLine[]): SplitRow[] {
  const rows: SplitRow[] = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (line.kind === "context") {
      rows.push({ left: line, right: line })
      i++
      continue
    }
    const removed: DiffLine[] = []
    const added: DiffLine[] = []
    while (i < lines.length && lines[i].kind === "removed") removed.push(lines[i++])
    while (i < lines.length && lines[i].kind === "added") added.push(lines[i++])
    for (let p = 0; p < Math.max(removed.length, added.length); p++) rows.push({ left: removed[p], right: added[p] })
  }
  return rows
}

export { buildDiff, BuildOptions, DiffBlock, DiffGap, DiffHunk, DiffLine, diffLines, DiffModel, diffWords, parsePatch, splitLines, SplitRow, splitRows }
// ---- inlined from registry/components/keyframery/core/diff-viewer-core.ts ----
type DiffView = "unified" | "split"
type DiffDecision = "accepted" | "rejected"

/* ---------- Text ---------- */

const extensions: Record<string, CodeBlockLanguage> = {
  ts: "ts", mts: "ts", cts: "ts", tsx: "tsx", js: "js", mjs: "js", cjs: "js", jsx: "jsx",
  json: "json", css: "css", html: "html", htm: "html", sh: "bash", bash: "bash", zsh: "bash",
}

/** The tokenizer for a file name, by its extension. */
function languageOf(filename: string | undefined): CodeBlockLanguage {
  const ext = filename?.split(".").pop()?.toLowerCase()
  return (ext && extensions[ext]) || "text"
}

/** A run of a line's text: its token kind for colour, and whether it is a word that changed. */
type DiffSegment = { text: string; kind?: CodeToken["kind"]; changed?: boolean }

/* Tokenizing is the costly part of drawing a line, so lines are cached by their text. */
const tokenCache = new Map<string, CodeToken[]>()
function tokensOf(text: string, language: CodeBlockLanguage): CodeToken[] {
  if (language === "text") return [{ text }]
  const key = `${language}\u0000${text}`
  let tokens = tokenCache.get(key)
  if (!tokens) {
    /* A line inside a block comment can't know it is one on its own; its leading star says so. */
    const comment = /^(ts|tsx|js|jsx|css)$/.test(language) && /^\s*(\*|\/\*|\/\/)/.test(text)
    tokens = comment ? [{ text, kind: "comment" }] : (tokenize(text, language)[0] ?? [])
    if (tokenCache.size > 8000) tokenCache.clear()
    tokenCache.set(key, tokens)
  }
  return tokens
}

/** Splits a line into coloured segments, cut again where a changed word starts or ends. */
function segmentsOf(line: DiffLine, language: CodeBlockLanguage, words = true): DiffSegment[] {
  const tokens = tokensOf(line.text, language)
  const ranges = words ? line.words : undefined
  if (!ranges?.length) return tokens
  const out: DiffSegment[] = []
  let at = 0
  for (const token of tokens) {
    const end = at + token.text.length
    let from = at
    for (const [s, e] of ranges) {
      if (e <= from || s >= end) continue
      if (s > from) out.push({ text: line.text.slice(from, s), kind: token.kind })
      const stop = Math.min(e, end)
      out.push({ text: line.text.slice(Math.max(s, from), stop), kind: token.kind, changed: true })
      from = stop
    }
    if (from < end) out.push({ text: line.text.slice(from, end), kind: token.kind })
    at = end
  }
  /* Neighbouring changed segments become one, so the highlight is one shape. */
  return out
}

/* ---------- Options and state ---------- */

type DiffViewerOptions = {
  /** The file before the change. With `after`, the diff is computed here. */
  before?: string
  /** The file after the change. Also what the copy button copies. */
  after?: string
  /** A unified diff (`git diff`), used when `before` and `after` are left out. */
  patch?: string
  /** The file name in the header. Read from the patch when left out. */
  filename?: string
  /** Which tokenizer colours the code. Defaults to one guessed from the file name. */
  language?: CodeBlockLanguage
  /** "unified" or "split", controlled. */
  view?: DiffView
  /** The view at first, when uncontrolled. Defaults to "unified". */
  defaultView?: DiffView
  /** Runs when the view wants to change. */
  onViewChange?: (view: DiffView) => void
  /** Below this width (px) the split view shows as unified. Defaults to 640. */
  splitMinWidth?: number
  /** Unchanged lines kept around each change. Defaults to 3. */
  context?: number
  /** Marks the words that changed inside a changed line. Defaults to true. */
  wordDiff?: boolean
  /** Shows Accept and Reject on every hunk. Defaults to on when `onAccept` or `onReject` is given. */
  review?: boolean
  /** Called with the hunk's index (and the hunk) when the reviewer accepts it. */
  onAccept?: (index: number, hunk: DiffHunk) => void
  /** Called with the hunk's index (and the hunk) when the reviewer rejects it. */
  onReject?: (index: number, hunk: DiffHunk) => void
  /** Called with the hunk's index when the reviewer takes a decision back. */
  onUndo?: (index: number, hunk: DiffHunk) => void
  /** Called after the copy button copied the new text. */
  onCopy?: (text: string) => void
}

/** What an agent reads about each hunk. */
type DiffHunkSummary = { index: number; range: string; section: string; additions: number; deletions: number; decision: DiffDecision | "pending"; gap?: string }
/** What an agent reads about each fold. */
type DiffFoldSummary = { key: string; lines: number; expanded: boolean; expandable: boolean }

type DiffViewerState = {
  model: DiffModel
  filename: string
  language: CodeBlockLanguage
  /** The view asked for. */
  view: DiffView
  /** The view on screen: unified while narrow. */
  shown: DiffView
  narrow: boolean
  splitMinWidth: number
  wordDiff: boolean
  review: boolean
  /** Keys of the folds that are open. */
  expanded: string[]
  /** Decisions by hunk index. */
  decisions: Record<string, DiffDecision>
  /** The view changed since mount, so content arrives by the switch instead of cascading again. */
  switched: boolean
  copied: boolean
  /** What the copy button copies. */
  text: string
  additions: number
  deletions: number
  hunks: DiffHunkSummary[]
  folds: DiffFoldSummary[]
  /** One sentence for agents: the counts and every hunk with its decision. */
  summary: string
}

/* The diff is rebuilt only when its inputs change, so the hunks keep their identity and rows don't
   re-render for nothing. A few recent inputs are kept, for pages with more than one viewer. */
const models: { key: string; model: DiffModel }[] = []
function modelOf(options: DiffViewerOptions): DiffModel {
  const key = JSON.stringify([options.before, options.after, options.patch, options.context ?? 3, options.wordDiff ?? true])
  const hit = models.find((entry) => entry.key === key)
  if (hit) return hit.model
  const model = buildDiff({ before: options.before, after: options.after, patch: options.patch, context: options.context, words: options.wordDiff })
  models.unshift({ key, model })
  if (models.length > 6) models.pop()
  return model
}

const summaries = new WeakMap<DiffModel, Map<string, DiffHunkSummary[]>>()
function hunkSummaries(model: DiffModel, decisions: Record<string, DiffDecision>): DiffHunkSummary[] {
  const key = JSON.stringify(decisions)
  let byModel = summaries.get(model)
  if (!byModel) summaries.set(model, (byModel = new Map()))
  let list = byModel.get(key)
  if (!list) {
    list = model.blocks.flatMap((block) =>
      block.type === "hunk"
        ? [{
            index: block.hunk.index,
            range: block.hunk.range,
            section: block.hunk.section,
            additions: block.hunk.additions,
            deletions: block.hunk.deletions,
            decision: decisions[block.hunk.index] ?? "pending",
            gap: block.gap?.key,
          }]
        : [],
    )
    if (byModel.size > 32) byModel.clear()
    byModel.set(key, list)
  }
  return list
}

const foldCache = new WeakMap<DiffModel, Map<string, DiffFoldSummary[]>>()
function foldSummaries(model: DiffModel, expanded: string[]): DiffFoldSummary[] {
  const key = expanded.join(",")
  let byModel = foldCache.get(model)
  if (!byModel) foldCache.set(model, (byModel = new Map()))
  let list = byModel.get(key)
  if (!list) {
    list = model.gaps.map((gap) => ({ key: gap.key, lines: gap.count, expanded: expanded.includes(gap.key), expandable: !!gap.lines }))
    if (byModel.size > 32) byModel.clear()
    byModel.set(key, list)
  }
  return list
}

const summaryOf = (filename: string, model: DiffModel, hunks: DiffHunkSummary[]) =>
  `${filename || "File"}: +${model.additions} −${model.deletions} in ${hunks.length} ${hunks.length === 1 ? "change" : "changes"}. ` +
  hunks.map((h) => `${h.index + 1}. ${h.range}${h.section ? ` ${h.section}` : ""} (+${h.additions} −${h.deletions}, ${h.decision})`).join("; ")

const fromOptionsCoreDiffViewerCore = (options: DiffViewerOptions) => {
  const model = modelOf(options)
  const filename = options.filename ?? model.filename ?? ""
  return {
    model,
    filename,
    language: options.language ?? languageOf(filename),
    splitMinWidth: options.splitMinWidth ?? 640,
    wordDiff: options.wordDiff ?? true,
    review: options.review ?? !!(options.onAccept || options.onReject),
    text: options.after ?? options.patch ?? "",
    additions: model.additions,
    deletions: model.deletions,
  }
}

const diffViewer = definePrimitive({
  name: "diff-viewer",
  options: {
    before: "string",
    after: "string",
    patch: "string",
    filename: "string",
    language: "string",
    view: "string",
    defaultView: "string",
    onViewChange: "callback",
    splitMinWidth: "number",
    context: "number",
    wordDiff: "boolean",
    review: "boolean",
    onAccept: "callback",
    onReject: "callback",
    onUndo: "callback",
    onCopy: "callback",
  },
  controlled: ["filename", "view", "summary", "additions", "deletions", "hunks", "folds", "expanded"],
  state: (options: DiffViewerOptions): DiffViewerState => {
    const base = fromOptionsCoreDiffViewerCore(options)
    const view = options.view ?? options.defaultView ?? "unified"
    return {
      ...base,
      view,
      shown: view,
      narrow: false,
      expanded: [],
      decisions: {},
      switched: false,
      copied: false,
      hunks: hunkSummaries(base.model, {}),
      folds: foldSummaries(base.model, []),
      summary: summaryOf(base.filename, base.model, hunkSummaries(base.model, {})),
    }
  },
  sync: (options) => ({ ...fromOptionsCoreDiffViewerCore(options), ...(options.view === undefined ? {} : { view: options.view }) }),
  api: (context) => {
    const { store } = context
    const change = createChange(context)
    let timer: ReturnType<typeof setTimeout> | undefined
    context.onDestroy(() => clearTimeout(timer))

    /* Keep what follows from the rest current: the view on screen, the summaries, and a fresh start
       (folds closed, decisions cleared) when the diff itself changes. */
    let seen = { model: store.get().model, view: store.get().view, narrow: store.get().narrow, expanded: store.get().expanded, decisions: store.get().decisions, filename: store.get().filename }
    context.onDestroy(
      store.subscribe(() => {
        const s = store.get()
        if (s.model === seen.model && s.view === seen.view && s.narrow === seen.narrow && s.expanded === seen.expanded && s.decisions === seen.decisions && s.filename === seen.filename) return
        const fresh = s.model !== seen.model
        const expanded = fresh ? [] : s.expanded
        const decisions = fresh ? {} : s.decisions
        const shown: DiffView = s.narrow ? "unified" : s.view
        const switched = s.switched || (shown !== s.shown && !fresh)
        seen = { model: s.model, view: s.view, narrow: s.narrow, expanded, decisions, filename: s.filename }
        const hunks = hunkSummaries(s.model, decisions)
        store.set({
          expanded,
          decisions,
          shown,
          switched: fresh ? false : switched,
          hunks,
          folds: foldSummaries(s.model, expanded),
          summary: summaryOf(s.filename, s.model, hunks),
          ...(fresh ? { copied: false } : {}),
        })
      }),
    )

    const hunk = (index: number) => store.get().model.hunks[index]
    const decide = (index: number, decision: DiffDecision | undefined) => {
      const h = hunk(index)
      if (!h) return false
      const decisions = { ...store.get().decisions }
      if (decision) decisions[index] = decision
      else delete decisions[index]
      store.set({ decisions })
      announce(decision ? `Change ${index + 1} ${decision}` : `Change ${index + 1} back to pending`)
      const options = context.options()
      if (decision === "accepted") options.onAccept?.(index, h)
      else if (decision === "rejected") options.onReject?.(index, h)
      else options.onUndo?.(index, h)
      return true
    }

    const write = async (text: string) => {
      try {
        await navigator.clipboard.writeText(text)
      } catch {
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

    const setView = (view: DiffView, event?: Event) => {
      if (view !== "unified" && view !== "split") throw new Error(`No view "${view}". Views: unified, split.`)
      if (view === store.get().view) return false
      return change("view", view, { reason: "item-press", event })
    }

    return {
      /** Shows "unified" or "split". */
      setView,
      /** Switches between unified and split. */
      toggleView: (event?: Event) => setView(store.get().view === "split" ? "unified" : "split", event),
      /** Opens a fold of unchanged lines, by its key ("g0", "g1", ...). */
      expandFold(key: string) {
        const s = store.get()
        const gap = s.model.gaps.find((g) => g.key === key)
        if (!gap) throw new Error(`No fold "${key}". Folds: ${s.model.gaps.map((g) => g.key).join(", ") || "none"}.`)
        if (!gap.lines || s.expanded.includes(key)) return false
        store.set({ expanded: [...s.expanded, key] })
        return true
      },
      /** Opens every fold that can be opened. */
      expandAll() {
        const s = store.get()
        const keys = s.model.gaps.filter((g) => g.lines && !s.expanded.includes(g.key)).map((g) => g.key)
        if (!keys.length) return false
        store.set({ expanded: [...s.expanded, ...keys] })
        return true
      },
      /** Closes every fold again. */
      collapseAll() {
        if (!store.get().expanded.length) return false
        store.set({ expanded: [] })
        return true
      },
      /** Accepts a hunk, by index. */
      accept: (index: number) => decide(index, "accepted"),
      /** Rejects a hunk, by index. */
      reject: (index: number) => decide(index, "rejected"),
      /** Takes a hunk's decision back. */
      undo: (index: number) => decide(index, undefined),
      /** Copies the new text (or the patch), shows "Copied" for two seconds and tells screen readers. */
      async copy() {
        const text = store.get().text
        await write(text)
        clearTimeout(timer)
        store.set({ copied: true })
        announce("Copied")
        context.options().onCopy?.(text)
        const el = context.element("copy")
        const speed = (el && parseFloat(getComputedStyle(el).getPropertyValue("--kf-speed"))) || 1
        timer = setTimeout(() => store.set({ copied: false }), 2000 * speed)
      },
    }
  },
  slots: (slot) => ({
    root: slot<{}, { view: DiffView; narrow: boolean; copied: boolean }>({
      state: (state) => ({ view: state.shown, narrow: state.narrow, copied: state.copied }),
      attrs: (state) => ({
        "data-view": state.shown,
        "data-narrow": state.narrow ? "" : undefined,
        "data-switched": state.switched ? "" : undefined,
        "data-copied": state.copied ? "" : undefined,
        "data-review": state.review ? "" : undefined,
      }),
      /* Falls back to unified while the viewer is narrower than `splitMinWidth`. */
      bind: (el, part) => {
        if (typeof ResizeObserver === "undefined") return
        const check = () => {
          const narrow = el.getBoundingClientRect().width < part.store.get().splitMinWidth
          if (narrow !== part.store.get().narrow) part.store.set({ narrow })
        }
        check()
        const observer = new ResizeObserver(check)
        observer.observe(el)
        return () => observer.disconnect()
      },
    }),
    header: slot({}),
    title: slot<{}, { filename: string }>({
      state: (state) => ({ filename: state.filename }),
    }),
    /* The +added and −removed counts. Read out as words. */
    stats: slot<{}, { additions: number; deletions: number }>({
      state: (state) => ({ additions: state.additions, deletions: state.deletions }),
      attrs: (state) => ({
        role: "img",
        "aria-label": `${state.additions} ${state.additions === 1 ? "addition" : "additions"}, ${state.deletions} ${state.deletions === 1 ? "deletion" : "deletions"}`,
      }),
    }),
    actions: slot({}),
    /* The unified / split switch: two pressed-state buttons in a group. */
    "view-switch": slot<{}, { view: DiffView; narrow: boolean }>({
      role: "group",
      state: (state) => ({ view: state.shown, narrow: state.narrow }),
      attrs: (state) => ({
        "aria-label": "View",
        "data-view": state.shown,
        "data-narrow": state.narrow ? "" : undefined,
      }),
    }),
    "view-option": slot<{ value: string }, { selected: boolean; disabled: boolean }>({
      props: { value: "string" },
      role: "button",
      focus: "native",
      state: (state, part) => ({ selected: state.shown === part.key, disabled: part.key === "split" && state.narrow }),
      attrs: (state, part) => ({
        type: "button",
        "aria-pressed": String(state.shown === part.key),
        "data-selected": state.shown === part.key ? "" : undefined,
        "data-value": part.key,
        "aria-disabled": part.key === "split" && state.narrow ? "true" : undefined,
        "data-disabled": part.key === "split" && state.narrow ? "" : undefined,
      }),
      press: ({ api, key, store }, event) => {
        if (key === "split" && store.get().narrow) return
        void api.setView(key as DiffView, event)
      },
    }),
    copy: slot<{}, { copied: boolean }>({
      role: "button",
      focus: "native",
      state: (state) => ({ copied: state.copied }),
      attrs: (state) => ({
        type: "button",
        "aria-label": state.copied ? "Copied" : "Copy new version",
        "data-copied": state.copied ? "" : undefined,
      }),
      press: ({ api }) => void api.copy(),
    }),
    /* The scrolling body. Renders every block of the diff unless given children. */
    content: slot<{}, { model: DiffModel; view: DiffView; expanded: string[]; review: boolean; language: CodeBlockLanguage; wordDiff: boolean }>({
      state: (state) => ({
        model: state.model,
        view: state.shown,
        expanded: state.expanded,
        review: state.review,
        language: state.language,
        wordDiff: state.wordDiff,
      }),
      attrs: (state) => ({
        role: "region",
        tabindex: "0",
        dir: "ltr",
        "aria-label": state.filename ? `Changes to ${state.filename}` : "Changes",
        "data-view": state.shown,
      }),
    }),
    /* One hunk's lines. `--diff-hunk-index` gives its place, for a cascade. */
    hunk: slot<{ value: string }, { decision: DiffDecision | undefined; index: number }>({
      props: { value: "string" },
      state: (state, part) => ({ decision: state.decisions[part.key], index: Number(part.key) }),
      attrs: (state, part) => ({
        role: "group",
        "aria-label": `Change ${Number(part.key) + 1} of ${state.model.hunks.length}`,
        "data-decision": state.decisions[part.key],
        "data-hunk": part.key,
        style: css({ "--diff-hunk-index": Math.min(Number(part.key), 12) }),
      }),
    }),
    /* The row above a hunk: its fold, its range and the review actions. */
    "hunk-header": slot<{ value: string }, { hunk: DiffHunk | undefined; decision: DiffDecision | undefined; review: boolean }>({
      props: { value: "string" },
      state: (state, part) => ({ hunk: state.model.hunks[Number(part.key)], decision: state.decisions[part.key], review: state.review }),
      attrs: (state, part) => ({
        "data-decision": state.decisions[part.key],
        "data-hunk": part.key,
        style: css({ "--diff-hunk-index": Math.min(Number(part.key), 12) }),
      }),
    }),
    /* A folded run after the last hunk. */
    gap: slot<{ value: string }, { lines: number }>({
      props: { value: "string" },
      state: (state, part) => ({ lines: state.model.gaps.find((g) => g.key === part.key)?.count ?? 0 }),
      attrs: (state) => ({ style: css({ "--diff-hunk-index": Math.min(state.model.hunks.length, 12) }) }),
    }),
    /* The button that opens a fold. Disabled when its lines aren't known (a patch). */
    fold: slot<{ value: string }, { lines: number; expandable: boolean }>({
      props: { value: "string" },
      role: "button",
      focus: "native",
      state: (state, part) => {
        const gap = state.model.gaps.find((g) => g.key === part.key)
        return { lines: gap?.count ?? 0, expandable: !!gap?.lines }
      },
      attrs: (state, part) => {
        const gap = state.model.gaps.find((g) => g.key === part.key)
        return {
          type: "button",
          "aria-expanded": "false",
          "aria-label": `Show ${gap?.count ?? 0} unchanged ${gap?.count === 1 ? "line" : "lines"}`,
          "aria-disabled": gap?.lines ? undefined : "true",
          "data-disabled": gap?.lines ? undefined : "",
          "data-fold": part.key,
        }
      },
      press: ({ api, key }) => void api.expandFold(key),
    }),
    /* A fold's lines once opened. */
    expanded: slot<{ value: string }, {}>({
      props: { value: "string" },
      attrs: (_state, part) => ({ "data-fold": part.key }),
    }),
    accept: slot<{ value: string }, { decision: DiffDecision | undefined }>({
      props: { value: "string" },
      role: "button",
      focus: "native",
      present: (state, part) => state.review && !state.decisions[part.key],
      state: (state, part) => ({ decision: state.decisions[part.key] }),
      attrs: (_state, part) => ({ type: "button", "aria-label": `Accept change ${Number(part.key) + 1}` }),
      press: ({ api, key }) => void api.accept(Number(key)),
    }),
    reject: slot<{ value: string }, { decision: DiffDecision | undefined }>({
      props: { value: "string" },
      role: "button",
      focus: "native",
      present: (state, part) => state.review && !state.decisions[part.key],
      state: (state, part) => ({ decision: state.decisions[part.key] }),
      attrs: (_state, part) => ({ type: "button", "aria-label": `Reject change ${Number(part.key) + 1}` }),
      press: ({ api, key }) => void api.reject(Number(key)),
    }),
    /* The decision, once taken: "Accepted" or "Rejected". */
    status: slot<{ value: string }, { decision: DiffDecision | undefined }>({
      props: { value: "string" },
      present: (state, part) => state.review && !!state.decisions[part.key],
      state: (state, part) => ({ decision: state.decisions[part.key] }),
      attrs: (state, part) => ({ "data-decision": state.decisions[part.key] }),
    }),
    undo: slot<{ value: string }, { decision: DiffDecision | undefined }>({
      props: { value: "string" },
      role: "button",
      focus: "native",
      present: (state, part) => state.review && !!state.decisions[part.key],
      state: (state, part) => ({ decision: state.decisions[part.key] }),
      attrs: (_state, part) => ({ type: "button", "aria-label": `Undo decision on change ${Number(part.key) + 1}` }),
      press: ({ api, key }) => void api.undo(Number(key)),
    }),
  }),
  /* Agents read the file, the counts, the hunks and the folds, and change only what is shown.
     Accepting or rejecting an edit stays with the person reviewing it. */
  agent: { actions: ["setView", "toggleView", "expandFold", "expandAll", "collapseAll"] },
})

export { DiffDecision, DiffFoldSummary, DiffHunkSummary, DiffSegment, DiffView, diffViewer, DiffViewerOptions, DiffViewerState, languageOf, segmentsOf }
// ---- inlined from registry/components/keyframery/primitives/diff-viewer.tsx ----
const parts = createParts(diffViewer, { root: "div", header: "div", title: "div", actions: "div" })

type ClassName<S> = string | ((state: S) => string | undefined) | undefined
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesDiffViewer<S>(base: string, className: ClassName<S>) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const keyframes = [
  "@keyframes kf-diff-in{from{opacity:0;translate:0 calc(10px*var(--kf-flourish,1));filter:blur(calc(4px*var(--kf-flourish,1)))}}",
  "@keyframes kf-diff-view{from{opacity:0;translate:var(--diff-from,0) 0;filter:blur(calc(3px*var(--kf-flourish,1)))}}",
  "@keyframes kf-diff-tick{from{stroke-dashoffset:1}}",
].join("")

/* Hunks (and the row above each) rise in on mount, a beat apart. Not again after a view switch:
   then the whole body arrives by the switch. */
const cascade = cn(
  "animate-[kf-diff-in_calc(480ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-spring)_both]",
  "[animation-delay:calc(var(--diff-hunk-index,0)*calc(70ms*var(--kf-speed,1))*var(--kf-flourish,1)+calc(80ms*var(--kf-speed,1))*var(--kf-flourish,1))]",
  "group-data-switched/diff-viewer:animate-none motion-reduce:animate-none!",
)

function DiffViewerPrimitivesDiffViewer({ className, ...props }: React.ComponentProps<typeof parts.Root>) {
  return (
    <>
      <style href="kf-diff-viewer" precedence="default">
        {keyframes}
      </style>
      <parts.Root className={withClassPrimitivesDiffViewer("group/diff-viewer relative", className)} {...props} />
    </>
  )
}

const DiffViewerHeaderPrimitivesDiffViewer = parts.Header
const DiffViewerTitlePrimitivesDiffViewer = parts.Title
const DiffViewerActionsPrimitivesDiffViewer = parts.Actions

/* ---------- Counts ---------- */

/* Each digit is a column of 0 to 9; the count rolls up to its value on mount and when it changes. */
function Roll({ value }: { value: number }) {
  return (
    <span aria-hidden className="inline-flex h-[1em] overflow-hidden leading-none tabular-nums">
      {String(value)
        .split("")
        .map((c, i, all) => (
          <span
            key={all.length - i}
            style={{ "--d": Number(c) } as React.CSSProperties}
            className={cn(
              "flex flex-col [translate:0_calc(var(--d)*-1em)] starting:[translate:0_0]",
              "transition-[translate] duration-[calc(720ms*var(--kf-speed,1)*var(--kf-flourish,1))] ease-spring",
              "delay-[calc((180ms+var(--diff-roll-i,0)*40ms)*var(--kf-speed,1)*var(--kf-flourish,1))] motion-reduce:transition-none",
            )}
          >
            {Array.from({ length: 10 }, (_, d) => (
              <span key={d} className="h-[1em]">
                {d}
              </span>
            ))}
          </span>
        ))}
    </span>
  )
}

function DiffViewerStatsPrimitivesDiffViewer({ className, children, ...props }: PartProps<"div", StateOf<typeof diffViewer, "stats">>) {
  return usePart(
    diffViewer,
    "stats",
    {},
    {
      ...props,
      className: withClassPrimitivesDiffViewer("inline-flex items-center", className),
      children:
        children ??
        ((state) => (
          <>
            <span data-slot="diff-viewer-additions" className="inline-flex items-center">
              +<Roll value={state.additions} />
            </span>
            <span data-slot="diff-viewer-deletions" className="inline-flex items-center [--diff-roll-i:1]">
              −<Roll value={state.deletions} />
            </span>
          </>
        )),
    },
    "div",
  )
}

/* ---------- View switch ---------- */

/* The key slides between the two halves. Its surface follows the text colour; restyle it with before:. */
function DiffViewerViewSwitchPrimitivesDiffViewer({ className, children, ...props }: PartProps<"div", StateOf<typeof diffViewer, "view-switch">>) {
  return usePart(
    diffViewer,
    "view-switch",
    {},
    {
      ...props,
      className: withClassPrimitivesDiffViewer(
        cn(
          "relative isolate grid grid-cols-2",
          "before:pointer-events-none before:absolute before:inset-y-0 before:start-0 before:-z-10 before:w-1/2 before:content-['']",
          "before:bg-[color-mix(in_oklch,currentColor_9%,transparent)]",
          "before:transition-[translate] before:duration-[calc(320ms*var(--kf-speed,1))] before:ease-spring motion-reduce:before:transition-none",
          "data-[view=split]:before:translate-x-full rtl:data-[view=split]:before:-translate-x-full",
        ),
        className,
      ),
      children:
        children ??
        (() => (
          <>
            <DiffViewerViewOption value="unified" />
            <DiffViewerViewOption value="split" />
          </>
        )),
    },
    "div",
  )
}

function DiffViewerViewOption({
  value,
  className,
  children,
  ...props
}: { value: DiffView } & Omit<PartProps<"button", StateOf<typeof diffViewer, "view-option">>, "value">) {
  return usePart(
    diffViewer,
    "view-option",
    { value },
    {
      ...props,
      className: withClassPrimitivesDiffViewer(
        "transition-[color,scale] duration-[calc(200ms*var(--kf-speed,1))] ease-pop active:scale-[calc(1-0.05*var(--kf-flourish,1))] motion-reduce:transition-none",
        className,
      ),
      children: children ?? (value === "split" ? "Split" : "Unified"),
    },
    "button",
  )
}

/* ---------- Copy ---------- */

function CopyIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <rect x="5.25" y="5.25" width="8" height="8" rx="2" />
      <path d="M10.75 5.25V4.5a1.75 1.75 0 0 0-1.75-1.75H4.5A1.75 1.75 0 0 0 2.75 4.5V9c0 .97.78 1.75 1.75 1.75h.75" />
    </svg>
  )
}

const swapIn = "transition-[opacity,scale,filter] duration-[calc(420ms*var(--kf-speed,1))] ease-pop motion-reduce:transition-none!"
const swapOut = "transition-[opacity,scale,filter] duration-[calc(160ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none!"

function DiffViewerCopyButtonPrimitivesDiffViewer({ className, children, ...props }: PartProps<"button", StateOf<typeof diffViewer, "copy">>) {
  return usePart(
    diffViewer,
    "copy",
    {},
    {
      ...props,
      className: withClassPrimitivesDiffViewer(
        "relative transition-[scale] duration-[calc(260ms*var(--kf-speed,1))] ease-pop active:scale-[calc(1-0.08*var(--kf-flourish,1))] active:duration-[calc(90ms*var(--kf-speed,1))] motion-reduce:transition-none!",
        className,
      ),
      children:
        children ??
        ((state) => (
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
                  className="[stroke-dasharray:1] animate-[kf-diff-tick_calc(300ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)_calc(80ms*var(--kf-speed,1)*var(--kf-flourish,1))_backwards] motion-reduce:animate-none"
                />
              )}
            </svg>
          </span>
        )),
    },
    "button",
  )
}

/* ---------- Lines ---------- */

const signs = { added: "+", removed: "−", context: " " } as const
const spoken = { added: "Added: ", removed: "Removed: ", context: "" } as const

/* A line's text, cut into coloured tokens; changed words carry `data-changed`. */
const LineText = React.memo(function LineText({ line, language, words }: { line: DiffLine; language: CodeBlockLanguage; words: boolean }) {
  const segments = segmentsOf(line, language, words)
  return (
    <span data-slot="diff-viewer-line-content">
      {spoken[line.kind] && <span className="sr-only">{spoken[line.kind]}</span>}
      {segments.length === 0 || (segments.length === 1 && segments[0].text === "")
        ? "​"
        : segments.map((segment, i) => (
            <span key={i} data-token={segment.kind} data-changed={segment.changed ? "" : undefined}>
              {segment.text}
            </span>
          ))}
    </span>
  )
})

const firstPaint = 240

type LinesProps = { lines: DiffLine[]; view: DiffView; language: CodeBlockLanguage; words: boolean }

/* The rows of one hunk or fold, in either view. Memoised: they re-render only when their lines,
   the view, the language or word marking change. */
const DiffViewerLines = React.memo(function DiffViewerLines({ lines: all, view, language, words }: LinesProps) {
  /* A very long run (a rewritten file) paints its first rows at once and the rest in a transition,
     which React renders in slices, so the page never stops answering. */
  const [ready, setReady] = React.useState<DiffLine[] | null>(all.length > firstPaint ? null : all)
  React.useEffect(() => {
    if (ready !== all) React.startTransition(() => setReady(all))
  }, [all, ready])
  const lines = ready === all ? all : all.slice(0, firstPaint)
  const rows: React.ReactNode[] =
    view === "split"
      ? splitOf(lines).map((row, i) => <SplitLine key={i} row={row} language={language} words={words} />)
      : lines.map((line, i) => <UnifiedLine key={i} line={line} language={language} words={words} />)
  if (rows.length <= chunk * 2) return rows
  /* Long runs go in chunks the browser skips styling and laying out while they are off screen. */
  const chunks: React.ReactNode[] = []
  for (let i = 0; i < rows.length; i += chunk)
    chunks.push(
      <div key={i} data-slot="diff-viewer-chunk" className="[content-visibility:auto] [contain-intrinsic-size:auto_calc(64*1.7em)]">
        {rows.slice(i, i + chunk)}
      </div>,
    )
  return chunks
})

const chunk = 64

const UnifiedLine = React.memo(function UnifiedLine({ line, language, words }: { line: DiffLine; language: CodeBlockLanguage; words: boolean }) {
  return (
    <div data-slot="diff-viewer-line" data-kind={line.kind}>
      <span data-slot="diff-viewer-line-number" data-side="old" aria-hidden>
        {line.old}
      </span>
      <span data-slot="diff-viewer-line-number" data-side="new" aria-hidden>
        {line.new}
      </span>
      <span data-slot="diff-viewer-line-sign" aria-hidden>
        {signs[line.kind]}
      </span>
      <LineText line={line} language={language} words={words} />
    </div>
  )
})

const splitCache = new WeakMap<DiffLine[], SplitRow[]>()
function splitOf(lines: DiffLine[]) {
  let rows = splitCache.get(lines)
  if (!rows) splitCache.set(lines, (rows = splitRows(lines)))
  return rows
}

function SplitCell({ line, side, language, words }: { line?: DiffLine; side: "old" | "new"; language: CodeBlockLanguage; words: boolean }) {
  return (
    <div data-slot="diff-viewer-cell" data-side={side} data-kind={line ? line.kind : "empty"}>
      <span data-slot="diff-viewer-line-number" data-side={side} aria-hidden>
        {line ? (side === "old" ? line.old : line.new) : null}
      </span>
      <span data-slot="diff-viewer-line-sign" aria-hidden>
        {line ? signs[line.kind] : null}
      </span>
      {line ? <LineText line={line} language={language} words={words} /> : <span data-slot="diff-viewer-line-content" />}
    </div>
  )
}

const SplitLine = React.memo(function SplitLine({ row, language, words }: { row: SplitRow; language: CodeBlockLanguage; words: boolean }) {
  return (
    <div data-slot="diff-viewer-row">
      <SplitCell line={row.left} side="old" language={language} words={words} />
      <SplitCell line={row.right} side="new" language={language} words={words} />
    </div>
  )
})

/* ---------- Hunks and folds ---------- */

function DiffViewerHunk({ value, className, ...props }: { value: string } & Omit<PartProps<"div", StateOf<typeof diffViewer, "hunk">>, "value">) {
  return usePart(
    diffViewer,
    "hunk",
    { value },
    {
      ...props,
      className: withClassPrimitivesDiffViewer(cn("relative transition-[opacity,filter] duration-[calc(240ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none", cascade), className),
    },
    "div",
  )
}

function DiffViewerHunkHeader({ value, className, ...props }: { value: string } & Omit<PartProps<"div", StateOf<typeof diffViewer, "hunk-header">>, "value">) {
  return usePart(diffViewer, "hunk-header", { value }, { ...props, className: withClassPrimitivesDiffViewer(cascade, className) }, "div")
}

function DiffViewerGap({ value, className, ...props }: { value: string } & Omit<PartProps<"div", StateOf<typeof diffViewer, "gap">>, "value">) {
  return usePart(diffViewer, "gap", { value }, { ...props, className: withClassPrimitivesDiffViewer(cascade, className) }, "div")
}

function UnfoldIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M5 5.5 8 2.5l3 3M5 10.5l3 3 3-3M8 2.5v4M8 13.5v-4" />
    </svg>
  )
}

function DiffViewerFold({ value, className, children, ...props }: { value: string } & Omit<PartProps<"button", StateOf<typeof diffViewer, "fold">>, "value">) {
  return usePart(
    diffViewer,
    "fold",
    { value },
    {
      ...props,
      className: withClassPrimitivesDiffViewer(
        cn(
          "transition-[color,background-color,scale] duration-[calc(160ms*var(--kf-speed,1))] ease-house active:scale-[calc(1-0.015*var(--kf-flourish,1))] motion-reduce:transition-none",
          "[&_svg]:transition-[translate,scale] [&_svg]:duration-[calc(260ms*var(--kf-speed,1))] [&_svg]:ease-pop hover:[&_svg]:scale-[calc(1+0.12*var(--kf-flourish,1))]",
        ),
        className,
      ),
      children:
        children ??
        ((state) => (
          <>
            <UnfoldIcon />
            <span>
              {state.lines} <span data-slot="diff-viewer-fold-word">unchanged </span>
              {state.lines === 1 ? "line" : "lines"}
            </span>
          </>
        )),
    },
    "button",
  )
}

/* An opened fold: grows from the fold row's height (`--diff-fold-height`) to its lines, which fade in. */
function DiffViewerExpanded({ value, className, children, ...props }: { value: string } & Omit<PartProps<"div", StateOf<typeof diffViewer, "expanded">>, "value">) {
  return usePart(
    diffViewer,
    "expanded",
    { value },
    {
      ...props,
      className: withClassPrimitivesDiffViewer(
        cn(
          "grid grid-rows-[1fr] starting:grid-rows-[0fr] starting:min-h-[var(--diff-fold-height,2rem)]",
          "transition-[grid-template-rows,min-height] duration-[calc(380ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none",
        ),
        className,
      ),
      children: (state) => (
        <div
          data-slot="diff-viewer-expanded-lines"
          className="min-h-0 overflow-hidden opacity-100 transition-opacity delay-[calc(60ms*var(--kf-speed,1))] duration-[calc(320ms*var(--kf-speed,1))] ease-house starting:opacity-0 motion-reduce:transition-none"
        >
          {typeof children === "function" ? children(state) : children}
        </div>
      ),
    },
    "div",
  )
}

/* ---------- Review ---------- */

const press =
  "transition-[color,background-color,box-shadow,scale] duration-[calc(160ms*var(--kf-speed,1))] ease-pop active:scale-[calc(1-0.05*var(--kf-flourish,1))] motion-reduce:transition-none"
const arrive = cn(
  "transition-[opacity,translate] duration-[calc(300ms*var(--kf-speed,1))] ease-spring motion-reduce:transition-none",
  "starting:opacity-0 starting:translate-y-[calc(4px+4px*var(--kf-flourish,1))]",
)

function DiffViewerAccept({ value, className, children, ...props }: { value: string } & Omit<PartProps<"button", StateOf<typeof diffViewer, "accept">>, "value">) {
  return usePart(diffViewer, "accept", { value }, { ...props, className: withClassPrimitivesDiffViewer(cn(press, arrive), className), children: children ?? "Accept" }, "button")
}

function DiffViewerReject({ value, className, children, ...props }: { value: string } & Omit<PartProps<"button", StateOf<typeof diffViewer, "reject">>, "value">) {
  return usePart(diffViewer, "reject", { value }, { ...props, className: withClassPrimitivesDiffViewer(cn(press, arrive), className), children: children ?? "Reject" }, "button")
}

function DiffViewerStatus({ value, className, children, ...props }: { value: string } & Omit<PartProps<"span", StateOf<typeof diffViewer, "status">>, "value">) {
  return usePart(
    diffViewer,
    "status",
    { value },
    {
      ...props,
      className: withClassPrimitivesDiffViewer(arrive, className),
      children:
        children ??
        ((state) => (
          <>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              {state.decision === "accepted" ? (
                <path
                  d="M3.5 8.5 6.5 11.5 12.5 4.75"
                  pathLength={1}
                  className="[stroke-dasharray:1] animate-[kf-diff-tick_calc(320ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)_calc(120ms*var(--kf-speed,1)*var(--kf-flourish,1))_backwards] motion-reduce:animate-none"
                />
              ) : (
                <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
              )}
            </svg>
            {state.decision === "accepted" ? "Accepted" : "Rejected"}
          </>
        )),
    },
    "span",
  )
}

function DiffViewerUndo({ value, className, children, ...props }: { value: string } & Omit<PartProps<"button", StateOf<typeof diffViewer, "undo">>, "value">) {
  return usePart(diffViewer, "undo", { value }, { ...props, className: withClassPrimitivesDiffViewer(cn(press, arrive), className), children: children ?? "Undo" }, "button")
}

/* ---------- Content ---------- */

/* The review actions for one hunk: Reject and Accept, or the decision and Undo. */
function Review({ value }: { value: string }) {
  return (
    <span data-slot="diff-viewer-review">
      <DiffViewerReject value={value} />
      <DiffViewerAccept value={value} />
      <DiffViewerStatus value={value} />
      <DiffViewerUndo value={value} />
    </span>
  )
}

type BlocksProps = { blocks: DiffBlock[]; view: DiffView; expanded: string[]; review: boolean; language: CodeBlockLanguage; words: boolean }

/* Every block of the diff: folds, opened folds, hunk headers and hunks. */
const DiffViewerBlocks = React.memo(function DiffViewerBlocks({ blocks, view, expanded, review, language, words }: BlocksProps) {
  return blocks.map((block) => {
    const gap = block.gap
    const open = gap && expanded.includes(gap.key)
    const lines = gap && open && gap.lines ? (
      <DiffViewerExpanded key={`${gap.key}-open`} value={gap.key}>
        <DiffViewerLines lines={gap.lines} view={view} language={language} words={words} />
      </DiffViewerExpanded>
    ) : null
    if (block.type === "gap") {
      return lines ?? (
        <DiffViewerGap key={block.gap.key} value={block.gap.key}>
          <DiffViewerFold value={block.gap.key} />
        </DiffViewerGap>
      )
    }
    const value = String(block.hunk.index)
    const header = (gap && !open) || review
    return (
      <React.Fragment key={value}>
        {lines}
        {header && (
          <DiffViewerHunkHeader value={value}>
            {gap && !open && <DiffViewerFold value={gap.key} />}
            <span data-slot="diff-viewer-range">
              {block.hunk.range}
              {block.hunk.section && <span data-slot="diff-viewer-section"> {block.hunk.section}</span>}
            </span>
            {review && <Review value={value} />}
          </DiffViewerHunkHeader>
        )}
        <DiffViewerHunk value={value}>
          <DiffViewerLines lines={block.hunk.lines} view={view} language={language} words={words} />
        </DiffViewerHunk>
      </React.Fragment>
    )
  })
})

/* The scrolling body. With no children it renders the whole diff. Switching views remounts the body,
   which arrives from the side of the view chosen (split from the right, unified from the left). */
function DiffViewerContentPrimitivesDiffViewer({ className, children, ...props }: PartProps<"div", StateOf<typeof diffViewer, "content">>) {
  return usePart(
    diffViewer,
    "content",
    {},
    {
      ...props,
      className: withClassPrimitivesDiffViewer("isolate", className),
      children:
        children ??
        ((state) => (
          <div
            key={state.view}
            data-slot="diff-viewer-body"
            data-view={state.view}
            className={cn(
              "[--diff-from:calc(-1*(6px+10px*var(--kf-flourish,1)))] data-[view=split]:[--diff-from:calc(6px+10px*var(--kf-flourish,1))]",
              "group-data-switched/diff-viewer:animate-[kf-diff-view_calc(300ms*var(--kf-speed,1))_var(--ease-house)_both] motion-reduce:animate-none!",
            )}
          >
            <DiffViewerBlocks blocks={state.model.blocks} view={state.view} expanded={state.expanded} review={state.review} language={state.language} words={state.wordDiff} />
          </div>
        )),
    },
    "div",
  )
}

export { DiffViewerPrimitivesDiffViewer, DiffViewerAccept, DiffViewerActionsPrimitivesDiffViewer, DiffViewerBlocks, DiffViewerContentPrimitivesDiffViewer, DiffViewerCopyButtonPrimitivesDiffViewer, DiffViewerExpanded, DiffViewerFold, DiffViewerGap, DiffViewerHeaderPrimitivesDiffViewer, DiffViewerHunk, DiffViewerHunkHeader, DiffViewerLines, DiffViewerReject, DiffViewerStatsPrimitivesDiffViewer, DiffViewerStatus, DiffViewerTitlePrimitivesDiffViewer, DiffViewerUndo, DiffViewerViewOption, DiffViewerViewSwitchPrimitivesDiffViewer }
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

/* The two diff colours, once: --diff-add and --diff-del. */
const colors = "[--diff-add:var(--diff-viewer-added,oklch(0.62_0.16_150))] [--diff-del:var(--diff-viewer-removed,var(--destructive))]"

/* Token colours, as the code block has them. */
const tokens = cn(
  "[&_[data-token=keyword]]:text-ring [&_[data-token=tag]]:text-ring",
  "[&_[data-token=string]]:text-[color-mix(in_oklab,var(--destructive)_72%,var(--foreground))]",
  "[&_[data-token=number]]:text-[color-mix(in_oklab,var(--destructive)_55%,var(--ring))]",
  "[&_[data-token=comment]]:text-muted-foreground [&_[data-token=comment]]:italic",
  "[&_[data-token=function]]:font-medium [&_[data-token=function]]:text-foreground",
  "[&_[data-token=type]]:text-[color-mix(in_oklab,var(--ring)_55%,var(--foreground))]",
  "[&_[data-token=property]]:text-[color-mix(in_oklab,var(--ring)_40%,var(--foreground))]",
  "[&_[data-token=attribute]]:text-[color-mix(in_oklab,var(--ring)_55%,var(--foreground))]",
  "[&_[data-token=variable]]:text-[color-mix(in_oklab,var(--destructive)_55%,var(--ring))]",
  "[&_[data-token=punctuation]]:text-muted-foreground",
)

function DiffViewer({
  speed,
  className,
  lineNumbers = true,
  children,
  ...props
}: React.ComponentProps<typeof DiffViewerPrimitivesDiffViewer> &
  SpeedProps & {
    /** Shows the old and new line numbers. */
    lineNumbers?: boolean
  }) {
  return (
    <Speed speed={speed}>
      <DiffViewerPrimitivesDiffViewer
        data-numbers={lineNumbers ? undefined : "off"}
        className={withClass(
          cn(
            colors,
            "@container/diff-viewer flex w-full min-w-0 flex-col overflow-hidden rounded-[var(--diff-viewer-radius,14px)] bg-[var(--diff-viewer-face,var(--card))] text-[13px] text-[color:var(--diff-viewer-ink,var(--card-foreground))]",
            "shadow-[0_0_0_1px_rgb(0_0_0/0.07),0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-12px_rgb(0_0_0/0.12)]",
            "dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_8px_24px_-12px_rgb(0_0_0/0.7)]",
            "has-[>[data-slot=diff-viewer-content]:focus-visible]:ring-2 has-[>[data-slot=diff-viewer-content]:focus-visible]:ring-ring",
          ),
          className,
        )}
        {...props}
      >
        {children ?? (
          <>
            <DiffViewerHeader>
              <DiffViewerTitle />
              <DiffViewerStats />
              <DiffViewerActions>
                <DiffViewerViewSwitch />
                <DiffViewerCopyButton />
              </DiffViewerActions>
            </DiffViewerHeader>
            <DiffViewerContent />
          </>
        )}
      </DiffViewerPrimitivesDiffViewer>
    </Speed>
  )
}

function DiffViewerHeader({ className, ...props }: React.ComponentProps<typeof DiffViewerHeaderPrimitivesDiffViewer>) {
  return (
    <DiffViewerHeaderPrimitivesDiffViewer
      className={withClass("flex h-11 min-w-0 shrink-0 items-center gap-2.5 border-b border-border/70 ps-3.5 pe-2 text-muted-foreground", className)}
      {...props}
    />
  )
}

function FileIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M9 2.75H5A1.25 1.25 0 0 0 3.75 4v8c0 .69.56 1.25 1.25 1.25h6c.69 0 1.25-.56 1.25-1.25V6L9 2.75Z" />
      <path d="M9 2.75V6h3.25" />
    </svg>
  )
}

/* The file name: its folder quiet, its name in full ink. With no children it reads `filename`. */
function DiffViewerTitle({ className, children, ...props }: React.ComponentProps<typeof DiffViewerTitlePrimitivesDiffViewer>) {
  return (
    <DiffViewerTitlePrimitivesDiffViewer
      className={withClass(
        "flex min-w-0 items-center gap-1.5 text-[12.5px] leading-none font-medium text-foreground [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-muted-foreground",
        className,
      )}
      {...props}
    >
      {children ??
        ((state) => {
          const cut = state.filename.lastIndexOf("/") + 1
          return (
            <>
              <FileIcon />
              <span className="min-w-0 truncate">
                <span className="text-muted-foreground @max-[28rem]/diff-viewer:hidden">{state.filename.slice(0, cut)}</span>
                {state.filename.slice(cut)}
              </span>
            </>
          )
        })}
    </DiffViewerTitlePrimitivesDiffViewer>
  )
}

function DiffViewerStats({ className, ...props }: React.ComponentProps<typeof DiffViewerStatsPrimitivesDiffViewer>) {
  return (
    <DiffViewerStatsPrimitivesDiffViewer
      className={withClass(
        cn(
          "shrink-0 gap-1.5 font-mono text-[11.5px] leading-none font-medium",
          "*:data-[slot=diff-viewer-additions]:text-[color:color-mix(in_oklab,var(--diff-add)_88%,var(--foreground))]",
          "*:data-[slot=diff-viewer-deletions]:text-[color:color-mix(in_oklab,var(--diff-del)_88%,var(--foreground))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function DiffViewerActions({ className, ...props }: React.ComponentProps<typeof DiffViewerActionsPrimitivesDiffViewer>) {
  return <DiffViewerActionsPrimitivesDiffViewer className={withClass("ms-auto flex shrink-0 items-center gap-1.5", className)} {...props} />
}

/* A small well with a key that slides between Unified and Split. Hidden while the viewer is too
   narrow for split. */
function DiffViewerViewSwitch({ className, ...props }: React.ComponentProps<typeof DiffViewerViewSwitchPrimitivesDiffViewer>) {
  return (
    <DiffViewerViewSwitchPrimitivesDiffViewer
      className={withClass(
        cn(
          "h-7 rounded-[9px] bg-muted p-0.5 shadow-[inset_0_1px_2px_rgb(0_0_0/0.07),inset_0_0_0_1px_rgb(0_0_0/0.035)] dark:shadow-[inset_0_1px_2px_rgb(0_0_0/0.5),inset_0_0_0_1px_rgb(255_255_255/0.04)]",
          "before:inset-y-0.5 before:start-0.5 before:w-[calc(50%-2px)] before:rounded-[7px] before:bg-background",
          "before:shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_1px_1px_rgb(0_0_0/0.05),0_2px_4px_-2px_rgb(0_0_0/0.1)]",
          "dark:before:bg-accent dark:before:shadow-[0_0_0_1px_rgb(255_255_255/0.07),inset_0_1px_0_rgb(255_255_255/0.08)]",
          "data-narrow:hidden",
          "*:h-6 *:cursor-pointer *:rounded-[7px] *:px-2.5 *:text-[12px] *:leading-none *:font-medium *:text-muted-foreground *:outline-none",
          "*:hover:text-foreground *:data-selected:text-foreground *:focus-visible:ring-2 *:focus-visible:ring-ring",
        ),
        className,
      )}
      {...props}
    />
  )
}

function DiffViewerCopyButton({ className, ...props }: React.ComponentProps<typeof DiffViewerCopyButtonPrimitivesDiffViewer>) {
  return (
    <DiffViewerCopyButtonPrimitivesDiffViewer
      className={withClass(
        cn(
          "grid size-7 shrink-0 cursor-pointer place-items-center rounded-[8px] text-muted-foreground outline-none",
          "hover:bg-foreground/[0.06] hover:text-foreground",
          "data-copied:text-[oklch(0.62_0.16_150)] data-copied:hover:text-[oklch(0.62_0.16_150)]",
          "focus-visible:ring-2 focus-visible:ring-ring",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Line tints: the row a light wash of its colour, changed words stronger. */

const lines = cn(
  /* Unified rows: old number, new number, sign, code. */
  "[&_[data-slot=diff-viewer-line]]:grid [&_[data-slot=diff-viewer-line]]:grid-cols-[var(--diff-num)_var(--diff-num)_1.25rem_1fr]",
  "[--diff-num:calc(4ch+0.875rem)] group-data-[numbers=off]/diff-viewer:[&_[data-slot=diff-viewer-line]]:grid-cols-[0_0_1.5rem_1fr]",
  "group-data-[numbers=off]/diff-viewer:[&_[data-slot=diff-viewer-line-number]]:invisible",
  /* Split rows: two cells, each number, sign, code; the code wraps. */
  "[&_[data-slot=diff-viewer-row]]:grid [&_[data-slot=diff-viewer-row]]:grid-cols-2",
  "[&_[data-slot=diff-viewer-cell]]:grid [&_[data-slot=diff-viewer-cell]]:min-w-0 [&_[data-slot=diff-viewer-cell]]:grid-cols-[var(--diff-num)_1.25rem_1fr]",
  "group-data-[numbers=off]/diff-viewer:[&_[data-slot=diff-viewer-cell]]:grid-cols-[0_1.5rem_1fr]",
  "[&_[data-slot=diff-viewer-cell][data-side=new]]:border-s [&_[data-slot=diff-viewer-cell][data-side=new]]:border-border/60",
  "[&_[data-slot=diff-viewer-cell]_[data-slot=diff-viewer-line-content]]:whitespace-pre-wrap [&_[data-slot=diff-viewer-cell]_[data-slot=diff-viewer-line-content]]:[overflow-wrap:anywhere]",
  "[&_[data-slot=diff-viewer-cell][data-kind=empty]]:bg-[repeating-linear-gradient(135deg,transparent_0_5px,color-mix(in_oklab,var(--foreground)_4%,transparent)_5px_6px)]",
  /* Gutter. */
  "[&_[data-slot=diff-viewer-line-number]]:pe-2.5 [&_[data-slot=diff-viewer-line-number]]:text-end [&_[data-slot=diff-viewer-line-number]]:text-muted-foreground/55 [&_[data-slot=diff-viewer-line-number]]:tabular-nums [&_[data-slot=diff-viewer-line-number]]:select-none",
  "[&_[data-slot=diff-viewer-line-sign]]:text-center [&_[data-slot=diff-viewer-line-sign]]:select-none [&_[data-slot=diff-viewer-line-content]]:pe-4",
  /* Added. */
  "[&_[data-kind=added]]:bg-[color-mix(in_oklab,var(--diff-add)_10%,transparent)] [&_[data-kind=added]_[data-slot=diff-viewer-line-number]]:bg-[color-mix(in_oklab,var(--diff-add)_8%,transparent)]",
  "[&_[data-kind=added]_[data-slot=diff-viewer-line-number]]:text-[color:color-mix(in_oklab,var(--diff-add)_70%,var(--foreground))]",
  "[&_[data-kind=added]_[data-slot=diff-viewer-line-sign]]:text-[color:var(--diff-add)]",
  "[&_[data-kind=added]_[data-changed]]:rounded-[3px] [&_[data-kind=added]_[data-changed]]:bg-[color-mix(in_oklab,var(--diff-add)_26%,transparent)] [&_[data-kind=added]_[data-changed]]:[box-shadow:0_0_0_1px_color-mix(in_oklab,var(--diff-add)_26%,transparent)]",
  /* Removed. */
  "[&_[data-kind=removed]]:bg-[color-mix(in_oklab,var(--diff-del)_8%,transparent)] [&_[data-kind=removed]_[data-slot=diff-viewer-line-number]]:bg-[color-mix(in_oklab,var(--diff-del)_6%,transparent)]",
  "[&_[data-kind=removed]_[data-slot=diff-viewer-line-number]]:text-[color:color-mix(in_oklab,var(--diff-del)_70%,var(--foreground))]",
  "[&_[data-kind=removed]_[data-slot=diff-viewer-line-sign]]:text-[color:var(--diff-del)]",
  "[&_[data-kind=removed]_[data-changed]]:rounded-[3px] [&_[data-kind=removed]_[data-changed]]:bg-[color-mix(in_oklab,var(--diff-del)_22%,transparent)] [&_[data-kind=removed]_[data-changed]]:[box-shadow:0_0_0_1px_color-mix(in_oklab,var(--diff-del)_22%,transparent)]",
  "dark:[&_[data-kind=added]]:bg-[color-mix(in_oklab,var(--diff-add)_14%,transparent)]",
  "dark:[&_[data-kind=removed]]:bg-[color-mix(in_oklab,var(--diff-del)_12%,transparent)]",
)

/* The slim rows above a hunk and after the last one: fold, range, review. */
const bars = cn(
  "[&_:is([data-slot=diff-viewer-hunk-header],[data-slot=diff-viewer-gap])]:sticky [&_:is([data-slot=diff-viewer-hunk-header],[data-slot=diff-viewer-gap])]:start-0",
  "[&_:is([data-slot=diff-viewer-hunk-header],[data-slot=diff-viewer-gap])]:flex [&_:is([data-slot=diff-viewer-hunk-header],[data-slot=diff-viewer-gap])]:h-[var(--diff-fold-height)] [&_:is([data-slot=diff-viewer-hunk-header],[data-slot=diff-viewer-gap])]:w-[100cqw]",
  "[&_:is([data-slot=diff-viewer-hunk-header],[data-slot=diff-viewer-gap])]:items-center [&_:is([data-slot=diff-viewer-hunk-header],[data-slot=diff-viewer-gap])]:gap-2 [&_:is([data-slot=diff-viewer-hunk-header],[data-slot=diff-viewer-gap])]:px-1.5",
  "[&_:is([data-slot=diff-viewer-hunk-header],[data-slot=diff-viewer-gap])]:font-sans [&_:is([data-slot=diff-viewer-hunk-header],[data-slot=diff-viewer-gap])]:text-[12px] [&_:is([data-slot=diff-viewer-hunk-header],[data-slot=diff-viewer-gap])]:text-muted-foreground",
  "[&_:is([data-slot=diff-viewer-hunk-header],[data-slot=diff-viewer-gap])]:bg-[color-mix(in_oklab,var(--muted)_70%,var(--diff-viewer-face,var(--card)))]",
  "[&_:is([data-slot=diff-viewer-hunk-header],[data-slot=diff-viewer-gap])]:border-y [&_:is([data-slot=diff-viewer-hunk-header],[data-slot=diff-viewer-gap])]:border-border/50",
  "[&_[data-slot=diff-viewer-body]>:first-child]:border-t-0",
  /* Fold button. */
  "[&_[data-slot=diff-viewer-fold]]:inline-flex [&_[data-slot=diff-viewer-fold]]:h-6 [&_[data-slot=diff-viewer-fold]]:shrink-0 [&_[data-slot=diff-viewer-fold]]:cursor-pointer [&_[data-slot=diff-viewer-fold]]:items-center [&_[data-slot=diff-viewer-fold]]:gap-1.5 [&_[data-slot=diff-viewer-fold]]:rounded-[7px] [&_[data-slot=diff-viewer-fold]]:px-2 [&_[data-slot=diff-viewer-fold]]:font-medium [&_[data-slot=diff-viewer-fold]]:outline-none",
  "[&_[data-slot=diff-viewer-fold]_svg]:size-3.5 [&_[data-slot=diff-viewer-fold]:hover]:bg-foreground/[0.06] [&_[data-slot=diff-viewer-fold]:hover]:text-foreground [&_[data-slot=diff-viewer-fold]:focus-visible]:ring-2 [&_[data-slot=diff-viewer-fold]:focus-visible]:ring-ring",
  "[&_[data-slot=diff-viewer-fold][data-disabled]]:cursor-default [&_[data-slot=diff-viewer-fold][data-disabled]]:bg-transparent [&_[data-slot=diff-viewer-fold][data-disabled]]:text-muted-foreground",
  /* Range. */
  "[&_[data-slot=diff-viewer-range]]:min-w-0 [&_[data-slot=diff-viewer-range]]:flex-1 [&_[data-slot=diff-viewer-range]]:truncate [&_[data-slot=diff-viewer-range]]:ps-1 [&_[data-slot=diff-viewer-range]]:font-mono [&_[data-slot=diff-viewer-range]]:text-[11px] [&_[data-slot=diff-viewer-range]]:text-muted-foreground/75",
  "[&_[data-slot=diff-viewer-section]]:text-muted-foreground",
  "[&_[data-slot=diff-viewer-fold]+[data-slot=diff-viewer-range]]:@max-[30rem]/diff-viewer:hidden @max-[26rem]/diff-viewer:[&_[data-slot=diff-viewer-fold-word]]:hidden",
  /* Review. */
  "[&_[data-slot=diff-viewer-review]]:ms-auto [&_[data-slot=diff-viewer-review]]:flex [&_[data-slot=diff-viewer-review]]:shrink-0 [&_[data-slot=diff-viewer-review]]:items-center [&_[data-slot=diff-viewer-review]]:gap-1",
  "[&_:is([data-slot=diff-viewer-accept],[data-slot=diff-viewer-reject],[data-slot=diff-viewer-undo])]:h-6 [&_:is([data-slot=diff-viewer-accept],[data-slot=diff-viewer-reject],[data-slot=diff-viewer-undo])]:cursor-pointer [&_:is([data-slot=diff-viewer-accept],[data-slot=diff-viewer-reject],[data-slot=diff-viewer-undo])]:rounded-[7px] [&_:is([data-slot=diff-viewer-accept],[data-slot=diff-viewer-reject],[data-slot=diff-viewer-undo])]:px-2.5 [&_:is([data-slot=diff-viewer-accept],[data-slot=diff-viewer-reject],[data-slot=diff-viewer-undo])]:text-[12px] [&_:is([data-slot=diff-viewer-accept],[data-slot=diff-viewer-reject],[data-slot=diff-viewer-undo])]:leading-none [&_:is([data-slot=diff-viewer-accept],[data-slot=diff-viewer-reject],[data-slot=diff-viewer-undo])]:font-medium [&_:is([data-slot=diff-viewer-accept],[data-slot=diff-viewer-reject],[data-slot=diff-viewer-undo])]:outline-none",
  "[&_:is([data-slot=diff-viewer-accept],[data-slot=diff-viewer-reject],[data-slot=diff-viewer-undo]):focus-visible]:ring-2 [&_:is([data-slot=diff-viewer-accept],[data-slot=diff-viewer-reject],[data-slot=diff-viewer-undo]):focus-visible]:ring-ring",
  "[&_:is([data-slot=diff-viewer-reject],[data-slot=diff-viewer-undo]):hover]:bg-foreground/[0.06] [&_:is([data-slot=diff-viewer-reject],[data-slot=diff-viewer-undo]):hover]:text-foreground",
  "[&_[data-slot=diff-viewer-accept]]:bg-primary [&_[data-slot=diff-viewer-accept]]:text-primary-foreground [&_[data-slot=diff-viewer-accept]]:shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_1px_2px_rgb(0_0_0/0.25)] [&_[data-slot=diff-viewer-accept]:hover]:bg-primary/90",
  "[&_[data-slot=diff-viewer-status]]:inline-flex [&_[data-slot=diff-viewer-status]]:items-center [&_[data-slot=diff-viewer-status]]:gap-1 [&_[data-slot=diff-viewer-status]]:pe-1 [&_[data-slot=diff-viewer-status]]:font-medium [&_[data-slot=diff-viewer-status]_svg]:size-3.5",
  "[&_[data-slot=diff-viewer-status][data-decision=accepted]]:text-[oklch(0.62_0.16_150)] [&_[data-slot=diff-viewer-status][data-decision=rejected]]:text-muted-foreground",
  /* A rejected hunk steps back. */
  "[&_[data-slot=diff-viewer-hunk][data-decision=rejected]]:opacity-45 [&_[data-slot=diff-viewer-hunk][data-decision=rejected]]:grayscale",
)

/* The sunk ground the code sits on. With no children it renders the whole diff. */
function DiffViewerContent({ className, ...props }: React.ComponentProps<typeof DiffViewerContentPrimitivesDiffViewer>) {
  return (
    <DiffViewerContentPrimitivesDiffViewer
      className={withClass(
        cn(
          "@container min-h-0 max-h-[var(--diff-viewer-max-height,none)] min-w-0 overflow-auto font-mono text-[length:var(--diff-viewer-font,12.5px)] leading-[1.7] outline-none [scrollbar-width:thin] [--diff-fold-height:2.125rem]",
          "bg-[color-mix(in_oklab,var(--muted)_40%,var(--diff-viewer-face,var(--card)))] dark:bg-[color-mix(in_oklab,var(--muted)_30%,var(--diff-viewer-face,var(--card)))]",
          "[&_[data-slot=diff-viewer-body]]:min-w-full [&_[data-slot=diff-viewer-body]]:pb-1.5",
          "[&_[data-slot=diff-viewer-body][data-view=unified]]:w-max [&_[data-slot=diff-viewer-body][data-view=unified]_[data-slot=diff-viewer-line-content]]:whitespace-pre",
          lines,
          bars,
          tokens,
        ),
        className,
      )}
      {...props}
    />
  )
}

export { DiffViewer, DiffViewerActions, DiffViewerContent, DiffViewerCopyButton, DiffViewerHeader, DiffViewerStats, DiffViewerTitle, DiffViewerViewSwitch }

export default DiffViewer
