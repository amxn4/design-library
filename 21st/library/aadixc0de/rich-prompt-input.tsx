"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { type Editor, EditorContent, type UseEditorOptions, type JSONContent, useEditor, Extension, Node as TiptapNode, ReactNodeViewRenderer, type NodeViewProps, NodeViewWrapper } from "@tiptap/react"
import { createPortal } from "react-dom"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-accent-fg:var(--chatcn-bg);--chatcn-alpha-200:oklch(0 0 0 / 0.05);--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-2xl:24px;--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-accent-fg:var(--chatcn-bg);--chatcn-alpha-200:oklch(1 0 0 / 0.06);--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-shimmer{color: transparent; background-image: linear-gradient(90deg, var(--chatcn-fg-subtle) 0%, var(--chatcn-fg-subtle) 40%, var(--chatcn-fg) 50%, var(--chatcn-fg-subtle) 60%, var(--chatcn-fg-subtle) 100%); background-size: 250% 100%; background-clip: text; -webkit-background-clip: text; animation: chatcn-shimmer 1.6s linear infinite;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }@media (prefers-reduced-motion: reduce){.chatcn-shimmer{animation:none;color:var(--chatcn-fg-subtle);background-image:none}}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-rich-prompt-input")) {
  const style = document.createElement("style")
  style.id = "chatcn-rich-prompt-input"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/** Minimal JSON shape of the editor document, compatible with TipTap `JSONContent`. */
export interface RichPromptJSON {
  type?: string
  attrs?: Record<string, unknown>
  content?: RichPromptJSON[]
  text?: string
  [key: string]: unknown
}

/* -------------------------------------------------------------------------------------------------
 * Shared data and logic for the rich composer: mention and command shapes, fuzzy matching with the
 * matched characters, grouping, caret placement and the serialized prompt value. No React state
 * and no editor imports, so the menus also work with a plain textarea.
 * -----------------------------------------------------------------------------------------------*/

type MentionKind = "file" | "folder" | "symbol" | "person" | "agent" | "connector" | "url"

export interface MentionItem {
  id: string
  kind: MentionKind
  /** What the row and the chip show: a file name, a person, an agent. */
  label: string
  /** Secondary text in the row: a folder path, a handle, a short description. Also searched. */
  detail?: string
  /** What the mention becomes in plain text, for example the full path. Defaults to `label`. */
  value?: string
  /** Extra search terms. */
  keywords?: string[]
  /** Group heading. Defaults to the kind ("Files", "Agents"). */
  group?: string
  /** Overrides the kind icon, for example a connector logo. Decorative. */
  icon?: React.ReactNode
  disabled?: boolean
  /** Why it can't be picked, shown in place of the detail: "Connect Linear to mention issues". */
  disabledReason?: string
}

/* -------------------------------------------------------------------------------------------------
 * Trigger detection, shared by the rich input and the textarea hook
 * -----------------------------------------------------------------------------------------------*/

type TriggerChar = "@" | "/"

/* -------------------------------------------------------------------------------------------------
 * Serialized prompt
 * -----------------------------------------------------------------------------------------------*/

interface RichPromptMention {
  id: string
  kind: MentionKind
  label: string
  /** Plain text form, for example the path. */
  value: string
}

interface RichPromptCommand {
  name: string
  /** Text after the command up to the next chip or line end, trimmed. */
  args: string
}

type RichPromptSegment =
  | { type: "text"; text: string }
  | { type: "mention"; mention: RichPromptMention }
  | { type: "command"; name: string }
  | { type: "variable"; name: string }
  | { type: "break" }

interface RichPromptValue {
  /** Model-ready text: mentions as `@value`, commands as `/name`, unfilled variables as `{{name}}`. */
  text: string
  /** Each mentioned entity once, in order of first appearance. */
  mentions: RichPromptMention[]
  commands: RichPromptCommand[]
  /** Variables still waiting for a value. */
  variables: string[]
  /** Ordered pieces, for rendering the sent message with chips. */
  segments: RichPromptSegment[]
  /** The editor document, for drafts. Pass it back as `defaultValue`. */
  json: RichPromptJSON
}

export interface RichPromptInputHandle {
  /** The TipTap editor, once mounted. */
  editor: Editor | null
  focus: (position?: "start" | "end") => void
  clear: () => void
  /** Replaces the content. Strings parse `{{name}}` into variables. */
  setContent: (value: string | RichPromptJSON) => void
  insertText: (text: string) => void
  insertMention: (item: MentionItem) => void
  /** Inserts text with `{{variables}}` and selects the first one. */
  insertTemplate: (template: string) => void
  /** Types a trigger at the caret, opening its menu. For "@ Add context" buttons. */
  openMenu: (trigger: TriggerChar) => void
  getValue: () => RichPromptValue
}

interface RichContextValue {
  handle: RichPromptInputHandle
  iconFor: (id: string) => React.ReactNode
}

const RichContext = React.createContext<RichContextValue | null>(null)

/** The editor handle from inside a `RichPromptInput`, for custom tools such as an "@" button. */
export function useRichPromptInput() {
  const context = React.useContext(RichContext)
  if (!context) throw new Error("useRichPromptInput must be used inside <RichPromptInput>.")
  return context.handle
}

/* -------------------------------------------------------------------------------------------------
 * Editor surface
 * -----------------------------------------------------------------------------------------------*/

export interface RichPromptInputEditorProps extends React.ComponentProps<"div"> {
  placeholder?: string
  /** Accessible name. Default "Message". */
  "aria-label"?: string
  /** Second line of the mention menu's empty state. */
  mentionEmptyHint?: React.ReactNode
}

interface ActiveTrigger {
  trigger: TriggerChar
  query: string
  from: number
  to: number
}

interface EditorUiState {
  trigger: ActiveTrigger | null
  empty: boolean
  /** Argument hint for a command right before the caret. */
  hint: { text: string; pos: number } | null
  activeOption?: string
}

/* -------------------------------------------------------------------------------------------------
 * Context
 * -----------------------------------------------------------------------------------------------*/

export type MentionSource = MentionItem[] | ((query: string) => MentionItem[] | Promise<MentionItem[]>)

export interface SlashCommand {
  /** Without the slash: `review`, `test`, `compact`. */
  name: string
  description: string
  /** Group heading, for example "Session", "Code", "Skills". */
  category?: string
  /** Ghost text shown after the command is inserted: `<pr-number> [--strict]`. */
  argumentHint?: string
  /** Shortcut keys shown as `Kbd`, for example `["⌘", "K"]`. Decorative. */
  shortcut?: string[]
  /** `skill` rows read as reusable instructions rather than built-in commands. */
  kind?: "command" | "skill"
  /** Expands into this text instead of a chip. `{{name}}` becomes a variable to fill. */
  template?: string
  /** Runs right away (for example `/clear`) instead of being inserted. */
  immediate?: boolean
  keywords?: string[]
  icon?: React.ReactNode
  disabled?: boolean
  disabledReason?: string
}

interface RichConfig {
  mentions?: MentionSource
  recentMentions?: string[]
  commands?: SlashCommand[]
  recentCommands?: string[]
  onCommandRun?: (command: SlashCommand) => void
  onMentionSelect?: (item: MentionItem) => void
  menuSide?: "top" | "bottom" | "auto"
}

/* -------------------------------------------------------------------------------------------------
 * Suggestion popup parts, shared by MentionMenu and SlashMenu
 *
 * Focus never leaves the editor. The editor forwards keys through `menuRef.onKeyDown`, the popup
 * tracks the active row and reports its id for `aria-activedescendant`. Rows are found in the DOM,
 * so any markup composed from these parts navigates correctly.
 *
 * Motion: none. The menu opens from typing and is used all day, so it appears and updates
 * instantly, and the active row moves without a transition.
 * -----------------------------------------------------------------------------------------------*/

interface MentionMenuHandle {
  /**
   * Arrow keys (and Ctrl+N, Ctrl+P) move, Enter and Tab pick, Escape closes. Returns true when
   * the key was used, so the caller can `preventDefault`.
   */
  onKeyDown: (event: KeyboardEvent | React.KeyboardEvent) => boolean
}

const EditorUiContext = React.createContext<{
  editor: Editor | null
  ui: EditorUiState
  setUi: React.Dispatch<React.SetStateAction<EditorUiState>>
  config: RichConfig
  labelRef: React.RefObject<string>
  menuRef: React.RefObject<MentionMenuHandle | null>
  wrapperRef: React.RefObject<HTMLDivElement | null>
  dismissedRef: React.RefObject<number | null>
  insertMention: (item: MentionItem, range?: { from: number; to: number }) => void
  runCommand: (command: SlashCommand, range: { from: number; to: number }) => void
} | null>(null)

/* -------------------------------------------------------------------------------------------------
 * Types and context
 * -----------------------------------------------------------------------------------------------*/

export type PromptInputStatus = "idle" | "submitting" | "streaming"

type PromptInputVariant = "default" | "floating" | "minimal" | "hero"

type SubmitOn = "enter" | "mod-enter" | "auto"

interface PromptInputContextValue {
  value: string
  setValue: (value: string) => void
  submit: () => void
  stop: () => void
  status: PromptInputStatus
  disabled: boolean
  /** Nothing to send: no text and no `hasContent`. */
  empty: boolean
  variant: PromptInputVariant
  submitOn: SubmitOn
  textareaRef: React.RefObject<HTMLTextAreaElement | null>
  openFilePicker: () => void
  /** False when no `onFiles` handler is set. */
  acceptsFiles: boolean
  handlePaste: (event: React.ClipboardEvent<HTMLTextAreaElement>) => void
}

const PromptInputContext = React.createContext<PromptInputContextValue | null>(null)

/** Reads the composer state from inside a `PromptInput`, for custom tools and actions. */
export function usePromptInput() {
  const context = React.useContext(PromptInputContext)
  if (!context) throw new Error("usePromptInput must be used inside <PromptInput>.")
  return context
}

/* -------------------------------------------------------------------------------------------------
 * Caret placement
 * -----------------------------------------------------------------------------------------------*/

interface CaretRect {
  top: number
  bottom: number
  left: number
  right: number
}

/* -------------------------------------------------------------------------------------------------
 * Surface: the same type scale and padding as PromptInputTextarea, per variant
 * -----------------------------------------------------------------------------------------------*/

const editorVariant: Record<PromptInputVariant, string> = {
  default: "text-[0.9375rem]/[1.5rem] tracking-[-0.006em] min-h-12 px-4 pt-3.5 pb-1.5",
  floating: "text-[0.9375rem]/[1.5rem] tracking-[-0.006em] min-h-12 px-4 pt-3.5 pb-1.5",
  minimal: "text-[0.9375rem]/[1.5rem] tracking-[-0.006em] min-h-9 px-2.5 py-1.5",
  hero: "text-[1.125rem]/[1.625rem] tracking-[-0.015em] min-h-24 px-5 pt-5 pb-2 tracking-[-0.005em]",
}

function editorSurface(variant: PromptInputVariant) {
  return cn(
    "text-(color:--chatcn-fg) block w-full [overflow-wrap:anywhere] whitespace-pre-wrap outline-none",
    "pointer-coarse:text-[1rem]/[1.5rem] pointer-coarse:tracking-[-0.01em] chatcn-scroll max-h-[40vh] overflow-y-auto",
    // Past the 40vh cap, the line cut by an edge fades out instead of ending mid-glyph.
    "data-[fade-bottom]:[--chatcn-fade-bottom:20px] data-[fade-top]:[--chatcn-fade-top:20px]",
    "[mask-image:linear-gradient(to_bottom,transparent,#000_var(--chatcn-fade-top,0px),#000_calc(100%-var(--chatcn-fade-bottom,0px)),transparent)]",
    "aria-disabled:cursor-not-allowed aria-disabled:opacity-60",
    editorVariant[variant],
  )
}

/* -------------------------------------------------------------------------------------------------
 * Argument hint
 * -----------------------------------------------------------------------------------------------*/

/**
 * Ghost text after an inserted command, the way a terminal shows usage: `<pr-number> [--strict]`.
 * Decorative and click-through; it disappears as soon as an argument is typed.
 */
function SlashArgumentHint({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="slash-argument-hint"
      aria-hidden="true"
      className={cn(
        "text-(color:--chatcn-fg-subtle) pointer-events-none font-mono whitespace-pre select-none",
        className,
      )}
      {...props}
    />
  )
}

/** Returns the caret rect in viewport coordinates, or null when it is not on screen. */
type CaretAnchor = () => CaretRect | null

type MenuSide = "top" | "bottom"

interface MentionMenuPopupProps extends Omit<React.ComponentProps<"div">, "children"> {
  open: boolean
  onOpenChange?: (open: boolean) => void
  /** Caret rect getter. Without one the popup renders in place, for docs and custom layouts. */
  anchor?: CaretAnchor | null
  /** Preferred side of the caret. `auto` picks the side with room and keeps it while open. */
  side?: MenuSide | "auto"
  /** Default 320. */
  width?: number
  /** Default 320. */
  maxHeight?: number
  menuRef?: React.Ref<MentionMenuHandle>
  /** Called with the active option's DOM id, for `aria-activedescendant` on the editor. */
  onActiveChange?: (id: string | undefined) => void
  /** Accessible name of the listbox. */
  label: string
  /** Change it when the query changes: the first row becomes active again. */
  resetKey?: string
  /** Shown under the list in a polite live region: empty and loading states. */
  status?: React.ReactNode
  /** Shown under everything: usage for the active row, a hint. */
  footer?: React.ReactNode
  /** Portal container. Default `document.body`. */
  container?: HTMLElement | null
  /** Listbox id. Generated by default. */
  listId?: string
  /** Text direction at the caret, so the popup lines up with the trigger. Default: the document's. */
  dir?: "ltr" | "rtl"
  children?: React.ReactNode
}

/* -------------------------------------------------------------------------------------------------
 * MentionMenu
 * -----------------------------------------------------------------------------------------------*/

