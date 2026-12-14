"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-400:oklch(0 0 0 / 0.1);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-400:oklch(1 0 0 / 0.11);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-shimmer{color: transparent; background-image: linear-gradient(90deg, var(--chatcn-fg-subtle) 0%, var(--chatcn-fg-subtle) 40%, var(--chatcn-fg) 50%, var(--chatcn-fg-subtle) 60%, var(--chatcn-fg-subtle) 100%); background-size: 250% 100%; background-clip: text; -webkit-background-clip: text; animation: chatcn-shimmer 1.6s linear infinite;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }@media (prefers-reduced-motion: reduce){.chatcn-shimmer{animation:none;color:var(--chatcn-fg-subtle);background-image:none}}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-upload-queue")) {
  const style = document.createElement("style")
  style.id = "chatcn-upload-queue"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type UploadQueueStatus = "queued" | "uploading" | "processing" | "done" | "failed" | "canceled"

export interface UploadQueueFile {
  id: string
  name: string
  /** Bytes. */
  size: number
  /** MIME type. Picks the icon together with the extension. */
  type?: string
  status: UploadQueueStatus
  /** 0 to 1 while `uploading`. */
  progress?: number
  /** Current transfer rate from your uploader. Measured from `progress` when omitted. */
  bytesPerSecond?: number
  /** Why the upload failed. Say how to fix it: "Larger than 50 MB. Split the file and try again." */
  error?: React.ReactNode
  /** Label while `processing`. Defaults to "Processing". */
  processingLabel?: string
  /** Image preview for the attached row. */
  previewUrl?: string
}

/* -------------------------------------------------------------------------------------------------
 * Row
 * -----------------------------------------------------------------------------------------------*/

export interface UploadQueueItemProps extends Omit<React.ComponentProps<"li">, "onCancel"> {
  file: UploadQueueFile
  /** Smoothed bytes per second while uploading. */
  rate?: number
  /** Only one processing label per queue shimmers. */
  shimmer?: boolean
  /** Fade in: true for files added after the list first rendered. */
  entering?: boolean
  onCancel?: (id: string) => void
  onRetry?: (id: string) => void
  onRemove?: (id: string) => void
}

type FileKind = "image" | "code" | "sheet" | "archive" | "video" | "audio" | "text" | "file"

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
  ["path", {"d":"M7 2.5h5.88a1.5 1.5 0 0 1 1.06.44l5.12 5.12a1.5 1.5 0 0 1 .44 1.06V19a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5"}],
  ["path", {"d":"M13.5 3.25v3.5a1.75 1.75 0 0 0 1.75 1.75h3.5"}],
  ["path", {"d":"M8.25 11.75a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 1 0-2.5 0"}],
  ["path", {"d":"m7.75 18.5 3-3a1.5 1.5 0 0 1 2.06-.06l3.44 3.06"}],
]

const FileImageIcon: Icon = /* @__PURE__ */ createIcon("file-image", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M7 2.5h5.88a1.5 1.5 0 0 1 1.06.44l5.12 5.12a1.5 1.5 0 0 1 .44 1.06V19a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5"}],
  ["path", {"d":"M13.5 3.25v3.5a1.75 1.75 0 0 0 1.75 1.75h3.5"}],
  ["path", {"d":"m10 12-1.5 1.88a1 1 0 0 0 0 1.24L10 17"}],
  ["path", {"d":"m14 12 1.5 1.88a1 1 0 0 1 0 1.24L14 17"}],
]

const FileCodeIcon: Icon = /* @__PURE__ */ createIcon("file-code", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M7 2.5h5.88a1.5 1.5 0 0 1 1.06.44l5.12 5.12a1.5 1.5 0 0 1 .44 1.06V19a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5"}],
  ["path", {"d":"M13.5 3.25v3.5a1.75 1.75 0 0 0 1.75 1.75h3.5"}],
  ["path", {"d":"M8 13h2"}],
  ["path", {"d":"M14 13h2"}],
  ["path", {"d":"M8 17h2"}],
  ["path", {"d":"M14 17h2"}],
]

const FileSpreadsheetIcon: Icon = /* @__PURE__ */ createIcon("file-spreadsheet", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M7 2.5h5.88a1.5 1.5 0 0 1 1.06.44l5.12 5.12a1.5 1.5 0 0 1 .44 1.06V19a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5"}],
  ["path", {"d":"M13.5 3.25v3.5a1.75 1.75 0 0 0 1.75 1.75h3.5"}],
  ["path", {"d":"M10 5.5h.01"}],
  ["path", {"d":"M10 8.5h.01"}],
  ["path", {"d":"M10 11.5h.01"}],
  ["path", {"d":"M9.5 14h1a1.5 1.5 0 0 1 1.5 1.5V17a1.5 1.5 0 0 1-1.5 1.5h-1A1.5 1.5 0 0 1 8 17v-1.5A1.5 1.5 0 0 1 9.5 14"}],
]

const FileArchiveIcon: Icon = /* @__PURE__ */ createIcon("file-archive", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M7 2.5h5.88a1.5 1.5 0 0 1 1.06.44l5.12 5.12a1.5 1.5 0 0 1 .44 1.06V19a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5"}],
  ["path", {"d":"M13.5 3.25v3.5a1.75 1.75 0 0 0 1.75 1.75h3.5"}],
  ["path", {"d":"M8.75 13H12a1.5 1.5 0 0 1 1.5 1.5V17a1.5 1.5 0 0 1-1.5 1.5H8.75a1.5 1.5 0 0 1-1.5-1.5v-2.5a1.5 1.5 0 0 1 1.5-1.5"}],
  ["path", {"d":"M16.5 14v3.5"}],
]

const FileVideoCameraIcon: Icon = /* @__PURE__ */ createIcon("file-video-camera", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"M7 2.5h5.88a1.5 1.5 0 0 1 1.06.44l5.12 5.12a1.5 1.5 0 0 1 .44 1.06V19a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5"}],
  ["path", {"d":"M13.5 3.25v3.5a1.75 1.75 0 0 0 1.75 1.75h3.5"}],
  ["path", {"d":"M8.5 16a3.5 3.5 0 0 1 7 0"}],
  ["path", {"d":"M8.5 16v2.5"}],
  ["path", {"d":"M15.5 16v2.5"}],
]

const FileHeadphoneIcon: Icon = /* @__PURE__ */ createIcon("file-headphone", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"M7 2.5h5.88a1.5 1.5 0 0 1 1.06.44l5.12 5.12a1.5 1.5 0 0 1 .44 1.06V19a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5"}],
  ["path", {"d":"M13.5 3.25v3.5a1.75 1.75 0 0 0 1.75 1.75h3.5"}],
  ["path", {"d":"M8.25 12.5h7.5"}],
  ["path", {"d":"M8.25 16.5h7.5"}],
  ["path", {"d":"M8.25 8.5H10"}],
]

const FileTextIcon: Icon = /* @__PURE__ */ createIcon("file-text", iconNode7)

