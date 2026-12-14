"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-400:oklch(0 0 0 / 0.1);--chatcn-bg:oklch(1 0 0);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-400:oklch(1 0 0 / 0.11);--chatcn-bg:oklch(0.145 0 0);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-attachment")) {
  const style = document.createElement("style")
  style.id = "chatcn-attachment"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

const NBSP = "\u00a0"

/** `4200` becomes `4.2 KB`. Decimal units, the way macOS and most upload UIs count. */
export function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes < 0) return ""
  if (bytes < 1000) return `${bytes}${NBSP}B`
  const units = ["KB", "MB", "GB", "TB"]
  let value = bytes / 1000
  let unit = 0
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000
    unit += 1
  }
  return `${value < 10 ? value.toFixed(1) : Math.round(value)}${NBSP}${units[unit]}`
}

export type FileKind = "image" | "code" | "sheet" | "archive" | "video" | "audio" | "text" | "file"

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
export function fileKind(name: string, type = ""): FileKind {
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

/* -------------------------------------------------------------------------------------------------
 * AttachmentList: one row that scrolls sideways, fading only the edge that has more.
 * -----------------------------------------------------------------------------------------------*/

const FADE = 24

const ListContext = React.createContext(false)

export function AttachmentList({ className, style, children, ...props }: React.ComponentProps<"div">) {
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

export type AttachmentStatus = "uploading" | "processing" | "ready" | "error"

/* -------------------------------------------------------------------------------------------------
 * Attachment
 * -----------------------------------------------------------------------------------------------*/

export interface AttachmentProps extends Omit<React.ComponentProps<"div">, "onError"> {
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

const iconNode9: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode9)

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

const iconNode10: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode10)

const iconNode11: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode11)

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
 * A file name that truncates in the middle, flush around the ellipsis, keeping its extension:
 * `explain-analyze…queue.txt`. Chips still hug short names; the full name is in the title.
 */
function FileName({ name }: { name: string }) {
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

export function Attachment({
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
  const Icon = KIND_ICON[kind]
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
      <FileName name={name} />
    </button>
  ) : (
    <FileName name={name} />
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

export default Attachment
