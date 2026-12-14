"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-export-menu")) {
  const style = document.createElement("style")
  style.id = "chatcn-export-menu"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type ExportFormat = "copy-markdown" | "download-markdown" | "download-json" | "print" | "copy-link"

const DEFAULT_FORMATS: ExportFormat[] = [
  "copy-markdown",
  "download-markdown",
  "download-json",
  "print",
  "copy-link",
]

/** Streaming state shared by text and reasoning parts. */
type ChatcnTextState = "streaming" | "done"

/** Assistant or user prose. */
type ChatcnTextPart = { type: "text"; text: string; state?: ChatcnTextState }

/** Model reasoning or thinking text. */
type ChatcnReasoningPart = {
  type: "reasoning"
  text: string
  id?: string
  state?: ChatcnTextState
}

/**
 * chatcn message contract.
 *
 * A structural mirror of AI SDK 7 `UIMessage` parts with no runtime import, so an AI SDK message
 * can be passed straight in while assistant-ui, LangGraph, AG-UI or a static mock can be adapted
 * to the same shape. A type test pins this file to the installed `ai` package.
 */

/** Lifecycle of a tool call, identical to AI SDK 7 tool part states. */
type ToolState =
  | "input-streaming"
  | "input-available"
  | "approval-requested"
  | "approval-responded"
  | "output-available"
  | "output-error"
  | "output-denied"

/** Human approval attached to a tool call. */
interface ChatcnApproval {
  id: string
  approved?: boolean
  /** Reason the user gave when responding (usually a denial). */
  reason?: string
  /** Reason the agent gave when asking. */
  requestReason?: string
}

/** A tool call: static (`tool-${name}`) or dynamic (`dynamic-tool` with `toolName`). */
type ChatcnToolPart = {
  type: `tool-${string}` | "dynamic-tool"
  toolCallId: string
  /** Present on `dynamic-tool` parts. Use `getToolName` to read the name of any tool part. */
  toolName?: string
  state: ToolState
  title?: string
  /** Partial while `input-streaming`, complete afterwards. */
  input?: unknown
  /** Raw input text received so far: a string while `input-streaming` (AI SDK types it loosely). */
  rawInput?: unknown
  output?: unknown
  errorText?: string
  approval?: ChatcnApproval
  providerExecuted?: boolean
  /** True while an `output-available` result is still being refined. */
  preliminary?: boolean
}

/** A web source cited by the response. */
type ChatcnSourceUrlPart = {
  type: "source-url"
  sourceId: string
  url: string
  title?: string
}

/** A document source cited by the response. */
type ChatcnSourceDocumentPart = {
  type: "source-document"
  sourceId: string
  mediaType: string
  title: string
  filename?: string
}

/** An attached or generated file (hosted URL or data URL). */
type ChatcnFilePart = { type: "file"; mediaType: string; url: string; filename?: string }

/** App-defined structured data (`data-${name}`), reconciled by `id`. */
type ChatcnDataPart<D = unknown> = { type: `data-${string}`; id?: string; data: D }

/** Boundary between agent steps. */
type ChatcnStepStartPart = { type: "step-start" }

/** Every part type chatcn renders natively. */
type ChatcnKnownPart =
  | ChatcnTextPart
  | ChatcnReasoningPart
  | ChatcnToolPart
  | ChatcnSourceUrlPart
  | ChatcnSourceDocumentPart
  | ChatcnFilePart
  | ChatcnDataPart
  | ChatcnStepStartPart

/** Any other part (for example AI SDK `custom` or `reasoning-file`): render a fallback, never crash. */
type ChatcnUnknownPart = { type: string; [key: string]: unknown }

/** Any message part. Narrow with `isKnownPart` first, then switch on `part.type`. */
type ChatcnPart = ChatcnKnownPart | ChatcnUnknownPart

/** A chat message, structurally compatible with AI SDK `UIMessage`. */
export interface ChatcnMessage<P extends ChatcnPart = ChatcnPart> {
  id: string
  role: "system" | "user" | "assistant"
  parts: P[]
  metadata?: unknown
}

/* -------------------------------------------------------------------------------------------------
 * Options
 * -----------------------------------------------------------------------------------------------*/

interface ChatcnExportOptions {
  /** Conversation title. Becomes the Markdown heading, the JSON `title` and the print title. */
  title?: string
  /** Include reasoning text. Off by default: it is long and rarely what people want to share. */
  includeReasoning?: boolean
  /**
   * How tool calls appear in Markdown and print. `summary` (default) is one line per call, `full`
   * adds input and output as JSON code blocks, `none` drops them. JSON always keeps every part.
   */
  tools?: "summary" | "full" | "none"
  /** Include `system` messages. Off by default. */
  includeSystem?: boolean
  /** Names shown for each role. Defaults to You, Assistant and System. */
  roleLabels?: Partial<Record<ChatcnMessage["role"], string>>
  /** Export time, for JSON and file names. Defaults to now. */
  date?: Date
}

export interface ExportMenuProps {
  /** The conversation. A function is called only when an export runs. */
  messages: ChatcnMessage[] | (() => ChatcnMessage[])
  /** Title for the Markdown heading, the print page and file names. */
  title?: string
  /** Passed to the Markdown, JSON and print helpers. */
  options?: Omit<ChatcnExportOptions, "title" | "includeReasoning">
  /** Include reasoning. Controlled; pair with `onIncludeReasoningChange`. */
  includeReasoning?: boolean
  defaultIncludeReasoning?: boolean
  onIncludeReasoningChange?: (include: boolean) => void
  /**
   * Show the Include reasoning toggle. Defaults to on when any message has a reasoning part.
   */
  reasoningToggle?: boolean
  /** Which actions to offer, in this order. Copy link shows only with `link` or `onCreateLink`. */
  formats?: ExportFormat[]
  /** A ready share link for Copy link. */
  link?: string
  /** Creates a share link on demand. The item shows Creating link until it resolves. */
  onCreateLink?: () => Promise<string> | string
  /** Replace the default print, which prints only the conversation from a hidden frame. */
  onPrint?: (html: string) => void
  /** Called after each export with what was produced. */
  onExport?: (format: ExportFormat, content: string) => void
  /** Your own trigger, for example an icon button in the chat header. */
  trigger?: React.ReactElement
  align?: "start" | "center" | "end"
  side?: "top" | "bottom"
  disabled?: boolean
  /**
   * Show the size of each download beside it, recounted live when Include reasoning changes.
   * Needs `messages` as an array; with a function the rows show the file extension instead.
   */
  showSizes?: boolean
  /** Open on mount, for docs and tests. */
  defaultOpen?: boolean
  className?: string
}

type ItemPhase = "idle" | "pending" | "done" | "error"

const NBSP = "\u00a0"

/** `4200` becomes `4.2 KB`. Decimal units, the way macOS counts a file. */
function formatBytes(bytes: number) {
  if (bytes < 1000) return `${bytes}${NBSP}B`
  const units = ["KB", "MB", "GB"]
  let value = bytes / 1000
  let unit = 0
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000
    unit += 1
  }
  return `${value < 10 ? value.toFixed(1) : Math.round(value)}${NBSP}${units[unit]}`
}