interface MentionMenuProps
  extends Omit<MentionMenuPopupProps, "children" | "label" | "resetKey" | "status" | "onSelect"> {
  items: MentionItem[]
  /** Text typed after the `@`. */
  query: string
  onSelect: (item: MentionItem) => void
  /** Ids used recently, most recent first. Shown first while the query is empty. */
  recent?: string[]
  /** Shows a searching row under the current results. */
  loading?: boolean
  /** Fuzzy filter `items` by `query`. Turn off when your search already filtered them. */
  filter?: boolean
  /** Most rows. Default 50. */
  limit?: number
  /** Second line of the empty state. */
  emptyHint?: React.ReactNode
  /** Accessible name. Default "Mentions". */
  label?: string
}

interface RankOptions {
  /** Ids (mentions) or names (commands) used recently, most recent first. Shown first while the query is empty. */
  recent?: string[]
  /** Most rows to show. Default 50. */
  limit?: number
  /** Heading for the recent group. Default "Recent". */
  recentLabel?: string
  /** Order of the groups while the query is empty. Default: first appearance. */
  groupOrder?: string[]
}

/* -------------------------------------------------------------------------------------------------
 * Ranking and grouping
 * -----------------------------------------------------------------------------------------------*/

interface RankedItem<T> {
  item: T
  score: number
  /** Matched indices in `label` (mentions) or `name` (commands). */
  labelIndices: number[]
  /** Matched indices in `detail` when the label itself did not match. */
  detailIndices: number[]
}

interface RankedGroup<T> {
  key: string
  label: string
  items: RankedItem<T>[]
}

const KIND_GROUP: Record<MentionKind, string> = {
  file: "Files",
  folder: "Folders",
  symbol: "Symbols",
  agent: "Agents",
  person: "People",
  connector: "Connectors",
  url: "Links",
}

/* -------------------------------------------------------------------------------------------------
 * Fuzzy matching
 *
 * Case-insensitive subsequence match. Contiguous runs and word starts (after / . - _ space, or a
 * camelCase hump) score higher, gaps and long targets lower. Returns the matched indices so the
 * row can emphasize exactly the characters that matched.
 * -----------------------------------------------------------------------------------------------*/

interface FuzzyMatch {
  score: number
  indices: number[]
}

