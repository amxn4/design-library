"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(1 0 0);--chatcn-ease-in-out:cubic-bezier(0.77, 0, 0.175, 1);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-red-bg:oklch(0.970 0.016 20);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-sm-hover:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px -1px oklch(0 0 0 / 0.08), 0 2px 4px oklch(0 0 0 / 0.06);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-red-bg:oklch(0.660 0.190 22 / 0.13);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-sm-hover:0 0 0 1px oklch(1 0 0 / 0.12), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-artifact")) {
  const style = document.createElement("style")
  style.id = "chatcn-artifact"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export function countLines(content: string | undefined) {
  if (!content) return 0
  const n = content.split("\n").length
  // A trailing newline does not start a line anyone can see.
  return content.endsWith("\n") ? n - 1 : n
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type ArtifactKind = "code" | "document" | "html" | "image"

/* -------------------------------------------------------------------------------------------------
 * Thumbnail: a minimap of the source. While the model writes it follows the newest lines, with
 * the line being written in ink, so the card shows where the hand is. Once done it settles on
 * the first lines, the shape a reader meets first.
 * -----------------------------------------------------------------------------------------------*/

const THUMB_LINES = 8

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
  ["path", {"d":"m8.5 6.5-4.09 4.09a2 2 0 0 0 0 2.82L8.5 17.5"}],
  ["path", {"d":"m15.5 6.5 4.09 4.09a2 2 0 0 1 0 2.82L15.5 17.5"}],
]

const CodeIcon: Icon = /* @__PURE__ */ createIcon("code", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M7 2.5h5.88a1.5 1.5 0 0 1 1.06.44l5.12 5.12a1.5 1.5 0 0 1 .44 1.06V19a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5"}],
  ["path", {"d":"M13.5 3.25v3.5a1.75 1.75 0 0 0 1.75 1.75h3.5"}],
  ["path", {"d":"M8.25 12.5h7.5"}],
  ["path", {"d":"M8.25 16.5h7.5"}],
  ["path", {"d":"M8.25 8.5H10"}],
]

const FileTextIcon: Icon = /* @__PURE__ */ createIcon("file-text", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12.72 3.8a11.9 11.9 0 0 1 0 16.4 1 1 0 0 1-1.44 0 11.9 11.9 0 0 1 0-16.4 1 1 0 0 1 1.44 0"}],
  ["path", {"d":"M3 12h2.25"}],
  ["path", {"d":"M10.75 12h2.5"}],
  ["path", {"d":"M18.75 12H21"}],
]

const GlobeIcon: Icon = /* @__PURE__ */ createIcon("globe", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3"}],
  ["path", {"d":"M6.75 8.5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0"}],
  ["path", {"d":"m6.5 18 5.59-5.59a2 2 0 0 1 2.82 0L18 15.5"}],
]

const ImageIcon: Icon = /* @__PURE__ */ createIcon("image", iconNode4)

const KIND: Record<ArtifactKind, { label: string; icon: React.ReactNode }> = {
  code: { label: "Code", icon: <CodeIcon /> },
  document: { label: "Document", icon: <FileTextIcon /> },
  html: { label: "Web page", icon: <GlobeIcon /> },
  image: { label: "Image", icon: <ImageIcon /> },
}

export function ArtifactThumbnail({
  kind,
  content,
  imageSrc,
  streaming = false,
}: {
  kind: ArtifactKind
  content?: string
  imageSrc?: string
  /** Follow the newest lines and ink the one being written. */
  streaming?: boolean
}) {
  // The minimap crossfades only when writing ends, never on first paint.
  const mounted = React.useRef(false)
  React.useEffect(() => {
    mounted.current = true
  }, [])
  const lines = React.useMemo(() => {
    if (!content) return []
    const all = content.split("\n")
    // A trailing newline is a caret on an empty line; the last visible line is the one before.
    if (streaming && all.length > 1 && all[all.length - 1] === "") all.pop()
    return (streaming ? all.slice(-THUMB_LINES) : all.slice(0, THUMB_LINES)).map((line) => {
      const indent = line.length - line.trimStart().length
      const text = line.trim().length
      return { indent: Math.min(indent, 12), width: Math.min(text, 40) }
    })
  }, [content, streaming])

  return (
    <span
      aria-hidden="true"
      data-slot="artifact-thumbnail"
      className={cn(
        "rounded-(--chatcn-radius-sm) bg-(color:--chatcn-inset) shadow-(--chatcn-shadow-border) relative grid h-12 w-10 shrink-0 overflow-hidden",
        "outline outline-1 -outline-offset-1 outline-transparent",
      )}
    >
      {kind === "image" && imageSrc ? (
        <img src={imageSrc} alt="" className="size-full object-cover" />
      ) : lines.length > 0 ? (
        <span
          key={streaming ? "tail" : "head"}
          data-slot="artifact-thumbnail-lines"
          data-follow={streaming ? "" : undefined}
          className={cn(
            "flex flex-col gap-[3px] px-[5px] pt-[6px]",
            mounted.current && "motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]",
          )}
        >
          {lines.map((line, i) => (
            <span
              key={i}
              data-writing={streaming && i === lines.length - 1 ? "" : undefined}
              className={cn(
                "block h-[2px] rounded-full",
                streaming && i === lines.length - 1
                  ? "bg-(color:--chatcn-fg-muted)"
                  : "bg-(color:--chatcn-fg-faint)/60",
              )}
              style={{
                marginInlineStart: `${line.indent * 1.5}px`,
                // The tile has 30 px inside its padding: an indented line gives way, never runs off.
                width:
                  line.width === 0
                    ? 0
                    : `${Math.max(3, Math.min(line.width * 0.75, 30 - line.indent * 1.5))}px`,
              }}
            />
          ))}
        </span>
      ) : (
        <span className="text-(color:--chatcn-fg-subtle) grid place-items-center [&_svg]:size-4">
          {KIND[kind].icon}
        </span>
      )}
    </span>
  )
}

export type ArtifactStatus = "streaming" | "done" | "error"

export interface ArtifactProps extends Omit<React.ComponentProps<"button">, "title" | "content"> {
  title: React.ReactNode
  kind?: ArtifactKind
  /** Short type label, for example `React component`. Defaults to the kind. */
  label?: React.ReactNode
  /** Version number, shown as `v2` once there is more than one. */
  version?: number
  status?: ArtifactStatus
  /** The artifact source. Drives the live line count and the thumbnail. */
  content?: string
  /** Override the line count. */
  lineCount?: number
  /** Thumbnail for image artifacts. */
  imageSrc?: string
  /** Shown under the title when `status` is `error`. */
  errorText?: React.ReactNode
  /** True while this artifact is showing in the panel. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const NBSP = "\u00a0"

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

const iconNode5: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3"}],
  ["path", {"d":"M15 6.25v11.5"}],
]

const PanelRightIcon: Icon = /* @__PURE__ */ createIcon("panel-right", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

export const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode7)

/* -------------------------------------------------------------------------------------------------
 * Artifact
 * -----------------------------------------------------------------------------------------------*/

/**
 * The inline card for an artifact inside a message. It opens the artifact panel, and while the
 * model writes it shows a live line count and a minimap of the first lines.
 */
export function Artifact({
  title,
  kind = "code",
  label,
  version,
  status = "done",
  content,
  lineCount,
  imageSrc,
  errorText,
  open = false,
  onOpenChange,
  className,
  onClick,
  disabled,
  ...props
}: ArtifactProps) {
  const lines = lineCount ?? countLines(content)
  const streaming = status === "streaming"
  const failed = status === "error"
  const typeLabel = label ?? KIND[kind].label

  // Announce completion once, politely. Never per line.
  const [announce, setAnnounce] = React.useState("")
  const prev = React.useRef(status)
  React.useEffect(() => {
    if (prev.current === "streaming" && status === "done") setAnnounce("Artifact ready")
    if (prev.current === "streaming" && status === "error") setAnnounce("Artifact stopped")
    prev.current = status
  }, [status])

  const lineText =
    kind === "image" ? null : (
      <span className="tabular-nums">
        {lines}
        {NBSP}
        {lines === 1 ? "line" : "lines"}
      </span>
    )

  return (
    <>
      <button
        type="button"
        data-slot="artifact"
        data-artifact-state={status}
        data-open={open ? "" : undefined}
        aria-expanded={open}
        disabled={disabled}
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented) onOpenChange?.(!open)
        }}
        className={cn(
          "group/artifact chatcn-focus rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) relative flex w-full max-w-md min-w-0 items-center gap-3 p-2 pe-3 text-start select-none",
          "ease-(--chatcn-ease-standard) transition-[box-shadow,background-color,scale] duration-150",
          "active:scale-[0.99] active:duration-100 motion-reduce:active:scale-100",
          "[@media(hover:hover)]:hover:shadow-(--chatcn-shadow-sm-hover)",
          "data-[open]:bg-(color:--chatcn-bg-subtle)",
          "disabled:pointer-events-none disabled:opacity-50",
          className,
        )}
        {...props}
      >
        <ArtifactThumbnail
          kind={kind}
          content={content}
          imageSrc={imageSrc}
          streaming={streaming}
        />

        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) truncate font-medium">{title}</span>
          <span
            className={cn(
              "text-[0.75rem]/[1rem] flex min-w-0 items-center gap-1.5 whitespace-nowrap",
              failed ? "text-(color:--chatcn-fg-muted)" : "text-(color:--chatcn-fg-subtle)",
            )}
          >
            <span
              className={cn(
                "relative grid size-3.5 shrink-0 place-items-center [&_svg]:size-3.5",
                failed && "text-(color:--chatcn-red)",
              )}
            >
              <span
                key={status}
                className="grid place-items-center motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]"
              >
                {streaming ? <Spinner /> : failed ? <CircleXIcon /> : KIND[kind].icon}
              </span>
            </span>
            {streaming ? (
              <>
                <span className="text-(color:--chatcn-fg-muted)">Writing…</span>
                {lineText ? <span aria-hidden="true">·</span> : null}
                {lineText}
              </>
            ) : failed ? (
              <span className="truncate">{errorText ?? "Stopped before it finished"}</span>
            ) : (
              <>
                <span className="truncate">{typeLabel}</span>
                {version !== undefined && version > 1 ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">v{version}</span>
                  </>
                ) : null}
                {lineText ? <span aria-hidden="true">·</span> : null}
                {lineText}
              </>
            )}
          </span>
        </span>

        {/* Open or close affordance. Same footprint in both states, so nothing shifts. */}
        <span
          aria-hidden="true"
          className={cn(
            "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) rounded-(--chatcn-radius-sm) relative flex h-7 shrink-0 items-center gap-1.5 px-2 font-medium",
            "ease-(--chatcn-ease-standard) transition-colors duration-150",
            "[@media(hover:hover)]:group-hover/artifact:text-(color:--chatcn-fg) group-data-[open]/artifact:text-(color:--chatcn-fg)",
            "[&_svg]:size-3.5",
          )}
        >
          <span className="relative grid size-3.5 place-items-center">
            <PanelRightIcon
              className={cn(
                "ease-(--chatcn-ease-out) absolute transition-[opacity,scale,filter] duration-150 rtl:-scale-x-100",
                open ? "scale-75 opacity-0 blur-[2px]" : "opacity-100",
              )}
            />
            <XIcon
              className={cn(
                "ease-(--chatcn-ease-out) absolute transition-[opacity,scale,filter] duration-150",
                open ? "opacity-100" : "scale-75 opacity-0 blur-[2px]",
              )}
            />
          </span>
          <span className="grid">
            <span className={cn("col-start-1 row-start-1", open && "invisible")}>Open</span>
            <span className={cn("col-start-1 row-start-1", !open && "invisible")}>Close</span>
          </span>
        </span>
      </button>
      <span aria-live="polite" className="sr-only">
        {announce}
      </span>
    </>
  )
}

export default Artifact