const iconNode8: IconNode = [
  ["path", {"d":"M7 2.5h5.88a1.5 1.5 0 0 1 1.06.44l5.12 5.12a1.5 1.5 0 0 1 .44 1.06V19a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5"}],
  ["path", {"d":"M13.5 3.25v3.5a1.75 1.75 0 0 0 1.75 1.75h3.5"}],
]

const FileIcon: Icon = /* @__PURE__ */ createIcon("file", iconNode8)

const KIND_ICON: Record<FileKind, React.ComponentType<{ className?: string }>> = {
  image: FileImageIcon,
  code: FileCodeIcon,
  sheet: FileSpreadsheetIcon,
  archive: FileArchiveIcon,
  video: FileVideoCameraIcon,
  audio: FileHeadphoneIcon,
  text: FileTextIcon,
  file: FileIcon,
}

function extensionOf(name: string) {
  const dot = name.lastIndexOf(".")
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : ""
}

const CODE = new Set([
  "ts",
  "tsx",
  "js",
  "jsx",
  "mjs",
  "py",
  "rb",
  "go",
  "rs",
  "java",
  "kt",
  "swift",
  "c",
  "cpp",
  "h",
  "cs",
  "php",
  "sh",
  "sql",
  "json",
  "yaml",
  "yml",
  "toml",
  "html",
  "css",
  "prisma",
  "graphql",
])

/** Groups a file by MIME type, then by extension, to pick its icon. */
function fileKind(name: string, type = ""): FileKind {
  const ext = extensionOf(name)
  if (type.startsWith("image/")) return "image"
  if (type.startsWith("video/")) return "video"
  if (type.startsWith("audio/")) return "audio"
  if (CODE.has(ext)) return "code"
  if (["csv", "tsv", "xls", "xlsx", "numbers"].includes(ext)) return "sheet"
  if (["zip", "tar", "gz", "tgz", "rar", "7z"].includes(ext)) return "archive"
  if (["png", "jpg", "jpeg", "gif", "webp", "svg", "avif", "heic"].includes(ext)) return "image"
  if (["mp4", "mov", "webm", "mkv"].includes(ext)) return "video"
  if (["mp3", "wav", "m4a", "ogg", "flac"].includes(ext)) return "audio"
  if (["pdf", "txt", "md", "doc", "docx", "rtf", "pages"].includes(ext) || type.startsWith("text/"))
    return "text"
  return "file"
}

const clamp01 = (n: number | undefined) => Math.min(1, Math.max(0, n ?? 0))

const UNITS = ["B", "KB", "MB", "GB", "TB"]

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const NBSP = " "

/** `31.4 of 96.0 MB`: both numbers in the unit of the total, so the pair reads at a glance. */
export function formatBytesOf(done: number, total: number) {
  let unit = 0
  let scale = 1
  while (total / scale >= 1000 && unit < UNITS.length - 1) {
    scale *= 1000
    unit += 1
  }
  const fmt = (n: number) => {
    const v = n / scale
    return unit === 0 ? String(Math.round(v)) : v.toFixed(1)
  }
  return `${fmt(done)} of ${fmt(total)}${NBSP}${UNITS[unit]}`
}

const NBSP2 = "\u00a0"

/** `4200` becomes `4.2 KB`. Decimal units, the way macOS and most upload UIs count. */
function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes < 0) return ""
  if (bytes < 1000) return `${bytes}${NBSP2}B`
  const units = ["KB", "MB", "GB", "TB"]
  let value = bytes / 1000
  let unit = 0
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000
    unit += 1
  }
  return `${value < 10 ? value.toFixed(1) : Math.round(value)}${NBSP2}${units[unit]}`
}

/** `3.4 MB/s`. */
export function formatSpeed(bytesPerSecond: number) {
  return `${formatBytes(Math.max(0, bytesPerSecond))}/s`
}

/**
 * Time left, rounded more coarsely as it grows so it settles instead of flickering:
 * whole seconds under 10 s, steps of 5 s under a minute, 10 s under 10 minutes, then minutes.
 */
export function formatTimeLeft(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return ""
  if (seconds < 1.5) return "Almost done"
  if (seconds < 10) return `${Math.ceil(seconds)}${NBSP}s left`
  if (seconds < 60) return `${Math.min(55, Math.ceil(seconds / 5) * 5)}${NBSP}s left`
  if (seconds < 600) {
    const rounded = Math.ceil(seconds / 10) * 10
    const m = Math.floor(rounded / 60)
    const s = rounded % 60
    return s === 0 ? `${m}${NBSP}m left` : `${m}${NBSP}m ${s}${NBSP}s left`
  }
  if (seconds < 3600) return `${Math.ceil(seconds / 60)}${NBSP}m left`
  const h = Math.floor(seconds / 3600)
  return `${h}${NBSP}h ${Math.ceil((seconds % 3600) / 60)}${NBSP}m left`
}

/* -------------------------------------------------------------------------------------------------
 * Small parts
 * -----------------------------------------------------------------------------------------------*/

function ProgressBar({
  value,
  label,
  valueText,
  className,
}: {
  value: number
  label: string
  valueText?: string
  className?: string
}) {
  const pct = Math.round(clamp01(value) * 100)
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-valuetext={valueText ?? `${pct}%`}
      data-slot="upload-queue-progress"
      className={cn("bg-(color:--chatcn-fill-active) h-1 overflow-hidden rounded-full", className)}
    >
      <div
        className={cn(
          "bg-(color:--chatcn-accent) h-full w-full origin-left rounded-full rtl:origin-right",
          // Linear: progress maps to bytes, not to a feeling.
          "transition-transform duration-200 ease-linear motion-reduce:transition-none",
        )}
        style={{ transform: `scaleX(${clamp01(value)})` }}
      />
    </div>
  )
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

let context: CanvasRenderingContext2D | null | undefined

/** A text measurer that matches an element's font, from one shared canvas. */
function measurerFor(element: HTMLElement) {
  if (context === undefined) context = document.createElement("canvas").getContext("2d")
  const ctx = context
  if (!ctx) return null
  const style = getComputedStyle(element)
  const spacing = Number.parseFloat(style.letterSpacing) || 0
  const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  return {
    spacing,
    measure: (value: string) => {
      ctx.font = font
      if ("letterSpacing" in ctx) ctx.letterSpacing = `${spacing}px`
      return ctx.measureText(value).width
    },
  }
}

/**
 * Splits a file name into its stem and extension (with the dot). Dotfiles, and names whose last
 * "extension" is really a sentence (`notes v2. final`), keep everything in the stem.
 */
function splitChatcnFileName(name: string): { stem: string; ext: string } {
  const dot = name.lastIndexOf(".")
  if (dot <= 0 || name.length - dot > 10 || /\s/.test(name.slice(dot))) {
    return { stem: name, ext: "" }
  }
  return { stem: name.slice(0, dot), ext: name.slice(dot) }
}

/**
 * The end of the stem worth keeping beside the extension: the last word when it is short
 * (`2026` in `quarterly-report-2026.pdf`), else the last four characters.
 */
function stemTail(stem: string) {
  const word = /[\s\-_.]([^\s\-_.]{2,8})$/.exec(stem)?.[1]
  const tail = word ?? stem.slice(-4).replace(/^[\s\-_.]+/, "")
  return stem.length - tail.length >= 4 ? tail : ""
}