function isBoundary(text: string, i: number) {
  if (i === 0) return true
  const prev = text[i - 1] ?? ""
  const char = text[i] ?? ""
  if (/[\s/\\._\-:#@]/.test(prev)) return true
  return char !== char.toLowerCase() && prev === prev.toLowerCase()
}

function scan(q: string, t: string, text: string, preferBoundary: boolean): FuzzyMatch | null {
  const indices: number[] = []
  let score = 0
  let from = 0
  for (let k = 0; k < q.length; k++) {
    const char = q[k] as string
    const prev = indices[indices.length - 1]
    let pick = -1
    for (let i = from; i < t.length; i++) {
      if (t[i] !== char) continue
      if (pick === -1) pick = i
      // Stay contiguous when the previous character matched right before this one.
      if (!preferBoundary || i === (prev ?? -2) + 1) break
      if (isBoundary(text, i)) {
        pick = i
        break
      }
    }
    if (pick === -1) return null
    score += 10
    if (prev !== undefined && pick === prev + 1) score += 14
    if (isBoundary(text, pick)) score += 12
    if (prev !== undefined) score -= Math.min(pick - prev - 1, 12)
    indices.push(pick)
    from = pick + 1
  }
  return { score: score - t.length * 0.2, indices }
}

function fuzzyMatch(query: string, text: string): FuzzyMatch | null {
  if (!query) return { score: 0, indices: [] }
  const q = query.toLowerCase()
  const t = text.toLowerCase()
  if (q.length > t.length) return null

  // A contiguous hit beats any scattered one; prefer it when it exists.
  const at = t.indexOf(q)
  if (at !== -1) {
    const indices = Array.from({ length: q.length }, (_, k) => at + k)
    const score =
      100 + q.length * 12 + (at === 0 ? 40 : isBoundary(text, at) ? 24 : 0) - at - t.length * 0.2
    return { score, indices }
  }

  // Word starts first ("rt" picks the t of ".ts" in "runs.ts"), plain leftmost as the fallback
  // when jumping ahead would leave later characters without a match.
  return scan(q, t, text, true) ?? scan(q, t, text, false)
}

function isContiguous(indices: number[]) {
  return (
    indices.length > 0 &&
    (indices[indices.length - 1] as number) - (indices[0] as number) === indices.length - 1
  )
}

function rankFields(query: string, primary: string, secondary: (string | undefined)[]) {
  const main = fuzzyMatch(query, primary)
  // A scattered label hit must earn about 10 points per character ("rnts" in runs.ts does,
  // "no" in pagination.ts does not).
  let best: { score: number; field: number; indices: number[] } | null =
    main && main.score >= query.length * 10
      ? { score: main.score + 30, field: -1, indices: main.indices }
      : null
  secondary.forEach((value, field) => {
    if (!value) return
    const m = fuzzyMatch(query, value)
    // Secondary text is long and noisy: only contiguous hits count.
    if (!m || !isContiguous(m.indices)) return
    if (!best || m.score * 0.7 > best.score)
      best = { score: m.score * 0.7, field, indices: m.indices }
  })
  return best as { score: number; field: number; indices: number[] } | null
}

function groupRanked<T>(
  ranked: (RankedItem<T> & { group: string; key: string })[],
  query: string,
  options: RankOptions,
): RankedGroup<T>[] {
  const { recent = [], limit = 50, recentLabel = "Recent", groupOrder } = options
  const groups = new Map<string, RankedGroup<T>>()
  const add = (key: string, label: string, entry: RankedItem<T>) => {
    let group = groups.get(key)
    if (!group) {
      group = { key, label, items: [] }
      groups.set(key, group)
    }
    group.items.push(entry)
  }

  if (!query) {
    const recentSet = new Set(recent)
    const recents = recent
      .map((id) => ranked.find((r) => r.key === id))
      .filter((r): r is NonNullable<typeof r> => Boolean(r))
    for (const r of recents) add("__recent", recentLabel, r)
    const rest = ranked.filter((r) => !recentSet.has(r.key))
    const order = groupOrder ?? []
    const sorted = [...rest].sort((a, b) => {
      const ia = order.indexOf(a.group)
      const ib = order.indexOf(b.group)
      return (ia === -1 ? order.length : ia) - (ib === -1 ? order.length : ib)
    })
    for (const r of sorted) add(r.group, r.group, r)
  } else {
    // Groups ordered by their best hit, rows by score.
    const sorted = [...ranked].sort((a, b) => b.score - a.score)
    for (const r of sorted) add(r.group, r.group, r)
  }

  let left = limit
  const out: RankedGroup<T>[] = []
  for (const group of groups.values()) {
    if (left <= 0) break
    const items = group.items.slice(0, left)
    left -= items.length
    out.push({ ...group, items })
  }
  return out
}

/** Filters, ranks and groups mention items for a query. */
function rankMentions(
  items: MentionItem[],
  query: string,
  options: RankOptions = {},
): RankedGroup<MentionItem>[] {
  const ranked: (RankedItem<MentionItem> & { group: string; key: string })[] = []
  for (const item of items) {
    const group = item.group ?? KIND_GROUP[item.kind]
    if (!query) {
      ranked.push({ item, score: 0, labelIndices: [], detailIndices: [], group, key: item.id })
      continue
    }
    const best = rankFields(query, item.label, [item.detail, item.value, ...(item.keywords ?? [])])
    if (!best) continue
    ranked.push({
      item,
      score: best.score - (item.disabled ? 20 : 0),
      labelIndices: best.field === -1 ? best.indices : [],
      detailIndices: best.field === 0 ? best.indices : [],
      group,
      key: item.id,
    })
  }
  return groupRanked(ranked, query, {
    groupOrder: Object.values(KIND_GROUP),
    ...options,
  })
}

function groupUnfiltered(items: MentionItem[], query: string): RankedGroup<MentionItem>[] {
  const groups = new Map<string, RankedGroup<MentionItem>>()
  for (const item of items) {
    const key = item.group ?? KIND_GROUP[item.kind]
    let group = groups.get(key)
    if (!group) {
      group = { key, label: key, items: [] }
      groups.set(key, group)
    }
    group.items.push({
      item,
      score: 0,
      labelIndices: fuzzyMatch(query, item.label)?.indices ?? [],
      detailIndices: [],
    })
  }
  return [...groups.values()]
}

function optionId(listId: string, value: string) {
  return `${listId}-${value.replace(/[^\w-]/g, "_")}`
}

interface MenuPlacement {
  side: MenuSide
  style: React.CSSProperties
}

/**
 * Places a menu next to the caret with fixed positioning. The side is picked once by the caller
 * (pass `lockedSide` to keep it while the list shrinks), the start edge follows the caret and stays
 * inside the viewport.
 */
function placeMenu(
  rect: CaretRect,
  {
    width,
    maxHeight,
    side = "auto",
    lockedSide,
    gap = 6,
    margin = 8,
    dir = "ltr",
  }: {
    width: number
    maxHeight: number
    side?: MenuSide | "auto"
    lockedSide?: MenuSide
    gap?: number
    margin?: number
    dir?: "ltr" | "rtl"
  },
): MenuPlacement {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const below = vh - rect.bottom - gap - margin
  const above = rect.top - gap - margin
  const chosen: MenuSide =
    lockedSide ??
    (side !== "auto"
      ? side === "bottom" && below < 160 && above > below
        ? "top"
        : side === "top" && above < 160 && below > above
          ? "bottom"
          : side
      : below >= Math.min(maxHeight, 240) || below >= above
        ? "bottom"
        : "top")
  const w = Math.min(width, vw - margin * 2)
  const style: React.CSSProperties = {
    position: "fixed",
    width: w,
    maxHeight: Math.max(120, Math.min(maxHeight, chosen === "bottom" ? below : above)),
  }
  // Line the popup up a little before the trigger character, inside the viewport.
  if (dir === "rtl") {
    style.right = Math.min(Math.max(margin, vw - rect.right - 8), vw - w - margin)
  } else {
    style.left = Math.min(Math.max(margin, rect.left - 8), vw - w - margin)
  }
  if (chosen === "bottom") style.top = rect.bottom + gap
  else style.bottom = vh - rect.top + gap
  return { side: chosen, style }
}

/** Surface shared by popovers and menus: 12 px radius, surface fill, medium shadow. */
const popupSurface = cn(
  "bg-(color:--chatcn-surface) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-md) rounded-(--chatcn-radius-lg) outline-none",
  "max-h-(--available-height) max-w-(--available-width)",
  // Shadows vanish in forced colors; keep an edge.
  "forced-colors:outline-1 forced-colors:outline-solid",
)

interface PopupContextValue {
  listId: string
  active: string | undefined
  setActive: (value: string) => void
}

const PopupContext = React.createContext<PopupContextValue | null>(null)

/** The floating listbox, anchored to the caret. Holds the active row and the keyboard handle. */
function MentionMenuPopup({
  open,
  onOpenChange,
  anchor,
  side = "auto",
  width = 320,
  maxHeight = 320,
  menuRef,
  onActiveChange,
  label,
  resetKey,
  status,
  footer,
  container,
  listId: listIdProp,
  dir: dirProp,
  className,
  style,
  children,
  ...props
}: MentionMenuPopupProps) {
  const generated = React.useId()
  const listId = listIdProp ?? `chatcn-menu-${generated.replace(/:/g, "")}`
  const listRef = React.useRef<HTMLDivElement>(null)
  const [active, setActiveState] = React.useState<string>()
  const activeRef = React.useRef(active)
  activeRef.current = active

  const options = React.useCallback(
    () =>
      Array.from(
        listRef.current?.querySelectorAll<HTMLElement>(
          '[role="option"]:not([aria-disabled="true"])',
        ) ?? [],
      ),
    [],
  )

  const setActive = React.useCallback((value: string) => setActiveState(value), [])

  // Keep the active row valid: first row on open and on every new query, and whenever the
  // active row disappears from the results.
  const lastReset = React.useRef<string | undefined>(undefined)
  React.useLayoutEffect(() => {
    if (!open) {
      lastReset.current = undefined
      return
    }
    const rows = options()
    const values = rows.map((row) => row.dataset.value as string)
    const reset = lastReset.current !== (resetKey ?? "")
    lastReset.current = resetKey ?? ""
    if (reset || !active || !values.includes(active)) {
      const next = values[0]
      if (next !== active) setActiveState(next)
      if (reset && listRef.current) listRef.current.scrollTop = 0
    }
  })

  const activeId = open && active ? optionId(listId, active) : undefined
  const onActiveChangeRef = React.useRef(onActiveChange)
  onActiveChangeRef.current = onActiveChange
  React.useEffect(() => {
    onActiveChangeRef.current?.(activeId)
  }, [activeId])
  React.useEffect(() => () => onActiveChangeRef.current?.(undefined), [])

  // One key handler for both routes: the editor forwards its keys through `menuRef`, and the list
  // handles them itself when it has focus (Tab into a menu shown without an editor).
  const onKey = React.useCallback(
    (event: KeyboardEvent | React.KeyboardEvent) => {
      if (!open) return false
      const key = event.key
      const ctrl = event.ctrlKey && !event.metaKey && !event.altKey
      const down = key === "ArrowDown" || (ctrl && key === "n")
      const up = key === "ArrowUp" || (ctrl && key === "p")
      if (down || up) {
        const rows = options()
        if (rows.length === 0) return true
        const values = rows.map((row) => row.dataset.value as string)
        const at = activeRef.current ? values.indexOf(activeRef.current) : -1
        const next = down ? (at + 1) % values.length : (at - 1 + values.length) % values.length
        setActiveState(values[next])
        rows[next]?.scrollIntoView({ block: "nearest" })
        return true
      }
      if ((key === "Enter" || key === "Tab") && !event.shiftKey) {
        const row = options().find((r) => r.dataset.value === activeRef.current)
        if (!row) return false
        row.click()
        return true
      }
      if (key === "Escape") {
        onOpenChange?.(false)
        return true
      }
      return false
    },
    [open, onOpenChange, options],
  )
  React.useImperativeHandle(menuRef, () => ({ onKeyDown: onKey }), [onKey])

  // Fixed placement next to the caret. The side is chosen once per opening so the list never
  // jumps across the caret while results shrink.
  const lockedSide = React.useRef<MenuSide | undefined>(undefined)
  const [placement, setPlacement] = React.useState<{ side: MenuSide; style: React.CSSProperties }>()
  const [, force] = React.useReducer((n: number) => n + 1, 0)
  React.useLayoutEffect(() => {
    if (!open || !anchor) {
      lockedSide.current = undefined
      setPlacement(undefined)
      return
    }
    const rect = anchor()
    if (!rect) return
    const dir = dirProp ?? (document.documentElement.dir === "rtl" ? "rtl" : "ltr")
    const next = placeMenu(rect, { width, maxHeight, side, lockedSide: lockedSide.current, dir })
    lockedSide.current = next.side
    setPlacement((prev) => (prev && JSON.stringify(prev) === JSON.stringify(next) ? prev : next))
  })
  const floating = Boolean(anchor)
  React.useEffect(() => {
    if (!open || !floating) return
    window.addEventListener("resize", force)
    window.addEventListener("scroll", force, true)
    return () => {
      window.removeEventListener("resize", force)
      window.removeEventListener("scroll", force, true)
    }
  }, [open, floating])

  // Fade only the edges that hide rows. Rows change with every keystroke, so measure each render;
  // the state bails out unless an edge flips.
  const [fade, setFade] = React.useState({ top: false, bottom: false })
  const measureFade = React.useCallback(() => {
    const el = listRef.current
    if (!el) return
    const top = el.scrollTop > 1
    const bottom = el.scrollHeight - el.clientHeight - el.scrollTop > 1
    setFade((prev) => (prev.top === top && prev.bottom === bottom ? prev : { top, bottom }))
  }, [])
  React.useLayoutEffect(measureFade)

  if (!open) return null

  const popup = (
    <div
      data-slot="mention-menu"
      data-side={placement?.side}
      className={cn(
        popupSurface,
        "text-[0.875rem]/[1.25rem] tracking-[-0.003em] flex flex-col overflow-hidden",
        floating ? "z-50" : "relative",
        floating && !placement && "invisible",
        className,
      )}
      style={
        floating
          ? { ...placement?.style, ...style }
          : { width, maxWidth: "100%", maxHeight, ...style }
      }
      {...props}
    >
      <PopupContext.Provider value={{ listId, active, setActive }}>
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={label}
          aria-activedescendant={activeId}
          // The field drives the list with aria-activedescendant while it has focus. The list is
          // in the tab order too, so its scroll is reachable without a field (a menu shown in
          // place) and it answers the same keys. A press on it never takes focus from the field.
          tabIndex={0}
          onKeyDown={(event) => {
            // Tab picks from the editor, but on the list itself it moves focus on as usual.
            if (event.key !== "Tab" && onKey(event)) event.preventDefault()
          }}
          onMouseDown={(event) => event.preventDefault()}
          onScroll={measureFade}
          data-fade-top={fade.top ? "" : undefined}
          data-fade-bottom={fade.bottom ? "" : undefined}
          className={cn(
            "chatcn-scroll chatcn-focus min-h-0 flex-1 overflow-y-auto overscroll-contain p-1 -outline-offset-2 empty:hidden",
            // The row cut by an edge fades out instead of ending mid-glyph.
            "data-[fade-bottom]:[--chatcn-fade-bottom:24px] data-[fade-top]:[--chatcn-fade-top:24px]",
            "[mask-image:linear-gradient(to_bottom,transparent,#000_var(--chatcn-fade-top,0px),#000_calc(100%-var(--chatcn-fade-bottom,0px)),transparent)]",
          )}
        >
          {children}
        </div>
      </PopupContext.Provider>
      {status ? (
        <div role="status" aria-live="polite" className="p-1 [[role=listbox]:not(:empty)+&]:pt-0">
          {status}
        </div>
      ) : null}
      {footer ? (
        <div
          data-slot="mention-menu-footer"
          className="border-(color:--chatcn-border) text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) border-t px-3 py-2"
        >
          {footer}
        </div>
      ) : null}
    </div>
  )

  if (!floating) return popup
  if (typeof document === "undefined") return null
  return createPortal(popup, container ?? document.body)
}

/** The kit's one spinner. 0.8 s per turn, slowed to 1.2 s under reduced motion. */
export function Spinner({ className, label }: { className?: string; label?: string }) {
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

/** A loading row under the results. Results already shown stay in place. */
function MentionMenuLoading({ children = "Searching…" }: { children?: React.ReactNode }) {
  return (
    <div className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) flex h-8 items-center gap-2 px-2">
      <Spinner className="size-3.5" />
      {children}
    </div>
  )
}

/** The no-results state. Say what was searched and what to try. */
function MentionMenuEmpty({
  query,
  hint,
  className,
  children,
}: {
  query?: string
  hint?: React.ReactNode
  className?: string
  children?: React.ReactNode
}) {
  return (
    <div className={cn("flex flex-col gap-0.5 px-2 py-2.5", className)}>
      <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg)">
        {children ?? (query ? <>No matches for “{query}”</> : "No matches")}
      </p>
      {hint ? <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) text-pretty">{hint}</p> : null}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Group, item, highlight, states
 * -----------------------------------------------------------------------------------------------*/

interface MentionMenuGroupProps extends React.ComponentProps<"div"> {
  /** Sentence case heading: "Files", "Recent". */
  heading: React.ReactNode
}

function MentionMenuGroup({ heading, className, children, ...props }: MentionMenuGroupProps) {
  const id = React.useId()
  return (
    // biome-ignore lint/a11y/useSemanticElements: a listbox group, not a form fieldset
    <div
      role="group"
      aria-labelledby={id}
      data-slot="mention-menu-group"
      className={cn("not-first:mt-1", className)}
      {...props}
    >
      <div
        id={id}
        className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex h-7 items-center px-2 font-medium select-none"
      >
        {heading}
      </div>
      {children}
    </div>
  )
}

interface MentionMenuItemProps extends Omit<React.ComponentProps<"div">, "onSelect"> {
  /** Unique within the menu. */
  value: string
  disabled?: boolean
  onSelect?: () => void
}

function usePopup(part: string) {
  const context = React.useContext(PopupContext)
  if (!context) throw new Error(`${part} must be inside <MentionMenuPopup>.`)
  return context
}

/**
 * One option row. Pointer movement makes it active, a click picks it, and pressing never takes
 * focus from the editor.
 */
function MentionMenuItem({
  value,
  disabled = false,
  onSelect,
  className,
  children,
  ...props
}: MentionMenuItemProps) {
  const { listId, active, setActive } = usePopup("MentionMenuItem")
  const isActive = active === value
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: keys arrive from the editor through menuRef
    // biome-ignore lint/a11y/useFocusableInteractive: focus stays in the editor (aria-activedescendant)
    <div
      id={optionId(listId, value)}
      role="option"
      aria-selected={isActive}
      aria-disabled={disabled || undefined}
      data-slot="mention-menu-item"
      data-value={value}
      data-active={isActive ? "" : undefined}
      onMouseDown={(event) => event.preventDefault()}
      onPointerMove={() => {
        if (!disabled && !isActive) setActive(value)
      }}
      onClick={() => {
        if (!disabled) onSelect?.()
      }}
      className={cn(
        "group/mention-item rounded-(--chatcn-radius-md) relative flex min-h-8 cursor-default items-center gap-2 px-2 py-1.5 select-none",
        "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) text-start outline-none",
        "data-[active]:bg-(color:--chatcn-fill-hover)",
        // Disabled rows step the label back a shade instead of fading, so the reason stays readable.
        "aria-disabled:text-(color:--chatcn-fg-subtle) aria-disabled:cursor-not-allowed",
        "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
        "pointer-coarse:min-h-11",
        "forced-colors:data-[active]:outline-1 forced-colors:data-[active]:outline-solid",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

const CODE_EXT =
  /\.(tsx?|jsx?|mjs|cjs|py|rb|go|rs|java|kt|swift|c|cpp|h|cs|php|sh|sql|json|ya?ml|toml|css|html|prisma|vue|svelte)$/i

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

export type Icon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>

/** Shape elements an icon may contain. */
type IconElement = "path" | "circle" | "rect" | "ellipse" | "line" | "polyline" | "polygon"

/** An icon's drawing: a flat list of [element, attributes] pairs, lucide compatible. */
export type IconNode = ReadonlyArray<readonly [IconElement, Readonly<Record<string, string>>]>

const toPascal = (name: string): string =>
  name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")

/**
 * Builds a React icon component from an icon node.
 * `name` is the kebab-case icon name, used for the class `chatcn-icon-<name>` and displayName.
 */
export function createIcon(name: string, iconNode: IconNode): Icon {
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
  ["path", {"d":"M7 2.5h5.88a1.5 1.5 0 0 1 1.06.44l5.12 5.12a1.5 1.5 0 0 1 .44 1.06V19a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5"}],
  ["path", {"d":"M13.5 3.25v3.5a1.75 1.75 0 0 0 1.75 1.75h3.5"}],
  ["path", {"d":"m10 12-1.5 1.88a1 1 0 0 0 0 1.24L10 17"}],
  ["path", {"d":"m14 12 1.5 1.88a1 1 0 0 1 0 1.24L14 17"}],
]

const FileCodeIcon: Icon = /* @__PURE__ */ createIcon("file-code", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M7 2.5h5.88a1.5 1.5 0 0 1 1.06.44l5.12 5.12a1.5 1.5 0 0 1 .44 1.06V19a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5"}],
  ["path", {"d":"M13.5 3.25v3.5a1.75 1.75 0 0 0 1.75 1.75h3.5"}],
  ["path", {"d":"M8.25 12.5h7.5"}],
  ["path", {"d":"M8.25 16.5h7.5"}],
  ["path", {"d":"M8.25 8.5H10"}],
]

const FileTextIcon: Icon = /* @__PURE__ */ createIcon("file-text", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M4.75 4h3.24a1.5 1.5 0 0 1 1.21.62l1.1 1.51a1.5 1.5 0 0 0 1.21.62h7.24a2.5 2.5 0 0 1 2.5 2.5v8.25a2.5 2.5 0 0 1-2.5 2.5H5.25a2.5 2.5 0 0 1-2.5-2.5V6a2 2 0 0 1 2-2"}],
]

const FolderIcon: Icon = /* @__PURE__ */ createIcon("folder", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M9.5 3.5h-1a2 2 0 0 0-2 2V10a2 2 0 0 1-2 2h-1"}],
  ["path", {"d":"M9.5 20.5h-1a2 2 0 0 1-2-2V14a2 2 0 0 0-2-2h-1"}],
  ["path", {"d":"M14.5 3.5h1a2 2 0 0 1 2 2V10a2 2 0 0 0 2 2h1"}],
  ["path", {"d":"M14.5 20.5h1a2 2 0 0 0 2-2V14a2 2 0 0 1 2-2h1"}],
]

const BracesIcon: Icon = /* @__PURE__ */ createIcon("braces", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M7.75 7.5a4.25 4.25 0 1 0 8.5 0 4.25 4.25 0 1 0-8.5 0"}],
  ["path", {"d":"M4.76 20.31a7.5 7.5 0 0 1 14.48 0"}],
]

const UserRoundIcon: Icon = /* @__PURE__ */ createIcon("user-round", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"M18.32 17.3a8.25 8.25 0 1 1 0-10.6"}],
  ["path", {"d":"M16 8.5h2.5A1.5 1.5 0 0 0 20 7V4.5"}],
  ["path", {"d":"M11 9.75h2A1.25 1.25 0 0 1 14.25 11v2A1.25 1.25 0 0 1 13 14.25h-2A1.25 1.25 0 0 1 9.75 13v-2A1.25 1.25 0 0 1 11 9.75"}],
]

const AgentIcon: Icon = /* @__PURE__ */ createIcon("agent", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"M7.5 8.5h9A1.5 1.5 0 0 1 18 10v1a6 6 0 0 1-6 6 6 6 0 0 1-6-6v-1a1.5 1.5 0 0 1 1.5-1.5"}],
  ["path", {"d":"M9.5 2.75V5.5"}],
  ["path", {"d":"M14.5 2.75V5.5"}],
  ["path", {"d":"M12 17v4.25"}],
]

const PlugIcon: Icon = /* @__PURE__ */ createIcon("plug", iconNode7)

const iconNode8: IconNode = [
  ["path", {"d":"M13.93 17.44a5.5 5.5 0 1 1-.56-5.77"}],
  ["path", {"d":"M10.07 6.56a5.5 5.5 0 1 1 .56 5.77"}],
]

const LinkIcon: Icon = /* @__PURE__ */ createIcon("link", iconNode8)

/** The default icon for a mention kind. Files pick code or text by extension. */
function MentionKindIcon({ kind, label = "" }: { kind: MentionKind; label?: string }) {
  switch (kind) {
    case "file":
      return CODE_EXT.test(label) ? <FileCodeIcon /> : <FileTextIcon />
    case "folder":
      return <FolderIcon />
    case "symbol":
      return <BracesIcon />
    case "person":
      return <UserRoundIcon />
    case "agent":
      return <AgentIcon />
    case "connector":
      return <PlugIcon />
    case "url":
      return <LinkIcon />
  }
}

/** Splits text into matched and unmatched runs for rendering. */
function highlightSegments(text: string, indices: number[]) {
  const set = new Set(indices)
  const segments: { text: string; match: boolean }[] = []
  for (let i = 0; i < text.length; i++) {
    const match = set.has(i)
    const last = segments[segments.length - 1]
    if (last && last.match === match) last.text += text[i]
    else segments.push({ text: text[i] as string, match })
  }
  return segments
}

/** Text with the matched characters emphasized. Unmatched characters step back one shade. */
function MentionMenuHighlight({
  text,
  indices,
  className,
}: {
  text: string
  indices: number[]
  className?: string
}) {
  if (indices.length === 0) return <span className={cn("truncate", className)}>{text}</span>
  return (
    <span className={cn("text-(color:--chatcn-fg-muted) truncate", className)}>
      {highlightSegments(text, indices).map((segment, i) =>
        segment.match ? (
          <mark key={i} className="text-(color:--chatcn-fg) bg-transparent font-medium">
            {segment.text}
          </mark>
        ) : (
          <React.Fragment key={i}>{segment.text}</React.Fragment>
        ),
      )}
    </span>
  )
}

const iconNode9: IconNode = [
  ["path", {"d":"M7 10.5h10a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-4.5a3 3 0 0 1 3-3"}],
  ["path", {"d":"M8 7.5V7a4 4 0 0 1 4-4 4 4 0 0 1 4 4v.5"}],
]

const LockIcon: Icon = /* @__PURE__ */ createIcon("lock", iconNode9)

/**
 * The `@` popup: files, folders, symbols, people, agents and connectors, grouped, fuzzy filtered
 * with the matched characters emphasized, recent items first. Anchored to the caret; the editor
 * keeps focus and forwards keys through `menuRef`.
 */
function MentionMenu({
  items,
  query,
  onSelect,
  recent,
  loading = false,
  filter = true,
  limit,
  emptyHint = "Mention a file by name or path, or an agent, person or connector.",
  label = "Mentions",
  ...props
}: MentionMenuProps) {
  const groups = React.useMemo(
    () => (filter ? rankMentions(items, query, { recent, limit }) : groupUnfiltered(items, query)),
    [items, query, recent, limit, filter],
  )
  const empty = groups.length === 0

  return (
    <MentionMenuPopup
      label={label}
      resetKey={query}
      status={
        loading ? (
          <MentionMenuLoading />
        ) : empty ? (
          <MentionMenuEmpty query={query} hint={emptyHint} />
        ) : null
      }
      {...props}
    >
      {groups.map((group) => (
        <MentionMenuGroup key={group.key} heading={group.label}>
          {group.items.map(({ item, labelIndices, detailIndices }) => (
            <MentionMenuItem
              key={item.id}
              value={item.id}
              disabled={item.disabled}
              onSelect={() => onSelect(item)}
            >
              <span
                aria-hidden="true"
                className="text-(color:--chatcn-fg-subtle) group-data-[active]/mention-item:text-(color:--chatcn-fg) grid shrink-0 place-items-center"
              >
                {item.icon ?? <MentionKindIcon kind={item.kind} label={item.label} />}
              </span>
              <MentionMenuHighlight
                text={item.label}
                indices={labelIndices}
                className="min-w-0 shrink-0 basis-auto"
              />
              {item.disabled && item.disabledReason ? (
                <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) ms-auto flex min-w-0 items-center gap-1 ps-2">
                  <LockIcon className="size-3.5!" />
                  <span className="truncate">{item.disabledReason}</span>
                </span>
              ) : item.detail ? (
                <MentionMenuHighlight
                  text={item.detail}
                  indices={detailIndices}
                  className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) min-w-0 flex-1"
                />
              ) : null}
            </MentionMenuItem>
          ))}
        </MentionMenuGroup>
      ))}
    </MentionMenuPopup>
  )
}