const DEFAULT_LABELS: Record<ChatcnMessage["role"], string> = {
  user: "You",
  assistant: "Assistant",
  system: "System",
}

/** True for tool parts, static or dynamic. */
function isToolPart(part: { type: string }): part is ChatcnToolPart {
  return part.type === "dynamic-tool" || part.type.startsWith("tool-")
}

/** Tool name for `tool-${name}` and `dynamic-tool` parts. */
function getToolName(part: Pick<ChatcnToolPart, "type" | "toolName">): string {
  if (part.type === "dynamic-tool") return part.toolName ?? ""
  return part.type.slice("tool-".length)
}

/* -------------------------------------------------------------------------------------------------
 * Tool summaries
 * -----------------------------------------------------------------------------------------------*/

const DETAIL_KEYS = [
  "path",
  "file",
  "filePath",
  "query",
  "command",
  "cmd",
  "url",
  "pattern",
  "name",
]

function toolDetail(input: unknown): string | undefined {
  if (!input || typeof input !== "object") return undefined
  for (const key of DETAIL_KEYS) {
    const value = (input as Record<string, unknown>)[key]
    if (typeof value === "string" && value.length > 0) return value
  }
  return undefined
}

const STATE_WORDS: Record<string, string> = {
  "input-streaming": "running",
  "input-available": "running",
  "approval-requested": "waiting for approval",
  "approval-responded": "running",
  "output-available": "done",
  "output-error": "failed",
  "output-denied": "denied",
}

function oneLine(text: string, max = 200) {
  const flat = text.replace(/\s+/g, " ").trim()
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat
}

/** One line for a tool call: `edit_file` on `src/lib/retry.ts`, done. */
function summarizeToolCall(part: ChatcnToolPart): string {
  const name = getToolName(part) || "tool"
  const detail = toolDetail(part.input)
  const state = STATE_WORDS[part.state] ?? part.state
  const target = detail ? ` on \`${oneLine(detail, 120)}\`` : ""
  const error =
    part.state === "output-error" && part.errorText ? `: ${oneLine(part.errorText)}` : ""
  return `Used \`${name}\`${target}, ${state}${error}`
}