const SEPARATORS = /[\s\-_.]+$/

const ELLIPSIS = "…"

/**
 * Truncates `text` in the middle so it fits `maxWidth`, as one string, so the ellipsis sits flush
 * against both halves: `quarterly-rep…2026.pdf`. The extension is never cut. `measure` returns
 * the rendered width of a string. Exported for tests and for canvas or SVG labels.
 */
function middleTruncateChatcn(
  text: string,
  maxWidth: number,
  measure: (value: string) => number,
): string {
  if (maxWidth <= 0 || measure(text) <= maxWidth) return text
  const { stem, ext } = splitChatcnFileName(text)
  const keep = stemTail(stem)
  // Prefer a tail that tells similar files apart; drop to the bare extension when room is short.
  const tails = keep ? [keep + ext, ext] : [ext]
  for (const [index, tail] of tails.entries()) {
    const headMax = text.length - tail.length
    const minHead = index < tails.length - 1 ? Math.min(6, headMax) : 1
    const join = (n: number) => {
      const head = text.slice(0, n)
      return (head.replace(SEPARATORS, "") || head) + ELLIPSIS + tail
    }
    let lo = 0
    let hi = headMax
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2)
      if (measure(join(mid)) <= maxWidth) lo = mid
      else hi = mid - 1
    }
    if (lo >= minHead) return join(lo)
  }
  return ELLIPSIS + ext
}

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

/**
 * Middle truncation that reflows with its container. Render it like this, so the name keeps its
 * full width as the element's natural size (chips still hug long names) and screen readers hear
 * the whole name, while the eye sees the shortened one:
 *
 * ```tsx
 * const name = useChatcnMiddleTruncate(file.name)
 * <span ref={name.ref} title={name.title} className="block min-w-0 overflow-hidden whitespace-nowrap">
 *   <span ref={name.textRef} style={name.textStyle} aria-hidden="true" dir="auto">{name.text}</span>
 *   <span dir="auto" className="block h-0 overflow-hidden">{file.name}</span>
 * </span>
 * ```
 *
 * Measures with a canvas once per width change (a ResizeObserver feeds the width, so there is
 * no layout read in the loop), then checks the rendered line once and corrects a sub-pixel
 * overshoot. The part of a glyph that no longer fits is spread as tracking too small to see
 * (at most 0.4 px a glyph), so a shortened name ends exactly at its box and whatever sits beside
 * it keeps the same gap as beside a full name. Pass `textStyle` to the visible span for that.
 * Works in either direction: the text keeps its own direction through `dir="auto"`.
 */
function useChatcnMiddleTruncate(value: string) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const textRef = React.useRef<HTMLSpanElement>(null)
  const [fit, setFit] = React.useState<{ source: string; text: string; tracking?: string }>({
    source: value,
    text: value,
  })
  const width = React.useRef(-1)
  const corrections = React.useRef(0)

  const run = React.useCallback(
    (available: number) => {
      const element = ref.current
      if (!element || available <= 0) return
      width.current = available
      const measurer = measurerFor(element)
      if (!measurer) return
      const text = middleTruncateChatcn(value, available, measurer.measure)
      let tracking: string | undefined
      if (text !== value) {
        const slack = available - measurer.measure(text) - 0.5
        const extra = Math.min(Math.max(slack / Array.from(text).length, 0), 0.4)
        if (extra > 0.01) tracking = `${(measurer.spacing + extra).toFixed(3)}px`
      }
      setFit((current) =>
        current.source === value && current.text === text && current.tracking === tracking
          ? current
          : { source: value, text, tracking },
      )
    },
    [value],
  )

  useIsoLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    corrections.current = 0
    run(element.getBoundingClientRect().width)
    const observer = new ResizeObserver(([entry]) => {
      const next = entry?.contentRect.width ?? 0
      if (Math.abs(next - width.current) < 0.5) return
      corrections.current = 0
      run(next)
    })
    observer.observe(element)
    // Webfonts change every width: measure again once they are in.
    let live = true
    if (document.fonts && document.fonts.status !== "loaded") {
      document.fonts.ready.then(() => {
        if (live && ref.current) run(ref.current.getBoundingClientRect().width)
      })
    }
    return () => {
      live = false
      observer.disconnect()
    }
  }, [run])

  // Canvas and layout can disagree by a fraction of a pixel (kerning, tabular figures): one check
  // per fit, and at most two corrections, so it never loops.
  useIsoLayoutEffect(() => {
    const element = ref.current
    const line = textRef.current
    if (!element || !line || fit.text === value || corrections.current >= 2) return
    const over = line.getBoundingClientRect().width - element.getBoundingClientRect().width
    if (over > 0.25) {
      corrections.current += 1
      const real = width.current
      run(real - over - 0.5)
      width.current = real
    }
  }, [fit, value, run])

  const fresh = fit.source === value
  const text = fresh ? fit.text : value
  const truncated = text !== value
  const textStyle: React.CSSProperties | undefined =
    fresh && fit.tracking ? { letterSpacing: fit.tracking } : undefined
  return { ref, textRef, text, textStyle, truncated, title: truncated ? value : undefined }
}

/**
 * The name truncates in the middle, flush around the ellipsis, and the extension never does:
 * `subscriptions_20…q1.csv`. It keeps its own direction and hugs the start of the row, so a
 * Latin name in a right-to-left page still starts at the right edge and reads left to right.
 */
function FileName({ name, className }: { name: string; className?: string }) {
  const fit = useChatcnMiddleTruncate(name)
  return (
    <span
      ref={fit.ref}
      title={fit.title}
      data-slot="upload-queue-name"
      className={cn("block min-w-0 overflow-hidden whitespace-nowrap", className)}
    >
      <span ref={fit.textRef} style={fit.textStyle} aria-hidden="true" dir="auto">
        {fit.text}
      </span>
      <span dir="auto" className="block h-0 overflow-hidden">
        {name}
      </span>
    </span>
  )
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

function IconAction({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Tooltip content={label}>
      <Button
        size="icon-sm"
        aria-label={label}
        onClick={onClick}
        className="text-(color:--chatcn-fg-subtle) pointer-coarse:size-11"
      >
        {children}
      </Button>
    </Tooltip>
  )
}

const iconNode9: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode9)

const iconNode10: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode10)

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

const iconNode11: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m8 12.25 1.51 1.51a1.75 1.75 0 0 0 2.48 0l4.26-4.26"}],
]

const CircleCheckIcon: Icon = /* @__PURE__ */ createIcon("circle-check", iconNode11)

const iconNode12: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode12)