/* -------------------------------------------------------------------------------------------------
 * SlashMenu
 * -----------------------------------------------------------------------------------------------*/

interface SlashMenuProps
  extends Omit<
    MentionMenuPopupProps,
    "children" | "label" | "resetKey" | "status" | "footer" | "onSelect"
  > {
  commands: SlashCommand[]
  /** Text typed after the `/`. */
  query: string
  onSelect: (command: SlashCommand) => void
  /** Command names used recently, most recent first. Shown first while the query is empty. */
  recent?: string[]
  /** Most rows. Default 50. */
  limit?: number
  /** Second line of the empty state. */
  emptyHint?: React.ReactNode
  /** Shows the active command's arguments under the list. Default true. */
  showUsage?: boolean
  /** Accessible name. Default "Commands". */
  label?: string
}

/** Filters, ranks and groups slash commands for a query. */
function rankCommands(
  commands: SlashCommand[],
  query: string,
  options: RankOptions = {},
): RankedGroup<SlashCommand>[] {
  const ranked: (RankedItem<SlashCommand> & { group: string; key: string })[] = []
  for (const item of commands) {
    const group = item.category ?? (item.kind === "skill" ? "Skills" : "Commands")
    if (!query) {
      ranked.push({ item, score: 0, labelIndices: [], detailIndices: [], group, key: item.name })
      continue
    }
    const best = rankFields(query, item.name, [item.description, ...(item.keywords ?? [])])
    if (!best) continue
    // Description hits are useful but noisy; only keep strong ones.
    if (best.field !== -1 && best.score < 60) continue
    ranked.push({
      item,
      score: best.score,
      labelIndices: best.field === -1 ? best.indices : [],
      detailIndices: best.field === 0 ? best.indices : [],
      group,
      key: item.name,
    })
  }
  return groupRanked(ranked, query, options)
}

/* -------------------------------------------------------------------------------------------------
 * Usage line
 * -----------------------------------------------------------------------------------------------*/

function variableCount(template: string) {
  return new Set(Array.from(template.matchAll(/\{\{\s*([^{}]+?)\s*\}\}/g), (m) => m[1])).size
}

export function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "rounded-(--chatcn-radius-xs) bg-(color:--chatcn-fill) text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) inline-flex h-5 min-w-5 items-center justify-center px-1 font-sans tabular-nums shadow-[inset_0_-1px_0_var(--chatcn-alpha-300)]",
        className,
      )}
      {...props}
    />
  )
}

/** What the footer says about the active command: its arguments, or what a template does. */
function usage(command: SlashCommand | undefined) {
  if (!command) return null
  if (command.template) {
    const n = variableCount(command.template)
    return (
      <span>
        Inserts a prompt
        {n ? (
          <>
            {" "}
            with {n} {n === 1 ? "variable" : "variables"}. <Kbd>Tab</Kbd> moves between them.
          </>
        ) : (
          "."
        )}
      </span>
    )
  }
  if (command.immediate) return <span>Runs right away.</span>
  if (command.argumentHint) {
    return (
      <span className="flex min-w-0 items-baseline gap-1.5 font-mono">
        <span className="text-(color:--chatcn-fg-muted) shrink-0">/{command.name}</span>
        <span className="truncate">{command.argumentHint}</span>
      </span>
    )
  }
  return null
}

/**
 * The `/` popup: commands and skills grouped by category, with descriptions, shortcuts and the
 * active command's arguments. Built from the MentionMenu parts, so keys work the same way.
 */
function SlashMenu({
  commands,
  query,
  onSelect,
  recent,
  limit,
  emptyHint = "Commands start with a letter. Press Esc to type a plain slash.",
  showUsage = true,
  label = "Commands",
  width = 400,
  onActiveChange,
  ...props
}: SlashMenuProps) {
  const groups = React.useMemo(
    () => rankCommands(commands, query, { recent, limit }),
    [commands, query, recent, limit],
  )
  // When some commands carry an icon, the rest keep an empty slot so every name starts on the
  // same edge instead of jumping left and right down the list.
  const anyIcon = groups.some((group) => group.items.some(({ item }) => item.icon))
  const [activeName, setActiveName] = React.useState<string>()
  const active = commands.find((c) => c.name === activeName)
  const footer = showUsage ? usage(active) : null

  return (
    <MentionMenuPopup
      label={label}
      resetKey={query}
      width={width}
      status={
        groups.length === 0 ? <MentionMenuEmpty query={`/${query}`} hint={emptyHint} /> : null
      }
      footer={footer}
      onActiveChange={(id) => {
        onActiveChange?.(id)
        const row = id ? document.getElementById(id) : null
        setActiveName(row?.dataset.value)
      }}
      {...props}
    >
      {groups.map((group) => (
        <MentionMenuGroup key={group.key} heading={group.label}>
          {group.items.map(({ item, labelIndices, detailIndices }) => (
            <MentionMenuItem
              key={item.name}
              value={item.name}
              disabled={item.disabled}
              onSelect={() => onSelect(item)}
            >
              {item.icon ? (
                <span
                  aria-hidden="true"
                  className="text-(color:--chatcn-fg-subtle) group-data-[active]/mention-item:text-(color:--chatcn-fg) grid shrink-0 place-items-center"
                >
                  {item.icon}
                </span>
              ) : anyIcon ? (
                <span aria-hidden="true" className="size-4 shrink-0" />
              ) : null}
              <span className="flex min-w-0 shrink-0 items-baseline font-medium">
                <span aria-hidden="true" className="text-(color:--chatcn-fg-subtle)">
                  /
                </span>
                <MentionMenuHighlight text={item.name} indices={labelIndices} />
              </span>
              {item.disabled && item.disabledReason ? (
                <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) flex min-w-0 items-center gap-1">
                  <LockIcon className="size-3.5!" />
                  <span className="truncate">{item.disabledReason}</span>
                </span>
              ) : (
                <MentionMenuHighlight
                  text={item.description}
                  indices={detailIndices}
                  className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) min-w-0 flex-1"
                />
              )}
              {item.shortcut?.length ? (
                <span aria-hidden="true" className="ms-auto flex shrink-0 gap-0.5 ps-2">
                  {item.shortcut.map((key) => (
                    <Kbd key={key}>{key}</Kbd>
                  ))}
                </span>
              ) : null}
            </MentionMenuItem>
          ))}
        </MentionMenuGroup>
      ))}
    </MentionMenuPopup>
  )
}

/**
 * The editable area, in place of `PromptInputTextarea`. Grows to 40% of the viewport, then
 * scrolls. Shows the mention and slash menus at the caret and the argument hint after commands.
 */
export function RichPromptInputEditor({
  placeholder = "Ask anything, @ to mention, / for commands…",
  "aria-label": ariaLabel = "Message",
  mentionEmptyHint,
  className,
  ...props
}: RichPromptInputEditorProps) {
  const context = React.useContext(EditorUiContext)
  if (!context) throw new Error("RichPromptInputEditor must be used inside <RichPromptInput>.")
  const {
    editor,
    ui,
    config,
    labelRef,
    menuRef,
    wrapperRef,
    dismissedRef,
    insertMention,
    runCommand,
  } = context
  const { variant, disabled } = usePromptInput()
  const menuId = React.useId().replace(/:/g, "")
  const listId = `chatcn-rich-menu-${menuId}`

  labelRef.current = ariaLabel
  React.useEffect(() => {
    if (editor && editor.view.dom.getAttribute("aria-label") !== ariaLabel) editor.setOptions({})
  }, [editor, ariaLabel])

  // Combobox state on the editor element. ProseMirror leaves attributes it did not set alone.
  const trigger = ui.trigger
  React.useEffect(() => {
    const dom = editor?.view.dom
    if (!dom) return
    // A multiline textbox cannot carry aria-expanded; aria-controls and aria-activedescendant tie
    // it to the open list instead.
    if (trigger) {
      dom.setAttribute("aria-controls", listId)
    } else {
      dom.removeAttribute("aria-controls")
      dom.removeAttribute("aria-activedescendant")
    }
  }, [editor, trigger, listId])
  const onActiveChange = React.useCallback(
    (id: string | undefined) => {
      const dom = editor?.view.dom
      if (!dom) return
      if (id) dom.setAttribute("aria-activedescendant", id)
      else dom.removeAttribute("aria-activedescendant")
    },
    [editor],
  )

  // Fade only the edges that hide text. Written straight onto the editor element (ProseMirror
  // leaves attributes it did not set alone), so typing never re-renders React for it.
  React.useEffect(() => {
    const dom = editor?.view.dom
    if (!editor || !dom) return
    const update = () => {
      const top = dom.scrollTop > 1
      const bottom = dom.scrollHeight - dom.clientHeight - dom.scrollTop > 1
      dom.toggleAttribute("data-fade-top", top)
      dom.toggleAttribute("data-fade-bottom", bottom)
    }
    update()
    dom.addEventListener("scroll", update, { passive: true })
    editor.on("update", update)
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update)
    observer?.observe(dom)
    return () => {
      dom.removeEventListener("scroll", update)
      editor.off("update", update)
      observer?.disconnect()
    }
  }, [editor])

  // Measure the hint after the chip's node view has rendered, and again on scroll and resize.
  const hint = ui.hint
  const [hintAt, setHintAt] = React.useState<{ top: number; start: number } | null>(null)
  React.useLayoutEffect(() => {
    const wrapper = wrapperRef.current
    if (!editor || !hint || !wrapper) {
      setHintAt(null)
      return
    }
    const measure = () => {
      try {
        const caret = editor.view.coordsAtPos(hint.pos)
        const box = wrapper.getBoundingClientRect()
        const rtl = getComputedStyle(editor.view.dom).direction === "rtl"
        setHintAt({
          top: (caret.top + caret.bottom) / 2 - box.top,
          start: rtl ? box.right - caret.left : caret.left - box.left,
        })
      } catch {
        setHintAt(null)
      }
    }
    measure()
    const frame = requestAnimationFrame(measure)
    const dom = editor.view.dom
    dom.addEventListener("scroll", measure, { passive: true })
    window.addEventListener("resize", measure)
    return () => {
      cancelAnimationFrame(frame)
      dom.removeEventListener("scroll", measure)
      window.removeEventListener("resize", measure)
    }
  }, [editor, hint, wrapperRef])

  const anchor = React.useMemo(() => {
    if (!editor || !trigger) return null
    const from = trigger.from
    return (): CaretRect | null => {
      try {
        const c = editor.view.coordsAtPos(from)
        return { top: c.top, bottom: c.bottom, left: c.left, right: c.right }
      } catch {
        return null
      }
    }
  }, [editor, trigger?.from, trigger])
  const dir =
    editor && typeof window !== "undefined" && getComputedStyle(editor.view.dom).direction === "rtl"
      ? "rtl"
      : "ltr"

  const close = () => {
    if (trigger) dismissedRef.current = trigger.from
    context.setUi((u) => ({ ...u, trigger: null }))
  }

  // Async mention sources: latest request wins, earlier results stay until it lands.
  const [remote, setRemote] = React.useState<{ query: string; items: MentionItem[] }>()
  const [loading, setLoading] = React.useState(false)
  const source = config.mentions
  const mentionQuery = trigger?.trigger === "@" ? trigger.query : undefined
  React.useEffect(() => {
    if (typeof source !== "function" || mentionQuery === undefined) return
    let live = true
    const result = source(mentionQuery)
    if (Array.isArray(result)) {
      setRemote({ query: mentionQuery, items: result })
      setLoading(false)
    } else {
      setLoading(true)
      result
        .then((items) => {
          if (live) setRemote({ query: mentionQuery, items })
        })
        .finally(() => {
          if (live) setLoading(false)
        })
    }
    return () => {
      live = false
    }
  }, [source, mentionQuery])

  const shared = {
    open: true,
    onOpenChange: (open: boolean) => {
      if (!open) close()
    },
    anchor,
    side: config.menuSide ?? "auto",
    menuRef,
    onActiveChange,
    listId,
    dir,
  } as const

  return (
    <div
      ref={wrapperRef}
      data-slot="rich-prompt-input"
      className={cn("relative min-w-0", variant === "minimal" && "flex-1", className)}
      {...props}
    >
      {editor ? (
        <EditorContent editor={editor} />
      ) : (
        // Same box before the editor mounts, so nothing shifts on hydration.
        <div aria-hidden="true" className={editorSurface(variant)} />
      )}
      {ui.empty ? (
        <div
          aria-hidden="true"
          className={cn(
            "text-(color:--chatcn-fg-subtle) pointer-events-none absolute inset-x-0 top-0 truncate select-none",
            editorVariant[variant],
            "min-h-0",
            disabled && "opacity-60",
          )}
        >
          {placeholder}
        </div>
      ) : null}
      {hint && hintAt ? (
        <SlashArgumentHint
          className={cn(
            "absolute max-w-full -translate-y-1/2 truncate font-sans",
            editorVariant[variant],
            "min-h-0 p-0",
          )}
          style={{ top: hintAt.top, insetInlineStart: hintAt.start }}
        >
          {hint.text}
        </SlashArgumentHint>
      ) : null}

      {trigger?.trigger === "@" && config.mentions ? (
        <MentionMenu
          {...shared}
          items={typeof config.mentions === "function" ? (remote?.items ?? []) : config.mentions}
          filter={typeof config.mentions !== "function"}
          loading={loading}
          query={trigger.query}
          recent={config.recentMentions}
          emptyHint={mentionEmptyHint}
          onSelect={(item) => insertMention(item, { from: trigger.from, to: trigger.to })}
        />
      ) : null}
      {trigger?.trigger === "/" && config.commands?.length ? (
        <SlashMenu
          {...shared}
          commands={config.commands}
          query={trigger.query}
          recent={config.recentCommands}
          onSelect={(command) => runCommand(command, { from: trigger.from, to: trigger.to })}
        />
      ) : null}
    </div>
  )
}

