"use client"

import * as React from "react"
import { forwardRef, memo, useCallback, useState, type ComponentProps } from "react"
import { FileTextIcon } from "lucide-react"
import { cva, type VariantProps } from "class-variance-authority"
import { type SourceMessagePartComponent } from "@assistant-ui/react"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

// ---- inlined from components/ui/badge.tsx ----
const badgeVariants = cva(
  "focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:ring-1 [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        secondary:
          "bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
        destructive:
          "bg-destructive focus-visible:ring-destructive/20 dark:bg-destructive/60 dark:focus-visible:ring-destructive/40 [a&]:hover:bg-destructive/90 text-white",
        outline:
          "border-border text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        ghost: "[a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        link: "text-primary underline-offset-4 [a&]:hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };

// ---- inlined from components/assistant-ui/utils/href.ts ----
/**
 * Link targets the elements take from a model or a tool.
 *
 * React 19 refuses a `javascript:` href but React 18 only warns, and neither
 * blocks `data:` or `vbscript:`, so an element passes a caller's URL through
 * here before it becomes an `href` or a navigation target.
 */

const RELATIVE = /^(?:[/?#]|\.{1,2}\/)/;

const ALLOWED_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);

const parse = (url: string) => {
  try {
    return new URL(url);
  } catch {
    return undefined;
  }
};

/**
 * `url` when a browser following it runs no script: an `http:`, `https:`, or
 * `mailto:` URL, or one relative to the page. Anything else, including a
 * string that is not a URL at all, is `undefined`.
 */
export function safeHref(url: string | undefined): string | undefined {
  if (typeof url !== "string") return undefined;
  const trimmed = url.trim();
  if (trimmed === "") return undefined;
  const parsed = parse(trimmed);
  if (parsed) {
    return ALLOWED_PROTOCOLS.has(parsed.protocol) ? trimmed : undefined;
  }
  return RELATIVE.test(trimmed) ? trimmed : undefined;
}

/** The host `url` points at, without a leading `www.`, or `undefined`. */
export function hostOf(url: string | undefined): string | undefined {
  const href = safeHref(url);
  const hostname = href === undefined ? "" : (parse(href)?.hostname ?? "");
  return hostname.replace(/^www\./, "") || undefined;
}

/**
 * Resources an element fetches as soon as it renders: images, posters,
 * media metadata, CSS backgrounds.
 *
 * When the URL comes from a model or a tool, fetching it on render tells that
 * host the chat was viewed. The elements fetch local URLs right away, and a
 * remote URL only when its origin is in the caller's `origins` list. Pass
 * `["*"]` to allow every `http:` and `https:` origin.
 */

const LOCAL_SCHEME = /^(?:data:image\/|data:audio\/|data:video\/|blob:)/i;

/**
 * Whether `url` may be fetched without a user action: a URL relative to the
 * page, a `data:` image, audio or video, a `blob:` URL, or an `http:` or
 * `https:` URL whose origin is listed in `origins`.
 */
export function canPreload(
  url: string | undefined,
  origins: readonly string[] | undefined,
): boolean {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (trimmed === "") return false;
  if (LOCAL_SCHEME.test(trimmed)) return true;
  if (/^[a-z][a-z\d+.-]*:/i.test(trimmed)) {
    let parsed: URL;
    try {
      parsed = new URL(trimmed);
    } catch {
      return false;
    }
    return isListed(parsed, origins);
  }
  // Resolve the way a browser does, so `//host`, `/\host` and URLs with
  // tabs or newlines inside count as the other host they reach. `https:host`
  // stays on the page under an `https:` page but reaches `host` under an
  // `http:` one, so the URL must stay local or be listed under both.
  return ["http:", "https:"].every((scheme) => {
    const base = `${scheme}//relative.invalid`;
    try {
      const resolved = new URL(trimmed, `${base}/`);
      return resolved.origin === base || isListed(resolved, origins);
    } catch {
      return false;
    }
  });
}

function isListed(url: URL, origins: readonly string[] | undefined): boolean {
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  return (origins ?? []).some((entry) => {
    if (entry === "*") return true;
    try {
      return new URL(entry).origin === url.origin;
    } catch {
      return false;
    }
  });
}

const CSS_URL = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^"'()\s]*))\s*\)/gi;

/** CSS that can load or substitute an image without a plain `url(...)`. */
const INDIRECT_CSS = /\\|image-set\(|\b(?:var|env|attr|src)\(/i;

/**
 * `value` when every `url(...)` in this CSS `background-image` value passes
 * `canPreload`, otherwise `undefined`. Escapes, `image-set()`, `var()`,
 * `env()`, `attr()` and `src()` are refused, since they can name a URL
 * without a plain `url(...)`.
 */
export function safeBackgroundImage(
  value: string | undefined,
  origins: readonly string[] | undefined,
): string | undefined {
  if (typeof value !== "string" || value.trim() === "") return undefined;
  if (INDIRECT_CSS.test(value)) return undefined;
  let allowed = true;
  const rest = value.replace(CSS_URL, (_, double, single, bare) => {
    if (!canPreload(double ?? single ?? bare ?? "", origins)) allowed = false;
    return "";
  });
  // CSS closes an unterminated `url(` or string at the end of the value, so
  // any `url(` or quote left unmatched could still name a URL.
  if (!allowed || /url\(|["']/i.test(rest)) return undefined;
  return value;
}

const sourceVariants = cva(
  "inline-flex items-center justify-center gap-1 rounded-md text-xs font-medium transition-colors motion-reduce:transition-none [&_svg]:size-3 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        outline:
          "border-input text-muted-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground border bg-transparent",
        secondary:
          "bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/80",
        muted:
          "bg-muted text-muted-foreground [a&]:hover:bg-muted/80 [a&]:hover:text-foreground",
        ghost:
          "text-muted-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground bg-transparent",
        info: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 [a&]:hover:bg-blue-100/80",
        warning:
          "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300 [a&]:hover:bg-amber-100/80",
        success:
          "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 [a&]:hover:bg-emerald-100/80",
        destructive:
          "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300 [a&]:hover:bg-red-100/80",
      },
      size: {
        sm: "px-1.5 py-0.5",
        default: "px-2 py-1",
        lg: "px-2.5 py-1.5 text-sm",
      },
    },
    defaultVariants: {
      variant: "outline",
      size: "default",
    },
  },
);

/**
 * Favicons from DuckDuckGo's icon service. Not used by default: each lookup
 * sends the cited domain to DuckDuckGo. Pass it as `faviconUrl` to opt in.
 */
export const duckDuckGoFaviconUrl = (domain: string) =>
  `https://icons.duckduckgo.com/ip3/${encodeURIComponent(domain)}.ico`;

const SourceIcon = forwardRef<
  HTMLSpanElement,
  ComponentProps<"span"> & {
    url: string;
    /**
     * Resolves a domain to its favicon URL. Without it the icon is the
     * domain initial and nothing is fetched.
     */
    faviconUrl?: ((domain: string) => string) | undefined;
  }
>(function SourceIcon({ url, className, faviconUrl, ...props }, ref) {
  const domain = hostOf(url);
  const src =
    domain === undefined || faviconUrl === undefined
      ? undefined
      : faviconUrl(domain);
  const [errorSrc, setErrorSrc] = useState<string | undefined>(undefined);
  const hasError = src === undefined || errorSrc === src;
  const imageRef = useCallback(
    (el: HTMLImageElement | null) => {
      // A server-rendered image that fails before hydration never fires onError.
      if (el?.complete && el.naturalWidth === 0) setErrorSrc(src);
      if (typeof ref === "function") return ref(el);
      if (ref) ref.current = el;
    },
    [ref, src],
  );

  if (hasError) {
    return (
      <span
        ref={ref}
        aria-hidden
        data-slot="source-icon-fallback"
        className={cn(
          "bg-muted flex size-3 shrink-0 items-center justify-center rounded-sm text-[10px] font-medium",
          className,
        )}
        {...props}
      >
        {domain?.charAt(0).toUpperCase() || "?"}
      </span>
    );
  }

  return (
    // A picture wrapper marks a deliberate native img for the Next.js lint, because
    // next/image needs per-host config for runtime URLs and only exists in Next.js.
    <picture className="contents">
      <img
        data-slot="source-icon"
        src={src}
        alt=""
        className={cn("size-3 shrink-0 rounded-sm", className)}
        onError={() => setErrorSrc(src)}
        {...(props as ComponentProps<"img">)}
        ref={imageRef}
      />
    </picture>
  );
});

function SourceTitle({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="source-title"
      className={cn("max-w-37.5 truncate", className)}
      {...props}
    />
  );
}

function DocumentSourceIcon({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="source-document-icon"
      className={cn(
        "text-muted-foreground flex size-3 shrink-0 items-center justify-center",
        className,
      )}
      {...props}
    >
      <FileTextIcon className="size-3" />
    </span>
  );
}

export type SourceProps = ComponentProps<"a"> &
  VariantProps<typeof sourceVariants>;

function Source({
  className,
  variant,
  size,
  target = "_blank",
  rel = "noopener noreferrer",
  ...props
}: SourceProps) {
  return (
    <a
      data-slot="source"
      className={cn(
        sourceVariants({ variant, size }),
        "focus-visible:border-ring focus-visible:ring-ring/50 outline-none focus-visible:ring-1",
        className,
      )}
      target={target}
      rel={rel}
      {...props}
    />
  );
}

const SourcesImpl: SourceMessagePartComponent = (part) => {
  // History from storage can carry fields of the wrong type; only strings
  // are rendered.
  const title = typeof part.title === "string" ? part.title : undefined;
  if (part.sourceType === "url" && typeof part.url === "string" && part.url) {
    const href = safeHref(part.url);
    const domain = hostOf(part.url);
    const displayTitle = title || domain || part.url;
    const content = (
      <>
        <SourceIcon url={part.url} />
        <SourceTitle>{displayTitle}</SourceTitle>
      </>
    );

    return href ? (
      <Source href={href}>{content}</Source>
    ) : (
      <span
        data-slot="source"
        className={cn(sourceVariants(), "cursor-default")}
      >
        {content}
      </span>
    );
  }

  if (part.sourceType === "document") {
    return (
      <Badge
        variant="secondary"
        className="focus-visible:border-ring focus-visible:ring-ring/50 outline-none focus-visible:ring-1"
      >
        <span data-slot="source" className="inline-flex items-center gap-1.5">
          <DocumentSourceIcon />
          <SourceTitle>{title}</SourceTitle>
        </span>
      </Badge>
    );
  }

  return null;
};

const Sources = memo(SourcesImpl) as unknown as SourceMessagePartComponent & {
  Root: typeof Source;
  Icon: typeof SourceIcon;
  Title: typeof SourceTitle;
};

Sources.displayName = "Sources";
Sources.Root = Source;
Sources.Icon = SourceIcon;
Sources.Title = SourceTitle;

export { Sources, Source, SourceIcon, SourceTitle, sourceVariants };

export default Sources