/** One file: type icon, name with its extension kept, size, progress, speed and time left. */
export function UploadQueueItem({
  file,
  rate,
  shimmer = false,
  entering = false,
  onCancel,
  onRetry,
  onRemove,
  className,
  ...props
}: UploadQueueItemProps) {
  const { status, name, size } = file
  const Icon = KIND_ICON[fileKind(name, file.type)]
  const progress = clamp01(file.progress)
  const pct = Math.round(progress * 100)
  const left = rate && rate > 0 ? ((1 - progress) * size) / rate : undefined
  const settled = status === "done" || status === "failed" || status === "canceled"

  const sizeText = status === "uploading" ? formatBytesOf(progress * size, size) : formatBytes(size)

  let line: React.ReactNode
  if (status === "uploading") {
    // Narrow queues keep the time left and drop the speed, so the bar keeps a useful length.
    const speed =
      rate && rate > 0 ? (
        <>
          <span className="hidden @sm/upload-queue:inline">{formatSpeed(rate)}, </span>
          {formatTimeLeft(left ?? 0)}
        </>
      ) : (
        `${pct}%`
      )
    line = (
      <>
        <ProgressBar
          value={progress}
          label={`Uploading ${name}`}
          valueText={left !== undefined ? `${pct}%, ${formatTimeLeft(left)}` : `${pct}%`}
          className="min-w-8 flex-1"
        />
        <span dir="ltr" className="text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
          {speed}
        </span>
      </>
    )
  } else if (status === "processing") {
    const label = file.processingLabel ?? "Processing"
    line = shimmer ? (
      <ShimmerText className="truncate">{label}</ShimmerText>
    ) : (
      <span className="text-(color:--chatcn-fg-subtle) truncate">{label}</span>
    )
  } else if (status === "failed") {
    line = (
      <span className="text-(color:--chatcn-red) line-clamp-2 text-pretty">
        {file.error ?? "Upload failed. Check your connection and retry."}
      </span>
    )
  } else {
    line = (
      <span className="text-(color:--chatcn-fg-subtle) truncate">
        {status === "queued" ? "Queued" : status === "canceled" ? "Canceled" : "Uploaded"}
      </span>
    )
  }

  return (
    <li
      data-slot="upload-queue-item"
      data-upload-state={status}
      className={cn(
        "grid grid-cols-[1rem_minmax(0,1fr)_auto] items-center gap-x-2.5 py-2 ps-3.5 pe-2",
        entering && "motion-safe:animate-[chatcn-rise_150ms_var(--chatcn-ease-out)]",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "row-span-2 grid size-4 place-items-center self-start pt-0.5 [&_svg]:size-4",
          status === "canceled" || status === "queued"
            ? "text-(color:--chatcn-fg-subtle)"
            : "text-(color:--chatcn-fg-muted)",
        )}
        // Keeps the glyph on the name's line height: 20 px line, 16 px icon.
        style={{ height: "1.25rem" }}
      >
        <Icon aria-hidden="true" />
      </span>

      <span className="text-[0.8125rem]/[1.25rem] flex min-w-0 items-baseline gap-3">
        <FileName
          name={name}
          className={cn(
            "flex-1 font-medium",
            status === "canceled" ? "text-(color:--chatcn-fg-subtle)" : "text-(color:--chatcn-fg)",
          )}
        />
        <span dir="ltr" className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
          {sizeText}
        </span>
      </span>

      <span className="col-start-3 row-span-2 row-start-1 flex items-center gap-0.5">
        {/* Room for two actions on every row, so sizes and actions line up in columns. */}
        <span className="flex min-w-14.5 items-center justify-end gap-0.5">
          {(status === "queued" || status === "uploading") && onCancel ? (
            <IconAction label={`Cancel ${name}`} onClick={() => onCancel(file.id)}>
              <XIcon />
            </IconAction>
          ) : null}
          {(status === "failed" || status === "canceled") && onRetry ? (
            <IconAction label={`Retry ${name}`} onClick={() => onRetry(file.id)}>
              <RotateCcwIcon />
            </IconAction>
          ) : null}
          {settled && onRemove ? (
            <IconAction label={`Remove ${name}`} onClick={() => onRemove(file.id)}>
              <XIcon />
            </IconAction>
          ) : null}
        </span>
        {/* One fixed-width status slot on every row, so actions line up in a column. */}
        <span
          data-slot="upload-queue-status"
          // Below 384 px the row's own line already says Processing, Uploaded or the error, so
          // the glyph gives its 28 px back to the file name.
          className={cn(
            "hidden size-7 shrink-0 place-items-center @sm/upload-queue:grid [&_svg]:size-4",
            status === "processing"
              ? "text-(color:--chatcn-blue)"
              : status === "done"
                ? "text-(color:--chatcn-green)"
                : "text-(color:--chatcn-red)",
          )}
        >
          {status === "processing" || status === "done" || status === "failed" ? (
            <span
              key={status}
              className="grid place-items-center motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]"
            >
              {status === "processing" ? (
                <Spinner label={`Processing ${name}`} className="size-4" />
              ) : status === "done" ? (
                <CircleCheckIcon aria-label="Uploaded" role="img" />
              ) : (
                <CircleAlertIcon aria-label="Failed" role="img" />
              )}
            </span>
          ) : null}
        </span>
      </span>

      <span className="text-[0.75rem]/[1rem] col-start-2 flex min-h-4 min-w-0 items-center gap-2.5">
        {line}
      </span>
    </li>
  )
}

export interface UploadQueueProps extends Omit<React.ComponentProps<"div">, "title"> {
  files: UploadQueueFile[]
  /** Shows a cancel button on queued and uploading files. */
  onCancel?: (id: string) => void
  /** Shows Cancel all in the header while anything is queued or uploading. */
  onCancelAll?: () => void
  /** Shows Retry on failed and canceled files. */
  onRetry?: (id: string) => void
  /** Shows Remove on settled files and on the attached chips. */
  onRemove?: (id: string) => void
  /** Replaces the header title. */
  title?: React.ReactNode
  /**
   * Once every file is done, the queue folds into a row of attachment chips. Default true.
   * `expanded` keeps the details open; the row has a button to reopen them.
   */
  collapseWhenDone?: boolean
  expanded?: boolean
  defaultExpanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
  /** How long the finished list stays before folding, so the last check registers. Default 800 ms. */
  collapseDelay?: number
  /** Height of the file list before it scrolls. Number means px. Default 320. */
  maxHeight?: number | string
  /** `card` draws its own surface; `plain` sits inside yours. */
  variant?: "card" | "plain"
}

/* -------------------------------------------------------------------------------------------------
 * Rates: smoothed and shown at most once a second, so speed and time left never jitter.
 * -----------------------------------------------------------------------------------------------*/

interface RateSample {
  bytes: number
  t: number
  ema?: number
}