type FileSource = "paste" | "drop" | "picker"

interface FileRejection {
  file: File
  reason: "type" | "size" | "count"
}

/* -------------------------------------------------------------------------------------------------
 * PromptInput
 * -----------------------------------------------------------------------------------------------*/

interface PromptInputProps
  extends Omit<React.ComponentProps<"form">, "onSubmit" | "onChange" | "defaultValue"> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Enter, Cmd/Ctrl+Enter or the send button. Not called while empty, disabled or busy. */
  onSubmit?: (message: { text: string }) => void
  /** `streaming` turns Send into Stop and makes Escape call `onStop`. */
  status?: PromptInputStatus
  onStop?: () => void
  disabled?: boolean
  /**
   * - `default`: card with a toolbar row under the text.
   * - `floating`: translucent with a background blur, for composers over content.
   * - `minimal`: one row, text and actions inline.
   * - `hero`: larger type and padding for empty states.
   */
  variant?: PromptInputVariant
  /** Files from paste, drop or the attach button, already filtered by `accept` and limits. */
  onFiles?: (files: File[], source: FileSource) => void
  /** Files refused by `accept`, `maxFileSize` or `maxFiles`, with the reason. */
  onFilesRejected?: (rejections: FileRejection[]) => void
  /** Same syntax as `<input accept>`. */
  accept?: string
  maxFileSize?: number
  maxFiles?: number
  /** Pasted text this long or longer becomes a `Pasted text.txt` file. Off by default. */
  pasteTextAsFileAt?: number
  /** Allow sending with empty text, for example when files are attached. */
  hasContent?: boolean
  submitOn?: SubmitOn
  /** Clear the text after sending in uncontrolled mode. Default true. */
  clearOnSubmit?: boolean
  /** Drop overlay copy. */
  dropLabel?: React.ReactNode
  dropHint?: React.ReactNode
}

/* -------------------------------------------------------------------------------------------------
 * RichPromptInput
 * -----------------------------------------------------------------------------------------------*/

export interface RichPromptInputProps
  extends Omit<PromptInputProps, "value" | "defaultValue" | "onValueChange" | "onSubmit">,
    RichConfig {
  /** Initial content: plain text (with `{{variables}}`) or editor JSON from `value.json`. */
  defaultValue?: string | RichPromptJSON
  onValueChange?: (value: RichPromptValue) => void
  /** Enter, Cmd/Ctrl+Enter or the send button. Gets the text, mentions, commands and segments. */
  onSubmit?: (value: RichPromptValue) => void
  /** Enter with unfilled variables selects the first one instead of sending. Default true. */
  requireVariables?: boolean
  /** Imperative handle: focus, clear, insert, read the value. */
  editorRef?: React.Ref<RichPromptInputHandle>
}

function parseInline(line: string): RichPromptJSON[] {
  const out: RichPromptJSON[] = []
  const re = /\{\{\s*([^{}]+?)\s*\}\}/g
  let last = 0
  for (let m = re.exec(line); m; m = re.exec(line)) {
    if (m.index > last) out.push({ type: "text", text: line.slice(last, m.index) })
    out.push({ type: "variable", attrs: { name: m[1] } })
    last = m.index + m[0].length
  }
  if (last < line.length) out.push({ type: "text", text: line.slice(last) })
  return out
}

/**
 * Turns plain text into editor content. `{{name}}` becomes a variable chip, new lines become
 * paragraphs. Use it for `defaultValue` and for templates.
 */
function parsePrompt(text: string): RichPromptJSON {
  return {
    type: "doc",
    content: text.split("\n").map((line) => ({
      type: "paragraph",
      content: parseInline(line),
    })),
  }
}

function mentionText(m: RichPromptMention) {
  return `@${m.value}`
}

/** Builds the serialized value from an editor JSON document. */
function serializePrompt(json: RichPromptJSON): RichPromptValue {
  const segments: RichPromptSegment[] = []
  const mentions: RichPromptMention[] = []
  const seen = new Set<string>()
  const commands: RichPromptCommand[] = []
  const variables: string[] = []
  const lines: string[] = []
  let open: RichPromptCommand | null = null

  const paragraphs = json.content ?? []
  paragraphs.forEach((paragraph, index) => {
    if (index > 0) segments.push({ type: "break" })
    let line = ""
    for (const node of paragraph.content ?? []) {
      const attrs = (node.attrs ?? {}) as Record<string, string>
      if (node.type === "text") {
        const text = node.text ?? ""
        line += text
        if (open) open.args += text
        const last = segments[segments.length - 1]
        if (last?.type === "text") last.text += text
        else segments.push({ type: "text", text })
        continue
      }
      if (open) {
        open.args = open.args.trim()
        open = null
      }
      if (node.type === "mention") {
        const mention: RichPromptMention = {
          id: attrs.id ?? "",
          kind: (attrs.kind as MentionKind) ?? "file",
          label: attrs.label ?? "",
          value: attrs.value || attrs.label || "",
        }
        line += mentionText(mention)
        segments.push({ type: "mention", mention })
        if (!seen.has(mention.id)) {
          seen.add(mention.id)
          mentions.push(mention)
        }
      } else if (node.type === "command") {
        const name = attrs.name ?? ""
        line += `/${name}`
        segments.push({ type: "command", name })
        open = { name, args: "" }
        commands.push(open)
      } else if (node.type === "variable") {
        const name = attrs.name ?? ""
        line += `{{${name}}}`
        segments.push({ type: "variable", name })
        variables.push(name)
      } else if (node.type === "hardBreak") {
        line += "\n"
      }
    }
    if (open) {
      open.args = open.args.trim()
      open = null
    }
    lines.push(line)
  })

  return { text: lines.join("\n").trim(), mentions, commands, variables, segments, json }
}

/* -------------------------------------------------------------------------------------------------
 * Editor helpers
 * -----------------------------------------------------------------------------------------------*/

/** Positions of every unfilled variable, in document order. */
function variablePositions(editor: Editor) {
  const out: number[] = []
  editor.state.doc.descendants((node, pos) => {
    if (node.type.name === "variable") out.push(pos)
  })
  return out
}

/** Selects the next (1), previous (-1) or first variable, wrapping. False when there are none. */
function selectVariable(editor: Editor, direction: 1 | -1 | "first") {
  const all = variablePositions(editor)
  if (all.length === 0) return false
  const { from, to } = editor.state.selection
  const next =
    direction === "first"
      ? all[0]
      : direction === 1
        ? (all.find((pos) => pos >= to) ?? all[0])
        : ([...all].reverse().find((pos) => pos < from) ?? all[all.length - 1])
  if (next === undefined) return false
  editor.chain().focus().setNodeSelection(next).scrollIntoView().run()
  return true
}

const HISTORY_META = "chatcnHistory"

/* -------------------------------------------------------------------------------------------------
 * Undo and redo
 *
 * A small snapshot history instead of the full prosemirror-history plugin: typing bursts group
 * into one step (600 ms), inserting a chip always starts a new one.
 * -----------------------------------------------------------------------------------------------*/

interface Snapshot {
  doc: Editor["state"]["doc"]
  from: number
  to: number
}

interface HistoryStorage {
  done: Snapshot[]
  undone: Snapshot[]
  last: number
  from: number
  to: number
}

interface UseChatcnFileDropOptions {
  /** Same syntax as `<input accept>`: `image/*,.pdf,application/json`. Empty accepts anything. */
  accept?: string
  /** Largest file in bytes. */
  maxSize?: number
  /** Most files in one drop. */
  maxFiles?: number
  disabled?: boolean
  onFiles?: (files: File[]) => void
  onReject?: (rejections: FileRejection[]) => void
  /**
   * `element` (default): spread `rootProps` on the drop target.
   * `window`: listen on the whole page, for a full-page overlay.
   */
  target?: "element" | "window"
}

/** Extensions mapped to MIME types, so `.pdf` can be judged while dragging, before names exist. */
const EXT_MIME: Record<string, string> = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".csv": "text/csv",
  ".txt": "text/plain",
  ".md": "text/markdown",
  ".json": "application/json",
  ".zip": "application/zip",
}

/**
 * Whether a file (or a dragged item, which has a type but no name yet) matches an accept string.
 * Unknown types pass while dragging and are judged again by name on drop.
 */
function matchesAccept(file: { type: string; name?: string }, accept?: string) {
  if (!accept) return true
  const rules = accept
    .split(",")
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean)
  if (rules.length === 0) return true
  const type = file.type.toLowerCase()
  const name = file.name?.toLowerCase()
  if (!type && !name) return true
  return rules.some((rule) => {
    if (rule.startsWith(".")) {
      if (name) return name.endsWith(rule)
      return EXT_MIME[rule] === type
    }
    if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1))
    return type === rule
  })
}

/** Splits dropped or pasted files into accepted and rejected, with a reason for each rejection. */
function sortFiles(
  files: File[],
  { accept, maxSize, maxFiles }: Pick<UseChatcnFileDropOptions, "accept" | "maxSize" | "maxFiles">,
) {
  const accepted: File[] = []
  const rejected: FileRejection[] = []
  for (const file of files) {
    if (!matchesAccept(file, accept)) rejected.push({ file, reason: "type" })
    else if (maxSize !== undefined && file.size > maxSize) rejected.push({ file, reason: "size" })
    else if (maxFiles !== undefined && accepted.length >= maxFiles)
      rejected.push({ file, reason: "count" })
    else accepted.push(file)
  }
  return { accepted, rejected }
}

type DropState = "idle" | "accept" | "reject"

function hasFiles(event: DragEvent | React.DragEvent) {
  return Array.from(event.dataTransfer?.types ?? []).includes("Files")
}

/** Judges the drag from what the browser exposes before the drop: item kinds and MIME types. */
function judgeDrag(event: DragEvent | React.DragEvent, accept?: string, maxFiles?: number) {
  const items = Array.from(event.dataTransfer?.items ?? []).filter((i) => i.kind === "file")
  if (maxFiles !== undefined && items.length > maxFiles) return "reject" as const
  return items.every((i) => matchesAccept({ type: i.type }, accept)) ? "accept" : "reject"
}

/**
 * Drag and drop for files. Tracks whether files are over the target and whether they would be
 * accepted, so the overlay can say so before the drop. Text drags pass through untouched, so
 * dragging a snippet into a textarea still works.
 */
