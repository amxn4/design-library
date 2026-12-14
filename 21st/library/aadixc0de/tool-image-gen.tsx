"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Collapsible } from "@base-ui/react/collapsible"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-accent-fg:var(--chatcn-bg);--chatcn-alpha-100:oklch(0 0 0 / 0.03);--chatcn-alpha-200:oklch(0 0 0 / 0.05);--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-alpha-400:oklch(0 0 0 / 0.1);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:oklch(1 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-enter-scale:0.96;--chatcn-exit-scale:0.98;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrim:oklch(0 0 0 / 0.32);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xl:0 0 0 1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08), 0 32px 64px -12px oklch(0 0 0 / 0.18);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-accent-fg:var(--chatcn-bg);--chatcn-alpha-100:oklch(1 0 0 / 0.04);--chatcn-alpha-200:oklch(1 0 0 / 0.06);--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-alpha-400:oklch(1 0 0 / 0.11);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:oklch(0.145 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrim:oklch(0 0 0 / 0.6);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xl:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 32px 64px -12px oklch(0 0 0 / 0.7);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-shimmer{color: transparent; background-image: linear-gradient(90deg, var(--chatcn-fg-subtle) 0%, var(--chatcn-fg-subtle) 40%, var(--chatcn-fg) 50%, var(--chatcn-fg-subtle) 60%, var(--chatcn-fg-subtle) 100%); background-size: 250% 100%; background-clip: text; -webkit-background-clip: text; animation: chatcn-shimmer 1.6s linear infinite;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }@keyframes chatcn-enter { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }@media (prefers-reduced-motion: reduce){.chatcn-shimmer{animation:none;color:var(--chatcn-fg-subtle);background-image:none}}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-tool-image-gen")) {
  const style = document.createElement("style")
  style.id = "chatcn-tool-image-gen"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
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

/** Tool state as shown in the UI: adds `cancelled` for calls left unfinished by a stop. */
export type ToolDisplayState = ToolState | "cancelled"

interface ToolCallApprovalRequest {
  /** Approval id from the runtime, passed back to `onApprove` and `onDeny`. */
  id: string
  /** Why the agent wants to run this tool. Shown above the actions. */
  reason?: React.ReactNode
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

type ApprovalScope = "once" | "always"

interface ToolCallProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** Tool name from the model, for example `edit_file`. Picks a default icon and label. */
  name: string
  /** Human label. Defaults to a readable version of `name`. */
  title?: React.ReactNode
  /** Short context next to the title, set in mono. A path, a query or a command. */
  detail?: React.ReactNode
  /** Override the tool icon. */
  icon?: React.ReactNode
  state: ToolDisplayState
  /** Parsed tool input. */
  input?: unknown
  /** Raw input text while it streams. Parsed tolerantly so partial JSON renders as it arrives. */
  inputText?: string
  /** Tool output. Strings render as text, anything else as JSON. Pass a node for a custom view. */
  output?: unknown
  /** What the output copy button copies. Defaults to the output as text; elements are not copied. */
  outputCopyValue?: string
  /** Extra header content before the status label, such as a result count or a +12 -3 summary. */
  meta?: React.ReactNode
  /** Name used in "Always allow …". Defaults to the title with its first letter lowercased. */
  approvalTarget?: string
  /**
   * Replaces the header status label, for example "Blocked by policy" instead of "Failed".
   * A custom label is shown in the neutral tone; the red error tone is only for the default.
   */
  statusLabel?: React.ReactNode
  errorText?: React.ReactNode
  approval?: ToolCallApprovalRequest
  /** The approval decision, shown after the user responds. */
  decision?: { approved: boolean; scope?: ApprovalScope; reason?: string }
  onApprove?: (approvalId: string, scope: ApprovalScope) => void
  onDeny?: (approvalId: string, reason?: string) => void
  onRetry?: () => void
  /** Run time in ms, shown once the tool finishes. */
  durationMs?: number
  /** Epoch ms when the tool started. Drives the live elapsed counter while running. */
  startedAt?: number
  variant?: "card" | "inline"
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/** What a message renderer passes to any tool renderer. */
interface ToolRendererProps {
  part: ChatcnToolPart
  /** The response was stopped: unfinished calls show as cancelled. */
  stopped?: boolean
  variant?: ToolCallProps["variant"]
  onApprove?: ToolCallProps["onApprove"]
  onDeny?: ToolCallProps["onDeny"]
  onRetry?: ToolCallProps["onRetry"]
  /** Stop a running tool (bash, code execution). */
  onStop?: () => void
  durationMs?: number
  startedAt?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}

/** A renderer for one tool, keyed by tool name in a `ToolRendererMap`. */
type ToolRenderer = (props: ToolRendererProps) => React.ReactNode

/** Tool name to renderer. Spread the maps you want: `{ ...toolBashRenderers, ...toolWebSearchRenderers }`. */
type ToolRendererMap = Record<string, ToolRenderer>

interface GeneratedImage {
  /** Stable id. Falls back to `src`. */
  id?: string
  /**
   * The image. While generating, pass the latest partial image here: it is revealed from the top
   * as `progress` grows. Leave it out when the provider sends nothing until the end.
   */
  src?: string
  /** A tiny low-resolution version shown blurred behind the reveal. Defaults to `src`. */
  previewSrc?: string
  /** Describe what the image shows. Defaults to the prompt. */
  alt?: string
  width?: number
  height?: number
  /** File name for downloads. Derived from the prompt when omitted. */
  filename?: string
  /** Per-image progress, 0 to 100, when variations finish at different speeds. */
  progress?: number
}

/** Reads a record from unknown tool input or output. */
function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

/** First string value found under any of `keys`. */
function pickString(value: unknown, ...keys: string[]): string | undefined {
  const record = asRecord(value)
  for (const key of keys) {
    const v = record[key]
    if (typeof v === "string") return v
  }
  return undefined
}

/** First number value found under any of `keys`. */
function pickNumber(value: unknown, ...keys: string[]): number | undefined {
  const record = asRecord(value)
  for (const key of keys) {
    const v = record[key]
    if (typeof v === "number" && Number.isFinite(v)) return v
  }
  return undefined
}

/**
 * Normalizes common image outputs: `{ images: [...] }`, OpenAI's `{ data: [{ url | b64_json }] }`,
 * a bare array, or a single `{ url }`. Base64 becomes a data URL.
 */
export function generatedImagesFrom(output: unknown): {
  images: GeneratedImage[]
  revisedPrompt?: string
} {
  const record = asRecord(output)
  const list: unknown[] = Array.isArray(output)
    ? output
    : Array.isArray(record.images)
      ? record.images
      : Array.isArray(record.data)
        ? record.data
        : output !== undefined && output !== null
          ? [output]
          : []
  let revisedPrompt = pickString(output, "revised_prompt", "revisedPrompt")
  const images = list.flatMap((item): GeneratedImage[] => {
    if (typeof item === "string") return [{ src: item }]
    const b64 = pickString(item, "b64_json", "base64", "b64")
    const mime = pickString(item, "mime_type", "mimeType", "media_type") ?? "image/png"
    const src =
      pickString(item, "url", "src", "image_url") ??
      (b64 ? `data:${mime};base64,${b64}` : undefined)
    if (!src) return []
    revisedPrompt ??= pickString(item, "revised_prompt", "revisedPrompt")
    return [
      {
        src,
        width: pickNumber(item, "width"),
        height: pickNumber(item, "height"),
        alt: pickString(item, "alt", "description"),
      },
    ]
  })
  return { images, revisedPrompt }
}

/* -------------------------------------------------------------------------------------------------
 * Shared renderer contract
 * -----------------------------------------------------------------------------------------------*/

/**
 * Props every tool renderer accepts besides its own: the lifecycle that `ToolCall` handles.
 * Each renderer sets `title`, `detail`, `icon` and its own body.
 */
type ToolBaseProps = Omit<
  ToolCallProps,
  "name" | "title" | "detail" | "icon" | "input" | "inputText" | "output" | "children"
> & {
  /** Tool name from the model. Each renderer has a sensible default. */
  name?: string
}

/** `"3:2"`, `"9:16"`, or a number (width over height). */
type AspectRatio = `${number}:${number}` | number

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

/** Where a generation job is. `blocked` means the provider declined the prompt. */
type GenerationStatus = "queued" | "generating" | "done" | "failed" | "blocked"

type ImageGenerationAction = "upscale" | "vary" | "reference"

interface ImageGenerationProps extends Omit<React.ComponentProps<"div">, "onSelect"> {
  prompt: string
  status: GenerationStatus
  images?: GeneratedImage[]
  /** Number of variations, 1 to 4. Defaults to the number of images. */
  count?: number
  /** Default `"1:1"`. Sets every frame's shape from the first paint, so nothing shifts. */
  aspectRatio?: AspectRatio
  /** 0 to 100 while generating. Leave it out when the provider reports no progress. */
  progress?: number
  /**
   * Time left in ms, from the provider. When it is left out and `progress` moves, the time left is
   * measured from the progress rate, and only shown once there is enough to go on.
   */
  etaMs?: number
  /** Place in line while queued. 1 means next. */
  queuePosition?: number
  /** Override the status label. Defaults to "Creating image", then "Adding details". */
  statusText?: string
  /** Short facts after the aspect ratio in the summary line: a model, a style, a seed. */
  settings?: React.ReactNode[]
  /** Show the prompt and settings above the images. Turn off inside a tool call. */
  showPrompt?: boolean
  errorText?: React.ReactNode
  /** Why the provider declined. Keep it calm and say what to change. */
  blockedText?: React.ReactNode
  onRetry?: () => void
  onCancel?: () => void
  /** Shown on a blocked prompt so the user can rephrase it. */
  onEditPrompt?: () => void
  onUpscale?: (image: GeneratedImage, index: number) => void
  onVary?: (image: GeneratedImage, index: number) => void
  onUseAsReference?: (image: GeneratedImage, index: number) => void
  /** Replace the built-in download link, for example for cross-origin files. */
  onDownload?: (image: GeneratedImage, index: number) => void
  /** An action in flight. Its button shows a spinner and the others wait. */
  busyAction?: ImageGenerationAction
  /** The variation the actions apply to. */
  selectedIndex?: number
  defaultSelectedIndex?: number
  onSelectedIndexChange?: (index: number) => void
}

export interface ToolImageGenProps extends ToolBaseProps {
  prompt?: string
  /** The prompt as the provider rewrote it. Shown under the images when it differs. */
  revisedPrompt?: string
  images?: GeneratedImage[]
  /** Variations requested. Defaults to the number of images, or 1. */
  count?: number
  aspectRatio?: AspectRatio
  /** 0 to 100 while generating, when the provider streams progress. */
  progress?: number
  /** The provider declined the prompt. Shows calm copy instead of the raw error. */
  blocked?: boolean
  /** Actions for the finished images, passed through to `ImageGeneration`. */
  onUpscale?: ImageGenerationProps["onUpscale"]
  onVary?: ImageGenerationProps["onVary"]
  onUseAsReference?: ImageGenerationProps["onUseAsReference"]
}

const RUNNING: ToolDisplayState[] = ["input-streaming", "input-available", "approval-responded"]

/** True while the tool is doing work (not waiting on a person, not finished). */
function isToolRunning(state: ToolDisplayState, decision?: ToolCallProps["decision"]) {
  if (state === "approval-responded" && decision?.approved === false) return false
  return RUNNING.includes(state)
}

/** Error text that means the provider refused the prompt, not that something broke. */
const POLICY = /content[\s_-]?policy|moderation|safety|blocked|refus|not allowed|violat/i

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
  ["path", {"d":"m13.63 3.31 5.02 1.73A2 2 0 0 1 20 6.93v5.32C20 17 16.5 20 12 21.5 7.5 20 4 17 4 12.25V6.93a2 2 0 0 1 1.35-1.89l5.02-1.73a5 5 0 0 1 3.26 0"}],
]

const ShieldIcon: Icon = /* @__PURE__ */ createIcon("shield", iconNode)

const clampCount = (n: number) => Math.min(4, Math.max(1, Math.round(n)))

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

/** `"3:2"` to 1.5. Falls back to 1 for anything it cannot read. */
function parseAspectRatio(ratio: AspectRatio | undefined): number {
  if (typeof ratio === "number") return ratio > 0 ? ratio : 1
  if (!ratio) return 1
  const [w, h] = ratio.split(":").map(Number)
  return w && h && w > 0 && h > 0 ? w / h : 1
}

/** Columns by count. Four portrait frames sit in one row; four others make a square. */
function columnsFor(total: number, ratio: number) {
  if (total === 4) return ratio < 1 ? 4 : 2
  return total
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

interface ImageSource {
  src: string
  /** Required. Describe what the image shows, not that it is an image. */
  alt: string
  /** Intrinsic size. Sets the placeholder's aspect ratio so nothing shifts when it loads. */
  width?: number
  height?: number
  /** A tiny low-resolution version (a data URL works) shown blurred until the image loads. */
  placeholder?: string
  /** Optional caption under the image and in the lightbox. */
  caption?: React.ReactNode
  /** File name for downloads. Defaults to the last part of `src`. */
  filename?: string
}

function slugify(text: string) {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .split(" ")
      .slice(0, 5)
      .join("-") || "image"
  )
}

function extensionOf(src: string) {
  const data = /^data:image\/([a-z]+)/i.exec(src)
  if (data?.[1]) return data[1] === "jpeg" ? "jpg" : data[1]
  const path = /\.([a-z0-9]{2,4})(?:[?#]|$)/i.exec(src)
  return path?.[1] ?? "png"
}

function downloadName(image: GeneratedImage, prompt: string, index: number, total: number) {
  if (image.filename) return image.filename
  const suffix = total > 1 ? `-${index + 1}` : ""
  return `${slugify(prompt)}${suffix}.${extensionOf(image.src ?? "")}`
}

/** Status label from progress. Specific words beat a bare percentage. */
function generationStage(progress: number | undefined, plural: boolean) {
  if (progress === undefined || progress < 30) return plural ? "Creating images" : "Creating image"
  if (progress < 80) return "Adding details"
  return "Finishing"
}

interface UseChatcnMediaEtaOptions {
  /** True while the job is generating. The estimate resets when a new run starts. */
  active: boolean
  /** An estimate from the server. Wins over the measured one when present. */
  etaMs?: number
}

/**
 * Time left for a generation job, in ms, from how fast `progress` (0 to 100) has moved so far.
 *
 * It waits for 2 s and 3 points of progress before guessing, smooths the rate so one slow step
 * does not double the estimate, and counts down once per second between progress updates. The
 * estimate never goes up by less than 5 s, so the label does not flicker between two values.
 */
function useChatcnMediaEta(
  progress: number | undefined,
  { active, etaMs }: UseChatcnMediaEtaOptions,
): number | undefined {
  const start = React.useRef<{ t: number; p: number } | null>(null)
  const rate = React.useRef<number | null>(null)
  const [estimate, setEstimate] = React.useState<{ ms: number; at: number } | null>(null)
  // Starts empty and reads the clock after mount: a render must not read it (Next.js prerender).
  const [now, setNow] = React.useState<number | null>(null)

  React.useEffect(() => {
    if (!active) {
      start.current = null
      rate.current = null
      setEstimate(null)
      return
    }
    if (progress === undefined) return
    const t = Date.now()
    if (!start.current) {
      start.current = { t, p: progress }
      return
    }
    const dt = t - start.current.t
    const dp = progress - start.current.p
    if (dt < 2000 || dp < 3) return
    const measured = dp / dt
    // Exponential smoothing: new samples count for 30%.
    rate.current = rate.current === null ? measured : rate.current * 0.7 + measured * 0.3
    const ms = Math.max(0, (100 - progress) / rate.current)
    setEstimate((prev) => {
      if (prev) {
        const shown = prev.ms - (t - prev.at)
        if (ms > shown && ms - shown < 5000) return prev
      }
      return { ms, at: t }
    })
  }, [active, progress])

  React.useEffect(() => {
    if (!active) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [active])

  if (!active) return undefined
  if (etaMs !== undefined) return etaMs
  if (!estimate) return undefined
  return Math.max(0, estimate.ms - ((now ?? estimate.at) - estimate.at))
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

/**
 * The time left, said the way a person would: rounded up to 5 s under a minute and 10 s above,
 * so it counts down in calm steps instead of ticking every second.
 */
function generationEtaLabel(ms: number | undefined, progress: number | undefined) {
  if (ms === undefined) return null
  if (ms < 5000) return (progress ?? 0) >= 90 ? "Almost done" : "A few seconds left"
  const step = ms < 60_000 ? 5000 : 10_000
  return `About ${formatChatcnDuration(Math.ceil(ms / step) * step, { precise: false })} left`
}

type ButtonVariant = "solid" | "outline" | "ghost" | "subtle"

type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon-xs" | "icon-sm" | "icon-md" | "icon-lg"

interface ButtonProps extends React.ComponentProps<"button"> {
  variant?: ButtonVariant
  size?: ButtonSize
}

interface CopyButtonProps extends Omit<ButtonProps, "value" | "onCopy"> {
  value: string | (() => string)
  label?: string
  onCopy?: (value: string) => void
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
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode3)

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
 * Frame: one image slot with the progressive reveal
 * -----------------------------------------------------------------------------------------------*/

type FramePhase = GenerationStatus

interface GenerationFrameProps {
  image?: GeneratedImage
  phase: FramePhase
  /** 0 to 100, or undefined when unknown. */
  progress?: number
  ratio: number
  /** First rendered as done (restored from history): fade in, no reveal. */
  instant?: boolean
  alt: string
  className?: string
  children?: React.ReactNode
}

/* -------------------------------------------------------------------------------------------------
 * Grain: the placeholder texture. Static monochrome noise, never a sweep.
 * -----------------------------------------------------------------------------------------------*/

function GenerationGrain({ className }: { className?: string }) {
  const id = `chatcn-grain-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`
  return (
    <svg
      aria-hidden="true"
      data-slot="generation-grain"
      className={cn(
        "pointer-events-none absolute inset-0 size-full opacity-[0.14] dark:invert",
        className,
      )}
    >
      <filter id={id} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch" />
        {/* Black specks whose alpha follows the noise. Inverted to light specks in dark mode. */}
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.6 0 0 0 -0.5" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  )
}

const iconNode4: IconNode = [
  ["path", {"d":"m3.5 3.5 17 17"}],
  ["path", {"d":"M6.64 3H18a3 3 0 0 1 3 3v11.36"}],
  ["path", {"d":"M17.36 21H6a3 3 0 0 1-3-3V6.64"}],
  ["path", {"d":"M13.75 8.5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0"}],
  ["path", {"d":"m6.25 18 1.94-1.94a1.5 1.5 0 0 1 2.12 0L12.25 18"}],
]

const ImageOffIcon: Icon = /* @__PURE__ */ createIcon("image-off", iconNode4)

/** A hairline drawn inside the frame so light images never bleed into the canvas. */
const HAIRLINE =
  "pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_var(--chatcn-alpha-400)] forced-colors:outline-solid forced-colors:outline-1"

/**
 * The reveal, from back to front: a grain placeholder, the image blurred (sharpening as progress
 * grows), then the sharp image clipped from the top with `clip-path` down to the progress line,
 * which a 1 px scan line marks. On completion the clip opens fully, the blur fades out and the
 * image settles from 1.02 to 1. Only transform, opacity, filter and clip-path animate.
 */
function GenerationFrame({
  image,
  phase,
  progress,
  ratio,
  instant,
  alt,
  className,
  children,
}: GenerationFrameProps) {
  const src = image?.src
  const [loaded, setLoaded] = React.useState<{ src?: string; ok: boolean | null }>({
    src,
    ok: null,
  })
  if (loaded.src !== src) setLoaded({ src, ok: null })
  const ok = loaded.ok
  const ref = React.useCallback(
    (img: HTMLImageElement | null) => {
      if (img?.complete && img.naturalWidth > 0) {
        setLoaded((s) => (s.src === src && s.ok !== true ? { src, ok: true } : s))
      }
    },
    [src],
  )

  const done = phase === "done"
  const showImage = Boolean(src) && ok !== false && (phase === "generating" || done)
  const known = progress !== undefined
  // Reveal fraction: what share of the frame, from the top, shows the sharp image.
  const p = done ? (ok ? 1 : 0) : phase === "generating" && known ? progress / 100 : 0
  const revealed = done && ok === true
  const scanning = phase === "generating" && known && p > 0 && p < 1
  const blurSrc = image?.previewSrc ?? src

  return (
    <div
      data-slot="generation-frame"
      data-frame-phase={phase}
      data-instant={instant ? "" : undefined}
      className={cn("bg-(color:--chatcn-fill) group/frame relative isolate overflow-hidden", className)}
      style={{ aspectRatio: ratio }}
    >
      <GenerationGrain
        className={cn(
          "ease-(--chatcn-ease-out-soft) transition-opacity duration-200",
          revealed && "opacity-0 dark:opacity-0",
          (phase === "failed" || phase === "blocked") && "opacity-[0.12] dark:opacity-[0.1]",
        )}
      />

      {/* Progress tone for providers that send no partial image: the part above the line lifts. */}
      {phase === "generating" && known && !src ? (
        <span
          aria-hidden="true"
          className="bg-(color:--chatcn-alpha-300) absolute inset-0 transition-[clip-path] duration-300 ease-linear motion-reduce:transition-none"
          style={{ clipPath: `inset(0 0 ${(1 - p) * 100}% 0)` }}
        />
      ) : null}

      {showImage && blurSrc && !instant ? (
        <img
          src={blurSrc}
          alt=""
          aria-hidden="true"
          draggable={false}
          className={cn(
            "absolute inset-0 size-full scale-110 object-cover",
            "ease-(--chatcn-ease-out) transition-[opacity,filter] duration-300 motion-reduce:transition-opacity motion-reduce:duration-150",
            revealed ? "opacity-0" : "opacity-100",
          )}
          style={{ filter: `blur(${Math.round(4 + (1 - p) * 20)}px) grayscale(0.2)` }}
        />
      ) : null}

      {showImage ? (
        <img
          ref={ref}
          src={src}
          alt={done ? alt : ""}
          aria-hidden={done ? undefined : true}
          width={image?.width}
          height={image?.height}
          draggable={false}
          decoding="async"
          onLoad={() => setLoaded((s) => (s.ok === true ? s : { src, ok: true }))}
          onError={() => setLoaded({ src, ok: false })}
          className={cn(
            "absolute inset-0 size-full object-cover select-none",
            instant
              ? cn(
                  "ease-(--chatcn-ease-out-soft) transition-opacity duration-200",
                  ok ? "opacity-100" : "opacity-0",
                )
              : cn(
                  "ease-(--chatcn-ease-out) transition-[clip-path,scale] duration-300",
                  "motion-reduce:transition-none",
                  revealed ? "scale-100" : "scale-[1.02] motion-reduce:scale-100",
                ),
          )}
          style={instant ? undefined : { clipPath: `inset(0 0 ${(1 - p) * 100}% 0)` }}
        />
      ) : null}

      {/* Scan line: the reveal edge. It sits on imagery, so it is a fixed light line with a dark
          hairline under it instead of a theme color. */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 transition-[transform,opacity] duration-300 ease-linear",
          "motion-reduce:transition-opacity motion-reduce:duration-150",
          scanning ? "opacity-100" : "opacity-0",
        )}
        style={{ transform: `translateY(${p * 100}%)` }}
      >
        <span className="absolute inset-x-0 -top-px h-px bg-[white] opacity-70 shadow-[0_1px_0_var(--chatcn-alpha-500)]" />
      </span>

      {done && ok === false ? (
        <span className="text-(color:--chatcn-fg-subtle) absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 text-center">
          <ImageOffIcon aria-hidden="true" className="size-5" />
          <span className="text-[0.75rem]/[1rem]">Image unavailable</span>
        </span>
      ) : null}

      {children}
      <span aria-hidden="true" className={HAIRLINE} />
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Notice: failed and blocked, centered over the frames so the layout keeps its size
 * -----------------------------------------------------------------------------------------------*/

function GenerationNotice({
  icon,
  title,
  children,
  actions,
  tone = "neutral",
}: {
  icon: React.ReactNode
  title: React.ReactNode
  children?: React.ReactNode
  actions?: React.ReactNode
  tone?: "neutral" | "error"
}) {
  return (
    <div
      data-slot="generation-notice"
      className="chatcn-scroll absolute inset-0 z-[1] grid place-items-center overflow-auto p-5 text-center"
    >
      <div className="flex max-w-80 flex-col items-center gap-1.5">
        <span
          aria-hidden="true"
          className={cn(
            "mb-1 [&_svg]:size-5",
            tone === "error" ? "text-(color:--chatcn-red)" : "text-(color:--chatcn-fg-muted)",
          )}
        >
          {icon}
        </span>
        <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium text-balance">{title}</p>
        {children ? (
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">{children}</p>
        ) : null}
        {actions ? <div className="mt-2 flex flex-wrap justify-center gap-2">{actions}</div> : null}
      </div>
    </div>
  )
}

const iconNode5: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 6.75v4.26a1.75 1.75 0 0 0 .85 1.5l2.9 1.74"}],
]

const ClockIcon: Icon = /* @__PURE__ */ createIcon("clock", iconNode7)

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

/* -------------------------------------------------------------------------------------------------
 * ImageGeneration
 * -----------------------------------------------------------------------------------------------*/

function ActionButton({
  icon,
  busy,
  disabled,
  onClick,
  children,
}: {
  icon: React.ReactNode
  busy?: boolean
  disabled?: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Button
      size="sm"
      onClick={onClick}
      disabled={disabled}
      aria-busy={busy || undefined}
      className="pointer-coarse:h-11"
    >
      <span className="grid size-3.5 place-items-center">
        <span
          key={busy ? "busy" : "idle"}
          className="grid place-items-center motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]"
        >
          {busy ? <Spinner /> : icon}
        </span>
      </span>
      {children}
    </Button>
  )
}

const iconNode8: IconNode = [
  ["path", {"d":"M14.5 3.5H18A2.5 2.5 0 0 1 20.5 6v3.5"}],
  ["path", {"d":"m13.75 10.25 3.21-3.21"}],
  ["path", {"d":"M9.5 20.5H6A2.5 2.5 0 0 1 3.5 18v-3.5"}],
  ["path", {"d":"m10.25 13.75-3.21 3.21"}],
]

const Maximize2Icon: Icon = /* @__PURE__ */ createIcon("maximize-2", iconNode8)

const iconNode9: IconNode = [
  ["path", {"d":"M2.75 18h1.96a3 3 0 0 0 2.64-1.57l4.8-8.86A3 3 0 0 1 14.79 6h2.46"}],
  ["path", {"d":"M2.75 6h1.96a3 3 0 0 1 2.64 1.57l.69 1.28"}],
  ["path", {"d":"m11.46 15.15.69 1.28A3 3 0 0 0 14.79 18h2.46"}],
  ["path", {"d":"m18 2.5 2.26 2.26a1.75 1.75 0 0 1 0 2.48L18 9.5"}],
  ["path", {"d":"m18 14.5 2.26 2.26a1.75 1.75 0 0 1 0 2.48L18 21.5"}],
]

const ShuffleIcon: Icon = /* @__PURE__ */ createIcon("shuffle", iconNode9)

const iconNode10: IconNode = [
  ["path", {"d":"M13 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-7"}],
  ["path", {"d":"M15.25 5.5h6"}],
  ["path", {"d":"M18.25 2.5v6"}],
  ["path", {"d":"M6.75 8.5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0"}],
  ["path", {"d":"m6.5 18 4.59-4.59a2 2 0 0 1 2.82 0L17 16.5"}],
]

const ImagePlusIcon: Icon = /* @__PURE__ */ createIcon("image-plus", iconNode10)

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

const iconNode11: IconNode = [
  ["path", {"d":"M3.5 15v2.5a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3V15"}],
  ["path", {"d":"m7.5 10.5 3.09 3.09a2 2 0 0 0 2.82 0l3.09-3.09"}],
  ["path", {"d":"M12 3.5v7"}],
]

const DownloadIcon: Icon = /* @__PURE__ */ createIcon("download", iconNode11)

const iconNode12: IconNode = [
  ["path", {"d":"M3 8.5V6a3 3 0 0 1 3-3h2.5"}],
  ["path", {"d":"M15.5 3H18a3 3 0 0 1 3 3v2.5"}],
  ["path", {"d":"M21 15.5V18a3 3 0 0 1-3 3h-2.5"}],
  ["path", {"d":"M8.5 21H6a3 3 0 0 1-3-3v-2.5"}],
]

const MaximizeIcon: Icon = /* @__PURE__ */ createIcon("maximize", iconNode12)

function announcement(status: GenerationStatus, total: number, queuePosition?: number) {
  switch (status) {
    case "queued":
      return queuePosition ? `Queued, position ${queuePosition}` : "Queued"
    case "generating":
      return total > 1 ? "Creating images" : "Creating image"
    case "done":
      return total > 1 ? `${total} images ready` : "Image ready"
    case "failed":
      return "Image generation failed"
    case "blocked":
      return "The image was not created"
  }
}

/* -------------------------------------------------------------------------------------------------
 * Lightbox
 * -----------------------------------------------------------------------------------------------*/

interface ImageLightboxProps {
  images: ImageSource[]
  /** Index of the image on show. */
  index: number
  onIndexChange?: (index: number) => void
  open: boolean
  onOpenChange: (open: boolean) => void
  download?: boolean
}

type DialogProps = React.ComponentProps<typeof DialogPrimitive.Root>

/* -------------------------------------------------------------------------------------------------
 * Motion
 *
 * Scrim and popup share one duration and curve: 220 ms in, 160 ms out, ease-chatcn-out. The popup
 * grows from 0.96 at the center and leaves at 0.98 (exits travel less). Opened or closed from the
 * keyboard, nothing animates: Enter and Esc should feel instant.
 * -----------------------------------------------------------------------------------------------*/

const InstantContext = React.createContext(false)

/** A keyboard Enter on a button arrives as a click with `detail === 0`. */
function isKeyboardEvent(event: Event | undefined) {
  if (!event) return false
  if (typeof KeyboardEvent !== "undefined" && event instanceof KeyboardEvent) return true
  return event.type === "click" && (event as MouseEvent).detail === 0
}

function Dialog({ onOpenChange, ...props }: DialogProps) {
  const [instant, setInstant] = React.useState(false)
  return (
    <InstantContext.Provider value={instant}>
      <DialogPrimitive.Root
        onOpenChange={(open, details) => {
          setInstant(isKeyboardEvent(details.event))
          onOpenChange?.(open, details)
        }}
        {...props}
      />
    </InstantContext.Provider>
  )
}

type DialogSize = "sm" | "md" | "lg" | "xl" | "full"

interface DialogContentProps extends React.ComponentProps<typeof DialogPrimitive.Popup> {
  size?: DialogSize
  /** Render the close button in the corner. On by default. */
  showClose?: boolean
  /** Classes for the scrim behind the popup. */
  backdropClassName?: string
  container?: React.ComponentProps<typeof DialogPrimitive.Portal>["container"]
}

const sizes2: Record<DialogSize, string> = {
  sm: "w-[min(24rem,calc(100vw-2rem))]",
  md: "w-[min(32rem,calc(100vw-2rem))]",
  lg: "w-[min(44rem,calc(100vw-2rem))]",
  xl: "w-[min(64rem,calc(100vw-2rem))]",
  full: "h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)]",
}

const iconNode13: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode13)

function DialogContent({
  size = "md",
  showClose = true,
  backdropClassName,
  container,
  className,
  children,
  ...props
}: DialogContentProps) {
  const instant = React.useContext(InstantContext)
  return (
    <DialogPrimitive.Portal container={container}>
      <DialogPrimitive.Backdrop
        data-slot="dialog-backdrop"
        data-dialog-instant={instant ? "" : undefined}
        className={cn(
          "bg-(color:--chatcn-scrim) fixed inset-0 z-50",
          "ease-(--chatcn-ease-out) transition-opacity duration-220",
          "data-[ending-style]:opacity-0 data-[ending-style]:duration-160 data-[starting-style]:opacity-0",
          "data-[dialog-instant]:transition-none",
          backdropClassName,
        )}
      />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        data-size={size}
        data-dialog-instant={instant ? "" : undefined}
        className={cn(
          "bg-(color:--chatcn-surface) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-xl) rounded-(--chatcn-radius-xl) fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
          "flex max-h-[calc(100dvh-2rem)] origin-center flex-col overflow-hidden outline-none",
          sizes2[size],
          "ease-(--chatcn-ease-out) transition-[opacity,scale] duration-220",
          "data-[starting-style]:scale-(--chatcn-enter-scale) data-[starting-style]:opacity-0",
          "data-[ending-style]:scale-(--chatcn-exit-scale) data-[ending-style]:opacity-0 data-[ending-style]:duration-160",
          "motion-reduce:data-[ending-style]:scale-100",
          "data-[dialog-instant]:transition-none",
          // Forced colors strip shadows, so the hairline needs a real outline.
          "forced-colors:outline-1 forced-colors:outline-solid",
          className,
        )}
        {...props}
      >
        {children}
        {showClose ? (
          <DialogPrimitive.Close
            aria-label="Close"
            data-slot="dialog-close"
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon-sm" }),
              "absolute end-3 top-3 pointer-coarse:size-11",
            )}
          >
            <XIcon />
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  )
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-[1rem]/[1.5rem] tracking-[-0.01em] text-(color:--chatcn-fg) pe-8 font-semibold text-balance", className)}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

function filenameFrom(src: string, fallback = "image") {
  try {
    const path = new URL(src, "https://x.invalid").pathname
    const last = decodeURIComponent(path.split("/").pop() ?? "")
    return last || fallback
  } catch {
    return fallback
  }
}

const iconNode14: IconNode = [
  ["path", {"d":"m14.75 6-4.23 4.23a2.5 2.5 0 0 0 0 3.54L14.75 18"}],
]

const ChevronLeftIcon: Icon = /* @__PURE__ */ createIcon("chevron-left", iconNode14)

const iconNode15: IconNode = [
  ["path", {"d":"m9.25 18 4.23-4.23a2.5 2.5 0 0 0 0-3.54L9.25 6"}],
]

const ChevronRightIcon: Icon = /* @__PURE__ */ createIcon("chevron-right", iconNode15)

/**
 * Full-screen viewer for one image or a set. The canvas is solid, the image is contained, and
 * arrow keys page through a set (mirrored in right-to-left layouts). Paging swaps instantly:
 * it is keyboard-driven and frequent.
 */
function ImageLightbox({
  images,
  index,
  onIndexChange,
  open,
  onOpenChange,
  download = true,
}: ImageLightboxProps) {
  const count = images.length
  const current = images[Math.min(Math.max(index, 0), count - 1)]
  const many = count > 1
  const go = (delta: number) => onIndexChange?.((index + delta + count) % count)
  // Focus the stage, not the first button: a ring on Download right after opening is noise.
  const stageRef = React.useRef<HTMLDivElement>(null)

  if (!current) return null
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="full"
        initialFocus={stageRef}
        data-slot="image-lightbox"
        className="bg-(color:--chatcn-bg)"
        onKeyDown={(event) => {
          if (!many) return
          const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
          const next = rtl ? "ArrowLeft" : "ArrowRight"
          const prev = rtl ? "ArrowRight" : "ArrowLeft"
          if (event.key === next) {
            event.preventDefault()
            go(1)
          } else if (event.key === prev) {
            event.preventDefault()
            go(-1)
          }
        }}
      >
        <div className="flex h-13 shrink-0 items-center gap-3 ps-5 pe-14">
          <DialogTitle className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] min-w-0 flex-1 truncate font-medium">
            {current.caption ?? current.alt}
          </DialogTitle>
          {many ? (
            <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
              {index + 1} of {count}
            </span>
          ) : null}
          {download ? (
            <Tooltip content="Download image">
              <a
                href={current.src}
                download={current.filename ?? filenameFrom(current.src)}
                aria-label="Download image"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "icon-sm" }),
                  "pointer-coarse:size-11",
                )}
              >
                <DownloadIcon />
              </a>
            </Tooltip>
          ) : null}
        </div>

        <div
          ref={stageRef}
          tabIndex={-1}
          className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4 outline-none sm:px-16"
        >
          <img
            key={current.src}
            src={current.src}
            alt={current.alt}
            width={current.width}
            height={current.height}
            draggable={false}
            className="rounded-(--chatcn-radius-md) max-h-full max-w-full object-contain select-none"
          />
          {many ? (
            <>
              <Button
                variant="outline"
                size="icon-md"
                aria-label="Previous image"
                onClick={() => go(-1)}
                className="absolute start-4 top-1/2 -translate-y-1/2 rounded-full max-sm:hidden pointer-coarse:size-11"
              >
                <ChevronLeftIcon className="rtl:-scale-x-100" />
              </Button>
              <Button
                variant="outline"
                size="icon-md"
                aria-label="Next image"
                onClick={() => go(1)}
                className="absolute end-4 top-1/2 -translate-y-1/2 rounded-full max-sm:hidden pointer-coarse:size-11"
              >
                <ChevronRightIcon className="rtl:-scale-x-100" />
              </Button>
            </>
          ) : null}
        </div>

        {many ? (
          <div className="flex shrink-0 justify-center gap-2 pb-4 sm:hidden">
            <Button
              variant="outline"
              size="icon-lg"
              aria-label="Previous image"
              onClick={() => go(-1)}
            >
              <ChevronLeftIcon className="rtl:-scale-x-100" />
            </Button>
            <Button variant="outline" size="icon-lg" aria-label="Next image" onClick={() => go(1)}>
              <ChevronRightIcon className="rtl:-scale-x-100" />
            </Button>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

/**
 * A generated image in a conversation: the prompt and settings, one to four variations at their
 * final aspect ratio from the first paint, a progressive reveal while the model works, and actions
 * for the chosen variation once it is done.
 */
function ImageGeneration({
  prompt,
  status,
  images = [],
  count,
  aspectRatio = "1:1",
  progress,
  etaMs,
  queuePosition,
  statusText,
  settings,
  showPrompt = true,
  errorText,
  blockedText,
  onRetry,
  onCancel,
  onEditPrompt,
  onUpscale,
  onVary,
  onUseAsReference,
  onDownload,
  busyAction,
  selectedIndex: selectedProp,
  defaultSelectedIndex = 0,
  onSelectedIndexChange,
  className,
  ...props
}: ImageGenerationProps) {
  const total = clampCount(count ?? Math.max(images.length, 1))
  const ratio = parseAspectRatio(aspectRatio)
  const cols = columnsFor(total, ratio)
  const done = status === "done"

  // Restored from history: the first render is already done, so frames fade in without a reveal.
  const [instant] = React.useState(() => status === "done")

  const [selectedState, setSelectedState] = React.useState(defaultSelectedIndex)
  const selected = Math.min(selectedProp ?? selectedState, total - 1)
  const select = (index: number) => {
    if (selectedProp === undefined) setSelectedState(index)
    onSelectedIndexChange?.(index)
  }

  const [lightbox, setLightbox] = React.useState(false)
  const slots = Array.from({ length: total }, (_, i) => images[i])
  const ready = slots.flatMap((image, i) => (image?.src ? [{ image, i }] : []))
  const lightboxImages: ImageSource[] = ready.map(({ image, i }) => ({
    src: image.src as string,
    alt: image.alt ?? prompt,
    width: image.width,
    height: image.height,
    caption: prompt,
    filename: downloadName(image, prompt, i, total),
  }))
  const lightboxIndex = Math.max(
    0,
    ready.findIndex(({ i }) => i === selected),
  )
  const openLightbox = (index: number) => {
    if (!slots[index]?.src) return
    select(index)
    setLightbox(true)
  }

  const current = slots[selected]
  const tileRefs = React.useRef<Array<HTMLElement | null>>([])
  const selectable = done && total > 1

  const onGridKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!selectable) return
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const step: Record<string, number> = {
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
      ArrowDown: cols,
      ArrowUp: -cols,
    }
    let next: number | undefined
    if (event.key in step) next = (selected + (step[event.key] ?? 0) + total) % total
    else if (event.key === "Home") next = 0
    else if (event.key === "End") next = total - 1
    else if (event.key === "Enter") {
      event.preventDefault()
      openLightbox(selected)
      return
    }
    if (next === undefined) return
    event.preventDefault()
    select(next)
    tileRefs.current[next]?.focus()
  }

  const percent = progress === undefined ? undefined : Math.round(Math.min(100, progress))
  const label = statusText ?? generationStage(progress, total > 1)
  const eta = useChatcnMediaEta(progress, { active: status === "generating", etaMs })
  const etaText = generationEtaLabel(eta, progress)
  const settled = status === "failed" || status === "blocked"
  const single = total === 1

  return (
    <div
      data-slot="image-generation"
      data-generation-state={status}
      aria-busy={status === "queued" || status === "generating" || undefined}
      className={cn("text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex w-full min-w-0 flex-col gap-3", className)}
      {...props}
    >
      {showPrompt ? (
        <div data-slot="image-generation-header" className="flex items-start gap-2">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) line-clamp-3 text-pretty">{prompt}</p>
            <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex flex-wrap items-center gap-x-1.5 tabular-nums">
              {[
                typeof aspectRatio === "string" ? aspectRatio : null,
                total > 1 ? `${total} variations` : null,
                ...(settings ?? []),
              ]
                .filter((item) => item !== null && item !== undefined && item !== false)
                .map((item, i) => (
                  <React.Fragment key={i}>
                    {i > 0 ? <span aria-hidden="true">·</span> : null}
                    <span>{item}</span>
                  </React.Fragment>
                ))}
            </p>
          </div>
          <CopyButton
            value={prompt}
            label="Copy prompt"
            size="icon-sm"
            className="-me-1 pointer-coarse:size-11"
          />
        </div>
      ) : null}

      <div className="relative">
        {/* biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useAriaPropsSupportedByRole: a radiogroup once the variations are done; inert before that */}
        <div
          role={selectable ? "radiogroup" : undefined}
          aria-label={selectable ? "Variations" : undefined}
          onKeyDown={onGridKeyDown}
          data-slot="image-generation-grid"
          data-count={total}
          className={cn("grid gap-1.5", single && ratio < 1 && "mx-auto")}
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            // A tall single image would fill the screen: cap its height at 32 rem.
            maxWidth: single && ratio < 1 ? `${Math.round(32 * ratio * 10) / 10}rem` : undefined,
          }}
        >
          {slots.map((image, i) => {
            const frameProgress = image?.progress ?? progress
            const alt = image?.alt ?? (total > 1 ? `${prompt} (variation ${i + 1})` : prompt)
            const frame = (
              <GenerationFrame
                image={image}
                phase={done && !image?.src ? "failed" : status}
                progress={frameProgress}
                ratio={ratio}
                instant={instant}
                alt={alt}
                className="size-full rounded-[inherit]"
              >
                {done && image?.src ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "bg-(color:--chatcn-alpha-200) pointer-events-none absolute inset-0 opacity-0",
                      "ease-(--chatcn-ease-standard) transition-opacity duration-150",
                      "[@media(hover:hover)_and_(pointer:fine)]:group-hover/tile:opacity-100",
                    )}
                  />
                ) : null}
              </GenerationFrame>
            )
            const radius = single ? "rounded-(--chatcn-radius-lg)" : "rounded-(--chatcn-radius-md)"
            if (!done || !image?.src) {
              return (
                <div key={image?.id ?? image?.src ?? i} className={cn("relative", radius)}>
                  {frame}
                </div>
              )
            }
            if (single) {
              return (
                <button
                  key={image.id ?? image.src}
                  type="button"
                  aria-label={`Open image: ${alt}`}
                  onClick={() => openLightbox(i)}
                  className={cn(
                    "chatcn-focus group/tile relative block cursor-zoom-in text-start",
                    radius,
                  )}
                >
                  {frame}
                </button>
              )
            }
            const isSelected = i === selected
            return (
              // biome-ignore lint/a11y/useSemanticElements: a radio that shows an image, with roving focus
              <button
                key={image.id ?? image.src}
                ref={(node) => {
                  tileRefs.current[i] = node
                }}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={`Variation ${i + 1}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => select(i)}
                onDoubleClick={() => openLightbox(i)}
                data-selected={isSelected ? "" : undefined}
                className={cn("chatcn-focus group/tile relative block text-start", radius)}
              >
                {frame}
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-0 rounded-[inherit]",
                    "shadow-[inset_0_0_0_2px_var(--chatcn-accent),inset_0_0_0_3.5px_var(--chatcn-bg)]",
                    isSelected ? "opacity-100" : "opacity-0",
                  )}
                />
              </button>
            )
          })}
        </div>

        {status === "failed" ? (
          <GenerationNotice
            tone="error"
            icon={<CircleXIcon />}
            title="Image generation failed"
            actions={
              onRetry ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onRetry}
                  className="pointer-coarse:h-11"
                >
                  <RotateCcwIcon />
                  Retry generation
                </Button>
              ) : null
            }
          >
            {errorText ?? "The image service stopped responding. Try again in a moment."}
          </GenerationNotice>
        ) : status === "blocked" ? (
          <GenerationNotice
            icon={<ShieldIcon />}
            title="This image wasn’t created"
            actions={
              onEditPrompt ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onEditPrompt}
                  className="pointer-coarse:h-11"
                >
                  Edit prompt
                </Button>
              ) : null
            }
          >
            {blockedText ??
              "The prompt may go against the content policy. Try describing the scene and mood instead of a specific person or brand."}
          </GenerationNotice>
        ) : null}
      </div>

      {settled ? null : (
        <div data-slot="image-generation-footer" className="flex h-8 min-w-0 items-center gap-1">
          {status === "queued" ? (
            <div className="text-[0.8125rem]/[1.25rem] flex min-w-0 flex-1 items-center gap-2">
              <ClockIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) size-3.5 shrink-0" />
              <span className="text-(color:--chatcn-fg-muted) shrink-0 font-medium">Queued</span>
              {queuePosition ? (
                <span className="text-(color:--chatcn-fg-subtle) shrink-0 whitespace-nowrap tabular-nums">
                  Position {queuePosition}
                </span>
              ) : null}
            </div>
          ) : status === "generating" ? (
            <div
              role="progressbar"
              aria-label={label}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              aria-valuetext={
                [percent !== undefined ? `${percent}%` : null, etaText]
                  .filter(Boolean)
                  .join(", ") || undefined
              }
              className="text-[0.8125rem]/[1.25rem] flex min-w-0 flex-1 items-center gap-2"
            >
              <ShimmerText className="shrink-0">{label}</ShimmerText>
              {percent !== undefined ? (
                <span className="text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">{percent}%</span>
              ) : null}
              {etaText ? (
                <>
                  <span aria-hidden="true" className="text-(color:--chatcn-fg-subtle)">
                    ·
                  </span>
                  <span className="text-(color:--chatcn-fg-subtle) min-w-0 truncate tabular-nums">
                    {etaText}
                  </span>
                </>
              ) : null}
            </div>
          ) : (
            <div className="chatcn-scroll -ms-2.5 flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto">
              {onUpscale && current ? (
                <ActionButton
                  icon={<Maximize2Icon />}
                  busy={busyAction === "upscale"}
                  disabled={busyAction !== undefined}
                  onClick={() => onUpscale(current, selected)}
                >
                  Upscale
                </ActionButton>
              ) : null}
              {onVary && current ? (
                <ActionButton
                  icon={<ShuffleIcon />}
                  busy={busyAction === "vary"}
                  disabled={busyAction !== undefined}
                  onClick={() => onVary(current, selected)}
                >
                  Vary
                </ActionButton>
              ) : null}
              {onUseAsReference && current ? (
                <ActionButton
                  icon={<ImagePlusIcon />}
                  busy={busyAction === "reference"}
                  disabled={busyAction !== undefined}
                  onClick={() => onUseAsReference(current, selected)}
                >
                  Use as reference
                </ActionButton>
              ) : null}
            </div>
          )}

          {status === "queued" || status === "generating" ? (
            onCancel ? (
              <Button size="sm" onClick={onCancel} className="-me-2.5 pointer-coarse:h-11">
                Cancel
              </Button>
            ) : null
          ) : current?.src ? (
            <div className="-me-1.5 flex shrink-0 items-center gap-0.5">
              {total > 1 ? (
                <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) me-1.5 tabular-nums">
                  {selected + 1} of {total}
                </span>
              ) : null}
              <Tooltip content="Download">
                {onDownload ? (
                  <Button
                    size="icon-sm"
                    aria-label="Download image"
                    onClick={() => onDownload(current, selected)}
                    className="pointer-coarse:size-11"
                  >
                    <DownloadIcon />
                  </Button>
                ) : (
                  <a
                    href={current.src}
                    download={downloadName(current, prompt, selected, total)}
                    aria-label="Download image"
                    className={cn(
                      buttonVariants({ variant: "ghost", size: "icon-sm" }),
                      "pointer-coarse:size-11",
                    )}
                  >
                    <DownloadIcon />
                  </a>
                )}
              </Tooltip>
              <Tooltip content="Open">
                <Button
                  size="icon-sm"
                  aria-label="Open image"
                  onClick={() => openLightbox(selected)}
                  className="pointer-coarse:size-11"
                >
                  <MaximizeIcon />
                </Button>
              </Tooltip>
            </div>
          ) : null}
        </div>
      )}

      <span aria-live="polite" className="sr-only">
        {announcement(status, total, queuePosition)}
      </span>

      {lightboxImages.length > 0 ? (
        <ImageLightbox
          images={lightboxImages}
          index={lightboxIndex}
          onIndexChange={(index) => {
            const slot = ready[index]
            if (slot) select(slot.i)
          }}
          open={lightbox}
          onOpenChange={setLightbox}
        />
      ) : null}
    </div>
  )
}

function ToolCallSection({
  label,
  action,
  children,
}: {
  label: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section data-slot="tool-call-section" className="flex flex-col gap-1.5">
      <div className="flex h-6 items-center justify-between">
        <h4 className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) font-medium">{label}</h4>
        {action}
      </div>
      {children}
    </section>
  )
}

function humanize(name: string) {
  const words = name
    .replace(/^tool-/, "")
    .replace(/[_-]+/g, " ")
    .trim()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const RUNNING2: ToolDisplayState[] = ["input-streaming", "input-available", "approval-responded"]

function isRunning(state: ToolDisplayState, decision?: ToolCallProps["decision"]) {
  if (state === "approval-responded" && decision?.approved === false) return false
  return RUNNING2.includes(state)
}

/** Measures run time itself when the caller passes no timing, so durations show up for free. */
function useAutoTiming(running: boolean, done: boolean) {
  const [startedAt, setStartedAt] = React.useState<number>()
  const [durationMs, setDurationMs] = React.useState<number>()
  React.useEffect(() => {
    if (running && startedAt === undefined) setStartedAt(Date.now())
    if (done && startedAt !== undefined && durationMs === undefined)
      setDurationMs(Date.now() - startedAt)
  }, [running, done, startedAt, durationMs])
  return { startedAt, durationMs }
}

function useElapsed(startedAt: number | undefined, active: boolean) {
  // Starts empty and reads the clock after mount: a render must not read it (Next.js prerender).
  const [now, setNow] = React.useState<number | null>(null)
  React.useEffect(() => {
    if (!active || startedAt === undefined) return
    setNow(Date.now())
    // Ticks once per second: a counter that changes faster only adds noise.
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [active, startedAt])
  if (!active || startedAt === undefined) return undefined
  return Math.max(0, (now ?? startedAt) - startedAt)
}

/**
 * Tolerant JSON parser for streaming tool input.
 *
 * Parses as much of a truncated JSON document as possible: unterminated strings keep their text,
 * open objects and arrays are closed, partial literals (`tr`, `nul`) are completed, partial numbers
 * (`12.`, `3e`) are trimmed and trailing commas are ignored. Keys without a value are dropped.
 * Single pass, no eval, no dependencies.
 */

/** Result of `parsePartialJson`. */
interface PartialJsonResult {
  /** Best-effort value, `undefined` when nothing could be parsed yet. */
  value: unknown
  /** True when the text held one finished JSON value (trailing commas tolerated). */
  complete: boolean
}

const NONE = Symbol("none")

type Parsed = unknown | typeof NONE

const LITERALS: Record<string, [string, unknown]> = {
  t: ["true", true],
  f: ["false", false],
  n: ["null", null],
}

const ESCAPES: Record<string, string> = {
  '"': '"',
  "\\": "\\",
  "/": "/",
  b: "\b",
  f: "\f",
  n: "\n",
  r: "\r",
  t: "\t",
}

const NUMBER_CHAR = /[-+.eE0-9]/

class Parser {
  i = 0
  /** Set when input ran out or a syntax error was hit; unwinds every open container. */
  stopped = false

  readonly s: string

  constructor(s: string) {
    this.s = s
  }

  ws(): void {
    const s = this.s
    while (this.i < s.length) {
      const c = s.charCodeAt(this.i)
      if (c !== 32 && c !== 10 && c !== 13 && c !== 9) return
      this.i++
    }
  }

  value(): Parsed {
    this.ws()
    const c = this.s[this.i]
    if (c === undefined) return this.stop()
    if (c === "{") return this.object()
    if (c === "[") return this.array()
    if (c === '"') return this.string()
    if (c === "-" || (c >= "0" && c <= "9")) return this.number()
    if (c in LITERALS) return this.literal(c)
    return this.stop()
  }

  stop(): typeof NONE {
    this.stopped = true
    return NONE
  }

  object(): Record<string, unknown> {
    const obj: Record<string, unknown> = {}
    this.i++
    while (true) {
      this.ws()
      const c = this.s[this.i]
      if (c === "}") {
        this.i++
        return obj
      }
      if (c === ",") {
        this.i++
        continue
      }
      if (c !== '"') {
        this.stop()
        return obj
      }
      const key = this.string()
      if (this.stopped) return obj
      this.ws()
      if (this.s[this.i] !== ":") {
        this.stop()
        return obj
      }
      this.i++
      const v = this.value()
      if (v !== NONE) {
        // defineProperty keeps a "__proto__" key from replacing the prototype.
        Object.defineProperty(obj, key, {
          value: v,
          enumerable: true,
          writable: true,
          configurable: true,
        })
      }
      if (this.stopped) return obj
      this.ws()
      const next = this.s[this.i]
      if (next === ",") this.i++
      else if (next !== "}") {
        this.stop()
        return obj
      }
    }
  }

  array(): unknown[] {
    const arr: unknown[] = []
    this.i++
    while (true) {
      this.ws()
      const c = this.s[this.i]
      if (c === "]") {
        this.i++
        return arr
      }
      if (c === ",") {
        this.i++
        continue
      }
      const v = this.value()
      if (v !== NONE) arr.push(v)
      if (this.stopped) return arr
      this.ws()
      const next = this.s[this.i]
      if (next === ",") this.i++
      else if (next !== "]") {
        this.stop()
        return arr
      }
    }
  }

  string(): string {
    const s = this.s
    let out = ""
    let start = ++this.i
    while (this.i < s.length) {
      const c = s[this.i]
      if (c === '"') {
        out += s.slice(start, this.i++)
        return out
      }
      if (c !== "\\") {
        this.i++
        continue
      }
      out += s.slice(start, this.i)
      start = this.i
      const e = s[this.i + 1]
      if (e === undefined) break
      if (e === "u") {
        const hex = s.slice(this.i + 2, this.i + 6)
        if (hex.length < 4) break
        const code = Number.parseInt(hex, 16)
        out += Number.isNaN(code) ? hex : String.fromCharCode(code)
        this.i += 6
      } else {
        out += ESCAPES[e] ?? e
        this.i += 2
      }
      start = this.i
    }
    // Ran out of input inside the string. A partial escape (start sits on it) is dropped.
    if (s[start] !== "\\") out += s.slice(start)
    this.stopped = true
    const last = out.charCodeAt(out.length - 1)
    return last >= 0xd800 && last <= 0xdbff ? out.slice(0, -1) : out
  }

  number(): Parsed {
    const s = this.s
    const start = this.i
    while (this.i < s.length && NUMBER_CHAR.test(s[this.i] as string)) this.i++
    const token = s.slice(start, this.i)
    // Trim a dangling sign, dot or exponent left by truncation (`12.`, `3e`, `-`).
    const trimmed = token.replace(/[-+.eE]+$/, "")
    if (trimmed !== token) this.stopped = true
    const n = Number(trimmed)
    return trimmed === "" || Number.isNaN(n) ? this.stop() : n
  }

  literal(first: string): Parsed {
    const [word, value] = LITERALS[first] as [string, unknown]
    const rest = this.s.slice(this.i, this.i + word.length)
    if (rest === word) {
      this.i += word.length
      return value
    }
    if (this.i + rest.length === this.s.length && word.startsWith(rest)) {
      this.i += rest.length
      this.stopped = true
      return value
    }
    return this.stop()
  }
}

/** Parse possibly truncated JSON, returning the best-effort value and whether it was complete. */
function parsePartialJson(text: string): PartialJsonResult {
  const p = new Parser(text)
  const v = p.value()
  if (!p.stopped) p.ws()
  return { value: v === NONE ? undefined : v, complete: !p.stopped && p.i === text.length }
}

const NBSP2 = "\u00a0"

/** A minute and up: "4 m 12 s", then "2 h 5 m", then "3 d 4 h", never "1 m 60 s". */
function formatLong(seconds: number) {
  const t = Math.round(seconds)
  if (t < 3600) return `${Math.floor(t / 60)}${NBSP2}m ${t % 60}${NBSP2}s`
  const h = Math.floor(t / 3600)
  if (h < 24) return `${h}${NBSP2}h ${Math.floor((t % 3600) / 60)}${NBSP2}m`
  return `${Math.floor(h / 24)}${NBSP2}d ${h % 24}${NBSP2}h`
}

/**
 * Final durations keep a decimal under 10 s. Live counters (`precise: false`) tick in whole
 * seconds, so the figure turns over once a second and never shows a frozen ".0".
 */
function formatDuration(ms: number, precise = true) {
  if (precise && ms < 1000) return `${Math.max(1, Math.round(ms))}${NBSP2}ms`
  const s = ms / 1000
  if (precise && s < 10) return `${s.toFixed(1)}${NBSP2}s`
  if (s < 60) return `${precise ? Math.round(s) : Math.floor(s)}${NBSP2}s`
  return formatLong(precise ? s : Math.floor(s))
}

function statusLabel(props: {
  state: ToolDisplayState
  decision?: ToolCallProps["decision"]
  durationMs?: number
  elapsed?: number
}) {
  const { state, decision, durationMs, elapsed } = props
  switch (state) {
    case "input-streaming":
    case "input-available":
      return elapsed !== undefined && elapsed >= 1000 ? formatDuration(elapsed, false) : "Running"
    case "approval-requested":
      return "Needs approval"
    case "approval-responded":
      if (decision?.approved === false) return "Denied"
      return elapsed !== undefined && elapsed >= 1000 ? formatDuration(elapsed, false) : "Running"
    case "output-available":
      return durationMs !== undefined ? formatDuration(durationMs) : "Done"
    case "output-error":
      return "Failed"
    case "output-denied":
      return "Denied"
    case "cancelled":
      return "Cancelled"
  }
}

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

function detailFrom(input: unknown): string | undefined {
  if (!input || typeof input !== "object") return undefined
  for (const key of DETAIL_KEYS) {
    const value = (input as Record<string, unknown>)[key]
    if (typeof value === "string" && value.length > 0) return value
  }
  return undefined
}

const iconNode16: IconNode = [
  ["path", {"d":"M6.25 14.5V8.25A1.75 1.75 0 0 1 8 6.5a1.75 1.75 0 0 1 1.75 1.75v3.25"}],
  ["path", {"d":"M9.75 11V6a1.75 1.75 0 0 1 1.75-1.75A1.75 1.75 0 0 1 13.25 6v5"}],
  ["path", {"d":"M13.25 11V7A1.75 1.75 0 0 1 15 5.25 1.75 1.75 0 0 1 16.75 7v4.5"}],
  ["path", {"d":"M16.75 12v-2a1.75 1.75 0 0 1 1.75-1.75A1.75 1.75 0 0 1 20.25 10v6.75a4.5 4.5 0 0 1-4.5 4.5H10.1a3 3 0 0 1-2.25-1.01l-4.32-4.89a1.25 1.25 0 0 1-.2-1.33l.02-.06a1.25 1.25 0 0 1 1.91-.48l.99.77"}],
]

const HandIcon: Icon = /* @__PURE__ */ createIcon("hand", iconNode16)

const iconNode17: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m7.76 7.76 8.48 8.48"}],
]

const BanIcon: Icon = /* @__PURE__ */ createIcon("ban", iconNode17)

const iconNode18: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M10.75 8.75h2.5a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2h-2.5a2 2 0 0 1-2-2v-2.5a2 2 0 0 1 2-2"}],
]

const CircleStopIcon: Icon = /* @__PURE__ */ createIcon("circle-stop", iconNode18)

/* -------------------------------------------------------------------------------------------------
 * Small parts
 * -----------------------------------------------------------------------------------------------*/

/** Status glyph. Swaps with a short blur crossfade so state changes read as one object changing. */
function ToolCallStatus({
  state,
  decision,
  icon,
}: {
  state: ToolDisplayState
  decision?: ToolCallProps["decision"]
  icon: React.ReactNode
}) {
  let glyph: React.ReactNode = icon
  let key = "idle"
  let tone = "text-(color:--chatcn-fg-subtle)"

  if (isRunning(state, decision)) {
    glyph = <Spinner />
    key = "running"
    tone = "text-(color:--chatcn-blue)"
  } else if (state === "approval-requested") {
    glyph = <HandIcon />
    key = "approval"
    tone = "text-(color:--chatcn-amber)"
  } else if (state === "output-error") {
    glyph = <CircleXIcon />
    key = "error"
    tone = "text-(color:--chatcn-red)"
  } else if (
    state === "output-denied" ||
    (state === "approval-responded" && decision?.approved === false)
  ) {
    glyph = <BanIcon />
    key = "denied"
  } else if (state === "cancelled") {
    glyph = <CircleStopIcon />
    key = "cancelled"
  }

  return (
    <span
      data-slot="tool-call-status"
      className={cn("relative grid size-4 shrink-0 place-items-center [&_svg]:size-4", tone)}
    >
      <span
        key={key}
        className="grid place-items-center motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]"
      >
        {glyph}
      </span>
    </span>
  )
}

const iconNode19: IconNode = [
  ["path", {"d":"M4 10.75a6.75 6.75 0 1 0 13.5 0 6.75 6.75 0 1 0-13.5 0"}],
  ["path", {"d":"m15.75 15.75 4.5 4.5"}],
  ["path", {"d":"M10.75 6.25C12 7.5 12.5 9 12.5 10.75s-.5 3.25-1.75 4.5"}],
  ["path", {"d":"M10.75 6.25C9.5 7.5 9 9 9 10.75s.5 3.25 1.75 4.5"}],
  ["path", {"d":"M6.5 10.75H15"}],
]

const WebSearchIcon: Icon = /* @__PURE__ */ createIcon("web-search", iconNode19)

const iconNode20: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12.72 3.8a11.9 11.9 0 0 1 0 16.4 1 1 0 0 1-1.44 0 11.9 11.9 0 0 1 0-16.4 1 1 0 0 1 1.44 0"}],
  ["path", {"d":"M3 12h2.25"}],
  ["path", {"d":"M10.75 12h2.5"}],
  ["path", {"d":"M18.75 12H21"}],
]

const GlobeIcon: Icon = /* @__PURE__ */ createIcon("globe", iconNode20)

const iconNode21: IconNode = [
  ["path", {"d":"M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3"}],
  ["path", {"d":"m7.5 8.75 1.87 1.87a1.25 1.25 0 0 1 0 1.76L7.5 14.25"}],
  ["path", {"d":"M12.5 15.25h4"}],
]

const SquareTerminalIcon: Icon = /* @__PURE__ */ createIcon("square-terminal", iconNode21)

const iconNode22: IconNode = [
  ["path", {"d":"m3.79 18.63.87-2.6a1.5 1.5 0 0 1 .36-.58l9.65-9.65a2.5 2.5 0 0 1 3.53 0 2.5 2.5 0 0 1 0 3.53l-9.65 9.65a1.5 1.5 0 0 1-.58.36l-2.6.87a1.25 1.25 0 0 1-1.58-1.58"}],
  ["path", {"d":"m13.25 7.21 3.54 3.54"}],
]

const PencilIcon: Icon = /* @__PURE__ */ createIcon("pencil", iconNode22)

const iconNode23: IconNode = [
  ["path", {"d":"M7 2.5h5.88a1.5 1.5 0 0 1 1.06.44l5.12 5.12a1.5 1.5 0 0 1 .44 1.06V19a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5"}],
  ["path", {"d":"M13.5 3.25v3.5a1.75 1.75 0 0 0 1.75 1.75h3.5"}],
  ["path", {"d":"M8.25 12.5h7.5"}],
  ["path", {"d":"M8.25 16.5h7.5"}],
  ["path", {"d":"M8.25 8.5H10"}],
]

const FileTextIcon: Icon = /* @__PURE__ */ createIcon("file-text", iconNode23)

const iconNode24: IconNode = [
  ["path", {"d":"M7.5 8.5h9A1.5 1.5 0 0 1 18 10v1a6 6 0 0 1-6 6 6 6 0 0 1-6-6v-1a1.5 1.5 0 0 1 1.5-1.5"}],
  ["path", {"d":"M9.5 2.75V5.5"}],
  ["path", {"d":"M14.5 2.75V5.5"}],
  ["path", {"d":"M12 17v4.25"}],
]

const PlugIcon: Icon = /* @__PURE__ */ createIcon("plug", iconNode24)

const iconNode25: IconNode = [
  ["path", {"d":"M19.76 6.79a5.25 5.25 0 0 1-7.16 6.88l-6.22 6.21a1.6 1.6 0 0 1-2.26-2.26l6.21-6.22a5.25 5.25 0 0 1 6.88-7.16l-2.42 2.43 2.54 2.54Z"}],
]

const ToolIcon: Icon = /* @__PURE__ */ createIcon("tool", iconNode25)

function iconFor(name: string) {
  const n = name.toLowerCase()
  if (/search|query|lookup/.test(n) && /web|internet|google|bing/.test(n)) return <WebSearchIcon />
  if (/fetch|browse|url|http/.test(n)) return <GlobeIcon />
  if (/bash|shell|command|terminal|exec|run/.test(n)) return <SquareTerminalIcon />
  if (/edit|write|patch|replace|create/.test(n)) return <PencilIcon />
  if (/read|open|view|cat|file/.test(n)) return <FileTextIcon />
  if (/search|grep|glob|find/.test(n)) return <WebSearchIcon />
  if (/mcp|connector|plugin/.test(n)) return <PlugIcon />
  return <ToolIcon />
}

const iconNode26: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode26)

function stringify(value: unknown) {
  if (typeof value === "string") return value
  try {
    return JSON.stringify(value, null, 2)
  } catch {
    return String(value)
  }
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

function ToolCallCode({
  children,
  streaming,
  className,
}: {
  children: React.ReactNode
  streaming?: boolean
  className?: string
}) {
  // Long input or output scrolls inside the box, so the box joins the tab order exactly when it
  // overflows: keyboard users can then scroll it, and short payloads add no extra tab stop.
  const ref = React.useRef<HTMLPreElement>(null)
  const [scrolls, setScrolls] = React.useState(false)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () =>
      setScrolls(el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    if (el.firstElementChild) observer.observe(el.firstElementChild)
    return () => observer.disconnect()
  }, [])
  return (
    <pre
      ref={ref}
      data-slot="tool-call-code"
      tabIndex={scrolls ? 0 : undefined}
      className={cn(
        "rounded-(--chatcn-radius-md) bg-(color:--chatcn-inset) chatcn-scroll chatcn-focus max-h-72 overflow-auto px-3 py-2.5",
        "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) font-mono [overflow-wrap:anywhere] whitespace-pre-wrap",
        className,
      )}
    >
      <code>
        {children}
        {streaming ? <StreamingCaret /> : null}
      </code>
    </pre>
  )
}

/* -------------------------------------------------------------------------------------------------
 * JSON view: monochrome, weight and gray only.
 * -----------------------------------------------------------------------------------------------*/

function JsonValue({ value, depth }: { value: unknown; depth: number }): React.ReactNode {
  const pad = "  ".repeat(depth + 1)
  const close = "  ".repeat(depth)

  if (value === null) return <span className="text-(color:--chatcn-fg-subtle)">null</span>
  if (typeof value === "string") {
    return <span className="text-(color:--chatcn-fg)">{JSON.stringify(value)}</span>
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return <span className="text-(color:--chatcn-fg) font-medium">{String(value)}</span>
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="text-(color:--chatcn-fg-subtle)">[]</span>
    return (
      <>
        <span className="text-(color:--chatcn-fg-subtle)">[</span>
        {"\n"}
        {value.map((item, i) => (
          <React.Fragment key={i}>
            {pad}
            <JsonValue value={item} depth={depth + 1} />
            {i < value.length - 1 ? <span className="text-(color:--chatcn-fg-subtle)">,</span> : null}
            {"\n"}
          </React.Fragment>
        ))}
        {close}
        <span className="text-(color:--chatcn-fg-subtle)">]</span>
      </>
    )
  }
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
    if (entries.length === 0) return <span className="text-(color:--chatcn-fg-subtle)">{"{}"}</span>
    return (
      <>
        <span className="text-(color:--chatcn-fg-subtle)">{"{"}</span>
        {"\n"}
        {entries.map(([k, v], i) => (
          <React.Fragment key={k}>
            {pad}
            <span className="text-(color:--chatcn-fg-muted)">{JSON.stringify(k)}</span>
            <span className="text-(color:--chatcn-fg-subtle)">: </span>
            <JsonValue value={v} depth={depth + 1} />
            {i < entries.length - 1 ? <span className="text-(color:--chatcn-fg-subtle)">,</span> : null}
            {"\n"}
          </React.Fragment>
        ))}
        {close}
        <span className="text-(color:--chatcn-fg-subtle)">{"}"}</span>
      </>
    )
  }
  return <span className="text-(color:--chatcn-fg)">{String(value)}</span>
}

/* -------------------------------------------------------------------------------------------------
 * Approval
 * -----------------------------------------------------------------------------------------------*/

function ToolCallApproval({
  approval,
  toolLabel,
  onApprove,
  onDeny,
  inline,
}: {
  /** Inline rows continue the body's guide line, so the reason and actions share its left edge. */
  inline?: boolean
  approval: ToolCallApprovalRequest
  toolLabel: string
  onApprove?: ToolCallProps["onApprove"]
  onDeny?: ToolCallProps["onDeny"]
}) {
  const [always, setAlways] = React.useState(false)
  const [denying, setDenying] = React.useState(false)
  const [reason, setReason] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (denying) inputRef.current?.focus({ preventScroll: true })
  }, [denying])

  return (
    <div
      data-slot="tool-call-approval"
      className={cn(
        "flex flex-col gap-2",
        inline
          ? "border-(color:--chatcn-border) ms-[15.5px] mb-2 border-s ps-[17.5px] pt-3"
          : "border-(color:--chatcn-border)/70 border-t p-1.5 pl-3.5",
      )}
    >
      {approval.reason ? (
        <p
          className={cn(
            "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) pr-2 text-pretty",
            !inline && "pt-1.5",
          )}
        >
          {approval.reason}
        </p>
      ) : null}

      {denying ? (
        <form
          className="flex items-center gap-1.5"
          onSubmit={(event) => {
            event.preventDefault()
            onDeny?.(approval.id, reason.trim() || undefined)
          }}
        >
          <input
            ref={inputRef}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.stopPropagation()
                setDenying(false)
              }
            }}
            placeholder="Tell the agent what to do instead…"
            aria-label="Reason for denying"
            className={cn(
              "rounded-(--chatcn-radius-sm) text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) h-7 min-w-0 flex-1 bg-transparent px-1",
              "placeholder:text-(color:--chatcn-fg-subtle) focus:outline-none",
            )}
          />
          <Button size="sm" onClick={() => setDenying(false)}>
            Back
          </Button>
          <Button type="submit" size="sm" variant="solid">
            Deny
          </Button>
        </form>
      ) : (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            role="switch"
            aria-checked={always}
            onClick={() => setAlways((v) => !v)}
            className={cn(
              "chatcn-focus group/always rounded-(--chatcn-radius-sm) mr-auto inline-flex h-7 min-w-0 items-center gap-2 pr-2",
              "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) hover:text-(color:--chatcn-fg) transition-colors duration-150",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "grid size-3.5 shrink-0 place-items-center rounded-[4px] shadow-[inset_0_0_0_1px_var(--chatcn-border-strong)]",
                "ease-(--chatcn-ease-out) transition-[background-color,box-shadow] duration-150 [&_svg]:size-3",
                always && "bg-(color:--chatcn-accent) text-(color:--chatcn-accent-fg) shadow-none",
              )}
            >
              <CheckIcon
                strokeWidth={2}
                className={cn(
                  "ease-(--chatcn-ease-out) transition-[opacity,scale] duration-150",
                  always ? "scale-100 opacity-100" : "scale-50 opacity-0",
                )}
              />
            </span>
            <span className="truncate">Always allow {toolLabel}</span>
          </button>
          <Button size="sm" onClick={() => setDenying(true)}>
            Deny
          </Button>
          <Button
            size="sm"
            variant="solid"
            onClick={() => onApprove?.(approval.id, always ? "always" : "once")}
          >
            Allow
          </Button>
        </div>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * ToolCall
 * -----------------------------------------------------------------------------------------------*/

function ToolCall({
  name,
  title,
  detail,
  icon,
  state,
  input,
  inputText,
  output,
  outputCopyValue,
  meta: metaSlot,
  approvalTarget,
  statusLabel: statusLabelProp,
  errorText,
  approval,
  decision,
  onApprove,
  onDeny,
  onRetry,
  durationMs,
  startedAt,
  variant = "card",
  open: openProp,
  defaultOpen,
  onOpenChange,
  className,
  children,
  ...props
}: ToolCallProps) {
  const label = typeof title === "string" ? title : humanize(name)
  // Lowercase only the first letter, so "Edit file" reads "edit file" but "GitHub search" keeps its case.
  const target =
    approvalTarget ??
    (/^[A-Z][a-z]*(\s|$)/.test(label) ? label.charAt(0).toLowerCase() + label.slice(1) : label)
  const running = isRunning(state, decision)
  const auto = useAutoTiming(running, state === "output-available")
  const elapsed = useElapsed(startedAt ?? auto.startedAt, running)

  // Uncontrolled open state opens itself when the tool needs the user: approval or failure.
  const [openState, setOpenState] = React.useState(
    defaultOpen ?? (state === "approval-requested" || state === "output-error"),
  )
  const open = openProp ?? openState
  const prevState = React.useRef(state)
  React.useEffect(() => {
    if (prevState.current === state) return
    prevState.current = state
    if (openProp === undefined && (state === "approval-requested" || state === "output-error")) {
      setOpenState(true)
    }
  }, [state, openProp])

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOpenState(next)
    onOpenChange?.(next)
  }

  const streamingInput = state === "input-streaming"
  const shownInput = React.useMemo(() => {
    if (streamingInput && inputText !== undefined) return parsePartialJson(inputText).value
    return input
  }, [streamingInput, inputText, input])

  const hasInput = shownInput !== undefined && shownInput !== null
  const hasOutput = state === "output-available" && output !== undefined
  const statusText = statusLabel({
    state,
    decision,
    durationMs: durationMs ?? auto.durationMs,
    elapsed,
  })
  const shownDetail = detail ?? detailFrom(shownInput)
  const isCard = variant === "card"

  return (
    <Collapsible.Root
      open={open}
      onOpenChange={setOpen}
      render={<div />}
      data-slot="tool-call"
      data-tool-state={state}
      data-variant={variant}
      className={cn(
        "group/tool-call text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg)",
        isCard && "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) overflow-hidden",
        className,
      )}
      {...props}
    >
      <Collapsible.Trigger
        className={cn(
          "flex w-full min-w-0 items-center gap-2.5 text-left outline-none select-none",
          "ease-(--chatcn-ease-standard) transition-colors duration-150",
          "focus-visible:outline-(color:--chatcn-accent) focus-visible:outline-2 focus-visible:-outline-offset-2",
          isCard
            ? "hover:bg-(color:--chatcn-alpha-100) h-10 px-3.5 pointer-coarse:h-11"
            : "rounded-(--chatcn-radius-md) hover:bg-(color:--chatcn-fill-hover) h-8 px-2 pointer-coarse:h-11",
        )}
      >
        <ToolCallStatus state={state} decision={decision} icon={icon ?? iconFor(name)} />
        <span className="flex min-w-0 flex-1 items-baseline gap-2">
          <span className="shrink-0 font-medium">{title ?? label}</span>
          {shownDetail ? (
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) truncate font-mono">
              {shownDetail}
            </span>
          ) : null}
        </span>
        {metaSlot ? (
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
            {metaSlot}
          </span>
        ) : null}
        <span
          aria-live="polite"
          className={cn(
            "text-[0.75rem]/[1rem] shrink-0 tabular-nums",
            state === "output-error" && statusLabelProp === undefined
              ? "text-(color:--chatcn-red)"
              : "text-(color:--chatcn-fg-subtle)",
          )}
        >
          {statusLabelProp ?? statusText}
        </span>
        <ChevronDownIcon
          aria-hidden="true"
          className={cn(
            "text-(color:--chatcn-fg-subtle) ease-(--chatcn-ease-out) size-4 shrink-0 transition-transform duration-200",
            "group-data-[open]/tool-call:rotate-180 motion-reduce:transition-none",
          )}
        />
      </Collapsible.Trigger>

      <Collapsible.Panel
        className={cn(
          "h-(--collapsible-panel-height) overflow-hidden",
          // Height is the one layout property we animate: Base UI measures it, and it stays
          // short. During streaming the panel is `auto`, so content grows without a transition.
          "ease-(--chatcn-ease-out) transition-[height,opacity] duration-200 motion-reduce:transition-none",
          "data-[ending-style]:h-0 data-[ending-style]:opacity-0 data-[starting-style]:h-0 data-[starting-style]:opacity-0",
        )}
      >
        <div
          className={cn(
            "flex flex-col gap-3",
            isCard
              ? "px-3.5 pt-1 pb-3.5"
              : cn(
                  "border-(color:--chatcn-border) ms-[15.5px] mt-1 border-s ps-[17.5px] pt-1",
                  // An approval below continues the same guide line without a break.
                  state === "approval-requested" && approval ? "mb-0" : "mb-2",
                ),
          )}
        >
          {children ?? (
            <>
              {hasInput ? (
                <ToolCallSection
                  label="Input"
                  action={
                    streamingInput ? null : (
                      <CopyButton
                        size="icon-xs"
                        value={() => stringify(shownInput)}
                        label="Copy input"
                      />
                    )
                  }
                >
                  <ToolCallCode streaming={streamingInput}>
                    {typeof shownInput === "string" ? (
                      shownInput
                    ) : (
                      <JsonValue value={shownInput} depth={0} />
                    )}
                  </ToolCallCode>
                </ToolCallSection>
              ) : streamingInput ? (
                <ToolCallSection label="Input">
                  <ToolCallCode streaming>{""}</ToolCallCode>
                </ToolCallSection>
              ) : null}

              {hasOutput ? (
                <ToolCallSection
                  label="Output"
                  action={
                    outputCopyValue !== undefined || !React.isValidElement(output) ? (
                      <CopyButton
                        size="icon-xs"
                        value={() => outputCopyValue ?? stringify(output)}
                        label="Copy output"
                      />
                    ) : null
                  }
                >
                  {React.isValidElement(output) ? (
                    output
                  ) : (
                    <ToolCallCode>
                      {typeof output === "string" ? output : <JsonValue value={output} depth={0} />}
                    </ToolCallCode>
                  )}
                </ToolCallSection>
              ) : null}

              {state === "output-error" ? (
                <ToolCallSection
                  label="Error"
                  action={
                    onRetry ? (
                      <Button size="xs" onClick={onRetry}>
                        <RotateCcwIcon />
                        Retry
                      </Button>
                    ) : null
                  }
                >
                  <ToolCallCode className="text-(color:--chatcn-fg)">
                    {errorText ?? "The tool failed without a message."}
                  </ToolCallCode>
                </ToolCallSection>
              ) : null}

              {decision ? (
                <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle)">
                  {decision.approved
                    ? decision.scope === "always"
                      ? `Always allowed for ${target}`
                      : "Allowed once"
                    : decision.reason
                      ? `Denied: ${decision.reason}`
                      : "Denied"}
                </p>
              ) : null}
            </>
          )}
        </div>
      </Collapsible.Panel>

      {state === "approval-requested" && approval ? (
        <ToolCallApproval
          inline={!isCard}
          approval={approval}
          toolLabel={target}
          onApprove={onApprove}
          onDeny={onDeny}
        />
      ) : null}
    </Collapsible.Root>
  )
}

const iconNode27: IconNode = [
  ["path", {"d":"M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3"}],
  ["path", {"d":"M6.75 8.5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0"}],
  ["path", {"d":"m6.5 18 5.59-5.59a2 2 0 0 1 2.82 0L18 15.5"}],
]

const ImageIcon: Icon = /* @__PURE__ */ createIcon("image", iconNode27)

/* -------------------------------------------------------------------------------------------------
 * Shared pieces for renderers
 * -----------------------------------------------------------------------------------------------*/

/** Header detail with a trailing fact that never truncates: `query` + `8 results`. */
function ToolDetail({ children, meta }: { children?: React.ReactNode; meta?: React.ReactNode }) {
  return (
    <span data-slot="tool-detail" className="inline-flex max-w-full min-w-0 items-baseline gap-2">
      {children ? <span className="min-w-0 truncate">{children}</span> : null}
      {meta !== undefined && meta !== null && meta !== false ? (
        <span className="shrink-0 font-sans tabular-nums">{meta}</span>
      ) : null}
    </span>
  )
}

/**
 * An image generation tool call: the prompt in the header, the frames with the progressive reveal
 * while it runs, then the images with their actions. Open by default, since the image is the
 * point of the call.
 */
export function ToolImageGen({
  name = "generate_image",
  prompt,
  revisedPrompt,
  images = [],
  count,
  aspectRatio = "1:1",
  progress,
  blocked,
  onUpscale,
  onVary,
  onUseAsReference,
  defaultOpen = true,
  ...props
}: ToolImageGenProps) {
  const state = props.state
  const running = isToolRunning(state, props.decision)
  const done = state === "output-available"
  const policy = blocked ?? (state === "output-error" && POLICY.test(String(props.errorText ?? "")))
  const total = Math.min(4, Math.max(1, count ?? (images.length || 1)))
  const plural = total > 1

  const status: GenerationStatus | null = running
    ? "generating"
    : done
      ? "done"
      : state === "output-error"
        ? policy
          ? "blocked"
          : "failed"
        : null

  // Failures use the call's own error section with Retry. A refusal gets calm copy in a row
  // instead of empty frames: inside a tool call there is no layout to hold.
  const body =
    status === "blocked" ? (
      <div data-slot="tool-image-gen-blocked" className="flex items-start gap-2.5">
        <ShieldIcon aria-hidden="true" className="text-(color:--chatcn-fg-muted) mt-0.5 size-4 shrink-0" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) font-medium">This image wasn’t created</p>
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">
            The prompt may go against the content policy. Try describing the scene and mood instead
            of a specific person or brand.
          </p>
        </div>
      </div>
    ) : status && status !== "failed" && prompt !== undefined ? (
      <>
        <ImageGeneration
          prompt={prompt}
          status={status}
          images={images}
          count={total}
          aspectRatio={aspectRatio}
          progress={progress}
          showPrompt={false}
          onUpscale={onUpscale}
          onVary={onVary}
          onUseAsReference={onUseAsReference}
        />
        {done && revisedPrompt && revisedPrompt !== prompt ? (
          <ToolCallSection label="Revised prompt">
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">{revisedPrompt}</p>
          </ToolCallSection>
        ) : null}
      </>
    ) : undefined

  return (
    <ToolCall
      name={name}
      icon={<ImageIcon />}
      statusLabel={status === "blocked" ? "Blocked" : undefined}
      title={
        running
          ? plural
            ? "Generating images"
            : "Generating image"
          : done
            ? plural
              ? `Generated ${total} images`
              : "Generated image"
            : plural
              ? "Generate images"
              : "Generate image"
      }
      detail={<ToolDetail>{prompt}</ToolDetail>}
      defaultOpen={defaultOpen}
      {...props}
    >
      {body}
    </ToolCall>
  )
}

/** True once a tool call will not change again. */
function isTerminalToolState(state: ToolDisplayState): boolean {
  return (
    state === "output-available" ||
    state === "output-error" ||
    state === "output-denied" ||
    state === "cancelled"
  )
}

/** Display state for a tool part; unfinished calls in a stopped response become `cancelled`. */
function getToolDisplayState(
  part: Pick<ChatcnToolPart, "state">,
  options?: { stopped?: boolean },
): ToolDisplayState {
  return options?.stopped && !isTerminalToolState(part.state) ? "cancelled" : part.state
}

/** Tool name for `tool-${name}` and `dynamic-tool` parts. */
function getToolName(part: Pick<ChatcnToolPart, "type" | "toolName">): string {
  if (part.type === "dynamic-tool") return part.toolName ?? ""
  return part.type.slice("tool-".length)
}

/* -------------------------------------------------------------------------------------------------
 * From a message part
 * -----------------------------------------------------------------------------------------------*/

/**
 * Maps a tool part (chatcn contract or AI SDK `UIMessage` part) to `ToolCall` props.
 * `<ToolCall {...toolCallPropsFromPart(part)} onApprove={...} />`
 */
function toolCallPropsFromPart(
  part: ChatcnToolPart,
  options?: { stopped?: boolean },
): Pick<
  ToolCallProps,
  "name" | "state" | "input" | "inputText" | "output" | "errorText" | "approval" | "decision"
> &
  Partial<Pick<ToolCallProps, "title">> {
  const state = getToolDisplayState(part, options)
  const approval = part.approval
  return {
    name: getToolName(part),
    ...(part.title ? { title: part.title } : {}),
    state,
    input: part.input,
    inputText: typeof part.rawInput === "string" ? part.rawInput : undefined,
    output: part.output,
    errorText: part.errorText,
    approval:
      approval && state === "approval-requested"
        ? { id: approval.id, reason: approval.requestReason }
        : undefined,
    decision:
      approval && approval.approved !== undefined
        ? { approved: approval.approved, reason: approval.reason }
        : undefined,
  }
}

/**
 * Lifecycle props from a tool part. A `preliminary` output (a tool still streaming its result)
 * keeps the call in its running state, so timers keep ticking and output keeps streaming.
 */
function toolBasePropsFromPart({
  part,
  stopped,
  variant,
  onApprove,
  onDeny,
  onRetry,
  durationMs,
  startedAt,
  open,
  defaultOpen,
  onOpenChange,
  className,
}: ToolRendererProps): ToolBaseProps {
  const { name, state, errorText, approval, decision } = toolCallPropsFromPart(part, { stopped })
  const preliminary = part.preliminary === true && state === "output-available"
  return {
    name,
    state: preliminary ? (stopped ? "cancelled" : "input-available") : state,
    errorText,
    approval,
    decision,
    variant,
    onApprove,
    onDeny,
    onRetry,
    durationMs,
    startedAt,
    open,
    defaultOpen,
    onOpenChange,
    className,
  }
}

/** `"1024x1536"` to `"2:3"`, `"16:9"` stays. Unknown sizes fall back to square. */
export function aspectFromInput(input: unknown): AspectRatio {
  const ratio = pickString(input, "aspect_ratio", "aspectRatio", "ratio")
  if (ratio && /^\d+(\.\d+)?:\d+(\.\d+)?$/.test(ratio)) return ratio as AspectRatio
  const size = pickString(input, "size", "resolution")
  const match = size ? /^(\d+)\s*[x×]\s*(\d+)$/.exec(size) : null
  if (match) {
    const w = Number(match[1])
    const h = Number(match[2])
    const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))
    const d = gcd(w, h) || 1
    return `${w / d}:${h / d}` as AspectRatio
  }
  return "1:1"
}

export function ToolImageGenPart(props: ToolRendererProps) {
  const { part } = props
  const { images, revisedPrompt } = generatedImagesFrom(part.output)
  return (
    <ToolImageGen
      {...toolBasePropsFromPart(props)}
      prompt={pickString(part.input, "prompt", "description", "query")}
      revisedPrompt={revisedPrompt}
      images={images}
      count={pickNumber(part.input, "n", "count", "num_images", "numberOfImages")}
      aspectRatio={aspectFromInput(part.input)}
      progress={pickNumber(part.output, "progress", "percent")}
    />
  )
}

/** Tool names this renderer handles. Spread into your renderer map. */
export const toolImageGenRenderers: ToolRendererMap = {
  generate_image: ToolImageGenPart,
  image_generation: ToolImageGenPart,
  create_image: ToolImageGenPart,
  text_to_image: ToolImageGenPart,
  dall_e: ToolImageGenPart,
}

export default ToolImageGen
