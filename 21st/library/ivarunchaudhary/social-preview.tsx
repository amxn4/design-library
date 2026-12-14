"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import {
  Check,
  CheckCheck,
  CircleCheck,
  CircleX,
  Copy,
  Ellipsis,
  Globe,
  Heart,
  ImageIcon,
  LayoutGrid,
  MessageCircle,
  RectangleHorizontal,
  Repeat2,
  RotateCcw,
  Send,
  ThumbsUp,
  TriangleAlert,
  Upload,
} from "lucide-react"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type PlatformId =
  | "x"
  | "linkedin"
  | "slack"
  | "imessage"
  | "discord"
  | "whatsapp"
  | "google"

export interface SocialPreviewMeta {
  /** og:title / <title> */
  title: string
  /** og:description / meta description */
  description: string
  /** Canonical, absolute URL of the page */
  url: string
  /** og:image — absolute URL, ideally 1200×630 */
  image?: string
  /** og:site_name */
  siteName?: string
  /** twitter:site, e.g. "@vercel" */
  twitterHandle?: string
  /** theme-color — used as the Discord embed accent */
  themeColor?: string
  /** Optional favicon URL used by Slack and Google */
  favicon?: string
}

/** The message the link is shared in. Shown around the card on each platform. */
export interface SocialPreviewPost {
  /** Who shares the link on chat platforms (Slack, Discord). */
  author?: string
  /** Text posted alongside the link. Leave empty for a bare link. */
  text?: string
  /** Timestamp label, e.g. "2m" or "Today at 10:42". */
  time?: string
}

export interface SocialPreviewProps {
  /** Initial metadata. Changing it resets the editor. */
  defaultValue?: Partial<SocialPreviewMeta>
  /** Called whenever the user edits a field. */
  onChange?: (meta: SocialPreviewMeta) => void
  /** Which platforms to show, in order. */
  platforms?: PlatformId[]
  /** The post / message wrapped around the link card. */
  post?: SocialPreviewPost
  /** Platform selected on mount. */
  defaultPlatform?: PlatformId
  /** Start in the single-platform or all-platforms view. */
  defaultView?: "single" | "grid"
  /** Show the metadata editor column. */
  showEditor?: boolean
  /** Show the OG health checks. */
  showChecks?: boolean
  /** Show the generated meta tags / Next.js metadata. */
  showCode?: boolean
  className?: string
}

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

const PLATFORMS: Record<PlatformId, { label: string; hint: string }> = {
  x: { label: "X", hint: "summary_large_image" },
  linkedin: { label: "LinkedIn", hint: "Feed post" },
  slack: { label: "Slack", hint: "Link unfurl" },
  imessage: { label: "iMessage", hint: "Rich link" },
  discord: { label: "Discord", hint: "Embed" },
  whatsapp: { label: "WhatsApp", hint: "Chat bubble" },
  google: { label: "Google", hint: "Search result" },
}

const ALL_PLATFORMS = Object.keys(PLATFORMS) as PlatformId[]

const EMPTY_META: SocialPreviewMeta = {
  title: "",
  description: "",
  url: "",
  image: "",
  siteName: "",
  twitterHandle: "",
  themeColor: "",
  favicon: "",
}

const DEFAULT_POST: Required<SocialPreviewPost> = {
  author: "You",
  text: "",
  time: "now",
}

const LIMITS = {
  title: { min: 15, max: 60 },
  description: { min: 50, max: 160 },
}

function cx(...c: Array<string | false | null | undefined>) {
  return c.filter(Boolean).join(" ")
}

function getDomain(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url.replace(/^https?:\/\//, "").split("/")[0] || "example.com"
  }
}

function getPath(url: string) {
  try {
    const u = new URL(url)
    return u.pathname
      .split("/")
      .filter(Boolean)
      .map((s) => decodeURIComponent(s))
  } catch {
    return []
  }
}

function truncate(str: string, max: number) {
  if (str.length <= max) return str
  return str.slice(0, max).replace(/\s+\S*$/, "") + "…"
}

function escapeAttr(s: string) {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")
}