function useChatcnFileDrop(options: UseChatcnFileDropOptions = {}) {
  const optionsRef = React.useRef(options)
  optionsRef.current = options
  const [state, setState] = React.useState<DropState>("idle")
  const depth = React.useRef(0)

  const handlers = React.useMemo(() => {
    const enter = (event: DragEvent | React.DragEvent) => {
      const { disabled, accept, maxFiles } = optionsRef.current
      if (disabled || !hasFiles(event)) return
      event.preventDefault()
      depth.current += 1
      setState(judgeDrag(event, accept, maxFiles))
    }
    const over = (event: DragEvent | React.DragEvent) => {
      if (optionsRef.current.disabled || !hasFiles(event)) return
      event.preventDefault()
      if (event.dataTransfer) event.dataTransfer.dropEffect = "copy"
    }
    const leave = (event: DragEvent | React.DragEvent) => {
      if (optionsRef.current.disabled || !hasFiles(event)) return
      depth.current = Math.max(0, depth.current - 1)
      if (depth.current === 0) setState("idle")
    }
    const drop = (event: DragEvent | React.DragEvent) => {
      const { disabled, onFiles, onReject } = optionsRef.current
      if (disabled || !hasFiles(event)) return
      event.preventDefault()
      depth.current = 0
      setState("idle")
      const files = Array.from(event.dataTransfer?.files ?? [])
      const { accepted, rejected } = sortFiles(files, optionsRef.current)
      if (accepted.length) onFiles?.(accepted)
      if (rejected.length) onReject?.(rejected)
    }
    return { enter, over, leave, drop }
  }, [])

  const target = options.target ?? "element"
  React.useEffect(() => {
    if (target !== "window") return
    const { enter, over, leave, drop } = handlers
    window.addEventListener("dragenter", enter)
    window.addEventListener("dragover", over)
    window.addEventListener("dragleave", leave)
    window.addEventListener("drop", drop)
    return () => {
      window.removeEventListener("dragenter", enter)
      window.removeEventListener("dragover", over)
      window.removeEventListener("dragleave", leave)
      window.removeEventListener("drop", drop)
    }
  }, [target, handlers])

  React.useEffect(() => {
    if (options.disabled) {
      depth.current = 0
      setState("idle")
    }
  }, [options.disabled])

  const rootProps = React.useMemo(
    () => ({
      onDragEnter: handlers.enter as (event: React.DragEvent) => void,
      onDragOver: handlers.over as (event: React.DragEvent) => void,
      onDragLeave: handlers.leave as (event: React.DragEvent) => void,
      onDrop: handlers.drop as (event: React.DragEvent) => void,
    }),
    [handlers],
  )

  return { state, rootProps }
}

const surface: Record<PromptInputVariant, string> = {
  default: "rounded-(--chatcn-radius-xl) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm)",
  // Floating chrome is the one place translucency is allowed. Solid where blur is unsupported.
  floating: cn(
    "rounded-(--chatcn-radius-xl) shadow-(--chatcn-shadow-lg) bg-(color:--chatcn-card)",
    "supports-[backdrop-filter:blur(0)]:bg-[color-mix(in_oklch,var(--chatcn-card)_80%,transparent)] supports-[backdrop-filter:blur(0)]:backdrop-blur-lg",
  ),
  minimal: "rounded-(--chatcn-radius-2xl) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) flex-row items-end gap-1 p-1.5",
  hero: "rounded-(--chatcn-radius-2xl) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm)",
}

/** The input-focus ring from the spec: 1 px ink edge plus a 3 px soft halo. Never animated. */
const focusRing =
  "focus-within:shadow-[0_0_0_1px_var(--chatcn-gray-900),0_0_0_4px_var(--chatcn-alpha-300)]"

/* -------------------------------------------------------------------------------------------------
 * Overlay
 * -----------------------------------------------------------------------------------------------*/