/** A fence longer than any backtick run inside, so code never closes the block early. */
function fence(body: string, lang = "") {
  const longest = Math.max(2, ...(body.match(/`+/g) ?? []).map((run) => run.length))
  const marks = "`".repeat(longest + 1)
  return `${marks}${lang}\n${body}\n${marks}`
}

function json(value: unknown) {
  try {
    return typeof value === "string" ? value : JSON.stringify(value, null, 2)
  } catch {
    return String(value)
  }
}

/* -------------------------------------------------------------------------------------------------
 * Markdown
 * -----------------------------------------------------------------------------------------------*/

function partToMarkdown(part: ChatcnPart, options: ChatcnExportOptions): string | null {
  const tools = options.tools ?? "summary"
  if (part.type === "text") return String((part as { text: string }).text).trim() || null
  if (part.type === "reasoning") {
    if (!options.includeReasoning) return null
    const text = String((part as { text: string }).text).trim()
    if (!text) return null
    return `> **Reasoning**\n${text
      .split("\n")
      .map((line) => `> ${line}`.trimEnd())
      .join("\n")}`
  }
  if (isToolPart(part)) {
    if (tools === "none") return null
    const line = `- ${summarizeToolCall(part)}`
    if (tools === "summary") return line
    const blocks = [line]
    if (part.input !== undefined) blocks.push(fence(json(part.input), "json"))
    if (part.output !== undefined) blocks.push(fence(json(part.output), "json"))
    return blocks.join("\n\n")
  }
  if (part.type === "source-url") {
    const p = part as { url: string; title?: string }
    return `- Source: [${p.title ?? p.url}](${p.url})`
  }
  if (part.type === "source-document") {
    const p = part as { title: string; filename?: string }
    return `- Source: ${p.title}${p.filename ? ` (${p.filename})` : ""}`
  }
  if (part.type === "file") {
    const p = part as { url: string; filename?: string; mediaType: string }
    const name = p.filename ?? p.mediaType
    // Data URLs would bloat the file with base64; keep the name only.
    return p.url.startsWith("data:") ? `- File: ${name}` : `- File: [${name}](${p.url})`
  }
  // step-start, data parts and unknown parts carry nothing a reader needs.
  return null
}

/** Joins parts, keeping consecutive list lines (tools, sources) together as one list. */
function joinParts(chunks: string[]) {
  let out = ""
  let prevList = false
  for (const chunk of chunks) {
    const isList = chunk.startsWith("- ") && !chunk.includes("\n")
    if (out) out += isList && prevList ? "\n" : "\n\n"
    out += chunk
    prevList = isList
  }
  return out
}

/**
 * Markdown for a whole conversation. Each turn starts with its author in bold; turns are
 * separated by a rule. Tool calls become one-line summaries, reasoning is left out unless asked.
 */
function toMarkdown(messages: ChatcnMessage[], options: ChatcnExportOptions = {}): string {
  const labels = { ...DEFAULT_LABELS, ...options.roleLabels }
  const turns: string[] = []
  for (const message of messages) {
    if (message.role === "system" && !options.includeSystem) continue
    const chunks = message.parts
      .map((part) => partToMarkdown(part, options))
      .filter((chunk): chunk is string => Boolean(chunk))
    if (chunks.length === 0) continue
    turns.push(`**${labels[message.role]}**\n\n${joinParts(chunks)}`)
  }
  const head = options.title ? `# ${oneLine(options.title)}\n\n` : ""
  return `${head}${turns.join("\n\n---\n\n")}\n`
}

/* -------------------------------------------------------------------------------------------------
 * JSON
 * -----------------------------------------------------------------------------------------------*/

interface ChatcnExportDocument {
  title?: string
  exportedAt: string
  messages: ChatcnMessage[]
}

/**
 * Lossless JSON: every part is kept as it is, so the file can be loaded back as messages.
 * Reasoning parts are removed unless `includeReasoning` is set.
 */
function toJSON(messages: ChatcnMessage[], options: ChatcnExportOptions = {}): string {
  const kept = messages
    .filter((m) => m.role !== "system" || options.includeSystem)
    .map((m) => ({
      ...m,
      parts: options.includeReasoning ? m.parts : m.parts.filter((p) => p.type !== "reasoning"),
    }))
  const doc: ChatcnExportDocument = {
    ...(options.title ? { title: options.title } : {}),
    exportedAt: (options.date ?? new Date()).toISOString(),
    messages: kept,
  }
  return `${JSON.stringify(doc, null, 2)}\n`
}

/** Saves text as a file through a temporary object URL. */
function downloadText(filename: string, text: string, mediaType = "text/plain") {
  const blob = new Blob([text], { type: `${mediaType};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.rel = "noopener"
  a.style.display = "none"
  document.body.append(a)
  a.click()
  a.remove()
  // Revoke on the next task: Safari cancels the download if the URL dies synchronously.
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}

/* -------------------------------------------------------------------------------------------------
 * Browser helpers
 * -----------------------------------------------------------------------------------------------*/

/** A safe file name: `fix-webhook-retries-2026-10-26.md`. */
function exportFilename(title: string | undefined, extension: string, date = new Date()) {
  const slug = (title ?? "conversation")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "")
  const day = date.toISOString().slice(0, 10)
  return `${slug || "conversation"}-${day}.${extension.replace(/^\./, "")}`
}

/* -------------------------------------------------------------------------------------------------
 * Print
 * -----------------------------------------------------------------------------------------------*/

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

/** Light Markdown to HTML for print: fenced code, inline code, bold, paragraphs and list lines. */
function proseToHtml(text: string) {
  const out: string[] = []
  const parts = text.split(/(```[\s\S]*?(?:```|$))/g)
  for (const part of parts) {
    if (part.startsWith("```")) {
      const body = part.replace(/^```[^\n]*\n?/, "").replace(/```$/, "")
      out.push(`<pre><code>${escapeHtml(body.replace(/\n$/, ""))}</code></pre>`)
      continue
    }
    for (const para of part.split(/\n{2,}/)) {
      const trimmed = para.trim()
      if (!trimmed) continue
      const inline = escapeHtml(trimmed)
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      const lines = inline.split("\n")
      if (lines.every((l) => /^\s*([-*]|\d+\.)\s/.test(l))) {
        const ordered = /^\s*\d+\./.test(lines[0] ?? "")
        const items = lines.map((l) => `<li>${l.replace(/^\s*([-*]|\d+\.)\s/, "")}</li>`).join("")
        out.push(ordered ? `<ol>${items}</ol>` : `<ul>${items}</ul>`)
      } else out.push(`<p>${lines.join("<br>")}</p>`)
    }
  }
  return out.join("\n")
}

/**
 * A standalone HTML document for printing or saving as PDF: system fonts, a 68ch measure, the
 * author above each turn and page breaks that never split a code block.
 */
function toPrintHtml(messages: ChatcnMessage[], options: ChatcnExportOptions = {}): string {
  const labels = { ...DEFAULT_LABELS, ...options.roleLabels }
  const title = options.title ?? "Conversation"
  const turns = messages
    .filter((m) => m.role !== "system" || options.includeSystem)
    .map((m) => {
      const chunks = m.parts
        .map((part) => {
          if (part.type === "text" || (part.type === "reasoning" && options.includeReasoning)) {
            const body = proseToHtml(String((part as { text: string }).text))
            return part.type === "reasoning" ? `<blockquote>${body}</blockquote>` : body
          }
          if (isToolPart(part) && (options.tools ?? "summary") !== "none")
            return `<p class="tool">${escapeHtml(summarizeToolCall(part).replace(/`/g, ""))}</p>`
          if (part.type === "source-url") {
            const p = part as { url: string; title?: string }
            return `<p class="tool">Source: ${escapeHtml(p.title ?? p.url)} (${escapeHtml(p.url)})</p>`
          }
          return ""
        })
        .filter(Boolean)
      if (chunks.length === 0) return ""
      return `<section class="${m.role}"><h2>${escapeHtml(labels[m.role])}</h2>${chunks.join("\n")}</section>`
    })
    .filter(Boolean)
    .join("\n")

  return `<!doctype html>
<html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>
<style>
@page { margin: 18mm 16mm; }
/* design-lint-ignore-next-line raw-color: the print sheet renders outside the theme and is always ink on paper */
:root { --ink: oklch(0.21 0 0); --soft: oklch(0.3 0 0); --quote: oklch(0.45 0 0); --muted: oklch(0.5 0 0); --quote-rule: oklch(0.85 0 0); --rule: oklch(0.9 0 0); --code: oklch(0.97 0 0); }
* { box-sizing: border-box; }
body { font: 11pt/1.55 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; color: var(--ink); max-width: 68ch; margin: 0 auto; }
h1 { font-size: 18pt; font-weight: 600; margin: 0 0 18pt; letter-spacing: -0.01em; }
h2 { font-size: 9pt; font-weight: 600; color: var(--muted); margin: 0 0 4pt; }
section { padding: 10pt 0; border-top: 0.5pt solid var(--rule); }
section.user p { color: var(--soft); }
p, ul, ol, pre, blockquote { margin: 0 0 8pt; }
code { font: 9.5pt ui-monospace, SFMono-Regular, Menlo, monospace; }
pre { background: var(--code); padding: 8pt 10pt; border-radius: 6pt; white-space: pre-wrap; break-inside: avoid; }
blockquote { color: var(--quote); border-inline-start: 1.5pt solid var(--quote-rule); padding-inline-start: 8pt; }
.tool { color: var(--muted); font-size: 9.5pt; }
</style></head>
<body><h1>${escapeHtml(title)}</h1>
${turns}
</body></html>`
}

/**
 * Prints an HTML document from a hidden iframe, so only the conversation is printed, never the
 * app around it. The browser's print dialog offers Save as PDF.
 */
function printHtml(html: string) {
  const frame = document.createElement("iframe")
  frame.setAttribute("aria-hidden", "true")
  frame.tabIndex = -1
  frame.style.cssText = "position:fixed;inset-inline-end:0;bottom:0;width:0;height:0;border:0;"
  frame.srcdoc = html
  frame.onload = () => {
    const win = frame.contentWindow
    if (!win) return frame.remove()
    win.addEventListener("afterprint", () => frame.remove(), { once: true })
    win.focus()
    win.print()
    // Some browsers never fire afterprint for an iframe; clean up after a minute regardless.
    window.setTimeout(() => frame.remove(), 60_000)
  }
  document.body.append(frame)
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
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M3.5 15v2.5a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3V15"}],
  ["path", {"d":"m7.5 10.5 3.09 3.09a2 2 0 0 0 2.82 0l3.09-3.09"}],
  ["path", {"d":"M12 3.5v7"}],
]

const DownloadIcon: Icon = /* @__PURE__ */ createIcon("download", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M7 2.5h5.88a1.5 1.5 0 0 1 1.06.44l5.12 5.12a1.5 1.5 0 0 1 .44 1.06V19a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5"}],
  ["path", {"d":"M13.5 3.25v3.5a1.75 1.75 0 0 0 1.75 1.75h3.5"}],
  ["path", {"d":"m10 12-1.5 1.88a1 1 0 0 0 0 1.24L10 17"}],
  ["path", {"d":"m14 12 1.5 1.88a1 1 0 0 1 0 1.24L14 17"}],
]

const FileCodeIcon: Icon = /* @__PURE__ */ createIcon("file-code", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M5.25 17.5a2.5 2.5 0 0 1-2.5-2.5v-3.5A2.5 2.5 0 0 1 5.25 9h13.5a2.5 2.5 0 0 1 2.5 2.5V15a2.5 2.5 0 0 1-2.5 2.5"}],
  ["path", {"d":"M6.75 6V4.5A1.5 1.5 0 0 1 8.25 3h7.5a1.5 1.5 0 0 1 1.5 1.5V6"}],
  ["path", {"d":"M9.25 13.25h5.5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5h-5.5a1.5 1.5 0 0 1-1.5-1.5v-5a1.5 1.5 0 0 1 1.5-1.5"}],
]

const PrinterIcon: Icon = /* @__PURE__ */ createIcon("printer", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M13.93 17.44a5.5 5.5 0 1 1-.56-5.77"}],
  ["path", {"d":"M10.07 6.56a5.5 5.5 0 1 1 .56 5.77"}],
]

const LinkIcon: Icon = /* @__PURE__ */ createIcon("link", iconNode5)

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

const iconNode6: IconNode = [
  ["path", {"d":"M4.5 11v6.75a3 3 0 0 0 3 3h9a3 3 0 0 0 3-3V11"}],
  ["path", {"d":"m16 7.25-2.59-2.59a2 2 0 0 0-2.82 0L8 7.25"}],
  ["path", {"d":"M12 15.25v-7.5"}],
]

const ShareIcon: Icon = /* @__PURE__ */ createIcon("share", iconNode6)

/* -------------------------------------------------------------------------------------------------
 * Root and trigger
 * -----------------------------------------------------------------------------------------------*/

/** Root. Controlled with `open` and `onOpenChange`, or uncontrolled. Modal by default. */
function Menu(props: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root {...props} />
}

/** The button that opens the menu. Pass `render={<Button />}` to use your own element. */
function MenuTrigger(props: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger data-slot="menu-trigger" {...props} />
}

/* -------------------------------------------------------------------------------------------------
 * Content
 * -----------------------------------------------------------------------------------------------*/

interface MenuContentProps extends MenuPrimitive.Popup.Props {
  /** Default `bottom`. Flips when there is no room. */
  side?: MenuPrimitive.Positioner.Props["side"]
  /** Default `start`, so the menu lines up with the trigger's leading edge. */
  align?: MenuPrimitive.Positioner.Props["align"]
  /** Gap to the trigger in px. Default 6. */
  sideOffset?: MenuPrimitive.Positioner.Props["sideOffset"]
  alignOffset?: MenuPrimitive.Positioner.Props["alignOffset"]
  container?: MenuPrimitive.Portal.Props["container"]
}

/** Surface shared by popovers and menus: 12 px radius, surface fill, medium shadow. */
const popupSurface = cn(
  "bg-(color:--chatcn-surface) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-md) rounded-(--chatcn-radius-lg) outline-none",
  "max-h-(--available-height) max-w-(--available-width)",
  // Shadows vanish in forced colors; keep an edge.
  "forced-colors:outline-1 forced-colors:outline-solid",
)

/* -------------------------------------------------------------------------------------------------
 * Motion
 *
 * Enter: opacity, scale from 0.96 and 4 px of travel away from the trigger, 180 ms ease-(--chatcn-ease-out),
 * growing out of the trigger through `--transform-origin`. Exit: 140 ms to scale 0.98, no travel.
 * Opened or dismissed with the keyboard, Base UI sets `data-instant` and nothing animates.
 * Reduced motion keeps the fade and drops scale and travel.
 * -----------------------------------------------------------------------------------------------*/

const popupMotion = cn(
  "ease-(--chatcn-ease-out) origin-(--transform-origin) transition-[opacity,scale,translate] duration-180",
  "data-[starting-style]:scale-96 data-[starting-style]:opacity-0",
  "data-[side=bottom]:data-[starting-style]:-translate-y-1 data-[side=top]:data-[starting-style]:translate-y-1",
  "data-[side=left]:data-[starting-style]:translate-x-1 data-[side=right]:data-[starting-style]:-translate-x-1",
  "data-[side=inline-end]:data-[starting-style]:-translate-x-1 data-[side=inline-start]:data-[starting-style]:translate-x-1",
  "data-[ending-style]:scale-98 data-[ending-style]:opacity-0 data-[ending-style]:duration-140",
  "data-[instant]:transition-none",
  "motion-reduce:translate-none! motion-reduce:scale-none!",
)

/** The floating list. Portalled, positioned and at least as wide as its trigger. */
function MenuContent({
  side = "bottom",
  align = "start",
  sideOffset = 6,
  alignOffset = 0,
  container,
  className,
  ...props
}: MenuContentProps) {
  return (
    <MenuPrimitive.Portal container={container}>
      <MenuPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        className="z-50 outline-none"
      >
        <MenuPrimitive.Popup
          data-slot="menu-content"
          className={cn(
            popupSurface,
            popupMotion,
            "chatcn-scroll min-w-[max(11rem,var(--anchor-width))] overflow-y-auto p-1",
            className,
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

function MenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.Separator>) {
  return (
    <MenuPrimitive.Separator
      data-slot="menu-separator"
      className={cn("bg-(color:--chatcn-border) -mx-1 my-1 h-px", className)}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------------------------------
 * Items
 * -----------------------------------------------------------------------------------------------*/

interface MenuItemProps extends MenuPrimitive.Item.Props {
  /** Indent the label to line up with items that have an icon. */
  inset?: boolean
}

/* -------------------------------------------------------------------------------------------------
 * Geometry: a 12 px container with 4 px padding holds 8 px items, so the radii stay concentric.
 * Highlight is instant: menus are used too often for an animated hover.
 * -----------------------------------------------------------------------------------------------*/

const item = cn(
  "group/menu-item rounded-(--chatcn-radius-md) relative flex min-h-8 w-full cursor-default items-center gap-2 px-2 py-1.5",
  "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) text-start outline-none select-none",
  "data-[highlighted]:bg-(color:--chatcn-fill-hover) data-[popup-open]:bg-(color:--chatcn-fill)",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
  "[&>svg]:text-(color:--chatcn-fg-subtle) data-[highlighted]:[&>svg]:text-(color:--chatcn-fg) [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  "pointer-coarse:min-h-11",
)

/** An action. Put an icon first and a `MenuShortcut` last; both are styled for you. */
function MenuItem({ className, inset, ...props }: MenuItemProps) {
  return (
    <MenuPrimitive.Item
      data-slot="menu-item"
      className={cn(item, inset && "ps-8", className)}
      {...props}
    />
  )
}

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
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode7)

const iconNode8: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode8)

/* -------------------------------------------------------------------------------------------------
 * Item glyph
 * -----------------------------------------------------------------------------------------------*/

/** The icon slot of an async item: idle icon, spinner, check or alert, crossfaded in place. */
function Glyph({
  phase,
  icon,
  instant,
}: {
  phase: ItemPhase
  icon: React.ReactNode
  instant: boolean
}) {
  return (
    <span
      key={phase}
      aria-hidden="true"
      className={cn(
        "grid size-4 shrink-0 place-items-center [&_svg]:size-4",
        phase === "done"
          ? "text-(color:--chatcn-green)"
          : phase === "error"
            ? "text-(color:--chatcn-red)"
            : "text-(color:--chatcn-fg-subtle) group-data-[highlighted]/menu-item:text-(color:--chatcn-fg)",
        !instant &&
          phase !== "idle" &&
          "motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]",
      )}
    >
      {phase === "pending" ? (
        <Spinner className="size-3.5" />
      ) : phase === "done" ? (
        <CheckIcon />
      ) : phase === "error" ? (
        <CircleAlertIcon />
      ) : (
        icon
      )}
    </span>
  )
}

/** Shortcut hint at the end of an item, for example `⌘K`. Decorative: the item stays the name. */
function MenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="menu-shortcut"
      aria-hidden="true"
      className={cn("text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) ms-auto ps-3 tabular-nums", className)}
      {...props}
    />
  )
}

/** Reserved slot at the end of the row, so checking an item never shifts its label. */
function IndicatorSlot({ children }: { children: React.ReactNode }) {
  return (
    <span aria-hidden="true" className="ms-auto grid size-4 shrink-0 place-items-center ps-1">
      {children}
    </span>
  )
}

/** A toggle. The check sits at the end of the row. */
function MenuCheckboxItem({
  className,
  children,
  ...props
}: MenuPrimitive.CheckboxItem.Props & { children?: React.ReactNode }) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="menu-checkbox-item"
      className={cn(item, className)}
      {...props}
    >
      {children}
      <IndicatorSlot>
        <MenuPrimitive.CheckboxItemIndicator className="text-(color:--chatcn-fg) grid place-items-center">
          <CheckIcon />
        </MenuPrimitive.CheckboxItemIndicator>
      </IndicatorSlot>
    </MenuPrimitive.CheckboxItem>
  )
}

/* -------------------------------------------------------------------------------------------------
 * ExportMenu
 * -----------------------------------------------------------------------------------------------*/

/**
 * Export or share a conversation: copy as Markdown, download Markdown or JSON, print or save as
 * PDF, and copy a share link. Copy actions confirm inside the menu (Copied, Link copied) and
 * then close; creating a link shows a spinner in the item until it resolves. Downloads and print
 * close at once, since the browser takes over.
 */
export function ExportMenu({
  messages,
  title,
  options,
  includeReasoning: reasoningProp,
  defaultIncludeReasoning = false,
  onIncludeReasoningChange,
  reasoningToggle,
  formats = DEFAULT_FORMATS,
  link,
  onCreateLink,
  onPrint,
  onExport,
  trigger,
  align = "end",
  side = "bottom",
  disabled = false,
  showSizes = true,
  defaultOpen = false,
  className,
}: ExportMenuProps) {
  const [open, setOpen] = React.useState(defaultOpen)
  const [phases, setPhases] = React.useState<Partial<Record<ExportFormat, ItemPhase>>>({})
  const [instant, setInstant] = React.useState(false)
  // Sizes crossfade only when a pointer toggles reasoning, never on open or from the keyboard.
  const [recount, setRecount] = React.useState(false)
  const [announce, setAnnounce] = React.useState("")
  const [innerReasoning, setInnerReasoning] = React.useState(defaultIncludeReasoning)
  const includeReasoning = reasoningProp ?? innerReasoning
  const closeTimer = React.useRef(0)

  const list = React.useCallback(
    () => (typeof messages === "function" ? messages() : messages),
    [messages],
  )
  const hasReasoning = React.useMemo(
    () =>
      typeof messages !== "function" &&
      messages.some((m) => m.parts.some((p) => p.type === "reasoning")),
    [messages],
  )
  const empty = typeof messages !== "function" && messages.length === 0
  const showToggle = reasoningToggle ?? hasReasoning
  const canLink = Boolean(link || onCreateLink)
  const shown = formats.filter((f) => f !== "copy-link" || canLink)

  React.useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  // What each download weighs, counted only while the menu is open. Toggling Include reasoning
  // recounts in place, so the toggle's effect is visible before anything is written.
  const sizes = React.useMemo(() => {
    if (!open || !showSizes || typeof messages === "function" || messages.length === 0) return null
    // A fixed date for counting: the stamp's length never changes, and a render must not read the
    // clock (Next.js prerender). The real export stamps the moment it is written.
    const opts: ChatcnExportOptions = { ...options, title, includeReasoning, date: new Date(0) }
    const bytes = (text: string) => new TextEncoder().encode(text).length
    return {
      "download-markdown": formatBytes(bytes(toMarkdown(messages, opts))),
      "download-json": formatBytes(bytes(toJSON(messages, opts))),
    } as Partial<Record<ExportFormat, string>>
  }, [open, showSizes, messages, options, title, includeReasoning])

  const exportOptions = (): ChatcnExportOptions => ({ ...options, title, includeReasoning })

  const setPhase = (format: ExportFormat, phase: ItemPhase) =>
    setPhases((prev) => ({ ...prev, [format]: phase }))

  /** Confirms in the item, then closes. Interruptible: reopening clears the timer. */
  const confirmThenClose = (format: ExportFormat, message: string) => {
    setPhase(format, "done")
    setAnnounce(message)
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setOpen(false), 900)
  }

  const run = async (format: ExportFormat, event: React.MouseEvent) => {
    setInstant(event.detail === 0)
    const opts = exportOptions()
    if (format === "copy-markdown") {
      const md = toMarkdown(list(), opts)
      try {
        await navigator.clipboard.writeText(md)
        onExport?.(format, md)
        confirmThenClose(format, "Markdown copied")
      } catch {
        setPhase(format, "error")
        setAnnounce("Could not copy. Allow clipboard access, then try again.")
      }
      return
    }
    if (format === "copy-link") {
      setPhase(format, "pending")
      try {
        const url = link ?? (await onCreateLink?.())
        if (!url) throw new Error("No link")
        await navigator.clipboard.writeText(url)
        onExport?.(format, url)
        confirmThenClose(format, "Link copied")
      } catch {
        setPhase(format, "error")
        setAnnounce("Could not create a link. Check your connection, then try again.")
      }
      return
    }
    if (format === "download-markdown") {
      const md = toMarkdown(list(), opts)
      downloadText(exportFilename(title, "md"), md, "text/markdown")
      onExport?.(format, md)
    } else if (format === "download-json") {
      const json = toJSON(list(), opts)
      downloadText(exportFilename(title, "json"), json, "application/json")
      onExport?.(format, json)
    } else if (format === "print") {
      const html = toPrintHtml(list(), opts)
      if (onPrint) onPrint(html)
      else printHtml(html)
      onExport?.(format, html)
    }
    setOpen(false)
  }

  const label = (format: ExportFormat) => {
    const phase = phases[format] ?? "idle"
    if (format === "copy-markdown")
      return phase === "done"
        ? "Copied"
        : phase === "error"
          ? "Copy failed, try again"
          : "Copy as Markdown"
    if (format === "copy-link")
      return phase === "pending"
        ? "Creating link…"
        : phase === "done"
          ? "Link copied"
          : phase === "error"
            ? "Link failed, try again"
            : "Copy link"
    if (format === "download-markdown") return "Download Markdown"
    if (format === "download-json") return "Download JSON"
    return "Print or save as PDF"
  }

  const icons: Record<ExportFormat, React.ReactNode> = {
    "copy-markdown": <CopyIcon />,
    "download-markdown": <DownloadIcon />,
    "download-json": <FileCodeIcon />,
    print: <PrinterIcon />,
    "copy-link": <LinkIcon />,
  }
  const hints: Partial<Record<ExportFormat, string>> = sizes ?? {
    "download-markdown": ".md",
    "download-json": ".json",
  }

  // One separator between what you take away (copy, download) and what you hand on (print, link).
  const group = (f: ExportFormat) => (f === "print" || f === "copy-link" ? 1 : 0)

  const triggerElement = trigger ?? (
    <Button size="sm" className={cn("pointer-coarse:h-11", className)}>
      <ShareIcon />
      Export
    </Button>
  )

  return (
    <>
      <Menu
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (next) {
            window.clearTimeout(closeTimer.current)
            setPhases({})
            setRecount(false)
          }
        }}
      >
        <MenuTrigger disabled={disabled || empty} render={triggerElement} />
        <MenuContent align={align} side={side} className="min-w-60">
          {shown.map((format, i) => {
            const phase = phases[format] ?? "idle"
            const async = format === "copy-markdown" || format === "copy-link"
            const prev = shown[i - 1]
            return (
              <React.Fragment key={format}>
                {prev && group(prev) !== group(format) ? <MenuSeparator /> : null}
                <MenuItem
                  closeOnClick={!async}
                  data-export-format={format}
                  data-export-state={phase}
                  aria-busy={phase === "pending" || undefined}
                  onClick={(event) => {
                    if (phase === "pending") return
                    void run(format, event)
                  }}
                >
                  <Glyph phase={phase} icon={icons[format]} instant={instant} />
                  <span
                    className={cn(
                      "min-w-0 flex-1 truncate",
                      phase === "error" && "text-(color:--chatcn-fg-muted)",
                    )}
                  >
                    {label(format)}
                  </span>
                  {hints[format] ? (
                    <MenuShortcut data-slot="export-menu-size" className="min-w-14 text-end">
                      <span
                        key={hints[format]}
                        className={cn(
                          "inline-block",
                          recount &&
                            "motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]",
                        )}
                      >
                        {hints[format]}
                      </span>
                    </MenuShortcut>
                  ) : null}
                </MenuItem>
              </React.Fragment>
            )
          })}
          {showToggle ? (
            <>
              <MenuSeparator />
              <MenuCheckboxItem
                checked={includeReasoning}
                onClick={(event) => setRecount(event.detail !== 0)}
                onCheckedChange={(checked) => {
                  if (reasoningProp === undefined) setInnerReasoning(checked)
                  onIncludeReasoningChange?.(checked)
                }}
                className="ps-8"
              >
                Include reasoning
              </MenuCheckboxItem>
            </>
          ) : null}
        </MenuContent>
      </Menu>
      <span aria-live="polite" className="sr-only">
        {announce}
      </span>
    </>
  )
}

export default ExportMenu