function useUploadRates(files: UploadQueueFile[]) {
  const samples = React.useRef(new Map<string, RateSample>())
  const shownAt = React.useRef(0)
  const latest = React.useRef<Record<string, number>>({})
  const [rates, setRates] = React.useState<Record<string, number>>({})

  React.useEffect(() => {
    const now = performance.now()
    const live = new Set<string>()
    let fresh = false
    for (const file of files) {
      if (file.status !== "uploading") continue
      live.add(file.id)
      const bytes = clamp01(file.progress) * file.size
      const prev = samples.current.get(file.id)
      let sample = file.bytesPerSecond
      if (sample === undefined && prev) {
        // Re-renders without new bytes carry no information; keep the last sample point.
        if (bytes === prev.bytes || now - prev.t < 50) continue
        sample = ((bytes - prev.bytes) / (now - prev.t)) * 1000
      }
      const ema =
        sample === undefined || sample < 0
          ? prev?.ema
          : prev?.ema === undefined
            ? sample
            : prev.ema * 0.8 + sample * 0.2
      samples.current.set(file.id, { bytes, t: now, ema })
      if (ema !== undefined) {
        if (latest.current[file.id] === undefined) fresh = true
        latest.current[file.id] = ema
      }
    }
    for (const id of samples.current.keys()) {
      if (!live.has(id)) {
        samples.current.delete(id)
        delete latest.current[id]
        fresh = true
      }
    }
    if (fresh || now - shownAt.current >= 1000) {
      shownAt.current = now
      setRates({ ...latest.current })
    }
  }, [files])

  return rates
}

/* -------------------------------------------------------------------------------------------------
 * Summary
 * -----------------------------------------------------------------------------------------------*/

function summarize(files: UploadQueueFile[], rates: Record<string, number>) {
  const count = (s: UploadQueueStatus) => files.filter((f) => f.status === s).length
  const queued = count("queued")
  const uploading = count("uploading")
  const processing = count("processing")
  const done = count("done")
  const failed = count("failed")
  const canceled = count("canceled")
  const counted = files.filter((f) => f.status !== "canceled")
  const total = counted.reduce((sum, f) => sum + f.size, 0)
  const sent = counted.reduce(
    (sum, f) =>
      sum +
      (f.status === "done" || f.status === "processing"
        ? f.size
        : f.status === "uploading"
          ? clamp01(f.progress) * f.size
          : 0),
    0,
  )
  const waiting = files
    .filter((f) => f.status === "queued" || f.status === "uploading")
    .reduce((sum, f) => sum + (1 - clamp01(f.progress)) * f.size, 0)
  const speed = files.reduce(
    (sum, f) => sum + (f.status === "uploading" ? (rates[f.id] ?? 0) : 0),
    0,
  )
  return {
    queued,
    uploading,
    processing,
    done,
    failed,
    canceled,
    total,
    sent,
    transferring: queued + uploading > 0,
    active: queued + uploading + processing > 0,
    left: speed > 0 ? waiting / speed : undefined,
    counted: counted.length,
  }
}

const plural = (n: number, word: string) =>
  `${n.toLocaleString("en-US")} ${word}${n === 1 ? "" : "s"}`

/* -------------------------------------------------------------------------------------------------
 * AttachmentList: one row that scrolls sideways, fading only the edge that has more.
 * -----------------------------------------------------------------------------------------------*/

const FADE = 24

const ListContext = React.createContext(false)

function AttachmentList({ className, style, children, ...props }: React.ComponentProps<"div">) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [fade, setFade] = React.useState({ start: false, end: false, rtl: false })

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const rtl = getComputedStyle(el).direction === "rtl"
      const scrolled = Math.abs(el.scrollLeft)
      const next = {
        start: scrolled > 1,
        end: scrolled + el.clientWidth < el.scrollWidth - 1,
        rtl,
      }
      setFade((prev) =>
        prev.start === next.start && prev.end === next.end && prev.rtl === next.rtl ? prev : next,
      )
    }
    measure()
    el.addEventListener("scroll", measure, { passive: true })
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    // Children come and go; watch the content too.
    const mutations = new MutationObserver(measure)
    mutations.observe(el, { childList: true })
    return () => {
      el.removeEventListener("scroll", measure)
      observer.disconnect()
      mutations.disconnect()
    }
  }, [])

  const mask =
    fade.start || fade.end
      ? `linear-gradient(to ${fade.rtl ? "left" : "right"}, ${
          fade.start ? "transparent" : "black"
        } 0, black ${FADE}px, black calc(100% - ${FADE}px), ${fade.end ? "transparent" : "black"} 100%)`
      : undefined

  return (
    <ListContext.Provider value={true}>
      {/* biome-ignore lint/a11y/useSemanticElements: items are divs so they also work outside a list */}
      <div
        ref={ref}
        role="list"
        aria-label="Attachments"
        data-slot="attachment-list"
        className={cn(
          "flex [scrollbar-width:none] items-center gap-2 overflow-x-auto overscroll-x-contain [&::-webkit-scrollbar]:hidden",
          // Room for the hairline shadows, which overflow clipping would cut.
          "p-px",
          className,
        )}
        style={{ maskImage: mask, WebkitMaskImage: mask, ...style }}
        {...props}
      >
        {children}
      </div>
    </ListContext.Provider>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

type AttachmentStatus = "uploading" | "processing" | "ready" | "error"

/* -------------------------------------------------------------------------------------------------
 * Attachment
 * -----------------------------------------------------------------------------------------------*/

interface AttachmentProps extends Omit<React.ComponentProps<"div">, "onError"> {
  name: string
  /** Bytes. */
  size?: number
  /** MIME type. Picks the icon together with the extension. */
  type?: string
  /** Object or remote URL of an image preview. Shown with a hairline outline. */
  previewUrl?: string
  status?: AttachmentStatus
  /** 0 to 1 while `uploading`. */
  progress?: number
  /** Shown when `status` is `error`. Say how to fix it. Default "Upload failed". */
  error?: React.ReactNode
  /** `chip`: one line, 32 px. `card`: two lines, 56 px; images become square thumbnails. */
  variant?: "chip" | "card"
  /** Shows a remove button. Called after the 140 ms exit, so update your list in here. */
  onRemove?: () => void
  /** Shows Retry on errors. */
  onRetry?: () => void
  /** Makes the name a button, for example to open a preview. */
  onOpen?: () => void
}

function focusNeighbor(from: HTMLElement) {
  const list = from.closest("[data-slot=attachment-list]")
  const buttons = list
    ? Array.from(list.querySelectorAll<HTMLElement>("[data-slot=attachment-remove]"))
    : []
  const index = buttons.indexOf(from)
  const next = buttons[index + 1] ?? buttons[index - 1]
  if (next) {
    next.focus()
    return
  }
  // Last one gone: back to the composer, if there is one.
  from
    .closest("[data-slot=prompt-input]")
    ?.querySelector<HTMLElement>("[data-slot=prompt-input-textarea]")
    ?.focus()
}

/* -------------------------------------------------------------------------------------------------
 * Removal: opacity and scale 0.96 over 140 ms, then focus moves to a neighbor so keyboard users
 * never land on <body>.
 * -----------------------------------------------------------------------------------------------*/

const EXIT_MS = 140

function useExit(onDone?: () => void) {
  const [leaving, setLeaving] = React.useState(false)
  const timer = React.useRef<number>(undefined)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])
  const leave = (event: React.MouseEvent<HTMLElement>) => {
    if (leaving) return
    const button = event.currentTarget
    const hadFocus = document.activeElement === button
    setLeaving(true)
    timer.current = window.setTimeout(() => {
      if (hadFocus) focusNeighbor(button)
      onDone?.()
    }, EXIT_MS)
  }
  return { leaving, leave }
}

