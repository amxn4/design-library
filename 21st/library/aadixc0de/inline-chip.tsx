"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-accent-fg:var(--chatcn-bg);--chatcn-alpha-200:oklch(0 0 0 / 0.05);--chatcn-bg:oklch(1 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-radius-md:8px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-accent-fg:var(--chatcn-bg);--chatcn-alpha-200:oklch(1 0 0 / 0.06);--chatcn-bg:oklch(0.145 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-inline-chip")) {
  const style = document.createElement("style")
  style.id = "chatcn-inline-chip"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Shared data and logic for the rich composer: mention and command shapes, fuzzy matching with the
 * matched characters, grouping, caret placement and the serialized prompt value. No React state
 * and no editor imports, so the menus also work with a plain textarea.
 * -----------------------------------------------------------------------------------------------*/

type MentionKind = "file" | "folder" | "symbol" | "person" | "agent" | "connector" | "url"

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
export function MentionKindIcon({ kind, label = "" }: { kind: MentionKind; label?: string }) {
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

/* -------------------------------------------------------------------------------------------------
 * Kind icons, shared with the mention menu
 * -----------------------------------------------------------------------------------------------*/

export type InlineChipKind = MentionKind | "command" | "variable"

/* -------------------------------------------------------------------------------------------------
 * InlineChip
 *
 * Geometry: 20 px tall inside a 24 px line, so a chip never grows the line box or pushes the text
 * around it. The label carries the chip's baseline, so chip text and prose share one baseline.
 * 4 px radius, 13 px medium type. Mentions sit on a quiet fill with a hairline,
 * commands read as ink, variables are dashed outlines that ask to be filled. Selected chips invert.
 * -----------------------------------------------------------------------------------------------*/

export interface InlineChipProps extends Omit<React.ComponentProps<"span">, "children"> {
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

export default InlineChip