interface DropZoneOverlayProps extends React.ComponentProps<"div"> {
  state: DropState
  /** Accept title. Default "Drop files to attach". */
  label?: React.ReactNode
  /** Second line under the title, for example the accepted types and size limit. */
  hint?: React.ReactNode
  /** Reject title. Default says which types are accepted, built from `accept`. */
  rejectLabel?: React.ReactNode
  accept?: string
  /** Files in the drag, so the default copy can count them: "Drop 3 files to attach". */
  count?: number
  /** The most files one drop takes. With `count` above it, the reject copy says so. */
  maxFiles?: number
  /** `contained` fills its positioned parent; `page` covers the viewport. */
  variant?: "contained" | "page"
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const KINDS: [RegExp, string][] = [
  [/^image\/\*$/, "images"],
  [/^(\.pdf|application\/pdf)$/, "PDFs"],
  [/^video\/\*$/, "videos"],
  [/^audio\/\*$/, "audio"],
  [/^text\/\*$/, "text files"],
  [/^(\.csv|text\/csv)$/, "CSV files"],
  [/^(\.md|text\/markdown)$/, "Markdown files"],
  [/^(\.txt|text\/plain)$/, "text files"],
  [/^(\.json|application\/json)$/, "JSON files"],
]

function joinWords(words: string[]) {
  if (words.length <= 1) return words[0] ?? ""
  return `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`
}

/** Readable list from an accept string: `image/*,.pdf` becomes "images and PDFs". */
function describeAccept(accept?: string) {
  if (!accept) return ""
  const words: string[] = []
  for (const raw of accept.split(",")) {
    const rule = raw.trim().toLowerCase()
    if (!rule) continue
    const kind =
      KINDS.find(([re]) => re.test(rule))?.[1] ??
      (rule.startsWith(".") ? `${rule.slice(1).toUpperCase()} files` : rule)
    if (!words.includes(kind)) words.push(kind)
  }
  return joinWords(words)
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

const iconNode10: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m7.76 7.76 8.48 8.48"}],
]

const BanIcon: Icon = /* @__PURE__ */ createIcon("ban", iconNode10)

const iconNode11: IconNode = [
  ["path", {"d":"M3.5 15v2.5a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3V15"}],
  ["path", {"d":"m16.5 8-3.09-3.09a2 2 0 0 0-2.82 0L7.5 8"}],
  ["path", {"d":"M12 15.5V8"}],
]

const UploadIcon: Icon = /* @__PURE__ */ createIcon("upload", iconNode11)

/**
 * What the user sees while dragging files. Fades in over 150 ms with the content settling from
 * scale 0.98; says before the drop what will happen, counted ("Drop 3 files to attach"), or that
 * the files will be refused, and why: the wrong type, or more than one drop takes.
 */
function DropZoneOverlay({
  state,
  label,
  hint,
  rejectLabel,
  accept,
  count,
  maxFiles,
  variant = "contained",
  className,
  ...props
}: DropZoneOverlayProps) {
  const visible = state !== "idle"
  const reject = state === "reject"
  const types = describeAccept(accept)
  const page = variant === "page"
  const tooMany = count !== undefined && maxFiles !== undefined && count > maxFiles
  const what = !count ? "files" : count === 1 ? "the file" : `${count.toLocaleString()} files`
  const title = reject
    ? (rejectLabel ??
      (tooMany
        ? `Attach up to ${maxFiles} ${maxFiles === 1 ? "file" : "files"} at a time`
        : types
          ? `Only ${types} can be attached`
          : "These files can’t be attached"))
    : (label ?? `Drop ${what} ${page ? "anywhere " : ""}to attach`)
  const sub = reject
    ? tooMany && !rejectLabel
      ? `You’re dragging ${count?.toLocaleString()}.`
      : null
    : (hint ?? (types ? capitalize(types) : null))

  return (
    <div
      aria-hidden="true"
      data-slot="drop-zone-overlay"
      data-drop-state={state}
      data-variant={variant}
      className={cn(
        "pointer-events-none grid place-items-center",
        page ? "fixed inset-0 z-50 p-3" : "absolute inset-0 z-10 rounded-[inherit] p-2",
        page
          ? "bg-[color-mix(in_oklch,var(--chatcn-bg)_88%,transparent)]"
          : "bg-[color-mix(in_oklch,var(--chatcn-card)_94%,transparent)]",
        "ease-(--chatcn-ease-out) transition-[opacity,visibility] duration-150 motion-reduce:duration-100",
        visible ? "visible opacity-100" : "invisible opacity-0",
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          "border-(color:--chatcn-border-strong) grid size-full place-items-center border border-dashed",
          // Concentric: 12 px inset plus 12 px radius fits a 24 px window corner; 8 plus 8 fits 16.
          page ? "rounded-(--chatcn-radius-lg) border-2" : "rounded-(--chatcn-radius-md)",
          reject && "border-solid",
        )}
      >
        <div
          className={cn(
            "flex flex-col items-center gap-1.5 px-4 text-center",
            "ease-(--chatcn-ease-out) transition-[scale] duration-150 motion-reduce:scale-none!",
            visible ? "scale-100" : "scale-98",
          )}
        >
          <span
            key={reject ? "reject" : "accept"}
            className={cn(
              "grid place-items-center motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]",
              page ? "mb-1 [&_svg]:size-6" : "[&_svg]:size-5",
              reject ? "text-(color:--chatcn-red)" : "text-(color:--chatcn-fg)",
            )}
          >
            {reject ? <BanIcon /> : <UploadIcon />}
          </span>
          <p
            className={cn(
              "text-(color:--chatcn-fg) font-medium text-balance!",
              page ? "text-[1.25rem]/[1.75rem] tracking-[-0.018em]" : "text-[0.875rem]/[1.25rem] tracking-[-0.003em]",
            )}
          >
            {title}
          </p>
          {sub ? (
            <p
              className={cn(
                "text-(color:--chatcn-fg-subtle) tabular-nums",
                page ? "text-[0.875rem]/[1.25rem] tracking-[-0.003em]" : "text-[0.8125rem]/[1.25rem]",
              )}
            >
              {sub}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  )
}

/**
 * The composer. A form with a growing textarea, slots for attachments and tools, and the send
 * button. Enter sends, Shift+Enter adds a line, Cmd/Ctrl+Enter also sends, IME composition never
 * sends, Escape stops a streaming response. Images pasted or dropped become files, never a lost
 * paste.
 */
function PromptInput({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSubmit,
  status = "idle",
  onStop,
  disabled = false,
  variant = "default",
  onFiles,
  onFilesRejected,
  accept,
  maxFileSize,
  maxFiles,
  pasteTextAsFileAt,
  hasContent = false,
  submitOn = "auto",
  clearOnSubmit = true,
  dropLabel,
  dropHint,
  className,
  children,
  onKeyDown,
  onPointerDown,
  ...props
}: PromptInputProps) {
  const [valueState, setValueState] = React.useState(defaultValue)
  const controlled = valueProp !== undefined
  const value = controlled ? valueProp : valueState
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const setValue = React.useCallback(
    (next: string) => {
      if (!controlled) setValueState(next)
      onValueChange?.(next)
    },
    [controlled, onValueChange],
  )

  const empty = value.trim().length === 0 && !hasContent

  const submit = () => {
    if (disabled || status !== "idle" || empty) return
    onSubmit?.({ text: value })
    if (!controlled && clearOnSubmit) setValueState("")
  }

  const stop = () => {
    if (status === "streaming") onStop?.()
  }

  const limits = { accept, maxSize: maxFileSize, maxFiles }
  const deliver = (files: File[], source: FileSource) => {
    const { accepted, rejected } = sortFiles(files, limits)
    if (accepted.length) onFiles?.(accepted, source)
    if (rejected.length) onFilesRejected?.(rejected)
  }

  const drop = useChatcnFileDrop({
    ...limits,
    disabled: disabled || !onFiles,
    onFiles: (files) => onFiles?.(files, "drop"),
    onReject: onFilesRejected,
  })

  const handlePaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    if (!onFiles) return
    const data = event.clipboardData
    const files = Array.from(data.files)
    const text = data.getData("text/plain")
    // Only take over when the paste would otherwise be lost (files, no text) or when the text is
    // long enough to be a document. Ordinary text pastes are never blocked.
    if (files.length > 0 && text.length === 0) {
      event.preventDefault()
      deliver(files, "paste")
    } else if (pasteTextAsFileAt !== undefined && text.length >= pasteTextAsFileAt) {
      event.preventDefault()
      deliver([new File([text], "Pasted text.txt", { type: "text/plain" })], "paste")
    }
  }

  const context: PromptInputContextValue = {
    value,
    setValue,
    submit,
    stop,
    status,
    disabled,
    empty,
    variant,
    submitOn,
    textareaRef,
    openFilePicker: () => fileInputRef.current?.click(),
    acceptsFiles: Boolean(onFiles),
    handlePaste,
  }

  // Announce the switch to Stop once, not every token.
  const [announcement, setAnnouncement] = React.useState("")
  const prevStatus = React.useRef(status)
  React.useEffect(() => {
    if (prevStatus.current === status) return
    if (status === "streaming") setAnnouncement("Generating. Press Escape to stop.")
    else if (prevStatus.current === "streaming") setAnnouncement("")
    prevStatus.current = status
  }, [status])

  return (
    <PromptInputContext.Provider value={context}>
      <form
        data-slot="prompt-input"
        data-variant={variant}
        data-prompt-state={status}
        data-disabled={disabled ? "" : undefined}
        aria-disabled={disabled || undefined}
        className={cn(
          "group/prompt-input @container/prompt-input relative flex w-full min-w-0 cursor-text flex-col",
          "forced-colors:border forced-colors:border-[CanvasText]",
          surface[variant],
          !disabled && focusRing,
          disabled && "bg-(color:--chatcn-bg-subtle) shadow-(--chatcn-shadow-border) cursor-not-allowed",
          className,
        )}
        onSubmit={(event) => {
          event.preventDefault()
          if (status === "streaming") return
          submit()
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          // Escape from anywhere in the composer (not from portalled menus) stops the response.
          if (
            event.key === "Escape" &&
            !event.defaultPrevented &&
            status === "streaming" &&
            event.currentTarget.contains(event.target as Node)
          ) {
            event.preventDefault()
            stop()
          }
        }}
        onPointerDown={(event) => {
          onPointerDown?.(event)
          // A click on the surface (not a control or editable text) puts the caret in the textarea.
          const target = event.target as HTMLElement
          if (
            event.button === 0 &&
            !disabled &&
            !target.closest(
              "button,a,input,textarea,select,[role=button],[data-slot=attachment],[contenteditable=true]",
            )
          ) {
            event.preventDefault()
            textareaRef.current?.focus()
          }
        }}
        {...drop.rootProps}
        {...props}
      >
        {children}
        {onFiles ? (
          <>
            <input
              ref={fileInputRef}
              type="file"
              multiple={maxFiles !== 1}
              accept={accept}
              tabIndex={-1}
              aria-hidden="true"
              className="hidden"
              onChange={(event) => {
                deliver(Array.from(event.target.files ?? []), "picker")
                event.target.value = ""
              }}
            />
            <DropZoneOverlay state={drop.state} accept={accept} label={dropLabel} hint={dropHint} />
          </>
        ) : null}
        <span aria-live="polite" className="sr-only">
          {announcement}
        </span>
      </form>
    </PromptInputContext.Provider>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Provider: owns the editor, inside PromptInput so it can reach submit, status and paste handling
 * -----------------------------------------------------------------------------------------------*/

interface ProviderProps {
  initial?: RichPromptJSON
  handleRef: React.RefObject<RichPromptInputHandle | null>
  editorRef?: React.Ref<RichPromptInputHandle>
  onText: (text: string) => void
  onValueChange?: (value: RichPromptValue) => void
  config: RichConfig
  children?: React.ReactNode
}

/** Object replacement character: what chips read as in text before the caret. */
const CHIP_CHAR = String.fromCharCode(0xfffc)

interface TriggerMatch {
  trigger: TriggerChar
  query: string
  /** Offset of the trigger character in the text it was found in. */
  offset: number
}

const AT_TRIGGER = new RegExp(`(^|[\\s${CHIP_CHAR}])@([^\\s${CHIP_CHAR}@]{0,80})$`)

const SLASH_TRIGGER = new RegExp(`(^|[\\s${CHIP_CHAR}])/([\\w:.-]{0,60})$`)

/**
 * Finds an open `@` or `/` trigger right before the caret. `@` takes paths (`@src/ser`), `/`
 * takes command names. Both must start a line or follow whitespace or a chip, so `src/server`
 * and email addresses never open a menu.
 */
function findTrigger(
  textBeforeCaret: string,
  triggers: TriggerChar[] = ["@", "/"],
): TriggerMatch | null {
  const tail = textBeforeCaret.slice(-120)
  const at = AT_TRIGGER.exec(tail)
  if (at && triggers.includes("@")) {
    return {
      trigger: "@",
      query: at[2] ?? "",
      offset: textBeforeCaret.length - (at[2]?.length ?? 0) - 1,
    }
  }
  const slash = SLASH_TRIGGER.exec(tail)
  if (slash && triggers.includes("/")) {
    return {
      trigger: "/",
      query: slash[2] ?? "",
      offset: textBeforeCaret.length - (slash[2]?.length ?? 0) - 1,
    }
  }
  return null
}

/** A chip, optionally followed by one space, right before the caret. */
const CHIP_BEFORE_CARET = new RegExp(`${CHIP_CHAR} ?$`)

function sameTrigger(a: ActiveTrigger | null, b: ActiveTrigger | null) {
  return (
    a === b || (!!a && !!b && a.trigger === b.trigger && a.query === b.query && a.from === b.from)
  )
}

/* -------------------------------------------------------------------------------------------------
 * Schema
 *
 * Only what a prompt needs: paragraphs of text plus three inline atoms (mention, command,
 * variable). No marks, no lists, no StarterKit. Atoms count as one character for the caret, so
 * Backspace removes a chip whole, and they copy out as their plain text form.
 * -----------------------------------------------------------------------------------------------*/

const Doc = TiptapNode.create({ name: "doc", topNode: true, content: "paragraph+" })

const Paragraph = TiptapNode.create({
  name: "paragraph",
  group: "block",
  content: "inline*",
  parseHTML: () => [{ tag: "p" }, { tag: "div" }, { tag: "li" }],
  renderHTML: () => ["p", 0],
})

const Text = TiptapNode.create({ name: "text", group: "inline" })

type ChipAttrs = Record<string, string>

/* -------------------------------------------------------------------------------------------------
 * Kind icons, shared with the mention menu
 * -----------------------------------------------------------------------------------------------*/

type InlineChipKind = MentionKind | "command" | "variable"

/* -------------------------------------------------------------------------------------------------
 * InlineChip
 *
 * Geometry: 20 px tall inside a 24 px line, so a chip never grows the line box or pushes the text
 * around it. The label carries the chip's baseline, so chip text and prose share one baseline.
 * 4 px radius, 13 px medium type. Mentions sit on a quiet fill with a hairline,
 * commands read as ink, variables are dashed outlines that ask to be filled. Selected chips invert.
 * -----------------------------------------------------------------------------------------------*/

interface InlineChipProps extends Omit<React.ComponentProps<"span">, "children"> {
  kind: InlineChipKind
  /** What the chip shows: a file name, a person, a command name without the slash. */
  label: string
  /** Full value for the tooltip, for example the complete path. */
  value?: string
  /** Overrides the kind icon. Decorative. */
  icon?: React.ReactNode
  /** Selected as a unit, for example by Tab or a click inside an editor. */
  selected?: boolean
  /**
   * Makes the chip focusable outside an editor; Backspace or Delete calls this. Inside the rich
   * prompt input the editor removes chips itself.
   */
  onRemove?: () => void
}

const KIND_NAME: Record<MentionKind | "command" | "variable", string> = {
  file: "File",
  folder: "Folder",
  symbol: "Symbol",
  agent: "Agent",
  person: "Person",
  connector: "Connector",
  url: "Link",
  command: "Command",
  variable: "Variable",
}

/**
 * A token inside text: a mention, a command or a prompt variable. Reads as "File: runs.ts" to
 * screen readers and as one character to the caret, so Backspace removes it whole.
 */
export function InlineChip({
  kind,
  label,
  value,
  icon,
  selected = false,
  onRemove,
  className,
  onKeyDown,
  ...props
}: InlineChipProps) {
  const isMention = kind !== "command" && kind !== "variable"
  const removable = Boolean(onRemove)

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: role is button whenever a handler is set
    // biome-ignore lint/a11y/useAriaPropsSupportedByRole: aria-label is only set with role button
    <span
      data-slot="inline-chip"
      data-kind={kind}
      data-selected={selected ? "" : undefined}
      title={value && value !== label ? value : undefined}
      tabIndex={removable ? 0 : undefined}
      role={removable ? "button" : undefined}
      aria-label={removable ? `${KIND_NAME[kind]}: ${label}` : undefined}
      aria-keyshortcuts={removable ? "Backspace Delete" : undefined}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (!removable || event.defaultPrevented) return
        if (event.key === "Backspace" || event.key === "Delete") {
          event.preventDefault()
          // Hand focus to the neighbour the way text deletion moves the caret.
          const chip = event.currentTarget
          const all = Array.from(
            chip.parentElement?.querySelectorAll<HTMLElement>(
              '[data-slot="inline-chip"][tabindex]',
            ) ?? [],
          )
          const i = all.indexOf(chip)
          const next =
            event.key === "Backspace" ? (all[i - 1] ?? all[i + 1]) : (all[i + 1] ?? all[i - 1])
          next?.focus()
          onRemove?.()
        }
      }}
      className={cn(
        "rounded-(--chatcn-radius-xs) text-[0.8125rem]/[1.25rem] relative mx-px inline-flex h-5 max-w-64 items-center gap-1 align-baseline font-medium whitespace-nowrap select-none",
        "[&_svg]:pointer-events-none [&_svg]:size-3.5 [&_svg]:shrink-0",
        // Shadows vanish in forced colors; keep an edge.
        "forced-colors:outline-1 forced-colors:outline-solid",
        isMention &&
          "bg-(color:--chatcn-fill) text-(color:--chatcn-fg) ps-1 pe-1.5 shadow-[inset_0_0_0_1px_var(--chatcn-alpha-200)]",
        kind === "command" && "bg-(color:--chatcn-fill) text-(color:--chatcn-fg) px-1.5",
        kind === "variable" &&
          "text-(color:--chatcn-fg-muted) outline-(color:--chatcn-border-strong) px-1.5 outline-1 -outline-offset-1 outline-dashed",
        selected &&
          (kind === "variable"
            ? "bg-(color:--chatcn-fill) text-(color:--chatcn-fg) outline-(color:--chatcn-fg) outline-solid"
            : "bg-(color:--chatcn-accent) text-(color:--chatcn-accent-fg) shadow-none"),
        removable && "chatcn-focus cursor-default",
        className,
      )}
      {...props}
    >
      {isMention ? (
        <span
          aria-hidden="true"
          className={cn(
            "grid shrink-0 place-items-center self-center",
            // Selected, the icon steps back on the accent's own ink, so a themed accent stays legible.
            selected ? "opacity-70" : "text-(color:--chatcn-fg-subtle)",
          )}
        >
          {icon ?? <MentionKindIcon kind={kind} label={label} />}
        </span>
      ) : null}
      {removable ? null : <span className="sr-only">{KIND_NAME[kind]}: </span>}
      <span className="min-w-0 self-baseline truncate">
        {kind === "command" ? (
          <span aria-hidden="true" className={selected ? "opacity-60" : "text-(color:--chatcn-fg-subtle)"}>
            /
          </span>
        ) : null}
        {label}
      </span>
    </span>
  )
}

function ChipView({ node, selected }: NodeViewProps) {
  const rich = React.useContext(RichContext)
  const attrs = node.attrs as ChipAttrs
  const type = node.type.name
  const kind = type === "mention" ? ((attrs.kind || "file") as MentionKind) : (type as "command")
  return (
    <NodeViewWrapper as="span" contentEditable={false} data-chip={type}>
      <InlineChip
        kind={kind}
        label={type === "mention" ? attrs.label || attrs.value || "" : attrs.name || ""}
        value={attrs.value}
        icon={type === "mention" ? rich?.iconFor(attrs.id ?? "") : undefined}
        selected={selected}
      />
    </NodeViewWrapper>
  )
}

function chipNode(
  name: "mention" | "command" | "variable",
  attrs: string[],
  text: (a: ChipAttrs) => string,
) {
  return TiptapNode.create({
    name,
    group: "inline",
    inline: true,
    atom: true,
    selectable: true,
    draggable: false,
    addAttributes() {
      return Object.fromEntries(
        attrs.map((attr) => [
          attr,
          {
            default: "",
            parseHTML: (el: HTMLElement) => el.getAttribute(`data-${attr}`) ?? "",
            renderHTML: (a: ChipAttrs) => ({ [`data-${attr}`]: a[attr] }),
          },
        ]),
      )
    },
    parseHTML: () => [{ tag: `span[data-type="${name}"]` }],
    renderHTML: ({ node, HTMLAttributes }) => [
      "span",
      { ...HTMLAttributes, "data-type": name },
      text(node.attrs as ChipAttrs),
    ],
    renderText: ({ node }) => text(node.attrs as ChipAttrs),
    addNodeView: () => ReactNodeViewRenderer(ChipView, { as: "span" }),
  })
}

const Mention = chipNode(
  "mention",
  ["id", "kind", "label", "value"],
  (a) => `@${a.value || a.label}`,
)

const Command = chipNode("command", ["name"], (a) => `/${a.name}`)

const Variable = chipNode("variable", ["name"], (a) => `{{${a.name}}}`)

function restore(editor: Editor, storage: HistoryStorage, direction: "undo" | "redo") {
  const source = direction === "undo" ? storage.done : storage.undone
  const target = direction === "undo" ? storage.undone : storage.done
  const snap = source.pop()
  if (!snap) return false
  target.push({ doc: editor.state.doc, from: storage.from, to: storage.to })
  storage.last = 0
  return editor
    .chain()
    .command(({ tr }) => {
      tr.replaceWith(0, tr.doc.content.size, snap.doc.content)
      tr.setMeta(HISTORY_META, "restore")
      return true
    })
    .setTextSelection({ from: snap.from, to: snap.to })
    .scrollIntoView()
    .run()
}

const History = Extension.create<Record<string, never>, HistoryStorage>({
  name: "chatcnHistory",
  addStorage: () => ({ done: [], undone: [], last: 0, from: 1, to: 1 }),
  onTransaction({ transaction }) {
    const storage = this.storage
    const meta = transaction.getMeta(HISTORY_META)
    if (transaction.docChanged && meta !== "restore" && meta !== "skip") {
      const now = Date.now()
      if (meta === "break" || now - storage.last > 600 || storage.done.length === 0) {
        storage.done.push({ doc: transaction.before, from: storage.from, to: storage.to })
        if (storage.done.length > 100) storage.done.shift()
      }
      storage.last = meta === "break" ? 0 : now
      storage.undone = []
    }
    storage.from = this.editor.state.selection.from
    storage.to = this.editor.state.selection.to
  },
  addKeyboardShortcuts() {
    return {
      "Mod-z": () => restore(this.editor, this.storage, "undo"),
      "Shift-Mod-z": () => restore(this.editor, this.storage, "redo"),
      "Mod-y": () => restore(this.editor, this.storage, "redo"),
    }
  },
})

/** Whether the pointer is coarse, where Enter adds a line and the send button sends. */
function isCoarsePointer() {
  return typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches === true
}

const CHIP_TYPES = new Set(["mention", "command", "variable"])

function insertTemplateAt(editor: Editor, template: string, range: { from: number; to: number }) {
  const lines = template.split("\n")
  const content =
    lines.length === 1
      ? parseInline(lines[0] ?? "")
      : lines.map((line) => ({ type: "paragraph", content: parseInline(line) }))
  editor
    .chain()
    .focus()
    .setMeta(HISTORY_META, "break")
    .insertContentAt(range, content as JSONContent[])
    .run()
  // Start on the first variable inside what was just inserted.
  const first = variablePositions(editor).find((pos) => pos >= range.from)
  if (first !== undefined) editor.chain().setNodeSelection(first).scrollIntoView().run()
}

const EMPTY: RichPromptValue = serializePrompt({ type: "doc", content: [{ type: "paragraph" }] })

/** Creates the TipTap editor once mounted and hands it up; renders nothing itself. */
function EditorHost({
  options,
  onEditor,
}: {
  options: UseEditorOptions
  onEditor: (editor: Editor | null) => void
}) {
  const editor = useEditor(options)
  React.useEffect(() => {
    onEditor(editor)
  }, [editor, onEditor])
  React.useEffect(() => () => onEditor(null), [onEditor])
  return null
}

function RichPromptInputProvider({
  initial,
  handleRef,
  editorRef,
  onText,
  onValueChange,
  config,
  children,
}: ProviderProps) {
  const prompt = usePromptInput()
  const labelRef = React.useRef("Message")
  // Read on every view update, so variant, label and disabled changes apply without a remount.
  const attributes = React.useRef<() => Record<string, string>>(() => ({}))
  attributes.current = () => ({
    role: "textbox",
    "aria-multiline": "true",
    "aria-label": labelRef.current,
    "aria-autocomplete": "list",
    "aria-haspopup": "listbox",
    "data-slot": "rich-prompt-input-editor",
    autocorrect: "off",
    autocapitalize: "sentences",
    class: editorSurface(prompt.variant),
    ...(prompt.disabled ? { "aria-disabled": "true" } : {}),
  })
  const latest = React.useRef({ prompt, config, onText, onValueChange })
  latest.current = { prompt, config, onText, onValueChange }
  const menuRef = React.useRef<MentionMenuHandle | null>(null)
  const wrapperRef = React.useRef<HTMLDivElement | null>(null)
  const dismissedRef = React.useRef<number | null>(null)
  const editorInstance = React.useRef<Editor | null>(null)
  const [ui, setUi] = React.useState<EditorUiState>({
    trigger: null,
    empty: !initial || serializePrompt(initial).segments.length === 0,
    hint: null,
  })
  const uiRef = React.useRef(ui)
  uiRef.current = ui

  // Reads the caret context after every transaction: an open trigger, emptiness, the hint.
  const sync = React.useCallback((editor: Editor) => {
    const { state } = editor
    const sel = state.selection
    const { commands = [], mentions } = latest.current.config
    let trigger: ActiveTrigger | null = null
    let hint: EditorUiState["hint"] = null

    if (sel.empty && editor.isFocused && editor.isEditable) {
      const $from = sel.$from
      const before = $from.parent.textBetween(0, $from.parentOffset, undefined, CHIP_CHAR)
      const allowed: TriggerChar[] = []
      if (mentions) allowed.push("@")
      if (commands.length) allowed.push("/")
      const match = findTrigger(before, allowed)
      if (match) {
        const from = $from.start() + match.offset
        trigger = { trigger: match.trigger, query: match.query, from, to: sel.from }
        if (dismissedRef.current === from) trigger = null
      } else {
        dismissedRef.current = null
      }

      // Ghost usage after a command chip at the end of a line: "/review |<pr-number>".
      const atEnd = $from.parentOffset === $from.parent.content.size
      const chipAt = CHIP_BEFORE_CARET.exec(before)
      if (atEnd && chipAt && !trigger) {
        const node = state.doc.nodeAt($from.start() + chipAt.index)
        const command =
          node?.type.name === "command"
            ? commands.find((c) => c.name === node.attrs.name)
            : undefined
        if (command?.argumentHint) {
          hint = { text: (chipAt[0].length === 1 ? " " : "") + command.argumentHint, pos: sel.from }
        }
      }
    }

    const empty = state.doc.childCount === 1 && state.doc.firstChild?.childCount === 0
    const prev = uiRef.current
    if (
      !sameTrigger(prev.trigger, trigger) ||
      prev.empty !== empty ||
      JSON.stringify(prev.hint) !== JSON.stringify(hint)
    ) {
      setUi((u) => ({ ...u, trigger, empty, hint }))
    }
  }, [])

  const emit = React.useCallback((editor: Editor) => {
    const value = serializePrompt(editor.getJSON() as RichPromptJSON)
    latest.current.onText(value.text)
    latest.current.onValueChange?.(value)
  }, [])

  // The editor is created after mount, in EditorHost below: TipTap's useEditor makes a random id
  // while it renders, which a Next.js prerender rejects. It was null on the first render anyway.
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])
  const [editor, setEditor] = React.useState<Editor | null>(null)
  const editorOptions: UseEditorOptions = {
    immediatelyRender: false,
    extensions: [Doc, Paragraph, Text, Mention, Command, Variable, History],
    content: (initial as JSONContent | undefined) ?? undefined,
    editable: !prompt.disabled,
    editorProps: {
      attributes: () => attributes.current(),
      handleKeyDown: (view, event) => {
        const editor = editorInstance.current
        if (!editor) return false
        // An IME is composing (or Safari just confirmed with Enter): never send, never pick.
        if (event.isComposing || event.keyCode === 229) return false
        const { prompt } = latest.current

        if (uiRef.current.trigger && menuRef.current?.onKeyDown(event)) return true

        if (event.key === "Enter") {
          const mod = event.metaKey || event.ctrlKey
          if (event.shiftKey || event.altKey) {
            editor.commands.splitBlock()
            return true
          }
          const mode =
            prompt.submitOn === "auto"
              ? isCoarsePointer()
                ? "mod-enter"
                : "enter"
              : prompt.submitOn
          if (mode === "mod-enter" && !mod) {
            editor.commands.splitBlock()
            return true
          }
          if (!prompt.disabled && prompt.status === "idle") prompt.submit()
          return true
        }

        if (event.key === "Tab" && !event.metaKey && !event.ctrlKey && !event.altKey) {
          // Moves between variables while there are any; otherwise Tab leaves the editor.
          return selectVariable(editor, event.shiftKey ? -1 : 1)
        }

        // Chips go as one unit, also where the browser would step inside them.
        const sel = view.state.selection
        if (sel.empty && (event.key === "Backspace" || event.key === "Delete")) {
          const back = event.key === "Backspace"
          const node = back ? sel.$from.nodeBefore : sel.$from.nodeAfter
          if (node && CHIP_TYPES.has(node.type.name)) {
            const at = back ? sel.from - node.nodeSize : sel.from
            view.dispatch(
              view.state.tr.delete(at, at + node.nodeSize).setMeta(HISTORY_META, "break"),
            )
            return true
          }
        }
        return false
      },
      handlePaste: (_view, event) => {
        // PromptInput decides: files become attachments, long text becomes "Pasted text.txt".
        latest.current.prompt.handlePaste(
          event as unknown as React.ClipboardEvent<HTMLTextAreaElement>,
        )
        return event.defaultPrevented
      },
    },
    onCreate: ({ editor }) => {
      editorInstance.current = editor
      sync(editor)
    },
    onTransaction: ({ editor }) => sync(editor),
    onFocus: ({ editor }) => sync(editor),
    onBlur: ({ editor }) => {
      dismissedRef.current = null
      sync(editor)
    },
    onUpdate: ({ editor }) => emit(editor),
  }
  editorInstance.current = editor

  React.useEffect(() => {
    if (!editor) return
    editor.setEditable(!prompt.disabled)
    editor.setOptions({})
  }, [editor, prompt.disabled, prompt.variant])

  const insertMention = React.useCallback(
    (item: MentionItem, range?: { from: number; to: number }) => {
      const editor = editorInstance.current
      if (!editor) return
      const at = range ?? { from: editor.state.selection.from, to: editor.state.selection.to }
      const after = editor.state.doc.textBetween(
        at.to,
        Math.min(at.to + 1, editor.state.doc.content.size - 1),
        "\n",
        CHIP_CHAR,
      )
      editor
        .chain()
        .focus()
        .setMeta(HISTORY_META, "break")
        .insertContentAt(at, [
          {
            type: "mention",
            attrs: {
              id: item.id,
              kind: item.kind,
              label: item.label,
              value: item.value ?? item.label,
            },
          },
          ...(after === " " ? [] : [{ type: "text", text: " " }]),
        ])
        .run()
      if (after === " ") editor.commands.setTextSelection(editor.state.selection.from + 1)
      latest.current.config.onMentionSelect?.(item)
    },
    [],
  )

  const runCommand = React.useCallback(
    (command: SlashCommand, range: { from: number; to: number }) => {
      const editor = editorInstance.current
      if (!editor) return
      const { onCommandRun } = latest.current.config
      if (command.immediate) {
        editor.chain().focus().deleteRange(range).run()
        onCommandRun?.(command)
        return
      }
      if (command.template) {
        insertTemplateAt(editor, command.template, range)
        onCommandRun?.(command)
        return
      }
      editor
        .chain()
        .focus()
        .setMeta(HISTORY_META, "break")
        .insertContentAt(range, [
          { type: "command", attrs: { name: command.name } },
          { type: "text", text: " " },
        ])
        .run()
      onCommandRun?.(command)
    },
    [],
  )

  const handle = React.useMemo<RichPromptInputHandle>(
    () => ({
      get editor() {
        return editorInstance.current
      },
      focus: (position = "end") => editorInstance.current?.commands.focus(position),
      clear: () => editorInstance.current?.commands.clearContent(true),
      setContent: (value) =>
        editorInstance.current?.commands.setContent(
          (typeof value === "string" ? parsePrompt(value) : value) as JSONContent,
          { emitUpdate: true },
        ),
      insertText: (text) => editorInstance.current?.chain().focus().insertContent(text).run(),
      insertMention: (item) => insertMention(item),
      insertTemplate: (template) => {
        const editor = editorInstance.current
        if (!editor) return
        const { from, to } = editor.state.selection
        insertTemplateAt(editor, template, { from, to })
      },
      openMenu: (trigger) => {
        const editor = editorInstance.current
        if (!editor) return
        const { $from } = editor.state.selection
        const before = $from.parent.textBetween(0, $from.parentOffset, undefined, CHIP_CHAR)
        const space = before.length > 0 && !/\s$/.test(before) ? " " : ""
        dismissedRef.current = null
        editor
          .chain()
          .focus()
          .insertContent(space + trigger)
          .run()
      },
      getValue: () => {
        const editor = editorInstance.current
        return editor ? serializePrompt(editor.getJSON() as RichPromptJSON) : EMPTY
      },
    }),
    [insertMention],
  )
  handleRef.current = handle
  React.useImperativeHandle(editorRef, () => handle, [handle])

  const icons = React.useMemo(() => {
    const map = new Map<string, React.ReactNode>()
    if (Array.isArray(config.mentions)) {
      for (const item of config.mentions) if (item.icon) map.set(item.id, item.icon)
    }
    return map
  }, [config.mentions])
  const rich = React.useMemo<RichContextValue>(
    () => ({ handle, iconFor: (id) => icons.get(id) }),
    [handle, icons],
  )

  return (
    <RichContext.Provider value={rich}>
      <EditorUiContext.Provider
        value={{
          editor,
          ui,
          setUi,
          config,
          labelRef,
          menuRef,
          wrapperRef,
          dismissedRef,
          insertMention,
          runCommand,
        }}
      >
        {mounted ? <EditorHost options={editorOptions} onEditor={setEditor} /> : null}
        {children}
      </EditorUiContext.Provider>
    </RichContext.Provider>
  )
}