const KIND_ICON2: Record<FileKind, React.ComponentType<{ className?: string }>> = {
  image: FileImageIcon,
  code: FileCodeIcon,
  sheet: FileSpreadsheetIcon,
  archive: FileArchiveIcon,
  video: FileVideoCameraIcon,
  audio: FileHeadphoneIcon,
  text: FileTextIcon,
  file: FileIcon,
}

function percent(progress: number | undefined) {
  return Math.round(Math.min(1, Math.max(0, progress ?? 0)) * 100)
}

/** Short type label for the meta line: `PDF`, `TSX`, `PNG`. */
function typeLabel(name: string, type = "") {
  const ext = extensionOf(name)
  if (ext) return ext.toUpperCase()
  const sub = type.split("/")[1]
  return sub ? sub.toUpperCase() : "File"
}

/* -------------------------------------------------------------------------------------------------
 * Progress pie: a hairline ring with a wedge that fills with the real bytes, the way Finder shows a
 * copy. It can never be mistaken for the spinner, so a percentage beside it is always believable.
 * -----------------------------------------------------------------------------------------------*/

// The wedge is a circle of radius 2.75 stroked 5.5 wide: its dash covers a 5.5 px disc.
const PIE_RADIUS = 2.75

const PIE_CIRCUMFERENCE = 2 * Math.PI * PIE_RADIUS

function ProgressRing({
  progress,
  label,
  className,
}: {
  progress: number
  label: string
  className?: string
}) {
  const value = percent(progress)
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-valuetext={`${value}%`}
      data-slot="attachment-progress"
      className={cn("size-4 shrink-0 -rotate-90", className)}
    >
      <circle cx="8" cy="8" r="7" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.25" />
      <circle
        cx="8"
        cy="8"
        r={PIE_RADIUS}
        stroke="currentColor"
        strokeWidth={PIE_RADIUS * 2}
        strokeDasharray={PIE_CIRCUMFERENCE}
        strokeDashoffset={PIE_CIRCUMFERENCE * (1 - value / 100)}
        // Progress is linear: it maps to bytes, not to a feeling.
        className="transition-[stroke-dashoffset] duration-200 ease-linear motion-reduce:transition-none"
      />
    </svg>
  )
}

/**
 * Remounts its child when `swapKey` changes after the first render, so the new glyph settles in
 * with the kit's blur crossfade (opacity, scale 0.9 and 2 px blur, 150 ms) in the same footprint.
 */
function Swap({ swapKey, children }: { swapKey: string; children: React.ReactNode }) {
  const first = React.useRef(swapKey)
  const changed = first.current !== swapKey
  return (
    <span
      key={swapKey}
      className={cn(
        "absolute inset-0 grid place-items-center",
        changed &&
          "ease-(--chatcn-ease-out) transition-[opacity,scale,filter] duration-150 starting:scale-90 starting:opacity-0 starting:blur-[2px] motion-reduce:starting:scale-100 motion-reduce:starting:blur-none",
      )}
    >
      {children}
    </span>
  )
}

/**
 * A file name that truncates in the middle, flush around the ellipsis, keeping its extension:
 * `explain-analyze…queue.txt`. Chips still hug short names; the full name is in the title.
 */
function FileName2({ name }: { name: string }) {
  const fit = useChatcnMiddleTruncate(name)
  return (
    <span
      ref={fit.ref}
      title={fit.title}
      data-slot="attachment-name"
      className="block min-w-0 overflow-hidden whitespace-nowrap"
    >
      <span ref={fit.textRef} style={fit.textStyle} aria-hidden="true" dir="auto">
        {fit.text}
      </span>
      <span dir="auto" className="block h-0 overflow-hidden">
        {name}
      </span>
    </span>
  )
}