function escapeJs(s: string) {
  return s.replace(/\\/g, "\\\\").replace(/"/g, '\\"')
}

type ImageInfo =
  | { status: "empty" }
  | { status: "loading" }
  | { status: "error" }
  | { status: "loaded"; width: number; height: number }

function useImageInfo(src?: string): ImageInfo {
  const [info, setInfo] = React.useState<ImageInfo>({ status: "empty" })
  React.useEffect(() => {
    if (!src) {
      setInfo({ status: "empty" })
      return
    }
    let cancelled = false
    setInfo({ status: "loading" })
    const img = new window.Image()
    img.onload = () =>
      !cancelled &&
      setInfo({ status: "loaded", width: img.naturalWidth, height: img.naturalHeight })
    img.onerror = () => !cancelled && setInfo({ status: "error" })
    img.src = src
    return () => {
      cancelled = true
    }
  }, [src])
  return info
}

/* -------------------------------------------------------------------------- */
/*                                   Checks                                   */
/* -------------------------------------------------------------------------- */

type CheckLevel = "pass" | "warn" | "fail"
interface HealthCheck {
  id: string
  label: string
  level: CheckLevel
  detail: string
}

function runChecks(meta: SocialPreviewMeta, image: ImageInfo): HealthCheck[] {
  const t = meta.title.trim().length
  const d = meta.description.trim().length
  const checks: HealthCheck[] = []

  checks.push(
    t === 0
      ? { id: "title", label: "Title", level: "fail", detail: "Missing — platforms fall back to the raw URL." }
      : t > LIMITS.title.max
        ? { id: "title", label: "Title", level: "warn", detail: `${t} chars — Google and LinkedIn cut it at ~60.` }
        : t < LIMITS.title.min
          ? { id: "title", label: "Title", level: "warn", detail: `${t} chars — too short to earn the click.` }
          : { id: "title", label: "Title", level: "pass", detail: `${t} chars — fits everywhere.` }
  )

  checks.push(
    d === 0
      ? { id: "description", label: "Description", level: "fail", detail: "Missing — Slack, Discord and Google show nothing." }
      : d > LIMITS.description.max
        ? { id: "description", label: "Description", level: "warn", detail: `${d} chars — truncated after ~160.` }
        : d < LIMITS.description.min
          ? { id: "description", label: "Description", level: "warn", detail: `${d} chars — aim for 50–160.` }
          : { id: "description", label: "Description", level: "pass", detail: `${d} chars — the sweet spot.` }
  )

  if (image.status === "empty") {
    checks.push({ id: "image", label: "Image", level: "fail", detail: "No og:image — your link renders as plain text." })
  } else if (image.status === "error") {
    checks.push({ id: "image", label: "Image", level: "fail", detail: "Image failed to load. Is the URL public?" })
  } else if (image.status === "loading") {
    checks.push({ id: "image", label: "Image", level: "warn", detail: "Loading image…" })
  } else {
    const ratio = image.width / image.height
    const ratioOk = Math.abs(ratio - 1.91) < 0.08
    checks.push({
      id: "image",
      label: "Image ratio",
      level: ratioOk ? "pass" : "warn",
      detail: ratioOk
        ? `${image.width}×${image.height} — 1.91:1, no cropping.`
        : `${image.width}×${image.height} — will be cropped. Use 1200×630.`,
    })
    checks.push({
      id: "resolution",
      label: "Resolution",
      level: image.width >= 1200 ? "pass" : image.width >= 600 ? "warn" : "fail",
      detail:
        image.width >= 1200
          ? "Crisp on retina screens."
          : image.width >= 600
            ? `${image.width}px wide — blurry on retina. Use 1200px.`
            : `${image.width}px wide — below the 600px minimum.`,
    })
  }

  let urlCheck: HealthCheck
  try {
    const u = new URL(meta.url)
    urlCheck =
      u.protocol === "https:"
        ? { id: "url", label: "URL", level: "pass", detail: "Absolute HTTPS URL." }
        : { id: "url", label: "URL", level: "warn", detail: "Not HTTPS — some apps refuse to unfurl it." }
  } catch {
    urlCheck = { id: "url", label: "URL", level: "fail", detail: "og:url must be an absolute URL." }
  }
  checks.push(urlCheck)

  return checks
}

/* -------------------------------------------------------------------------- */
/*                                 Code output                                */
/* -------------------------------------------------------------------------- */

function publicImage(meta: SocialPreviewMeta) {
  if (!meta.image) return ""
  if (meta.image.startsWith("blob:") || meta.image.startsWith("data:"))
    return `https://${getDomain(meta.url)}/og.png`
  return meta.image
}

function buildHtml(meta: SocialPreviewMeta, image: ImageInfo) {
  const img = publicImage(meta)
  const lines = [
    `<title>${escapeAttr(meta.title)}</title>`,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
    ``,
    `<!-- Open Graph -->`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${escapeAttr(meta.url)}" />`,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
  ]
  if (img) {
    lines.push(`<meta property="og:image" content="${escapeAttr(img)}" />`)
    if (image.status === "loaded") {
      lines.push(`<meta property="og:image:width" content="${image.width}" />`)
      lines.push(`<meta property="og:image:height" content="${image.height}" />`)
    }
  }
  if (meta.siteName) lines.push(`<meta property="og:site_name" content="${escapeAttr(meta.siteName)}" />`)
  lines.push(``, `<!-- X / Twitter -->`)
  lines.push(`<meta name="twitter:card" content="${img ? "summary_large_image" : "summary"}" />`)
  if (meta.twitterHandle) lines.push(`<meta name="twitter:site" content="${escapeAttr(meta.twitterHandle)}" />`)
  lines.push(`<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`)
  lines.push(`<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`)
  if (img) lines.push(`<meta name="twitter:image" content="${escapeAttr(img)}" />`)
  if (meta.themeColor) lines.push(``, `<meta name="theme-color" content="${escapeAttr(meta.themeColor)}" />`)
  return lines.join("\n")
}

function buildNext(meta: SocialPreviewMeta, image: ImageInfo) {
  const img = publicImage(meta)
  let origin = "https://example.com"
  try {
    origin = new URL(meta.url).origin
  } catch {}
  const size =
    image.status === "loaded" ? `, width: ${image.width}, height: ${image.height}` : ""
  const lines = [
    `import type { Metadata } from "next"`,
    ``,
    `export const metadata: Metadata = {`,
    `  metadataBase: new URL("${escapeJs(origin)}"),`,
    `  title: "${escapeJs(meta.title)}",`,
    `  description: "${escapeJs(meta.description)}",`,
    `  openGraph: {`,
    `    type: "website",`,
    `    url: "${escapeJs(meta.url)}",`,
    `    title: "${escapeJs(meta.title)}",`,
    `    description: "${escapeJs(meta.description)}",`,
  ]
  if (meta.siteName) lines.push(`    siteName: "${escapeJs(meta.siteName)}",`)
  if (img) lines.push(`    images: [{ url: "${escapeJs(img)}"${size} }],`)
  lines.push(`  },`, `  twitter: {`)
  lines.push(`    card: "${img ? "summary_large_image" : "summary"}",`)
  if (meta.twitterHandle) lines.push(`    site: "${escapeJs(meta.twitterHandle)}",`)
  lines.push(`    title: "${escapeJs(meta.title)}",`)
  lines.push(`    description: "${escapeJs(meta.description)}",`)
  if (img) lines.push(`    images: ["${escapeJs(img)}"],`)
  lines.push(`  },`, `}`)
  return lines.join("\n")
}

function highlight(line: string, lang: "html" | "next") {
  if (/^\s*(<!--|\/\/)/.test(line))
    return <span className="text-muted-foreground/70 italic">{line}</span>
  const parts = line.split(/("(?:[^"\\]|\\.)*")/g)
  return parts.map((part, i) => {
    if (part.startsWith('"') && part.endsWith('"') && part.length > 1)
      return (
        <span key={i} className="text-foreground">
          {part}
        </span>
      )
    const tokenRe =
      lang === "html"
        ? /(<\/?[a-z:]+|\/?>|\b(?:name|property|content)(?==))/g
        : /(\b(?:import|type|from|export|const|new)\b|\b[a-zA-Z]+(?=:))/g
    const pieces = part.split(tokenRe)
    return (
      <React.Fragment key={i}>
        {pieces.map((p, j) =>
          j % 2 === 1 ? (
            <span key={j} className="text-primary">
              {p}
            </span>
          ) : (
            <span key={j} className="text-muted-foreground">
              {p}
            </span>
          )
        )}
      </React.Fragment>
    )
  })
}

/* -------------------------------------------------------------------------- */
/*                              Shared primitives                             */
/* -------------------------------------------------------------------------- */

function OgImage({
  meta,
  className,
  rounded,
}: {
  meta: SocialPreviewMeta
  className?: string
  rounded?: string
}) {
  const [failed, setFailed] = React.useState(false)
  React.useEffect(() => setFailed(false), [meta.image])

  if (!meta.image || failed) {
    return (
      <div
        className={cx(
          "relative flex aspect-[1.91/1] w-full flex-col justify-between overflow-hidden bg-primary p-[6%] text-primary-foreground",
          rounded,
          className
        )}
      >
        <div
          aria-hidden
          className="absolute -right-1/4 -top-1/2 aspect-square w-3/4 rounded-full bg-primary-foreground/10 blur-2xl"
        />
        <span className="relative text-[clamp(9px,2.4cqw,13px)] font-medium opacity-80">
          {meta.siteName || getDomain(meta.url)}
        </span>
        <span className="relative line-clamp-2 text-[clamp(13px,4.6cqw,26px)] font-semibold leading-tight tracking-tight">
          {meta.title || "Untitled page"}
        </span>
      </div>
    )
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={meta.image}
      alt=""
      onError={() => setFailed(true)}
      className={cx("aspect-[1.91/1] w-full object-cover", rounded, className)}
      draggable={false}
    />
  )
}

function Avatar({ meta, className }: { meta: SocialPreviewMeta; className?: string }) {
  const letter = (meta.siteName || getDomain(meta.url) || "?").charAt(0).toUpperCase()
  if (meta.favicon)
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={meta.favicon} alt="" className={cx("shrink-0 object-cover", className)} />
    )
  return (
    <div
      className={cx(
        "flex shrink-0 items-center justify-center bg-primary font-semibold text-primary-foreground",
        className
      )}
      aria-hidden
    >
      {letter}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                              Platform mockups                              */
/* -------------------------------------------------------------------------- */

/*
 * Every mockup is drawn with shadcn theme tokens only, so the previews follow
 * the host app's palette and light / dark mode. Layout, proportions and
 * truncation rules mirror each platform; colors come from your theme.
 */

interface MockupProps {
  meta: SocialPreviewMeta
  post: Required<SocialPreviewPost>
}

const surface =
  "w-full rounded-xl border border-border bg-card font-sans text-card-foreground shadow-sm"
const linkCls = "text-primary underline-offset-2"

function XPreview({ meta, post }: MockupProps) {
  const domain = getDomain(meta.url)
  const handle = meta.twitterHandle || `@${domain.split(".")[0]}`
  return (
    <div className={cx(surface, "max-w-[520px] rounded-2xl p-4 text-[15px]")}>
      <div className="flex gap-3">
        <Avatar meta={meta} className="size-10 rounded-full text-sm" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 text-[15px] leading-5">
            <span className="truncate font-bold">{meta.siteName || domain}</span>
            <span className="truncate text-muted-foreground">
              {handle} · {post.time}
            </span>
            <Ellipsis className="ml-auto size-4 shrink-0 text-muted-foreground" />
          </div>
          {post.text && <p className="mt-0.5 leading-5">{post.text}</p>}
          <div className="mt-3 overflow-hidden rounded-2xl border border-border [container-type:inline-size]">
            <div className="relative">
              <OgImage meta={meta} />
              <span className="absolute bottom-3 left-3 max-w-[calc(100%-24px)] truncate rounded bg-foreground/75 px-1.5 py-px text-[13px] leading-5 text-background">
                {meta.title || domain}
              </span>
            </div>
          </div>
          <p className="mt-1 text-[13px] text-muted-foreground">From {domain}</p>
          <div className="mt-3 flex max-w-[400px] justify-between text-muted-foreground">
            <MessageCircle className="size-[18px]" />
            <Repeat2 className="size-[18px]" />
            <Heart className="size-[18px]" />
            <Upload className="size-[18px]" />
          </div>
        </div>
      </div>
    </div>
  )
}

function LinkedInPreview({ meta, post }: MockupProps) {
  const domain = getDomain(meta.url)
  return (
    <div className={cx(surface, "max-w-[552px] overflow-hidden rounded-lg text-[14px]")}>
      <div className="flex gap-2 p-3 pb-2">
        <Avatar meta={meta} className="size-12 rounded text-base" />
        <div className="min-w-0 leading-tight">
          <p className="truncate font-semibold">{meta.siteName || domain}</p>
          <p className="text-[12px] text-muted-foreground">{domain}</p>
          <p className="flex items-center gap-1 text-[12px] text-muted-foreground">
            {post.time} · <Globe className="size-3" />
          </p>
        </div>
      </div>
      {post.text && <p className="px-3 pb-2 leading-5">{post.text}</p>}
      <div className="[container-type:inline-size]">
        <OgImage meta={meta} />
      </div>
      <div className="bg-muted px-3 py-2">
        <p className="line-clamp-2 font-semibold leading-5">{meta.title || meta.url}</p>
        <p className="mt-0.5 truncate text-[12px] text-muted-foreground">{domain}</p>
      </div>
      <div className="flex justify-around border-t border-border px-2 py-1 text-[14px] font-semibold text-muted-foreground">
        {(
          [
            [ThumbsUp, "Like"],
            [MessageCircle, "Comment"],
            [Repeat2, "Repost"],
            [Send, "Send"],
          ] as const
        ).map(([Icon, label]) => (
          <span key={label} className="flex items-center gap-1.5 px-2 py-2.5">
            <Icon className="size-4" />
            <span className="hidden sm:inline">{label}</span>
          </span>
        ))}
      </div>
    </div>
  )
}

function SlackPreview({ meta, post }: MockupProps) {
  const domain = getDomain(meta.url)
  return (
    <div className={cx(surface, "max-w-[560px] rounded-lg p-4 text-[15px]")}>
      <div className="flex gap-2">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-secondary text-sm font-bold text-secondary-foreground">
          {post.author.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="leading-5">
            <span className="font-bold">{post.author}</span>{" "}
            <span className="text-[12px] text-muted-foreground">{post.time}</span>
          </p>
          <p className="leading-[22px]">
            {post.text && <>{post.text} </>}
            <span className={cx("break-all", linkCls)}>{meta.url}</span>
          </p>
          <div className="mt-1.5 border-l-4 border-border pl-3">
            <div className="flex items-center gap-1.5">
              <Avatar meta={meta} className="size-4 rounded-sm text-[9px]" />
              <span className="text-[15px] font-bold leading-[22px]">
                {meta.siteName || domain}
              </span>
            </div>
            <p className={cx("font-bold leading-[22px]", linkCls)}>{meta.title || meta.url}</p>
            {meta.description && (
              <p className="line-clamp-3 leading-[22px]">{meta.description}</p>
            )}
            <div className="mt-2 max-w-[360px] overflow-hidden rounded-lg [container-type:inline-size]">
              <OgImage meta={meta} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function IMessagePreview({ meta, post }: MockupProps) {
  const domain = getDomain(meta.url)
  return (
    <div className={cx(surface, "flex max-w-[380px] flex-col items-end rounded-[28px] px-4 py-6")}>
      <p className="mb-3 self-center text-[11px] text-muted-foreground">
        <span className="font-semibold">iMessage</span> {post.time}
      </p>
      {post.text && (
        <div className="mb-1.5 max-w-[75%] self-start rounded-[18px] bg-muted px-3 py-1.5 text-[15px]">
          {post.text}
        </div>
      )}
      <div className="w-[78%] overflow-hidden rounded-[18px] bg-muted [container-type:inline-size]">
        <OgImage meta={meta} />
        <div className="px-3 py-2">
          <p className="line-clamp-2 text-[13px] font-semibold leading-4">
            {meta.title || meta.url}
          </p>
          <p className="mt-0.5 truncate text-[12px] text-muted-foreground">{domain}</p>
        </div>
      </div>
      <p className="mt-1 text-[11px] font-medium text-muted-foreground">Delivered</p>
    </div>
  )
}

function DiscordPreview({ meta, post }: MockupProps) {
  const domain = getDomain(meta.url)
  // Discord really does tint the embed with the page's theme-color.
  const accent = meta.themeColor || "var(--color-primary)"
  return (
    <div className={cx(surface, "max-w-[560px] rounded-lg p-4 text-[16px]")}>
      <div className="flex gap-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground">
          {post.author.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="leading-[22px]">
            <span className="font-medium">{post.author}</span>{" "}
            <span className="text-[12px] text-muted-foreground">{post.time}</span>
          </p>
          {post.text && <p className="leading-[22px]">{post.text}</p>}
          <p className={cx("break-all", linkCls)}>{meta.url}</p>
          <div
            className="mt-1 max-w-[432px] rounded border-l-4 bg-muted p-3 pr-4"
            style={{ borderLeftColor: accent }}
          >
            <p className="text-[12px] text-muted-foreground">{meta.siteName || domain}</p>
            <p className={cx("mt-1 text-[16px] font-semibold leading-[22px]", linkCls)}>
              {meta.title || meta.url}
            </p>
            {meta.description && (
              <p className="mt-1 line-clamp-4 text-[14px] leading-[18px]">
                {truncate(meta.description, 350)}
              </p>
            )}
            <div className="mt-3 overflow-hidden rounded [container-type:inline-size]">
              <OgImage meta={meta} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function WhatsAppPreview({ meta, post }: MockupProps) {
  const domain = getDomain(meta.url)
  return (
    <div className={cx(surface, "max-w-[420px] rounded-2xl bg-muted p-4")}>
      <div className="ml-auto w-[85%] rounded-lg rounded-tr-none bg-card p-1 shadow-sm ring-1 ring-border">
        <div className="overflow-hidden rounded-md bg-muted [container-type:inline-size]">
          <OgImage meta={meta} />
          <div className="px-2.5 py-2">
            <p className="line-clamp-2 text-[14px] font-medium leading-[19px]">
              {meta.title || meta.url}
            </p>
            {meta.description && (
              <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-4 text-muted-foreground">
                {meta.description}
              </p>
            )}
            <p className="mt-1 text-[12px] text-muted-foreground">{domain}</p>
          </div>
        </div>
        <p className="px-1.5 pt-1.5 text-[14px] leading-[19px]">
          {post.text && <>{post.text} </>}
          <span className={cx("break-all underline", linkCls)}>{meta.url}</span>
        </p>
        <p className="-mt-0.5 flex items-center justify-end gap-1 px-1.5 text-[11px] text-muted-foreground">
          {post.time}
          <CheckCheck className="size-3.5 text-primary" />
        </p>
      </div>
    </div>
  )
}

function GooglePreview({ meta }: MockupProps) {
  const domain = getDomain(meta.url)
  const crumbs = getPath(meta.url)
  let origin = meta.url
  try {
    origin = new URL(meta.url).origin
  } catch {}
  return (
    <div className={cx(surface, "max-w-[600px] rounded-lg p-5")}>
      <div className="flex items-center gap-3">
        <div className="flex size-7 items-center justify-center rounded-full border border-border bg-muted">
          <Avatar meta={meta} className="size-[18px] rounded-full text-[10px]" />
        </div>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-[14px]">{meta.siteName || domain}</p>
          <p className="truncate text-[12px] text-muted-foreground">
            {origin}
            {crumbs.length > 0 && ` › ${crumbs.join(" › ")}`}
          </p>
        </div>
        <Ellipsis className="ml-1 size-4 shrink-0 rotate-90 text-muted-foreground" />
      </div>
      <p className={cx("mt-1.5 truncate text-[20px] leading-[26px]", linkCls)}>
        {truncate(meta.title || meta.url, 60)}
      </p>
      <p className="mt-1 line-clamp-2 text-[14px] leading-[22px] text-muted-foreground">
        {truncate(meta.description || "No description provided.", 158)}
      </p>
    </div>
  )
}

const RENDERERS: Record<PlatformId, React.FC<MockupProps>> = {
  x: XPreview,
  linkedin: LinkedInPreview,
  slack: SlackPreview,
  imessage: IMessagePreview,
  discord: DiscordPreview,
  whatsapp: WhatsAppPreview,
  google: GooglePreview,
}

/* -------------------------------------------------------------------------- */
/*                                 Editor bits                                */
/* -------------------------------------------------------------------------- */

function Counter({ value, min, max }: { value: string; min: number; max: number }) {
  const n = value.trim().length
  const tone =
    n === 0 ? "text-muted-foreground" : n > max ? "text-destructive" : n < min ? "text-muted-foreground" : "text-primary"
  return (
    <span className={cx("font-mono text-[11px] tabular-nums transition-colors", tone)}>
      {n}/{max}
    </span>
  )
}

const inputCls =
  "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/60 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30"

function Field({
  id,
  label,
  aside,
  children,
}: {
  id: string
  label: string
  aside?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-xs font-medium text-foreground">
          {label}
        </label>
        {aside}
      </div>
      {children}
    </div>
  )
}

function ScoreRing({ score, total }: { score: number; total: number }) {
  const r = 16
  const c = 2 * Math.PI * r
  const pct = total ? score / total : 0
  return (
    <div className="relative size-11">
      <svg viewBox="0 0 40 40" className="size-11 -rotate-90">
        <circle cx="20" cy="20" r={r} className="fill-none stroke-muted" strokeWidth="4" />
        <motion.circle
          cx="20"
          cy="20"
          r={r}
          className="fill-none stroke-primary"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={false}
          animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[11px] font-semibold tabular-nums text-foreground">
        {score}/{total}
      </span>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                 Main export                                */
/* -------------------------------------------------------------------------- */

export default function SocialPreview({
  defaultValue,
  onChange,
  platforms = ALL_PLATFORMS,
  post: postProp,
  defaultPlatform,
  defaultView = "single",
  showEditor = true,
  showChecks = true,
  showCode = true,
  className,
}: SocialPreviewProps) {
  const uid = React.useId()
  const initial = React.useMemo(
    () => ({ ...EMPTY_META, ...defaultValue }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      defaultValue?.title,
      defaultValue?.description,
      defaultValue?.url,
      defaultValue?.image,
      defaultValue?.siteName,
      defaultValue?.twitterHandle,
      defaultValue?.themeColor,
      defaultValue?.favicon,
    ]
  )
  const post = React.useMemo(
    () => ({ ...DEFAULT_POST, ...postProp }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [postProp?.author, postProp?.text, postProp?.time]
  )
  const [meta, setMeta] = React.useState<SocialPreviewMeta>(initial)
  React.useEffect(() => setMeta(initial), [initial])

  const list = platforms.length ? platforms : ALL_PLATFORMS
  const [active, setActive] = React.useState<PlatformId>(
    defaultPlatform && list.includes(defaultPlatform) ? defaultPlatform : list[0]
  )
  const [view, setView] = React.useState<"single" | "grid">(defaultView)
  React.useEffect(() => setView(defaultView), [defaultView])

  const [lang, setLang] = React.useState<"html" | "next">("html")
  const [copied, setCopied] = React.useState(false)
  const [dragging, setDragging] = React.useState(false)
  const fileRef = React.useRef<HTMLInputElement>(null)
  const objectUrl = React.useRef<string | null>(null)
  const tabRefs = React.useRef<Record<string, HTMLButtonElement | null>>({})

  React.useEffect(
    () => () => {
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
    },
    []
  )

  const imageInfo = useImageInfo(meta.image)
  const checks = React.useMemo(() => runChecks(meta, imageInfo), [meta, imageInfo])
  const score = checks.filter((c) => c.level === "pass").length
  const code = React.useMemo(
    () => (lang === "html" ? buildHtml(meta, imageInfo) : buildNext(meta, imageInfo)),
    [lang, meta, imageInfo]
  )

  const update = (patch: Partial<SocialPreviewMeta>) => {
    const next = { ...meta, ...patch }
    setMeta(next)
    onChange?.(next)
  }

  const handleFile = (file?: File | null) => {
    if (!file || !file.type.startsWith("image/")) return
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
    const url = URL.createObjectURL(file)
    objectUrl.current = url
    update({ image: url })
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {}
  }

  const onTabKey = (e: React.KeyboardEvent, idx: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Home" && e.key !== "End")
      return
    e.preventDefault()
    const nextIdx =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? list.length - 1
          : (idx + (e.key === "ArrowRight" ? 1 : -1) + list.length) % list.length
    const id = list[nextIdx]
    setActive(id)
    tabRefs.current[id]?.focus()
  }

  const ActiveRenderer = RENDERERS[active]
  const isLocalImage = !!meta.image && /^(blob|data):/.test(meta.image)

  return (
    <div
      data-slot="social-preview"
      className={cx(
        "w-full overflow-hidden rounded-2xl border border-border bg-background text-foreground shadow-sm",
        showEditor && "lg:grid lg:grid-cols-[minmax(300px,360px)_1fr]",
        className
      )}
    >
      {/* ------------------------------ Editor ------------------------------ */}
      {showEditor && (
        <aside className="flex flex-col gap-5 border-b border-border p-5 lg:border-b-0 lg:border-r">
          <div>
            <h2 className="text-sm font-semibold tracking-tight">Link preview</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              See your page the way every app will — before you ship it.
            </p>
          </div>

          <div className="space-y-4">
            <Field
              id={`${uid}-title`}
              label="Title"
              aside={<Counter value={meta.title} {...LIMITS.title} />}
            >
              <input
                id={`${uid}-title`}
                data-slot="title-input"
                className={inputCls}
                value={meta.title}
                placeholder="The one-line promise of your page"
                onChange={(e) => update({ title: e.target.value })}
              />
            </Field>

            <Field
              id={`${uid}-desc`}
              label="Description"
              aside={<Counter value={meta.description} {...LIMITS.description} />}
            >
              <textarea
                id={`${uid}-desc`}
                rows={4}
                className={cx(inputCls, "resize-none leading-relaxed")}
                value={meta.description}
                placeholder="Why should someone click? Keep it to 1–2 sentences."
                onChange={(e) => update({ description: e.target.value })}
              />
            </Field>

            <Field id={`${uid}-url`} label="URL">
              <input
                id={`${uid}-url`}
                className={cx(inputCls, "font-mono text-[13px]")}
                value={meta.url}
                inputMode="url"
                placeholder="https://yoursite.com/launch"
                onChange={(e) => update({ url: e.target.value })}
              />
            </Field>

            <Field
              id={`${uid}-image`}
              label="Image"
              aside={
                <span className="text-[11px] text-muted-foreground">1200 × 630 ideal</span>
              }
            >
              <div
                className={cx(
                  "flex gap-2 rounded-lg transition-shadow",
                  dragging && "ring-2 ring-primary ring-offset-2 ring-offset-background"
                )}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragging(false)
                  handleFile(e.dataTransfer.files?.[0])
                }}
              >
                <div className="relative min-w-0 flex-1">
                  <ImageIcon className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id={`${uid}-image`}
                    className={cx(inputCls, "pl-8 font-mono text-[13px]")}
                    value={
                      meta.image?.startsWith("blob:")
                        ? "Uploaded image"
                        : meta.image?.startsWith("data:")
                          ? "Embedded image"
                          : meta.image
                    }
                    readOnly={isLocalImage}
                    placeholder="Paste a URL or drop a file"
                    onChange={(e) => update({ image: e.target.value })}
                    onFocus={(e) => {
                      if (isLocalImage) e.currentTarget.select()
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex size-[38px] shrink-0 items-center justify-center rounded-lg border border-input bg-background text-muted-foreground shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
                  aria-label="Upload image"
                >
                  <Upload className="size-4" />
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  tabIndex={-1}
                  onChange={(e) => {
                    handleFile(e.target.files?.[0])
                    e.target.value = ""
                  }}
                />
              </div>
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field id={`${uid}-site`} label="Site name">
                <input
                  id={`${uid}-site`}
                  className={inputCls}
                  value={meta.siteName}
                  placeholder="Acme"
                  onChange={(e) => update({ siteName: e.target.value })}
                />
              </Field>
              <Field id={`${uid}-handle`} label="X handle">
                <input
                  id={`${uid}-handle`}
                  className={inputCls}
                  value={meta.twitterHandle}
                  placeholder="@acme"
                  onChange={(e) => update({ twitterHandle: e.target.value })}
                />
              </Field>
            </div>
          </div>

          {showChecks && (
            <div className="rounded-xl border border-border bg-muted/40 p-3">
              <div className="flex items-center gap-3">
                <ScoreRing score={score} total={checks.length} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">
                    {score === checks.length
                      ? "Ready to share"
                      : checks.some((c) => c.level === "fail")
                        ? "Will look broken"
                        : "Almost there"}
                  </p>
                  <p className="text-xs text-muted-foreground">Open Graph health check</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMeta(initial)}
                  className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
                  aria-label="Reset to defaults"
                  title="Reset"
                >
                  <RotateCcw className="size-3.5" />
                </button>
              </div>
              <ul className="mt-3 space-y-2" aria-live="polite">
                {checks.map((c) => (
                  <li key={c.id} className="flex gap-2 text-xs">
                    {c.level === "pass" ? (
                      <CircleCheck className="mt-px size-3.5 shrink-0 text-primary" aria-label="Pass" />
                    ) : c.level === "warn" ? (
                      <TriangleAlert className="mt-px size-3.5 shrink-0 text-muted-foreground" aria-label="Warning" />
                    ) : (
                      <CircleX className="mt-px size-3.5 shrink-0 text-destructive" aria-label="Fail" />
                    )}
                    <span className="min-w-0">
                      <span className="font-medium text-foreground">{c.label}</span>{" "}
                      <span className="text-muted-foreground">{c.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      )}

      {/* ------------------------------ Preview ----------------------------- */}
      <section className="flex min-w-0 flex-col">
        <div className="flex items-center gap-2 border-b border-border p-2">
          <div
            role="tablist"
            aria-label="Platform"
            className={cx(
              "flex min-w-0 flex-1 gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
              view === "grid" && "pointer-events-none opacity-40"
            )}
          >
            {list.map((id, idx) => {
              const selected = view === "single" && active === id
              return (
                <button
                  key={id}
                  id={`social-preview-tab-${id}`}
                  ref={(el) => {
                    tabRefs.current[id] = el
                  }}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls={`${uid}-panel`}
                  tabIndex={selected || (view === "grid" && idx === 0) ? 0 : -1}
                  onClick={() => setActive(id)}
                  onKeyDown={(e) => onTabKey(e, idx)}
                  className={cx(
                    "relative shrink-0 rounded-md px-3 py-1.5 text-xs font-medium outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/30",
                    selected ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId={`${uid}-tab-pill`}
                      className="absolute inset-0 rounded-md bg-muted"
                      transition={{ type: "spring", stiffness: 500, damping: 38 }}
                    />
                  )}
                  <span className="relative">{PLATFORMS[id].label}</span>
                </button>
              )
            })}
          </div>
          <div className="flex shrink-0 rounded-lg border border-border p-0.5">
            {(
              [
                ["single", RectangleHorizontal, "One platform"],
                ["grid", LayoutGrid, "All platforms"],
              ] as const
            ).map(([v, Icon, label]) => (
              <button
                key={v}
                id={`social-preview-view-${v}`}
                type="button"
                aria-pressed={view === v}
                aria-label={label}
                title={label}
                onClick={() => setView(v)}
                className={cx(
                  "inline-flex size-7 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30",
                  view === v
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="size-3.5" />
              </button>
            ))}
          </div>
        </div>

        <div
          id={`${uid}-panel`}
          role="tabpanel"
          aria-label={view === "single" ? `${PLATFORMS[active].label} preview` : "All previews"}
          className="relative flex-1 bg-muted/40 bg-[radial-gradient(circle,var(--color-border)_1px,transparent_1px)] bg-[size:16px_16px]"
        >
          <AnimatePresence mode="wait" initial={false}>
            {view === "single" ? (
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
                className="flex min-h-[420px] flex-col items-center justify-center gap-3 p-4 sm:p-8"
              >
                <ActiveRenderer meta={meta} post={post} />
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  {PLATFORMS[active].label} · {PLATFORMS[active].hint}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="grid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="columns-1 gap-4 p-4 sm:p-6 xl:columns-2"
              >
                {list.map((id, i) => {
                  const R = RENDERERS[id]
                  return (
                    <motion.div
                      key={id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04, duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
                      className="mb-4 break-inside-avoid"
                    >
                      <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                        {PLATFORMS[id].label}
                      </p>
                      <div className="flex justify-center">
                        <R meta={meta} post={post} />
                      </div>
                    </motion.div>
                  )
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {showCode && (
          <div className="border-t border-border">
            <div className="flex items-center justify-between gap-2 px-3 py-2">
              <div className="flex gap-0.5 rounded-lg bg-muted p-0.5" role="group" aria-label="Output format">
                {(
                  [
                    ["html", "HTML"],
                    ["next", "Next.js"],
                  ] as const
                ).map(([v, label]) => (
                  <button
                    key={v}
                    id={`social-preview-code-${v}`}
                    type="button"
                    aria-pressed={lang === v}
                    onClick={() => setLang(v)}
                    className={cx(
                      "rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30",
                      lang === v
                        ? "bg-background text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                id="social-preview-copy"
                type="button"
                onClick={copy}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground shadow-xs transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={copied ? "done" : "copy"}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ duration: 0.12 }}
                    className="inline-flex"
                  >
                    {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  </motion.span>
                </AnimatePresence>
                <span aria-live="polite">{copied ? "Copied" : "Copy tags"}</span>
              </button>
            </div>
            <pre className="max-h-44 overflow-auto bg-muted/30 px-4 py-3 font-mono text-[12px] leading-5">
              <code>
                {code.split("\n").map((line, i) => (
                  <div key={i} className="whitespace-pre">
                    {line ? highlight(line, lang) : " "}
                  </div>
                ))}
              </code>
            </pre>
          </div>
        )}
      </section>
    </div>
  )
}

export { SocialPreview }
