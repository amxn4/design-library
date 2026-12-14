"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import { AppBridge, type McpUiHostContext, PostMessageTransport, buildAllowAttribute, type McpUiResourceCsp, type McpUiResourcePermissions, type McpUiTheme, type McpUiStyles, type McpUiDisplayMode, type McpUiMessageRequest, type McpUiUpdateModelContextRequest, type McpUiToolResultNotification } from "@modelcontextprotocol/ext-apps/app-bridge"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-100:oklch(0 0 0 / 0.03);--chatcn-alpha-200:oklch(0 0 0 / 0.05);--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-hover:var(--chatcn-gray-500);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-enter-scale:0.96;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-500:oklch(0.860 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xl:0 0 0 1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08), 0 32px 64px -12px oklch(0 0 0 / 0.18);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-100:oklch(1 0 0 / 0.04);--chatcn-alpha-200:oklch(1 0 0 / 0.06);--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-hover:var(--chatcn-gray-500);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-500:oklch(0.340 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xl:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 32px 64px -12px oklch(0 0 0 / 0.7);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-enter { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-mcp-app-frame")) {
  const style = document.createElement("style")
  style.id = "chatcn-mcp-app-frame"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface McpAppResource {
  /** `ui://server/name`. Shown in the header as the app's address. */
  uri: string
  /** The resource text, MIME `text/html;profile=mcp-app`. */
  html: string
  /** `_meta.ui` from the resource: CSP domains, permissions and the border preference. */
  meta?: {
    csp?: {
      connectDomains?: string[]
      resourceDomains?: string[]
      frameDomains?: string[]
      baseUriDomains?: string[]
    }
    permissions?: {
      camera?: object
      microphone?: object
      geolocation?: object
      clipboardWrite?: object
    }
    prefersBorder?: boolean
  }
}

type McpToolResult = McpUiToolResultNotification["params"]

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type McpAppDisplayMode = "inline" | "fullscreen" | "pip"

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

type CallToolHandler = NonNullable<AppBridge["oncalltool"]>

type McpCallToolParams = Parameters<CallToolHandler>[0]

type McpCallToolResult = Awaited<ReturnType<CallToolHandler>>

export interface McpAppFrameProps
  extends Omit<React.ComponentProps<"div">, "title" | "onError" | "resource"> {
  /** The resource to host. Leave it undefined while it is being read from the server. */
  resource?: McpAppResource
  /** App or server name for the header. Defaults to the name the View reports. */
  appName?: string
  /** Server or app mark, user supplied. Defaults to a plug. */
  icon?: React.ReactNode
  /** Tool that produced this app, shown next to the name. */
  toolName?: string
  toolInputPartial?: Record<string, unknown>
  toolInput?: Record<string, unknown>
  toolResult?: McpToolResult
  toolCancelled?: boolean | string
  /** Reading the resource failed. Shown with Retry when `onRetry` is set. */
  error?: React.ReactNode
  onRetry?: () => void
  displayMode?: McpAppDisplayMode
  defaultDisplayMode?: McpAppDisplayMode
  onDisplayModeChange?: (mode: McpAppDisplayMode) => void
  /** Modes the host offers. PiP falls back to full screen on small touch screens. */
  displayModes?: McpAppDisplayMode[]
  /** Height before the app reports its own, in px. */
  initialHeight?: number
  /** Inline height limit in px; taller apps scroll inside. */
  maxHeight?: number
  onMessage?: (text: string, params: { role: "user"; content: unknown[] }) => void | Promise<void>
  onOpenLink?: (url: string) => void | Promise<void>
  onCallTool?: (params: McpCallToolParams) => Promise<McpCallToolResult>
  onUpdateModelContext?: (params: {
    content?: unknown[]
    structuredContent?: Record<string, unknown>
  }) => void
  /** The View asked to close. */
  onClose?: () => void
  /** How long to wait for the View's `ui/initialize` before showing an error. Default 10000. */
  timeoutMs?: number
}

/** Light or dark for the element, from a `.dark` ancestor. Updates when the class changes. */
function useChatcnHostTheme(element: Element | null): McpUiTheme {
  const [theme, setTheme] = React.useState<McpUiTheme>("light")
  React.useEffect(() => {
    if (!element) return
    const read = () => setTheme(element.closest(".dark") ? "dark" : "light")
    read()
    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
    return () => observer.disconnect()
  }, [element])
  return theme
}

function useMediaQuery(query: string) {
  const [match, setMatch] = React.useState(false)
  React.useEffect(() => {
    const mq = window.matchMedia(query)
    setMatch(mq.matches)
    const on = () => setMatch(mq.matches)
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [query])
  return match
}

/* -------------------------------------------------------------------------------------------------
 * Theme bridge: chatcn tokens to MCP Apps host style variables
 * -----------------------------------------------------------------------------------------------*/

/** Our token for every host variable a View can read. `px:` values are literal. */
const STYLE_MAP: Record<keyof McpUiStyles, string> = {
  "--color-background-primary": "--chatcn-card",
  "--color-background-secondary": "--chatcn-bg-subtle",
  "--color-background-tertiary": "--chatcn-fill",
  "--color-background-inverse": "--chatcn-fg",
  "--color-background-ghost": "--chatcn-alpha-100",
  "--color-background-info": "mix:--chatcn-blue",
  "--color-background-danger": "mix:--chatcn-red",
  "--color-background-success": "mix:--chatcn-green",
  "--color-background-warning": "mix:--chatcn-amber",
  "--color-background-disabled": "--chatcn-fill",
  "--color-text-primary": "--chatcn-fg",
  "--color-text-secondary": "--chatcn-fg-muted",
  "--color-text-tertiary": "--chatcn-fg-subtle",
  "--color-text-inverse": "--chatcn-bg",
  "--color-text-ghost": "--chatcn-fg-faint",
  "--color-text-info": "--chatcn-blue",
  "--color-text-danger": "--chatcn-red",
  "--color-text-success": "--chatcn-green",
  "--color-text-warning": "--chatcn-amber",
  "--color-text-disabled": "--chatcn-fg-faint",
  "--color-border-primary": "--chatcn-border",
  "--color-border-secondary": "--chatcn-border-hover",
  "--color-border-tertiary": "--chatcn-alpha-300",
  "--color-border-inverse": "--chatcn-fg",
  "--color-border-ghost": "--chatcn-alpha-200",
  "--color-border-info": "--chatcn-blue",
  "--color-border-danger": "--chatcn-red",
  "--color-border-success": "--chatcn-green",
  "--color-border-warning": "--chatcn-amber",
  "--color-border-disabled": "--chatcn-border",
  "--color-ring-primary": "--chatcn-accent",
  "--color-ring-secondary": "--chatcn-border-strong",
  "--color-ring-inverse": "--chatcn-bg",
  "--color-ring-info": "--chatcn-blue",
  "--color-ring-danger": "--chatcn-red",
  "--color-ring-success": "--chatcn-green",
  "--color-ring-warning": "--chatcn-amber",
  "--font-sans": "font:sans",
  "--font-mono": "font:mono",
  "--font-weight-normal": "px:400",
  "--font-weight-medium": "px:500",
  "--font-weight-semibold": "px:600",
  // chatcn never goes above 600, so bold maps to semibold.
  "--font-weight-bold": "px:600",
  "--font-text-xs-size": "px:12px",
  "--font-text-sm-size": "px:13px",
  "--font-text-md-size": "px:14px",
  "--font-text-lg-size": "px:16px",
  "--font-heading-xs-size": "px:14px",
  "--font-heading-sm-size": "px:16px",
  "--font-heading-md-size": "px:18px",
  "--font-heading-lg-size": "px:20px",
  "--font-heading-xl-size": "px:24px",
  "--font-heading-2xl-size": "px:32px",
  "--font-heading-3xl-size": "px:40px",
  "--font-text-xs-line-height": "px:16px",
  "--font-text-sm-line-height": "px:18px",
  "--font-text-md-line-height": "px:20px",
  "--font-text-lg-line-height": "px:24px",
  "--font-heading-xs-line-height": "px:20px",
  "--font-heading-sm-line-height": "px:22px",
  "--font-heading-md-line-height": "px:24px",
  "--font-heading-lg-line-height": "px:28px",
  "--font-heading-xl-line-height": "px:32px",
  "--font-heading-2xl-line-height": "px:40px",
  "--font-heading-3xl-line-height": "px:48px",
  "--border-radius-xs": "px:4px",
  "--border-radius-sm": "px:6px",
  "--border-radius-md": "px:8px",
  "--border-radius-lg": "px:12px",
  "--border-radius-xl": "px:16px",
  "--border-radius-full": "px:9999px",
  "--border-width-regular": "px:1px",
  "--shadow-hairline": "--chatcn-shadow-border",
  "--shadow-sm": "--chatcn-shadow-sm",
  "--shadow-md": "--chatcn-shadow-md",
  "--shadow-lg": "--chatcn-shadow-lg",
}

const SANS = "Geist, ui-sans-serif, system-ui, sans-serif"

const MONO = "'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace"

/**
 * Resolves chatcn tokens on `element` (light or dark, whatever applies there) into the host style
 * variables an MCP App reads. Values are computed, so the View gets real colors, not var() names
 * it cannot resolve inside its sandbox.
 */
function chatcnHostStyles(element?: Element | null): McpUiStyles {
  const target = element ?? (typeof document === "undefined" ? null : document.documentElement)
  const computed = target ? getComputedStyle(target) : null
  const read = (name: string) => computed?.getPropertyValue(name).trim() ?? ""
  const out = {} as McpUiStyles
  for (const [key, source] of Object.entries(STYLE_MAP) as [keyof McpUiStyles, string][]) {
    if (source.startsWith("px:")) out[key] = source.slice(3)
    else if (source === "font:sans") out[key] = computed?.fontFamily || SANS
    else if (source === "font:mono") out[key] = MONO
    else if (source.startsWith("mix:")) {
      const color = read(source.slice(4))
      out[key] = color ? `color-mix(in oklab, ${color} 12%, transparent)` : undefined
    } else out[key] = read(source) || undefined
  }
  return out
}

interface UseChatcnMcpAppOptions {
  /** The `ui://` resource HTML (`text/html;profile=mcp-app`). Nothing loads until it is set. */
  html?: string
  /** CSP domains from the resource's `_meta.ui.csp`. Everything else is blocked. */
  csp?: McpUiResourceCsp
  /** Device permissions from `_meta.ui.permissions`, mapped to the iframe `allow` attribute. */
  permissions?: McpUiResourcePermissions
  hostInfo?: { name: string; version: string }
  theme: McpUiTheme
  styles?: McpUiStyles
  displayMode: McpUiDisplayMode
  availableDisplayModes?: McpUiDisplayMode[]
  /** Upper bound for the app's height in inline mode, sent as `containerDimensions.maxHeight`. */
  maxHeight?: number
  /** Arguments while the model is still writing them. */
  toolInputPartial?: Record<string, unknown>
  /** Final tool arguments. */
  toolInput?: Record<string, unknown>
  toolResult?: McpToolResult
  /** Set when the tool call was cancelled. A string is passed on as the reason. */
  toolCancelled?: boolean | string
  /** The app asked to post a message to the chat as the user. */
  onMessage?: (params: McpUiMessageRequest["params"]) => void | Promise<void>
  /** The app asked to open a link. Defaults to a new tab for http and https only. */
  onOpenLink?: (url: string) => void | Promise<void>
  /** The app called a server tool through the host. Without a handler the call fails politely. */
  onCallTool?: (params: McpCallToolParams) => Promise<McpCallToolResult>
  /** The app asked for another display mode. Return the mode you grant. */
  onRequestDisplayMode?: (mode: McpUiDisplayMode) => McpUiDisplayMode
  /** The app updated what the model should know about its state. */
  onUpdateModelContext?: (params: McpUiUpdateModelContextRequest["params"]) => void
  /** The app asked to be closed. */
  onRequestTeardown?: () => void
  /** Milliseconds to wait for `ui/initialize` before reporting an error. Default 10000. */
  timeoutMs?: number
}

type McpAppStatus = "idle" | "loading" | "ready" | "error"

interface UseChatcnMcpAppResult {
  /** Attach to the iframe. The bridge connects before the document loads, so no message is lost. */
  iframeRef: (node: HTMLIFrameElement | null) => void
  /** The HTML to put in `srcDoc`, with a CSP meta tag. Undefined until the bridge listens. */
  srcDoc: string | undefined
  /** For the iframe `allow` attribute. */
  allow: string
  status: McpAppStatus
  error: Error | null
  /** Content size reported by the app. */
  size: { width?: number; height?: number }
  appInfo: { name: string; version: string } | undefined
  /** Use as the iframe `key`: `reload` remounts the frame so the document really restarts. */
  frameKey: number
  /** Restart the app from scratch. */
  reload: () => void
}

/* -------------------------------------------------------------------------------------------------
 * Sandbox document
 * -----------------------------------------------------------------------------------------------*/

function list(domains?: string[]) {
  return (domains ?? []).filter((d) => /^https:\/\/[\w.-]+(:\d+)?(\/.*)?$/.test(d)).join(" ")
}

/**
 * Prepends a Content-Security-Policy meta tag. Inline script and style are allowed (Views are
 * single documents); network, frames and base URIs are limited to the declared domains.
 */
function withCsp(html: string, csp?: McpUiResourceCsp) {
  const resources = list(csp?.resourceDomains)
  const policy = [
    "default-src 'none'",
    `script-src 'unsafe-inline' ${resources}`,
    `style-src 'unsafe-inline' ${resources}`,
    `img-src data: blob: ${resources}`,
    `font-src data: ${resources}`,
    `media-src data: blob: ${resources}`,
    `connect-src ${list(csp?.connectDomains) || "'none'"}`,
    `frame-src ${list(csp?.frameDomains) || "'none'"}`,
    `base-uri ${list(csp?.baseUriDomains) || "'none'"}`,
    "form-action 'none'",
  ]
    .map((d) => d.trim())
    .join("; ")
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy}">`
  return /<head[^>]*>/i.test(html)
    ? html.replace(/<head[^>]*>/i, (m) => `${m}${meta}`)
    : `${meta}${html}`
}

/* -------------------------------------------------------------------------------------------------
 * Hook
 * -----------------------------------------------------------------------------------------------*/

/**
 * Hosts one MCP App View in a sandboxed iframe through the official `AppBridge`. Handles the
 * initialize handshake, theme and display mode in the host context, content size, tool input and
 * result passthrough, links, messages and teardown. Pair it with `<McpAppFrame>` or your own UI.
 */
function useChatcnMcpApp(options: UseChatcnMcpAppOptions): UseChatcnMcpAppResult {
  const {
    html,
    csp,
    permissions,
    hostInfo = { name: "chatcn", version: "0.4.0" },
    theme,
    styles,
    displayMode,
    availableDisplayModes = ["inline", "fullscreen", "pip"],
    maxHeight,
    toolInputPartial,
    toolInput,
    toolResult,
    toolCancelled,
    timeoutMs = 10_000,
  } = options

  // Latest callbacks without reconnecting the bridge on every render.
  const callbacks = React.useRef(options)
  callbacks.current = options

  const [iframe, setIframe] = React.useState<HTMLIFrameElement | null>(null)
  const [bridge, setBridge] = React.useState<AppBridge | null>(null)
  const [status, setStatus] = React.useState<McpAppStatus>("idle")
  const [error, setError] = React.useState<Error | null>(null)
  const [size, setSize] = React.useState<{ width?: number; height?: number }>({})
  const [appInfo, setAppInfo] = React.useState<{ name: string; version: string }>()
  const [generation, setGeneration] = React.useState(0)

  const hostContext = React.useMemo<McpUiHostContext>(
    () => ({
      theme,
      styles: styles ? { variables: styles } : undefined,
      displayMode,
      availableDisplayModes,
      containerDimensions: maxHeight ? { maxHeight } : {},
      locale: typeof navigator === "undefined" ? "en-US" : navigator.language,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      platform: "web",
      deviceCapabilities:
        typeof window === "undefined"
          ? undefined
          : {
              touch: window.matchMedia("(pointer: coarse)").matches,
              hover: window.matchMedia("(hover: hover)").matches,
            },
    }),
    [theme, styles, displayMode, availableDisplayModes, maxHeight],
  )
  const contextRef = React.useRef(hostContext)
  contextRef.current = hostContext

  // Connect before the document loads: the View sends ui/initialize as soon as its script runs.
  React.useEffect(() => {
    const target = iframe?.contentWindow
    if (!iframe || !target || !html) return
    let disposed = false
    setStatus("loading")
    setError(null)
    setSize({})

    const next = new AppBridge(
      null,
      hostInfo,
      {
        openLinks: {},
        serverTools: {},
        logging: {},
        updateModelContext: { text: {}, structuredContent: {} },
        message: { text: {} },
        sandbox: { csp, permissions },
      },
      { hostContext: contextRef.current },
    )

    next.addEventListener("initialized", () => {
      if (disposed) return
      setAppInfo(next.getAppVersion())
      setStatus("ready")
    })
    next.addEventListener("sizechange", ({ width, height }) => {
      if (!disposed) setSize({ width, height })
    })
    next.addEventListener("requestteardown", () => callbacks.current.onRequestTeardown?.())
    next.onmessage = async (params) => {
      try {
        await callbacks.current.onMessage?.(params)
        return {}
      } catch {
        return { isError: true }
      }
    }
    next.onopenlink = async ({ url }) => {
      let safe = false
      try {
        safe = ["http:", "https:"].includes(new URL(url).protocol)
      } catch {
        safe = false
      }
      if (!safe) return { isError: true }
      if (callbacks.current.onOpenLink) await callbacks.current.onOpenLink(url)
      else window.open(url, "_blank", "noopener,noreferrer")
      return {}
    }
    next.oncalltool = async (params) => {
      const handler = callbacks.current.onCallTool
      if (handler) return handler(params)
      return {
        content: [{ type: "text", text: `This host cannot run ${params.name}.` }],
        isError: true,
      }
    }
    next.onrequestdisplaymode = async ({ mode }) => {
      const granted =
        callbacks.current.onRequestDisplayMode?.(mode) ?? contextRef.current.displayMode ?? "inline"
      return { mode: granted }
    }
    next.onupdatemodelcontext = async (params) => {
      callbacks.current.onUpdateModelContext?.(params)
      return {}
    }

    const transport = new PostMessageTransport(target, target)
    const timer = window.setTimeout(() => {
      if (disposed || next.getAppVersion()) return
      setError(
        new Error(
          "The app did not start. It never sent ui/initialize, so it may not be an MCP App View.",
        ),
      )
      setStatus("error")
    }, timeoutMs)

    next
      .connect(transport)
      .then(() => {
        if (!disposed) setBridge(next)
      })
      .catch((err: unknown) => {
        if (disposed) return
        setError(err instanceof Error ? err : new Error(String(err)))
        setStatus("error")
      })

    return () => {
      disposed = true
      window.clearTimeout(timer)
      setBridge(null)
      // Give the View a chance to save state, then drop the channel.
      next
        .teardownResource({}, { timeout: 500 })
        .catch(() => {})
        .finally(() => {
          transport.close().catch(() => {})
        })
    }
    // hostInfo, csp and permissions are read once per load; changing html or reloading restarts.
  }, [iframe, html, generation, timeoutMs])

  // Host context changes (theme, display mode, size limits) flow to the running View.
  React.useEffect(() => {
    if (bridge && status === "ready") bridge.setHostContext(hostContext)
  }, [bridge, status, hostContext])

  // Tool data passthrough, in protocol order: partial input, input, then result or cancellation.
  React.useEffect(() => {
    if (bridge && status === "ready" && toolInputPartial && !toolInput) {
      bridge.sendToolInputPartial({ arguments: toolInputPartial }).catch(() => {})
    }
  }, [bridge, status, toolInputPartial, toolInput])
  React.useEffect(() => {
    if (bridge && status === "ready" && toolInput) {
      bridge.sendToolInput({ arguments: toolInput }).catch(() => {})
    }
  }, [bridge, status, toolInput])
  React.useEffect(() => {
    if (bridge && status === "ready" && toolInput && toolResult) {
      bridge.sendToolResult(toolResult).catch(() => {})
    }
  }, [bridge, status, toolInput, toolResult])
  React.useEffect(() => {
    if (bridge && status === "ready" && toolCancelled) {
      bridge
        .sendToolCancelled(typeof toolCancelled === "string" ? { reason: toolCancelled } : {})
        .catch(() => {})
    }
  }, [bridge, status, toolCancelled])

  const srcDoc = React.useMemo(
    () => (html && status !== "idle" ? withCsp(html, csp) : undefined),
    [html, csp, status],
  )

  return {
    iframeRef: setIframe,
    srcDoc,
    allow: buildAllowAttribute(permissions),
    status,
    error,
    size,
    appInfo,
    frameKey: generation,
    reload: () => {
      setStatus("idle")
      setError(null)
      setGeneration((n) => n + 1)
    },
  }
}

function textOf(content: unknown[]) {
  return content
    .map((c) =>
      typeof c === "object" && c && "text" in c ? String((c as { text: unknown }).text) : "",
    )
    .filter(Boolean)
    .join("\n")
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
  ["path", {"d":"M7.5 8.5h9A1.5 1.5 0 0 1 18 10v1a6 6 0 0 1-6 6 6 6 0 0 1-6-6v-1a1.5 1.5 0 0 1 1.5-1.5"}],
  ["path", {"d":"M9.5 2.75V5.5"}],
  ["path", {"d":"M14.5 2.75V5.5"}],
  ["path", {"d":"M12 17v4.25"}],
]

const PlugIcon: Icon = /* @__PURE__ */ createIcon("plug", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M10.5 19.5H6a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v3"}],
  ["path", {"d":"M14.5 13.5h5A1.5 1.5 0 0 1 21 15v3a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 13 18v-3a1.5 1.5 0 0 1 1.5-1.5"}],
]

const PictureInPictureIcon: Icon = /* @__PURE__ */ createIcon("picture-in-picture", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M14.5 3.5H18A2.5 2.5 0 0 1 20.5 6v3.5"}],
  ["path", {"d":"m13.75 10.25 3.21-3.21"}],
  ["path", {"d":"M9.5 20.5H6A2.5 2.5 0 0 1 3.5 18v-3.5"}],
  ["path", {"d":"m10.25 13.75-3.21 3.21"}],
]

const Maximize2Icon: Icon = /* @__PURE__ */ createIcon("maximize-2", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M14 4v3.5a2.5 2.5 0 0 0 2.5 2.5H20"}],
  ["path", {"d":"m20.25 3.75-2.71 2.71"}],
  ["path", {"d":"M10 20v-3.5A2.5 2.5 0 0 0 7.5 14H4"}],
  ["path", {"d":"m3.75 20.25 2.71-2.71"}],
]

const Minimize2Icon: Icon = /* @__PURE__ */ createIcon("minimize-2", iconNode5)

/* -------------------------------------------------------------------------------------------------
 * Motion
 *
 * The iframe never moves in the DOM (moving it would reload the app); display modes restyle the
 * same element. Entering full screen or picture in picture plays a short opacity and scale enter,
 * 220 ms for full screen like a dialog, 180 ms for the floating window. Keyboard-triggered changes
 * skip it.
 * -----------------------------------------------------------------------------------------------*/

const frameCss = `
@keyframes chatcn-mcp-enter { from { opacity: 0; scale: var(--chatcn-enter-scale) } to { opacity: 1; scale: 1 } }
[data-slot=mcp-app-frame][data-mcp-animate=fullscreen] { animation: chatcn-mcp-enter 220ms var(--chatcn-ease-out) both }
[data-slot=mcp-app-frame][data-mcp-animate=pip] { animation: chatcn-mcp-enter 180ms var(--chatcn-ease-out) both; transform-origin: bottom right }
[dir=rtl] [data-slot=mcp-app-frame][data-mcp-animate=pip] { transform-origin: bottom left }
@media (prefers-reduced-motion: reduce) {
  [data-slot=mcp-app-frame][data-mcp-animate] { animation-duration: 150ms }
}
`

const iconNode6: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode7)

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
 * McpAppFrame
 * -----------------------------------------------------------------------------------------------*/