function Attachment({
  name,
  size,
  type,
  previewUrl,
  status = "ready",
  progress,
  error,
  variant = "chip",
  onRemove,
  onRetry,
  onOpen,
  className,
  ...props
}: AttachmentProps) {
  const inList = React.useContext(ListContext)
  const { leaving, leave } = useExit(onRemove)
  const kind = fileKind(name, type)
  const Icon = KIND_ICON2[kind]
  const card = variant === "card"
  const tile = card && previewUrl !== undefined
  const busy = status === "uploading" || status === "processing"
  const failed = status === "error"

  const meta = failed ? (
    (error ?? "Upload failed")
  ) : status === "uploading" ? (
    <>
      {card ? "Uploading " : null}
      <span className="tabular-nums">{percent(progress)}%</span>
    </>
  ) : status === "processing" ? (
    "Processing"
  ) : card ? (
    [typeLabel(name, type), size !== undefined ? formatBytes(size) : null]
      .filter(Boolean)
      .join(" · ")
  ) : size !== undefined ? (
    formatBytes(size)
  ) : null

  const indicator =
    status === "uploading" ? (
      <ProgressRing progress={progress ?? 0} label={`Uploading ${name}`} />
    ) : status === "processing" ? (
      <Spinner label={`Processing ${name}`} className="size-4" />
    ) : null

  const image = previewUrl ? (
    <>
      <img
        src={previewUrl}
        alt={tile ? name : ""}
        draggable={false}
        className="size-full object-cover"
      />
      {/* Hairline so light images never bleed into the surface. */}
      <span className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_var(--chatcn-alpha-400)]" />
    </>
  ) : null

  const glyph =
    failed && !previewUrl ? (
      <CircleAlertIcon />
    ) : busy ? (
      previewUrl ? (
        <span className="bg-(color:--chatcn-surface) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-sm) grid size-6 place-items-center rounded-full">
          {indicator}
        </span>
      ) : (
        indicator
      )
    ) : previewUrl ? null : (
      <Icon />
    )

  const lead = (
    <span
      data-slot="attachment-preview"
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden",
        tile
          ? "rounded-(--chatcn-radius-lg) size-14"
          : card
            ? "rounded-(--chatcn-radius-sm) size-11"
            : "rounded-(--chatcn-radius-xs) size-6",
        card && !previewUrl && "bg-(color:--chatcn-fill)",
        failed ? "text-(color:--chatcn-red)" : "text-(color:--chatcn-fg-muted)",
        "[&_svg]:size-4",
        card && !tile && "[&_svg]:size-5",
      )}
    >
      {previewUrl ? image : null}
      <Swap swapKey={status}>{glyph}</Swap>
      {failed && previewUrl ? (
        <span className="absolute inset-0 grid place-items-center">
          <span className="bg-(color:--chatcn-surface) text-(color:--chatcn-red) shadow-(--chatcn-shadow-sm) grid size-6 place-items-center rounded-full">
            <CircleAlertIcon className="size-4" />
          </span>
        </span>
      ) : null}
    </span>
  )

  const iconButton = cn(
    "chatcn-focus grid shrink-0 place-items-center outline-none",
    "ease-(--chatcn-ease-standard) transition-[background-color,color,opacity] duration-150",
    "active:scale-(--chatcn-press-scale-icon) [&_svg]:size-3.5",
    // Grow the hit area on touch without growing the glyph.
    "relative after:absolute after:-inset-2 after:content-[''] pointer-fine:after:hidden",
  )

  const retry =
    failed && onRetry ? (
      <button
        type="button"
        aria-label={`Retry ${name}`}
        onClick={onRetry}
        data-slot="attachment-retry"
        className={cn(
          iconButton,
          "rounded-(--chatcn-radius-xs) text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg) size-6",
        )}
      >
        <RotateCcwIcon />
      </button>
    ) : null

  const remove = onRemove ? (
    <button
      type="button"
      aria-label={`Remove ${name}`}
      onClick={leave}
      data-slot="attachment-remove"
      className={cn(
        iconButton,
        tile
          ? cn(
              "bg-(color:--chatcn-fg) text-(color:--chatcn-bg) shadow-(--chatcn-shadow-sm) absolute end-1 top-1 size-5 rounded-full [&_svg]:size-3",
              "pointer-fine:opacity-0 pointer-fine:group-focus-within/attachment:opacity-100 pointer-fine:group-hover/attachment:opacity-100",
            )
          : cn(
              "rounded-(--chatcn-radius-xs) text-(color:--chatcn-fg-subtle) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg) size-6",
              card &&
                "absolute end-1.5 top-1.5 pointer-fine:opacity-0 pointer-fine:group-focus-within/attachment:opacity-100 pointer-fine:group-hover/attachment:opacity-100",
            ),
      )}
    >
      <XIcon strokeWidth={tile ? 2 : 1.5} />
    </button>
  ) : null

  const title = onOpen ? (
    <button
      type="button"
      onClick={onOpen}
      className="chatcn-focus rounded-(--chatcn-radius-xs) flex min-w-0 text-start outline-none hover:underline"
    >
      <FileName2 name={name} />
    </button>
  ) : (
    <FileName2 name={name} />
  )

  return (
    <div
      role={inList ? "listitem" : undefined}
      aria-invalid={failed || undefined}
      data-slot="attachment"
      data-variant={variant}
      data-attachment-state={status}
      className={cn(
        "group/attachment relative shrink-0",
        "motion-safe:animate-[chatcn-tooltip-in_150ms_var(--chatcn-ease-out)]",
        "ease-(--chatcn-ease-out) transition-[opacity,scale] duration-140",
        leaving && "pointer-events-none scale-96 opacity-0 motion-reduce:scale-100",
        tile
          ? "rounded-(--chatcn-radius-lg)"
          : card
            ? "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-border) flex h-14 w-60 items-center gap-2.5 p-1.5 pe-8"
            : "rounded-(--chatcn-radius-md) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-border) inline-flex h-8 max-w-64 items-center gap-1.5 ps-1 pe-1",
        className,
      )}
      {...props}
    >
      {tile ? (
        <>
          {onOpen ? (
            <button
              type="button"
              onClick={onOpen}
              aria-label={`Open ${name}`}
              className="chatcn-focus rounded-(--chatcn-radius-lg) block"
            >
              {lead}
            </button>
          ) : (
            lead
          )}
          {failed && onRetry ? (
            <button
              type="button"
              aria-label={`Retry ${name}`}
              onClick={onRetry}
              className="chatcn-focus rounded-(--chatcn-radius-lg) absolute inset-0"
            />
          ) : null}
          {remove}
        </>
      ) : card ? (
        <>
          {lead}
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) flex min-w-0 font-medium">{title}</span>
            <span
              className={cn(
                "text-[0.75rem]/[1rem] flex min-w-0 items-center gap-1",
                failed ? "text-(color:--chatcn-red)" : "text-(color:--chatcn-fg-subtle)",
              )}
            >
              <span className="truncate">{meta}</span>
              {retry ? <span className="-my-1 ms-auto">{retry}</span> : null}
            </span>
          </span>
          {remove}
        </>
      ) : (
        <>
          {lead}
          <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) flex min-w-0 font-medium">{title}</span>
          {meta ? (
            <span
              className={cn(
                "text-[0.75rem]/[1rem] shrink-0 whitespace-nowrap",
                failed ? "text-(color:--chatcn-red)" : "text-(color:--chatcn-fg-subtle)",
              )}
            >
              {meta}
            </span>
          ) : null}
          {retry}
          {remove}
        </>
      )}
    </div>
  )
}

const iconNode13: IconNode = [
  ["path", {"d":"M4 6h.01"}],
  ["path", {"d":"M4 12h.01"}],
  ["path", {"d":"M4 18h.01"}],
  ["path", {"d":"M8.5 6h12"}],
  ["path", {"d":"M8.5 12h12"}],
  ["path", {"d":"M8.5 18h12"}],
]

const ListIcon: Icon = /* @__PURE__ */ createIcon("list", iconNode13)

const iconNode14: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M10.75 8.75h2.5a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2h-2.5a2 2 0 0 1-2-2v-2.5a2 2 0 0 1 2-2"}],
]

const CircleStopIcon: Icon = /* @__PURE__ */ createIcon("circle-stop", iconNode14)

/** Header glyph, swapped with the kit's blur crossfade. */
function QueueGlyph({ tone }: { tone: "active" | "done" | "failed" | "canceled" }) {
  const glyph =
    tone === "active" ? (
      <Spinner className="size-4" />
    ) : tone === "done" ? (
      <CircleCheckIcon />
    ) : tone === "failed" ? (
      <CircleAlertIcon />
    ) : (
      <CircleStopIcon />
    )
  return (
    <span
      className={cn(
        "grid size-4 shrink-0 place-items-center [&_svg]:size-4",
        tone === "active"
          ? "text-(color:--chatcn-blue)"
          : tone === "done"
            ? "text-(color:--chatcn-green)"
            : tone === "failed"
              ? "text-(color:--chatcn-red)"
              : "text-(color:--chatcn-fg-subtle)",
      )}
    >
      <span
        key={tone}
        className="grid place-items-center motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]"
      >
        {glyph}
      </span>
    </span>
  )
}

const iconNode15: IconNode = [
  ["path", {"d":"m7.5 4.5 3.09 3.09a2 2 0 0 0 2.82 0L16.5 4.5"}],
  ["path", {"d":"m7.5 19.5 3.09-3.09a2 2 0 0 1 2.82 0l3.09 3.09"}],
]

const ChevronsDownUpIcon: Icon = /* @__PURE__ */ createIcon("chevrons-down-up", iconNode15)

/* -------------------------------------------------------------------------------------------------
 * UploadQueue
 * -----------------------------------------------------------------------------------------------*/

/**
 * Several uploads at once: an overall header with total progress, time left and Cancel all, then
 * one row per file. When every file is done the queue folds into a row of attachment chips, with
 * a button to bring the details back.
 */