/**
 * The composer, with a rich editor. Same shell, slots, toolbar and send button as `PromptInput`;
 * the text area becomes a TipTap editor with inline chips for `@` mentions and `/` commands,
 * prompt variables filled with Tab, and long pastes turned into attachments.
 */
export function RichPromptInput({
  defaultValue,
  onValueChange,
  onSubmit,
  requireVariables = true,
  editorRef,
  mentions,
  recentMentions,
  commands,
  recentCommands,
  onCommandRun,
  onMentionSelect,
  menuSide,
  clearOnSubmit = true,
  onPointerDown,
  children,
  ...props
}: RichPromptInputProps) {
  // Read once: the editor is uncontrolled after mount. Use `editorRef.setContent` to replace.
  const [initial] = React.useState(() =>
    typeof defaultValue === "string" ? parsePrompt(defaultValue) : defaultValue,
  )
  const [text, setText] = React.useState(() => (initial ? serializePrompt(initial).text : ""))
  const handleRef = React.useRef<RichPromptInputHandle | null>(null)
  const [announcement, setAnnouncement] = React.useState("")

  const submit = () => {
    const handle = handleRef.current
    const editor = handle?.editor
    if (!handle || !editor) return
    const value = handle.getValue()
    if (requireVariables && value.variables.length > 0) {
      selectVariable(editor, "first")
      const name = value.variables[0]
      setAnnouncement(`Fill ${name} before sending. Press Tab to move between variables.`)
      return
    }
    onSubmit?.(value)
    if (clearOnSubmit) {
      editor.chain().setMeta(HISTORY_META, "skip").clearContent(true).run()
      const storage = editor.storage as unknown as { chatcnHistory?: HistoryStorage }
      if (storage.chatcnHistory) {
        storage.chatcnHistory.done = []
        storage.chatcnHistory.undone = []
      }
    }
  }

  return (
    <PromptInput
      value={text}
      onValueChange={() => {}}
      onSubmit={submit}
      clearOnSubmit={false}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        // A click on the surface (not a control, not the text) puts the caret at the end.
        const target = event.target as HTMLElement
        if (
          event.button === 0 &&
          !props.disabled &&
          !target.closest(
            "button,a,input,textarea,select,[role=button],[data-slot=attachment],[contenteditable=true]",
          )
        ) {
          handleRef.current?.focus("end")
        }
      }}
      {...props}
    >
      <RichPromptInputProvider
        initial={initial}
        handleRef={handleRef}
        editorRef={editorRef}
        onText={setText}
        onValueChange={onValueChange}
        config={{
          mentions,
          recentMentions,
          commands,
          recentCommands,
          onCommandRun,
          onMentionSelect,
          menuSide,
        }}
      >
        {children}
      </RichPromptInputProvider>
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </PromptInput>
  )
}

export default RichPromptInput