/**
 * Hosts an MCP App (`ui://` resource, `text/html;profile=mcp-app`) in a sandboxed iframe with no
 * same-origin access and a CSP limited to the domains the resource declares. Our tokens flow in
 * as host style variables, the frame follows the app's content height, and the app can go full
 * screen or float as picture in picture without reloading.
 */
export function McpAppFrame({
  resource,
  appName,
  icon,
  toolName,
  toolInputPartial,
  toolInput,
  toolResult,
  toolCancelled,
  error: errorProp,
  onRetry,
  displayMode: modeProp,
  defaultDisplayMode = "inline",
  onDisplayModeChange,
  displayModes = ["inline", "fullscreen", "pip"],
  initialHeight = 240,
  maxHeight = 640,
  onMessage,
  onOpenLink,
  onCallTool,
  onUpdateModelContext,
  onClose,
  timeoutMs,
  className,
  ...props
}: McpAppFrameProps) {
  const [root, setRoot] = React.useState<HTMLDivElement | null>(null)
  const theme = useChatcnHostTheme(root)
  const narrowTouch = useMediaQuery("(pointer: coarse) and (max-width: 640px)")
  const [modeState, setModeState] = React.useState<McpAppDisplayMode>(defaultDisplayMode)
  const mode = modeProp ?? modeState
  const [animate, setAnimate] = React.useState<McpAppDisplayMode | null>(null)
  const returnFocus = React.useRef<HTMLElement | null>(null)

  const setMode = React.useCallback(
    (next: McpAppDisplayMode, viaKeyboard = false) => {
      // On phones a floating window would cover the composer; hosts coerce PiP to full screen.
      const granted = next === "pip" && narrowTouch ? "fullscreen" : next
      if (!displayModes.includes(granted) && granted !== "inline") return mode
      if (granted !== "inline" && mode === "inline") {
        returnFocus.current = document.activeElement as HTMLElement | null
      }
      setAnimate(viaKeyboard || granted === "inline" ? null : granted)
      if (modeProp === undefined) setModeState(granted)
      onDisplayModeChange?.(granted)
      return granted
    },
    [narrowTouch, displayModes, mode, modeProp, onDisplayModeChange],
  )

  // Styles are recomputed when the theme flips so the View repaints in the new palette.
  const styles = React.useMemo(() => (root ? chatcnHostStyles(root) : undefined), [root, theme])

  const app = useChatcnMcpApp({
    html: resource?.html,
    csp: resource?.meta?.csp,
    permissions: resource?.meta?.permissions,
    theme,
    styles,
    displayMode: mode,
    availableDisplayModes: displayModes,
    maxHeight: mode === "inline" ? maxHeight : undefined,
    toolInputPartial,
    toolInput,
    toolResult,
    toolCancelled,
    onMessage: onMessage
      ? (params) =>
          onMessage(
            textOf(params.content as unknown[]),
            params as { role: "user"; content: unknown[] },
          )
      : undefined,
    onOpenLink,
    onCallTool,
    onUpdateModelContext: onUpdateModelContext as never,
    onRequestDisplayMode: (requested) => setMode(requested),
    onRequestTeardown: onClose,
    timeoutMs,
  })

  // Escape leaves full screen and picture in picture, then focus goes back where it was.
  React.useEffect(() => {
    if (mode === "inline") {
      returnFocus.current?.focus?.()
      returnFocus.current = null
      return
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) setMode("inline", true)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [mode, setMode])

  // Full screen keeps keyboard focus inside the frame.
  const trap = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (mode !== "fullscreen" || event.key !== "Tab") return
    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>("button:not([disabled]), iframe"),
    )
    const first = items[0]
    const last = items[items.length - 1]
    if (!first || !last) return
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const name = appName ?? app.appInfo?.name ?? "App"
  const loading = !errorProp && (!resource || app.status === "loading" || app.status === "idle")
  const failed = Boolean(errorProp) || app.status === "error"
  const contentHeight = app.size.height
  const inlineHeight = Math.min(maxHeight, Math.max(96, contentHeight ?? initialHeight))
  const bordered = resource?.meta?.prefersBorder !== false

  // A delayed label: quick loads show only the frame, slow ones say what is happening.
  const [showLabel, setShowLabel] = React.useState(false)
  React.useEffect(() => {
    if (!loading) {
      setShowLabel(false)
      return
    }
    const t = window.setTimeout(() => setShowLabel(true), 300)
    return () => window.clearTimeout(t)
  }, [loading])

  const modeButton = (target: McpAppDisplayMode, label: string, glyph: React.ReactNode) =>
    displayModes.includes(target) ? (
      <Tooltip content={label}>
        <Button
          size="icon-sm"
          aria-label={label}
          onClick={(event) => setMode(target, event.detail === 0)}
          className="pointer-coarse:size-11"
        >
          {glyph}
        </Button>
      </Tooltip>
    ) : null

  const header = (
    <div className="flex h-10 shrink-0 items-center gap-2 ps-3.5 pe-1.5">
      <span className="text-(color:--chatcn-fg-subtle) grid size-4 shrink-0 place-items-center [&_svg]:size-4 [&>img]:size-4 [&>img]:rounded-[4px]">
        {icon ?? <PlugIcon />}
      </span>
      <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) shrink-0 font-medium">{name}</span>
      {toolName ? (
        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) min-w-0 truncate font-mono">
          {toolName}
        </span>
      ) : resource?.uri ? (
        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) min-w-0 truncate font-mono">
          {resource.uri}
        </span>
      ) : null}
      <span className="ms-auto flex shrink-0 items-center gap-0.5">
        {mode === "inline" ? (
          failed || loading ? null : (
            <>
              {modeButton("pip", "Picture in picture", <PictureInPictureIcon />)}
              {modeButton("fullscreen", "Full screen", <Maximize2Icon />)}
            </>
          )
        ) : mode === "pip" ? (
          <>
            {modeButton("fullscreen", "Full screen", <Maximize2Icon />)}
            <Tooltip content="Back to the conversation">
              <Button
                size="icon-sm"
                aria-label="Back to the conversation"
                onClick={(event) => setMode("inline", event.detail === 0)}
                className="pointer-coarse:size-11"
              >
                <XIcon />
              </Button>
            </Tooltip>
          </>
        ) : (
          <Button
            size="sm"
            onClick={(event) => setMode("inline", event.detail === 0)}
            className="pointer-coarse:h-11"
          >
            <Minimize2Icon />
            Exit full screen
          </Button>
        )}
      </span>
    </div>
  )

  return (
    <div
      ref={setRoot}
      data-slot="mcp-app-root"
      className={cn("min-w-0", className)}
      // Inline, the root takes the frame's height; out of flow, it keeps it so the answer
      // below does not jump while the app floats or fills the screen.
      style={mode === "inline" ? undefined : { height: inlineHeight + 41 }}
      {...props}
    >
      <style href="chatcn-mcp-app-frame" precedence="default">
        {frameCss}
      </style>

      {mode !== "inline" ? (
        <div className="bg-(color:--chatcn-inset) rounded-(--chatcn-radius-lg) flex h-full flex-col items-center justify-center gap-2 p-4 text-center">
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted)">
            {name} is open {mode === "fullscreen" ? "in full screen" : "in picture in picture"}
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={(event) => setMode("inline", event.detail === 0)}
          >
            Show it here
          </Button>
        </div>
      ) : null}

      {/* biome-ignore lint/a11y/useAriaPropsSupportedByRole: the role switches to dialog in full screen, where aria-modal applies */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: the key handler only traps Tab inside the full screen dialog */}
      <div
        data-slot="mcp-app-frame"
        data-display-mode={mode}
        data-mcp-animate={animate && animate === mode ? animate : undefined}
        role={mode === "fullscreen" ? "dialog" : "region"}
        aria-modal={mode === "fullscreen" || undefined}
        aria-label={name}
        aria-busy={loading || undefined}
        onKeyDown={trap}
        className={cn(
          "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex min-w-0 flex-col overflow-hidden",
          mode === "inline" &&
            cn("rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card)", bordered ? "shadow-(--chatcn-shadow-sm)" : ""),
          mode === "fullscreen" && "bg-(color:--chatcn-bg) fixed inset-0 z-50",
          mode === "pip" &&
            "rounded-(--chatcn-radius-xl) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-xl) dark:shadow-(--chatcn-shadow-border) fixed end-4 bottom-4 z-40 w-[min(26rem,calc(100vw-2rem))]",
        )}
      >
        {header}
        <div
          className={cn(
            "border-(color:--chatcn-border) relative min-h-0 border-t",
            mode === "fullscreen" && "flex-1",
            mode === "inline" &&
              "ease-(--chatcn-ease-out) transition-[height] duration-200 motion-reduce:transition-none",
          )}
          style={
            mode === "inline"
              ? { height: failed ? undefined : inlineHeight }
              : mode === "pip"
                ? { height: Math.min(360, inlineHeight) }
                : undefined
          }
        >
          {failed ? (
            <div role="alert" className="flex flex-col items-start gap-2 p-4">
              <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) flex items-center gap-2 font-medium">
                <CircleAlertIcon aria-hidden="true" className="text-(color:--chatcn-red) size-4 shrink-0" />
                Could not load {name}
              </p>
              <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) ps-6 text-pretty">
                {errorProp ?? app.error?.message ?? "The app stopped responding."}
              </p>
              {onRetry || app.status === "error" ? (
                <Button
                  size="sm"
                  variant="outline"
                  className="ms-6"
                  onClick={() => {
                    if (errorProp) onRetry?.()
                    else app.reload()
                  }}
                >
                  <RotateCcwIcon />
                  Reload app
                </Button>
              ) : null}
            </div>
          ) : (
            <>
              {resource ? (
                <iframe
                  key={app.frameKey}
                  ref={app.iframeRef}
                  title={`${name}, interactive app`}
                  srcDoc={app.srcDoc}
                  // Scripts and forms only: no same-origin, no top navigation, no popups without a click.
                  sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
                  allow={app.allow || undefined}
                  referrerPolicy="no-referrer"
                  className={cn(
                    "block size-full border-0 bg-transparent [color-scheme:normal]",
                    "ease-(--chatcn-ease-out) transition-opacity duration-200",
                    loading ? "opacity-0" : "opacity-100",
                  )}
                />
              ) : null}
              {loading ? (
                <div aria-hidden={!showLabel} className="absolute inset-0 flex flex-col gap-3 p-4">
                  <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-1/3" />
                  <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-1/2" />
                  <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) w-full flex-1" />
                  <span
                    className={cn(
                      "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex items-center gap-2",
                      "ease-(--chatcn-ease-out) transition-opacity duration-150",
                      showLabel ? "opacity-100" : "opacity-0",
                    )}
                  >
                    <Spinner />
                    Starting {name}
                  </span>
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default McpAppFrame