export function UploadQueue({
  files,
  onCancel,
  onCancelAll,
  onRetry,
  onRemove,
  title,
  collapseWhenDone = true,
  expanded: expandedProp,
  defaultExpanded,
  onExpandedChange,
  collapseDelay = 800,
  maxHeight = 320,
  variant = "card",
  className,
  ...props
}: UploadQueueProps) {
  const rates = useUploadRates(files)
  const sum = summarize(files, rates)
  const allDone = files.length > 0 && sum.done === files.length

  // Details are open unless every file is done; then they fold after `collapseDelay`.
  const [expandedState, setExpandedState] = React.useState(defaultExpanded ?? !allDone)
  const expanded = expandedProp ?? expandedState
  const setExpanded = React.useCallback(
    (next: boolean) => {
      if (expandedProp === undefined) setExpandedState(next)
      onExpandedChange?.(next)
    },
    [expandedProp, onExpandedChange],
  )
  const wasDone = React.useRef(allDone)
  React.useEffect(() => {
    const before = wasDone.current
    wasDone.current = allDone
    if (!collapseWhenDone) return
    if (!allDone) {
      if (before && expandedProp === undefined) setExpandedState(true)
      return
    }
    if (before) return
    const id = window.setTimeout(() => setExpanded(false), collapseDelay)
    return () => window.clearTimeout(id)
  }, [allDone, collapseWhenDone, collapseDelay, expandedProp, setExpanded])

  // Rows already here at mount appear as they are; files added later fade in.
  const initialIds = React.useRef<Set<string> | null>(null)
  if (initialIds.current === null) initialIds.current = new Set(files.map((f) => f.id))

  // Announce failures and the end, never progress.
  const [announcement, setAnnouncement] = React.useState("")
  const prevStatus = React.useRef(new Map(files.map((f) => [f.id, f.status])))
  React.useEffect(() => {
    const prev = prevStatus.current
    for (const f of files) {
      const before = prev.get(f.id)
      if (before !== undefined && before !== "failed" && f.status === "failed") {
        setAnnouncement(`Upload failed: ${f.name}`)
      }
    }
    if (allDone && files.some((f) => prev.get(f.id) !== "done")) {
      setAnnouncement(`${plural(files.length, "file")} uploaded`)
    }
    prevStatus.current = new Map(files.map((f) => [f.id, f.status]))
  }, [files, allDone])

  const live = (
    <span aria-live="polite" className="sr-only">
      {announcement}
    </span>
  )

  if (files.length === 0) return null

  if (collapseWhenDone && allDone && !expanded) {
    return (
      <div
        data-slot="upload-queue"
        data-upload-queue-state="attached"
        className={cn("flex min-w-0 items-center gap-1", className)}
        {...props}
      >
        <AttachmentList className="min-w-0 flex-1">
          {files.map((f) => (
            <Attachment
              key={f.id}
              name={f.name}
              size={f.size}
              type={f.type}
              previewUrl={f.previewUrl}
              onRemove={onRemove ? () => onRemove(f.id) : undefined}
            />
          ))}
        </AttachmentList>
        <Tooltip content="Show upload details">
          <Button
            size="icon-sm"
            aria-label="Show upload details"
            aria-expanded={false}
            onClick={() => setExpanded(true)}
            className="text-(color:--chatcn-fg-subtle) pointer-coarse:size-11"
          >
            <ListIcon />
          </Button>
        </Tooltip>
        {live}
      </div>
    )
  }

  const current = Math.min(sum.counted, sum.done + sum.processing + 1)
  const tone: "active" | "done" | "failed" | "canceled" = sum.active
    ? "active"
    : sum.failed > 0
      ? "failed"
      : sum.done > 0
        ? "done"
        : "canceled"
  const heading =
    title ??
    (sum.transferring
      ? sum.counted === 1
        ? "Uploading 1 file"
        : `Uploading ${current} of ${plural(sum.counted, "file")}`
      : sum.processing > 0
        ? `Processing ${plural(sum.processing, "file")}`
        : sum.failed > 0
          ? sum.counted === 1
            ? "Upload failed"
            : `${sum.failed} of ${plural(sum.counted, "upload")} failed`
          : sum.done > 0
            ? `${plural(sum.done, "file")} attached`
            : "Uploads canceled")

  // With one file the row already shows its size, progress and time left.
  const single = files.length === 1
  const meta = single
    ? null
    : sum.transferring
      ? [
          formatBytesOf(sum.sent, sum.total),
          sum.left !== undefined ? formatTimeLeft(sum.left) : null,
        ]
          .filter(Boolean)
          .join(" · ")
      : sum.total > 0
        ? formatBytes(sum.total)
        : null

  const firstProcessing = files.find((f) => f.status === "processing")?.id

  return (
    <div
      data-slot="upload-queue"
      data-upload-queue-state={tone === "active" ? "uploading" : tone}
      data-variant={variant}
      className={cn(
        "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) @container/upload-queue min-w-0",
        variant === "card" &&
          "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) overflow-hidden forced-colors:outline-1 forced-colors:outline-solid",
        className,
      )}
      {...props}
    >
      <div
        data-slot="upload-queue-header"
        className="flex min-h-10 items-center gap-2.5 py-1.5 ps-3.5 pe-2 @sm/upload-queue:py-0 pointer-coarse:min-h-11"
      >
        <QueueGlyph tone={tone} />
        {/* The title never truncates: in a narrow queue the totals step down under it instead. */}
        <div className="flex min-w-0 flex-1 flex-col @sm/upload-queue:flex-row @sm/upload-queue:items-baseline @sm/upload-queue:gap-2.5">
          <h3 className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] min-w-0 truncate font-medium tabular-nums @sm/upload-queue:flex-1">
            {heading}
          </h3>
          {meta ? (
            <span
              dir="ltr"
              className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 text-start tabular-nums"
            >
              {meta}
            </span>
          ) : null}
        </div>
        {sum.transferring && onCancelAll ? (
          <Button size="sm" onClick={onCancelAll} className="pointer-coarse:h-11">
            Cancel all
          </Button>
        ) : null}
        {collapseWhenDone && allDone ? (
          <Tooltip content="Hide upload details">
            <Button
              size="icon-sm"
              aria-label="Hide upload details"
              aria-expanded={true}
              onClick={() => setExpanded(false)}
              className="text-(color:--chatcn-fg-subtle) pointer-coarse:size-11"
            >
              <ChevronsDownUpIcon />
            </Button>
          </Tooltip>
        ) : null}
      </div>

      {sum.transferring && !single ? (
        <div className="px-3.5 pb-1.5">
          <ProgressBar
            value={sum.total > 0 ? sum.sent / sum.total : 0}
            label="Total upload progress"
            valueText={
              sum.left !== undefined
                ? `${Math.round((sum.sent / Math.max(1, sum.total)) * 100)}%, ${formatTimeLeft(sum.left)}`
                : undefined
            }
          />
        </div>
      ) : null}

      <ul
        aria-label="Uploads"
        data-slot="upload-queue-list"
        style={{ maxHeight }}
        className="chatcn-scroll overflow-y-auto overscroll-contain pb-1"
      >
        {files.map((file) => (
          <UploadQueueItem
            key={file.id}
            file={file}
            rate={rates[file.id]}
            shimmer={file.id === firstProcessing}
            entering={!initialIds.current?.has(file.id)}
            onCancel={onCancel}
            onRetry={onRetry}
            onRemove={onRemove}
          />
        ))}
      </ul>
      {live}
    </div>
  )
}

export default UploadQueue
